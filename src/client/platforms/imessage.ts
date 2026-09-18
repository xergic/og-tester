import { displayHost, favicon, image, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './imessage.css'

const chainIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-1 1" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 8.5a3 3 0 0 0-4.2 0l-2.3 2.3a3 3 0 0 0 4.2 4.2l1-1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
)

function hasImage(img: CardImage | undefined): boolean {
  return Boolean(img?.info?.ok && (img.info.width ?? 0) > 0 && (img.info.height ?? 0) > 0)
}

function render(p: Preview): string {
  const domain = displayHost(p)
  const title = meta(p, 'og:title', 'title') ?? domain
  const img = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')
  const large = hasImage(img)
  const finalUrl = p.page.finalUrl
  const icon = favicon(p)

  const card = large
    ? html`
        <div class="im-card im-card--large">
          <div class="im-card__image"><img src="${img?.url}" alt="" loading="lazy" /></div>
          <div class="im-card__footer">
            <div class="im-card__title">${title}</div>
            <div class="im-card__domain">${domain}</div>
          </div>
        </div>
      `
    : html`
        <div class="im-card im-card--compact">
          <div class="im-card__icon">
            ${chainIcon}
            ${icon ? html`<img src="${icon}" alt="" loading="lazy" />` : null}
          </div>
          <div class="im-card__footer im-card__footer--compact">
            <div class="im-card__title">${title}</div>
            <div class="im-card__domain">${domain}</div>
          </div>
        </div>
      `

  return html`
    <div class="im-phone">
      <div class="im-navbar">
        <span class="im-navbar__back">${icons.navBack}</span>
        <div class="im-navbar__center">
          <div class="im-navbar__avatar">${author.initials}</div>
          <div class="im-navbar__name">${author.name}</div>
        </div>
        <span class="im-navbar__icon">${icons.navVideo}</span>
      </div>
      <div class="im-chat">
        <div class="im-bubble im-bubble--in">Check this out</div>
        <a class="im-link" href="${finalUrl}" target="_blank" rel="noopener noreferrer">${card}</a>
        <div class="im-delivered">Delivered</div>
      </div>
    </div>
  `.toString()
}

export const imessage: Platform = {
  id: 'imessage',
  name: 'iMessage',
  width: 390,
  render,
}
