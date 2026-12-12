import type { Platform, Preview } from '../shared/types'
import { brandIcon } from './brand-icons'
import { html, raw, type SafeString } from './html'
import { groups } from './platforms/index'
import type { AppState } from './state'

const FIXTURES = [
  ['full.html', 'Full preview'],
  ['small-image.html', 'Small image'],
  ['long-text.html', 'Long text'],
] as const

function slug(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function frame(pf: Platform, p: Preview): SafeString {
  return html`
    <div class="frame">
      <div class="frame__label">
        ${brandIcon(pf.id)}
        ${pf.name}
      </div>
      <div class="preview-viewport" style="--native-width:${pf.width}px">
        <div class="pf pf-${pf.id}">${raw(pf.render(p))}</div>
      </div>
    </div>
  `
}

function frameGroups(visiblePlatforms: Platform[], p: Preview): SafeString {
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

/** Set by the Cloudflare Worker, which cannot reach localhost and does not serve fixtures. */
export const isHosted = document.documentElement.hasAttribute('data-hosted')

function emptyFramesState(visible: Platform[]): string {
  return html`
    <div class="empty-state">
      <div class="art" aria-hidden="true">
        <div class="sheet sunset"></div>
        <div class="sheet meadow"></div>
        <div class="sheet mountain">
          <svg viewBox="0 0 140 74">
            <defs><linearGradient id="sky" x2="0" y2="1">
              <stop stop-color="#709aff"/><stop offset="1" stop-color="#e0edff"/>
            </linearGradient></defs>
            <rect width="140" height="74" fill="url(#sky)"/>
            <circle cx="106" cy="24" r="13" fill="#fffbdc"/>
            <path d="M0 56L26 32L55 57L95 37L140 64V74H0" fill="#7793f8"/>
            <path d="M0 74L62 18L116 74Z" fill="#4266eb"/>
            <path d="M62 18L56 38L75 74H116Z" fill="#314fc9"/>
            <path d="M41 37L62 18L81 38L67 32L62 37L56 31Z" fill="#f4f8ff"/>
            <path d="M0 46Q38 71 82 54T140 47V74H0" fill="#233da9"/>
          </svg>
        </div>
      </div>
      <h1 class="empty-state__title">Preview your links</h1>
      <p class="empty-state__text">
        See how your ${isHosted ? 'public ' : ''}URL looks across ${visible.length} ${visible.length === 1 ? 'platform' : 'platforms'} before you share it.
      </p>
      ${
        isHosted
          ? html`<p class="empty-state__text">
              Need to check localhost?
              <a href="https://github.com/xergic/og-tester#quick-start">Run OG Tester locally</a>.
            </p>`
          : null
      }
      ${
        isHosted
          ? null
          : html`<div class="empty-state__examples">
              <span class="empty-state__examples-label">Try an example</span>
              ${FIXTURES.map(([name, label]) => html`<button type="button" class="example-link" data-fixture="${name}">${label}</button>`)}
            </div>`
      }
      <div class="platform-strip" role="list" aria-label="Supported platforms">
        ${visible.map((pf) => html`<span role="listitem" title="${pf.name}" aria-label="${pf.name}">${brandIcon(pf.id)}</span>`)}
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

export function renderFrames(state: AppState, visiblePlatforms: Platform[]): string {
  switch (state.kind) {
    case 'empty':
      return emptyFramesState(visiblePlatforms)
    case 'loading':
      return framesSkeleton()
    case 'error':
      return errorFramesState(state.message)
    case 'success':
      return frameGroups(visiblePlatforms, state.data).toString()
  }
}
