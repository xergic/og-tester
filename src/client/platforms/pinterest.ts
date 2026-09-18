import { displayHost, favicon, image, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { html } from '../html'
import './pinterest.css'

const CLOSEUP_TITLE_MAX = 100

function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > max * 0.4 ? lastSpace : max)}...`
}

function faviconEl(p: Preview) {
  const url = favicon(p)
  if (!url) return null
  return html`<img class="pin-favicon" src="${url}" alt="" onerror="this.style.display='none'" />`
}

function pinImage(img: CardImage | undefined, className: string) {
  const ok = Boolean(img) && img?.info?.ok !== false
  if (!ok || !img) {
    return html`<div class="${className} ${className}--empty"></div>`
  }
  return html`
    <div class="${className}">
      <img src="${img.url}" alt="" loading="lazy" />
    </div>
  `
}

function gridPin(p: Preview, title: string, domain: string, img: CardImage | undefined) {
  return html`
    <div class="pin-grid">
      <div class="pin-grid__frame">
        ${pinImage(img, 'pin-grid__image')}
        <span class="pin-grid__save">Save</span>
      </div>
      <div class="pin-grid__title">${title}</div>
      <div class="pin-grid__meta">
        ${faviconEl(p)}
        <span class="pin-grid__domain">${domain}</span>
      </div>
    </div>
  `
}

function closeupPin(
  p: Preview,
  title: string,
  description: string | undefined,
  domain: string,
  img: CardImage | undefined,
) {
  return html`
    <div class="pin-closeup">
      <div class="pin-closeup__frame">
        ${pinImage(img, 'pin-closeup__image')}
        <span class="pin-closeup__save">Save</span>
      </div>
      <div class="pin-closeup__panel">
        <div class="pin-closeup__site">
          ${faviconEl(p)}
          <span>${domain}</span>
        </div>
        <div class="pin-closeup__title">${truncate(title, CLOSEUP_TITLE_MAX)}</div>
        ${description ? html`<div class="pin-closeup__desc">${description}</div>` : null}
        <button type="button" class="pin-closeup__visit">Visit site</button>
      </div>
    </div>
  `
}

function render(p: Preview): string {
  const title = meta(p, 'og:title', 'title') ?? displayHost(p)
  const description = meta(p, 'og:description', 'description')
  const domain = displayHost(p)
  const img: CardImage | undefined = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')

  return html`
    <div class="pin-stack">
      ${gridPin(p, title, domain, img)}
      ${closeupPin(p, title, description, domain, img)}
    </div>
  `.toString()
}

export const pinterest: Platform = {
  id: 'pinterest',
  name: 'Pinterest',
  width: 640,
  render,
}
