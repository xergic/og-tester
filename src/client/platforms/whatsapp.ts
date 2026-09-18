import { displayHost, image, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import './whatsapp.css'

const icons = {
  back: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12.5 4 6 10l6.5 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
  video: raw(
    '<svg viewBox="0 0 24 20" fill="currentColor"><path d="M1 4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2zM16 9l6-4v14l-6-4z"/></svg>',
  ),
  phone: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M4 2a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2.6a1 1 0 0 0-.8-1L15 13a1 1 0 0 0-1 .3l-1.3 1.6a12 12 0 0 1-6.6-6.6L7.7 7A1 1 0 0 0 8 6L6.6 2.8a1 1 0 0 0-1-.8z"/></svg>',
  ),
  checkDouble: raw(
    '<svg viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 5.5 4 8.5 9.7 1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 5.5 9 8.5 14.7 1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
}

type Variant = 'large' | 'small' | 'text'

function sizeVariant(img: CardImage | undefined): Variant {
  const w = img?.info?.width ?? 0
  const h = img?.info?.height ?? 0
  if (!img?.info?.ok || !w || !h) return 'text'
  if (w >= 300 && w / h <= 4) return 'large'
  if (w >= 100) return 'small'
  return 'text'
}

function linkPreview(
  title: string,
  description: string | undefined,
  domain: string,
  img: CardImage | undefined,
  variant: Variant,
) {
  const body = html`
    <div class="wa-preview__body">
      <div class="wa-preview__title">${title}</div>
      ${variant !== 'text' && description ? html`<div class="wa-preview__desc">${description}</div>` : null}
      <div class="wa-preview__domain">${domain}</div>
    </div>
  `

  return html`
    <div class="wa-preview wa-preview--${variant}">
      ${
        variant === 'large'
          ? html`<div class="wa-preview__image"><img src="${img?.url}" alt="" loading="lazy" /></div>`
          : null
      }
      <div class="wa-preview__row">
        ${
          variant === 'small'
            ? html`<div class="wa-preview__thumb"><img src="${img?.url}" alt="" loading="lazy" /></div>`
            : null
        }
        ${body}
      </div>
    </div>
  `
}

function render(p: Preview): string {
  const domain = displayHost(p)
  const title = meta(p, 'og:title', 'title') ?? domain
  const description = meta(p, 'og:description', 'description')
  const img = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')
  const variant = sizeVariant(img)
  const finalUrl = p.page.finalUrl

  return html`
    <div class="wa-phone">
      <div class="wa-navbar">
        <span class="wa-navbar__back">${icons.back}</span>
        <div class="wa-navbar__avatar">${author.initials}</div>
        <div class="wa-navbar__name">${author.name}</div>
        <span class="wa-navbar__icon">${icons.video}</span>
        <span class="wa-navbar__icon">${icons.phone}</span>
      </div>
      <div class="wa-chat">
        <div class="wa-bubble wa-bubble--in">
          <div class="wa-bubble__text">Check this out 👀</div>
          <div class="wa-bubble__meta">10:41</div>
        </div>
        <div class="wa-bubble wa-bubble--out">
          ${linkPreview(title, description, domain, img, variant)}
          <div class="wa-bubble__text">
            <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
          </div>
          <div class="wa-bubble__meta">
            10:42
            <span class="wa-bubble__check">${icons.checkDouble}</span>
          </div>
        </div>
      </div>
    </div>
  `.toString()
}

export const whatsapp: Platform = {
  id: 'whatsapp',
  name: 'WhatsApp',
  width: 390,
  render,
}
