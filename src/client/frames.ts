import type { Platform, Preview } from '../shared/types'
import { brandIcon } from './brand-icons'
import { html, raw, type SafeString } from './html'
import { groups, platforms } from './platforms/index'
import type { AppState } from './state'

const FIXTURES = ['full.html', 'small-image.html', 'long-text.html'] as const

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
      <div class="pf pf-${pf.id}" style="width:${pf.width}px">${raw(pf.render(p))}</div>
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

function emptyFramesState(): string {
  return html`
    <div class="empty-state">
      <div class="empty-state__frame" aria-hidden="true"></div>
      <h2 class="empty-state__title">Previews will appear here</h2>
      <p class="empty-state__text">
        Paste a ${isHosted ? 'public URL' : 'URL (localhost works)'} into the field above and press
        Fetch to see how it looks when shared across ${platforms.length} platforms.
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
              <span class="empty-state__examples-label">Try a fixture</span>
              ${FIXTURES.map((name) => html`<button type="button" class="example-link" data-fixture="${name}">${name}</button>`)}
            </div>`
      }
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
      return emptyFramesState()
    case 'loading':
      return framesSkeleton()
    case 'error':
      return errorFramesState(state.message)
    case 'success':
      return frameGroups(visiblePlatforms, state.data).toString()
  }
}
