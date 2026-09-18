import { displayHost, image, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './whatsapp.css'

const checkDouble = raw(
  '<svg viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 5.5 4 8.5 9.7 1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 5.5 9 8.5 14.7 1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
)

type Variant = 'large' | 'small' | 'text'

function sizeVariant(img: CardImage | undefined): Variant {
  const w = img?.info?.width ?? 0
  const h = img?.info?.height ?? 0
  if (!img?.info?.ok || !w || !h) return 'text'
  if (w >= 300 && w / h <= 4) return 'large'
  if (w >= 100 && w < 300) return 'small'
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
        <span class="wa-navbar__back">${icons.navBack}</span>
        <div class="wa-navbar__avatar">${author.initials}</div>
        <div class="wa-navbar__name">${author.name}</div>
        <span class="wa-navbar__icon">${icons.navVideo}</span>
        <span class="wa-navbar__icon">${icons.navPhone}</span>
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
            <span class="wa-bubble__check">${checkDouble}</span>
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
