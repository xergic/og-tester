import { absoluteUrl, IMAGE_TAG_KEYS } from '../shared/meta'
import type { PlatformId, Preview, Warning, WarningLevel } from '../shared/types'
import { brandIcon } from './brand-icons'
import { html, type SafeString } from './html'
import { platforms } from './platforms/index'
import type { AppState } from './state'

const platformNames = Object.fromEntries(platforms.map((p) => [p.id, p.name])) as Record<
  PlatformId,
  string
>

const WARNING_LEVELS: WarningLevel[] = ['error', 'warning', 'info']

function groupWarnings(warnings: Warning[]): Map<WarningLevel, Warning[]> {
  const byLevel = new Map<WarningLevel, Warning[]>(WARNING_LEVELS.map((level) => [level, []]))
  for (const w of warnings) byLevel.get(w.level)?.push(w)
  return byLevel
}

function countByLevel(grouped: Map<WarningLevel, Warning[]>): Record<WarningLevel, number> {
  return {
    error: grouped.get('error')?.length ?? 0,
    warning: grouped.get('warning')?.length ?? 0,
    info: grouped.get('info')?.length ?? 0,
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
  const byGroup = new Map<TagGroupName, TagRow[]>()
  for (const row of rows) {
    const name = tagGroupOf(row.key)
    const list = byGroup.get(name)
    if (list) list.push(row)
    else byGroup.set(name, [row])
  }
  return TAG_GROUP_ORDER.map((name): [TagGroupName, TagRow[]] => [
    name,
    byGroup.get(name) ?? [],
  ]).filter(([, list]) => list.length > 0)
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

function summarySection(p: Preview, grouped: Map<WarningLevel, Warning[]>): SafeString {
  const counts = countByLevel(grouped)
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

function warningItem(w: Warning): SafeString {
  return html`
    <div class="warning warning--${w.level}">
      <span class="warning__dot" aria-hidden="true"></span>
      <div class="warning__body">
        <span class="warning__level">${w.level}</span>
        <p class="warning__message">${w.message}</p>
        ${
          w.platforms?.length
            ? html`
                <div class="warning__chips">
                  ${w.platforms.map((id) => html`<span class="chip">${brandIcon(id)}${platformNames[id]}</span>`)}
                </div>
              `
            : null
        }
      </div>
    </div>
  `
}

function warningsSection(p: Preview, grouped: Map<WarningLevel, Warning[]>): SafeString {
  const groupedWarnings = WARNING_LEVELS.map((level): [WarningLevel, Warning[]] => [
    level,
    grouped.get(level) ?? [],
  ]).filter(([, list]) => list.length > 0)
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
                ([, list]) => html`
                  <div class="warning-group">${list.map((w) => warningItem(w))}</div>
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
                              <td
                                class="tag-table__value${row.isImage ? ' tag-table__value--image' : ''}"
                                role="button"
                                tabindex="0"
                                title="Click to copy"
                              >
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

export function renderPanel(state: AppState): string {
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
    case 'success': {
      const grouped = groupWarnings(state.data.warnings)
      return html`
        ${summarySection(state.data, grouped)}
        ${warningsSection(state.data, grouped)}
        ${imagesSection(state.data)}
        ${tagsSection(state.data)}
      `.toString()
    }
  }
}
