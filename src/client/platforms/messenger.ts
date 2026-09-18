import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html } from '../html'
import { icons } from '../icons'
import './messenger.css'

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
        <span class="ms-navbar__back">${icons.navBack}</span>
        <div class="ms-navbar__avatar">${author.initials}</div>
        <div class="ms-navbar__meta">
          <div class="ms-navbar__name">${author.name}</div>
          <div class="ms-navbar__status">Active now</div>
        </div>
        <span class="ms-navbar__icon">${icons.navVideo}</span>
        <span class="ms-navbar__icon">${icons.navPhone}</span>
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
