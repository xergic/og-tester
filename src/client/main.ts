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
import { groups, platforms } from './platforms/index'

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
const FIXTURES = ['full.html', 'small-image.html', 'long-text.html'] as const

const platformNames = Object.fromEntries(platforms.map((p) => [p.id, p.name])) as Record<
  PlatformId,
  string
>

const PLATFORM_DOT_COLORS: Record<PlatformId, string> = {
  facebook: '#1877f2',
  messenger: '#00b2ff',
  x: '#000000',
  threads: '#000000',
  linkedin: '#0a66c2',
  pinterest: '#e60023',
  bluesky: '#1185fe',
  mastodon: '#6364ff',
  slack: '#611f69',
  discord: '#5865f2',
  whatsapp: '#25d366',
  imessage: '#34c759',
  telegram: '#26a5e4',
  google: '#4285f4',
}

function required<T>(value: T | null, message: string): T {
  if (value === null) throw new Error(message)
  return value
}

const form = required(document.querySelector<HTMLFormElement>('#url-form'), 'Missing #url-form')
const input = required(document.querySelector<HTMLInputElement>('#url-input'), 'Missing #url-input')
const fetchButton = required(
  document.querySelector<HTMLButtonElement>('#fetch-button'),
  'Missing #fetch-button',
)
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

function countByLevel(warnings: Warning[]): Record<WarningLevel, number> {
  return {
    error: warnings.filter((w) => w.level === 'error').length,
    warning: warnings.filter((w) => w.level === 'warning').length,
    info: warnings.filter((w) => w.level === 'info').length,
  }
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

type TagGroupName = 'Open Graph' | 'Twitter' | 'Basic' | 'Links' | 'Other'

const TAG_GROUP_ORDER: TagGroupName[] = ['Open Graph', 'Twitter', 'Basic', 'Links', 'Other']

function tagGroupOf(key: string): TagGroupName {
  if (key === 'title' || key === 'description' || key === 'theme-color') return 'Basic'
  if (key.startsWith('og:')) return 'Open Graph'
  if (key.startsWith('twitter:')) return 'Twitter'
  if (key.startsWith('link:')) return 'Links'
  return 'Other'
}

function groupTagRows(rows: TagRow[]): [TagGroupName, TagRow[]][] {
  return TAG_GROUP_ORDER.map((name): [TagGroupName, TagRow[]] => [
    name,
    rows.filter((row) => tagGroupOf(row.key) === name),
  ]).filter(([, list]) => list.length > 0)
}

function slug(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function summarySection(p: Preview): SafeString {
  const counts = countByLevel(p.warnings)
  const chain = [p.page.requestedUrl, ...p.page.redirects, p.page.finalUrl].filter(
    (url, i, arr) => i === 0 || url !== arr[i - 1],
  )
  return html`
    <section class="summary">
      <div class="summary__badges">
        <span class="badge badge--error${counts.error === 0 ? ' badge--zero' : ''}"
          >${counts.error} error${counts.error === 1 ? '' : 's'}</span
        >
        <span class="badge badge--warning${counts.warning === 0 ? ' badge--zero' : ''}"
          >${counts.warning} warning${counts.warning === 1 ? '' : 's'}</span
        >
        <span class="badge badge--info${counts.info === 0 ? ' badge--zero' : ''}">${counts.info} info</span>
      </div>
      <div class="summary__url">
        <span class="status-pill${p.page.status >= 400 ? ' status-pill--error' : ''}">${p.page.status}</span>
        <span class="summary__final-url" title="${p.page.finalUrl}">${p.page.finalUrl}</span>
      </div>
      ${chain.length > 1 ? html`<div class="summary__chain">${chain.join(' → ')}</div>` : null}
    </section>
  `
}

function warningsSection(p: Preview): SafeString {
  const groupedWarnings = groupWarnings(p.warnings)
  return html`
    <details class="panel-section" open>
      <summary class="panel-section__title">
        Warnings
        ${p.warnings.length ? html`<span class="panel-section__count">${p.warnings.length}</span>` : null}
      </summary>
      <div class="panel-section__body">
        ${
          groupedWarnings.length === 0
            ? html`<div class="hint">No warnings.</div>`
            : groupedWarnings.map(
                ([level, list]) => html`
                  <div class="warning-group">
                    ${list.map(
                      (w) => html`
                        <div class="warning warning--${level}">
                          <span class="warning__dot" aria-hidden="true"></span>
                          <div class="warning__body">
                            <span class="warning__level">${level}</span>
                            <p class="warning__message">${w.message}</p>
                            ${
                              w.platforms?.length
                                ? html`
                                    <div class="warning__chips">
                                      ${w.platforms.map((id) => html`<span class="chip">${platformNames[id]}</span>`)}
                                    </div>
                                  `
                                : null
                            }
                          </div>
                        </div>
                      `,
                    )}
                  </div>
                `,
              )
        }
      </div>
    </details>
  `
}

function imagesSection(p: Preview): SafeString {
  const entries = Object.entries(p.images)
  return html`
    <details class="panel-section" open>
      <summary class="panel-section__title">
        Images
        ${entries.length ? html`<span class="panel-section__count">${entries.length}</span>` : null}
      </summary>
      <div class="panel-section__body">
        ${
          entries.length === 0
            ? html`<div class="hint">No images found.</div>`
            : entries.map(
                ([url, info]) => html`
                  <div class="image-check">
                    <img class="image-check__thumb" src="${url}" alt="" loading="lazy" />
                    <div class="image-check__meta">
                      <div class="image-check__dims">
                        ${info.width && info.height ? `${info.width}×${info.height}` : '—'}
                      </div>
                      <div class="image-check__row">
                        <span>${info.contentType ?? '—'}</span>
                        <span>${info.bytes != null ? formatBytes(info.bytes) : '—'}</span>
                      </div>
                      <div class="image-check__status${info.ok ? '' : ' image-check__status--error'}">
                        <span class="status-dot${info.ok ? '' : ' status-dot--error'}" aria-hidden="true"></span>
                        ${info.ok ? `${info.status ?? 200} OK` : (info.error ?? `HTTP ${info.status ?? '?'}`)}
                      </div>
                    </div>
                  </div>
                `,
              )
        }
      </div>
    </details>
  `
}

function tagsSection(p: Preview): SafeString {
  const rows = tagRows(p)
  const groupedRows = groupTagRows(rows)
  return html`
    <details class="panel-section" open>
      <summary class="panel-section__title">
        Tags
        ${rows.length ? html`<span class="panel-section__count">${rows.length}</span>` : null}
      </summary>
      <div class="panel-section__body">
        ${
          groupedRows.length === 0
            ? html`<div class="hint">No tags found.</div>`
            : groupedRows.map(
                ([name, list]) => html`
                  <div class="tag-group">
                    <h3 class="tag-group__title">${name}</h3>
                    <table class="tag-table">
                      <tbody>
                        ${list.map(
                          (row) => html`
                            <tr>
                              <td class="tag-table__key" title="${row.key}">${row.key}</td>
                              <td class="tag-table__value" role="button" tabindex="0" title="Click to copy">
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
                                <span class="tag-table__text" title="${row.isImage ? row.value : ''}"
                                  >${row.value}</span
                                >
                              </td>
                            </tr>
                          `,
                        )}
                      </tbody>
                    </table>
                  </div>
                `,
              )
        }
      </div>
    </details>
  `
}

function panelSkeleton(): string {
  return html`
    <div class="skeleton" aria-hidden="true">
      <div class="skeleton__bar" style="width:55%"></div>
      <div class="skeleton__bar" style="width:85%"></div>
      <div class="skeleton__block"></div>
      <div class="skeleton__bar" style="width:70%"></div>
      <div class="skeleton__bar" style="width:45%"></div>
      <div class="skeleton__bar" style="width:60%"></div>
    </div>
  `.toString()
}

function renderPanel(state: AppState): string {
  switch (state.kind) {
    case 'empty':
      return html`
        <div class="state-message">
          <p>Paste a local URL above and press Fetch.</p>
          <p class="state-message__hint">
            The summary, warnings, image checks, and tags will appear here.
          </p>
        </div>
      `.toString()
    case 'loading':
      return panelSkeleton()
    case 'error':
      return html`
        <div class="state-message state-message--error">
          <p>Request failed.</p>
          <p class="state-message__hint">See the details on the right.</p>
        </div>
      `.toString()
    case 'success':
      return html`
        ${summarySection(state.data)}
        ${warningsSection(state.data)}
        ${imagesSection(state.data)}
        ${tagsSection(state.data)}
      `.toString()
  }
}

function frame(pf: Platform, p: Preview): SafeString {
  return html`
    <div class="frame">
      <div class="frame__label">
        <span class="frame__dot" style="background:${PLATFORM_DOT_COLORS[pf.id]}" aria-hidden="true"></span>
        ${pf.name}
      </div>
      <div class="pf pf-${pf.id}" style="width:${pf.width}px">${raw(pf.render(p))}</div>
    </div>
  `
}

function frameGroups(p: Preview): SafeString {
  const visible = groups
    .map((group) => ({
      label: group.label,
      items: visiblePlatforms.filter((pf) => group.ids.includes(pf.id)),
    }))
    .filter((group) => group.items.length > 0)
  return html`
    ${
      visible.length > 1
        ? html`
            <nav class="group-nav" aria-label="Jump to platform group">
              ${visible.map((group) => html`<a href="#group-${slug(group.label)}" class="group-nav__link">${group.label}</a>`)}
            </nav>
          `
        : null
    }
    ${visible.map(
      (group) => html`
        <section class="frame-group" id="group-${slug(group.label)}">
          <h2 class="frame-group__title">${group.label}</h2>
          <div class="frame-group__grid">${group.items.map((pf) => frame(pf, p))}</div>
        </section>
      `,
    )}
  `
}

function emptyFramesState(): string {
  return html`
    <div class="empty-state">
      <div class="empty-state__frame" aria-hidden="true"></div>
      <h2 class="empty-state__title">Previews will appear here</h2>
      <p class="empty-state__text">
        Paste a URL (localhost works) into the field above and press Fetch to see how it looks
        when shared across ${platforms.length} platforms.
      </p>
      <div class="empty-state__examples">
        <span class="empty-state__examples-label">Try a fixture</span>
        ${FIXTURES.map((name) => html`<button type="button" class="example-link" data-fixture="${name}">${name}</button>`)}
      </div>
    </div>
  `.toString()
}

function framesSkeleton(): string {
  const widths = [540, 600, 432, 584, 400, 320]
  return html`
    <div class="frame-group__grid skeleton" aria-hidden="true">
      ${widths.map((w) => html`<div class="skeleton__frame" style="width:${w}px"></div>`)}
    </div>
  `.toString()
}

function errorFramesState(message: string): string {
  return html`
    <div class="error-state">
      <div class="error-state__badge" aria-hidden="true">!</div>
      <h2 class="error-state__title">Could not fetch that URL</h2>
      <pre class="error-state__message">${message}</pre>
      <p class="error-state__hint">
        Check the server is running and the port and path are reachable from this machine.
      </p>
    </div>
  `.toString()
}

function renderFrames(state: AppState): string {
  switch (state.kind) {
    case 'empty':
      return emptyFramesState()
    case 'loading':
      return framesSkeleton()
    case 'error':
      return errorFramesState(state.message)
    case 'success':
      return frameGroups(state.data).toString()
  }
}

function update(): void {
  panel.innerHTML = renderPanel(state)
  frames.innerHTML = renderFrames(state)
  applyTheme(resolveTheme(preference, media))
  fetchButton.disabled = state.kind === 'loading'
  fetchButton.classList.toggle('is-loading', state.kind === 'loading')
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

function copyTagValue(target: HTMLElement): void {
  const text = target.querySelector('.tag-table__text')?.textContent
  if (!text) return
  void navigator.clipboard.writeText(text).then(() => {
    target.classList.add('is-copied')
    window.setTimeout(() => target.classList.remove('is-copied'), 1200)
  })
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

frames.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.example-link')
  const fixture = button?.dataset.fixture
  if (!fixture) return
  const url = new URL(`/fixtures/${fixture}`, location.href).href
  input.value = url
  void submit(url)
})

panel.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('.tag-table__value')
  if (target) copyTagValue(target)
})

panel.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return
  const target = (event.target as HTMLElement).closest<HTMLElement>('.tag-table__value')
  if (!target) return
  event.preventDefault()
  copyTagValue(target)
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
