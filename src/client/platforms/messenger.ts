import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import './messenger.css'

const icons = {
  back: raw(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12.5 4 6 10l6.5 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
  video: raw(
    '<svg viewBox="0 0 24 20" fill="currentColor"><path d="M1 4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2zM16 9l6-4v14l-6-4z"/></svg>',
  ),
  phone: raw(
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M4 2a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2.6a1 1 0 0 0-.8-1L15 13a1 1 0 0 0-1 .3l-1.3 1.6a12 12 0 0 1-6.6-6.6L7.7 7A1 1 0 0 0 8 6L6.6 2.8a1 1 0 0 0-1-.8z"/></svg>',
  ),
}

type Variant = 'large' | 'small' | 'text'

function sizeVariant(img: CardImage | undefined): Variant {
  if (isAtLeast(img, 300, 157)) return 'large'
  if (isAtLeast(img, 1, 1)) return 'small'
  return 'text'
}

function render(p: Preview): string {
  const domain = displayHost(p)
  const title = meta(p, 'og:title', 'title') ?? domain
  const description = meta(p, 'og:description', 'description')
  const img = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')
  const variant = sizeVariant(img)
  const finalUrl = p.page.finalUrl

  const body = html`
    <div class="ms-card__body">
      <div class="ms-card__domain">${domain}</div>
      <div class="ms-card__title">${title}</div>
      ${
        variant !== 'text' && description
          ? html`<div class="ms-card__desc">${description}</div>`
          : null
      }
    </div>
  `

  const card =
    variant === 'text'
      ? html`<div class="ms-card ms-card--text">${body}</div>`
      : html`
          <div class="ms-card ms-card--${variant}">
            <div class="ms-card__image"><img src="${img?.url}" alt="" loading="lazy" /></div>
            ${body}
          </div>
        `

  return html`
    <div class="ms-phone">
      <div class="ms-navbar">
        <span class="ms-navbar__back">${icons.back}</span>
        <div class="ms-navbar__avatar">${author.initials}</div>
        <div class="ms-navbar__meta">
          <div class="ms-navbar__name">${author.name}</div>
          <div class="ms-navbar__status">Active now</div>
        </div>
        <span class="ms-navbar__icon">${icons.video}</span>
        <span class="ms-navbar__icon">${icons.phone}</span>
      </div>
      <div class="ms-chat">
        <div class="ms-row ms-row--in">
          <div class="ms-avatar ms-avatar--small">${author.initials}</div>
          <div class="ms-bubble ms-bubble--in">Check this out</div>
        </div>
        <div class="ms-row ms-row--out">
          <div class="ms-bubble ms-bubble--out">
            <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
          </div>
        </div>
        <div class="ms-row ms-row--out">
          <a class="ms-card-link" href="${finalUrl}" target="_blank" rel="noopener noreferrer">${card}</a>
        </div>
        <div class="ms-seen">
          <div class="ms-avatar ms-avatar--seen">${author.initials}</div>
        </div>
      </div>
    </div>
  `.toString()
}

export const messenger: Platform = {
  id: 'messenger',
  name: 'Messenger',
  width: 390,
  render,
}
