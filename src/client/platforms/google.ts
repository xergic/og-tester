import { favicon, host, meta } from '../../shared/meta'
import type { Platform, Preview } from '../../shared/types'
import { html } from '../html'
import { icons } from '../icons'
import { truncate } from '../text'
import './google.css'

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

function breadcrumbSegment(segment: string): string {
  const decoded = safeDecode(segment).replace(/\.\w+$/, '')
  const words = decoded.replace(/[-_]+/g, ' ').trim()
  if (!words) return segment
  return words.replace(/\b\w/g, (char) => char.toUpperCase())
}

function faviconEl(p: Preview) {
  const url = favicon(p)
  return html`
    <span class="g-result__favicon">
      ${icons.globe}
      ${url ? html`<img src="${url}" alt="" />` : null}
    </span>
  `
}

function render(p: Preview): string {
  const domain = host(p)
  const title = meta(p, 'title', 'og:title') ?? domain
  const description = meta(p, 'description', 'og:description')
  const siteName = meta(p, 'og:site_name') ?? domain
  const finalUrl = p.page.finalUrl
  const pathParts = new URL(finalUrl).pathname.split('/').filter(Boolean)
  const breadcrumb = [domain, ...pathParts.map(breadcrumbSegment)].join(' › ')

  return html`
    <div class="g-page">
      <div class="g-searchbar">
        ${icons.search}
        <span>${domain}</span>
      </div>
      <div class="g-result">
        <div class="g-result__site">
          ${faviconEl(p)}
          <div class="g-result__siteinfo">
            <div class="g-result__sitename">${siteName}</div>
            <div class="g-result__breadcrumb">${breadcrumb}</div>
          </div>
        </div>
        <a class="g-result__title" href="${finalUrl}" target="_blank" rel="noopener noreferrer">
          ${title}
        </a>
        ${description ? html`<div class="g-result__desc">${truncate(description, 160)}</div>` : null}
      </div>
    </div>
  `.toString()
}

export const google: Platform = {
  id: 'google',
  name: 'Google Search',
  width: 600,
  render,
}
