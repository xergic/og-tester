import type { Preview, PreviewError } from '../shared/types'
import { isHosted, renderFrames } from './frames'
import { html } from './html'
import { renderPanel } from './panel'
import { platforms } from './platforms/index'
import type { AppState } from './state'

type ThemePreference = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

const THEME_KEY = 'og-tester:theme'
const RECENT_KEY = 'og-tester:recent-urls'
const PANEL_KEY = 'og-tester:panel-hidden'
const MAX_RECENT = 10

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
const app = required(document.querySelector<HTMLElement>('#app'), 'Missing #app')
const panelToggle = required(
  document.querySelector<HTMLButtonElement>('#panel-toggle'),
  'Missing #panel-toggle',
)

if (isHosted) input.placeholder = 'https://example.com/'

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

function update(): void {
  app.dataset.state = state.kind
  if (frames.contains(form)) document.querySelector('.theme-control')?.before(form)
  panel.innerHTML = renderPanel(state)
  frames.innerHTML = renderFrames(state, visiblePlatforms)
  if (state.kind === 'empty') {
    frames.querySelector('.empty-state__text')?.after(form)
    input.focus({ preventScroll: true })
  }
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

function setPanelHidden(hidden: boolean): void {
  if (hidden) app.dataset.panel = 'hidden'
  else delete app.dataset.panel
  const label = hidden ? 'Show sidebar' : 'Hide sidebar'
  panelToggle.setAttribute('aria-expanded', String(!hidden))
  panelToggle.setAttribute('aria-label', label)
  panelToggle.title = label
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

const copyFeedbackTimeouts = new WeakMap<HTMLElement, number>()

function copyTagValue(target: HTMLElement): void {
  const text = target.querySelector('.tag-table__text')?.textContent
  if (!text) return
  void navigator.clipboard.writeText(text).then(() => {
    const existingTimeout = copyFeedbackTimeouts.get(target)
    if (existingTimeout !== undefined) window.clearTimeout(existingTimeout)
    target.classList.add('is-copied')
    copyFeedbackTimeouts.set(
      target,
      window.setTimeout(() => {
        target.classList.remove('is-copied')
        copyFeedbackTimeouts.delete(target)
      }, 1200),
    )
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

setPanelHidden(localStorage.getItem(PANEL_KEY) === '1')
panelToggle.addEventListener('click', () => {
  const hidden = app.dataset.panel !== 'hidden'
  setPanelHidden(hidden)
  localStorage.setItem(PANEL_KEY, hidden ? '1' : '0')
})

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
