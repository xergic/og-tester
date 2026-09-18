import { absoluteUrl, IMAGE_TAG_KEYS } from '../shared/meta'
import type {
  Platform,
  PlatformId,
  Preview,
  PreviewError,
  Warning,
  WarningLevel,
} from '../shared/types'
import { html, raw, type SafeString } from './html'
import { platforms } from './platforms/index'

type ThemePreference = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

type AppState =
  | { kind: 'empty' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'success'; data: Preview }

const THEME_KEY = 'og-tester:theme'
const RECENT_KEY = 'og-tester:recent-urls'
const MAX_RECENT = 10

const platformNames = Object.fromEntries(platforms.map((p) => [p.id, p.name])) as Record<
  PlatformId,
  string
>

function required<T>(value: T | null, message: string): T {
  if (value === null) throw new Error(message)
  return value
}

const form = required(document.querySelector<HTMLFormElement>('#url-form'), 'Missing #url-form')
const input = required(document.querySelector<HTMLInputElement>('#url-input'), 'Missing #url-input')
const datalist = required(
  document.querySelector<HTMLDataListElement>('#recent-urls'),
  'Missing #recent-urls',
)
const panel = required(document.querySelector<HTMLElement>('#panel'), 'Missing #panel')
const frames = required(document.querySelector<HTMLElement>('#frames'), 'Missing #frames')
const themeInputs = [...document.querySelectorAll<HTMLInputElement>('input[name="theme"]')]

function getStoredTheme(): ThemePreference {
  const value = localStorage.getItem(THEME_KEY)
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
}

function resolveTheme(pref: ThemePreference, media: MediaQueryList): ResolvedTheme {
  return pref === 'system' ? (media.matches ? 'dark' : 'light') : pref
}

function applyTheme(theme: ResolvedTheme): void {
  document.documentElement.setAttribute('data-theme', theme)
  for (const frameEl of document.querySelectorAll<HTMLElement>('.pf')) {
    frameEl.setAttribute('data-theme', theme)
  }
}

function getRecentUrls(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function addRecentUrl(url: string): string[] {
  const next = [url, ...getRecentUrls().filter((u) => u !== url)].slice(0, MAX_RECENT)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  return next
}

function renderRecentUrls(urls: string[]): void {
  datalist.innerHTML = html`${urls.map((url) => html`<option value="${url}"></option>`)}`.toString()
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

function groupWarnings(warnings: Warning[]): [WarningLevel, Warning[]][] {
  const order: WarningLevel[] = ['error', 'warning', 'info']
  return order
    .map((level): [WarningLevel, Warning[]] => [level, warnings.filter((w) => w.level === level)])
    .filter(([, list]) => list.length > 0)
}

const IMAGE_LINK_KEYS = new Set(['link:icon', 'link:shortcut icon', 'link:apple-touch-icon'])

function isImageKey(key: string): boolean {
  return (IMAGE_TAG_KEYS as readonly string[]).includes(key) || IMAGE_LINK_KEYS.has(key)
}

interface TagRow {
  key: string
  value: string
  isImage: boolean
}

function tagRows(p: Preview): TagRow[] {
  const rows: TagRow[] = []
  if (p.page.title) rows.push({ key: 'title', value: p.page.title, isImage: false })
  for (const tag of p.page.tags)
    rows.push({ key: tag.key, value: tag.value, isImage: isImageKey(tag.key) })
  for (const link of p.page.links)
    rows.push({ key: `link:${link.rel}`, value: link.href, isImage: false })
  return rows
}

function requestSection(p: Preview): SafeString {
  return html`
    <section class="panel-section">
      <h2>Request</h2>
      <dl class="kv">
        <dt>Requested URL</dt>
        <dd>${p.page.requestedUrl}</dd>
        <dt>Final URL</dt>
        <dd>${p.page.finalUrl}</dd>
        <dt>Status</dt>
        <dd>${p.page.status}</dd>
        <dt>Redirects</dt>
        <dd>${p.page.redirects.length ? p.page.redirects.join(' → ') : 'None'}</dd>
      </dl>
    </section>
  `
}

function warningsSection(p: Preview): SafeString {
  const groups = groupWarnings(p.warnings)
  return html`
    <section class="panel-section">
      <h2>Warnings</h2>
      ${
        groups.length === 0
          ? html`<div class="hint">No warnings.</div>`
          : groups.map(
              ([level, list]) => html`
                <div class="warning-group warning-group--${level}">
                  ${list.map(
                    (w) => html`
                      <div class="warning">
                        <span class="warning__level">${level}</span>
                        <span class="warning__message">${w.message}</span>
                        ${
                          w.platforms?.length
                            ? html`
                                <span class="warning__chips">
                                  ${w.platforms.map((id) => html`<span class="chip">${platformNames[id]}</span>`)}
                                </span>
                              `
                            : null
                        }
                      </div>
                    `,
                  )}
                </div>
              `,
            )
      }
    </section>
  `
}

function imagesSection(p: Preview): SafeString {
  const entries = Object.entries(p.images)
  return html`
    <section class="panel-section">
      <h2>Images</h2>
      ${
        entries.length === 0
          ? html`<div class="hint">No images found.</div>`
          : entries.map(
              ([url, info]) => html`
                <div class="image-check">
                  <img class="image-check__thumb" src="${url}" alt="" loading="lazy" />
                  <div class="image-check__meta">
                    <div>${info.width && info.height ? `${info.width}×${info.height}` : '—'}</div>
                    <div>${info.contentType ?? '—'}</div>
                    <div>${info.bytes != null ? formatBytes(info.bytes) : '—'}</div>
                    <div class="image-check__status${info.ok ? '' : ' image-check__status--error'}">
                      ${info.ok ? `${info.status ?? 200} OK` : (info.error ?? `HTTP ${info.status ?? '?'}`)}
                    </div>
                  </div>
                </div>
              `,
            )
      }
    </section>
  `
}

function tagsSection(p: Preview): SafeString {
  const rows = tagRows(p)
  return html`
    <section class="panel-section">
      <h2>Tags</h2>
      <table class="tag-table">
        <tbody>
          ${rows.map(
            (row) => html`
              <tr>
                <td class="tag-table__key">${row.key}</td>
                <td class="tag-table__value">
                  ${
                    row.isImage
                      ? html`<img
                          class="tag-table__thumb"
                          src="${absoluteUrl(row.value, p.page.finalUrl) ?? row.value}"
                          alt=""
                          loading="lazy"
                        />`
                      : null
                  }
                  <span class="tag-table__text">${row.value}</span>
                </td>
              </tr>
            `,
          )}
        </tbody>
      </table>
    </section>
  `
}

function renderPanel(state: AppState): string {
  switch (state.kind) {
    case 'empty':
      return html`<div class="hint">Paste a local URL, e.g. http://localhost:3000/, and press Fetch.</div>`.toString()
    case 'loading':
      return html`<div class="hint">Fetching…</div>`.toString()
    case 'error':
      return html`<div class="error-message">${state.message}</div>`.toString()
    case 'success':
      return html`
        ${requestSection(state.data)}
        ${warningsSection(state.data)}
        ${imagesSection(state.data)}
        ${tagsSection(state.data)}
      `.toString()
  }
}

function frame(pf: Platform, p: Preview): SafeString {
  return html`
    <div class="frame">
      <div class="frame__label">${pf.name}</div>
      <div class="pf pf-${pf.id}" style="width:${pf.width}px">${raw(pf.render(p))}</div>
    </div>
  `
}

function renderFrames(state: AppState): string {
  switch (state.kind) {
    case 'empty':
      return html`<div class="hint hint--frames">Previews will appear here.</div>`.toString()
    case 'loading':
      return html`<div class="hint hint--frames">Loading previews…</div>`.toString()
    case 'error':
      return ''
    case 'success':
      return html`${visiblePlatforms.map((pf) => frame(pf, state.data))}`.toString()
  }
}

function update(): void {
  panel.innerHTML = renderPanel(state)
  frames.innerHTML = renderFrames(state)
  applyTheme(resolveTheme(preference, media))
}

let pending: AbortController | undefined

async function submit(rawUrl: string): Promise<void> {
  const url = rawUrl.trim()
  if (!url) return
  pending?.abort()
  const controller = new AbortController()
  pending = controller
  state = { kind: 'loading' }
  update()
  try {
    const res = await fetch(`/api/preview?url=${encodeURIComponent(url)}`, {
      signal: controller.signal,
    })
    const body = (await res.json()) as Preview | PreviewError
    if ('error' in body) {
      state = { kind: 'error', message: body.error }
    } else {
      state = { kind: 'success', data: body }
      renderRecentUrls(addRecentUrl(url))
    }
  } catch (err) {
    if (controller.signal.aborted) return
    state = { kind: 'error', message: err instanceof Error ? err.message : 'Request failed.' }
  }
  update()
}

function updateThemeInputs(): void {
  for (const themeInput of themeInputs) themeInput.checked = themeInput.value === preference
}

function setPreference(next: ThemePreference): void {
  preference = next
  localStorage.setItem(THEME_KEY, next)
  updateThemeInputs()
  applyTheme(resolveTheme(preference, media))
}

const params = new URLSearchParams(location.search)
const themeParam = params.get('theme')
const onlyPlatforms = params.get('platforms')?.split(',').filter(Boolean)
const visiblePlatforms = onlyPlatforms?.length
  ? platforms.filter((pf) => onlyPlatforms.includes(pf.id))
  : platforms
const media = window.matchMedia('(prefers-color-scheme: dark)')
let preference: ThemePreference =
  themeParam === 'light' || themeParam === 'dark' ? themeParam : getStoredTheme()
let state: AppState = { kind: 'empty' }

media.addEventListener('change', () => {
  if (preference === 'system') applyTheme(resolveTheme(preference, media))
})

for (const themeInput of themeInputs) {
  themeInput.addEventListener('change', () => {
    const value = themeInput.value
    if (value === 'light' || value === 'dark' || value === 'system') setPreference(value)
  })
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  void submit(input.value)
})

document.addEventListener(
  'error',
  (event) => {
    if (event.target instanceof HTMLImageElement) event.target.style.display = 'none'
  },
  true,
)

renderRecentUrls(getRecentUrls())
updateThemeInputs()
update()

const initialUrl = params.get('url')
if (initialUrl) {
  input.value = initialUrl
  void submit(initialUrl)
}
