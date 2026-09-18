import { displayHost, favicon, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html } from '../html'
import './slack.css'

function unfurl(p: Preview) {
  const title = meta(p, 'og:title', 'twitter:title', 'title')
  const description = meta(p, 'og:description', 'twitter:description', 'description')
  const site = meta(p, 'og:site_name') ?? displayHost(p)
  const img: CardImage | undefined = image(
    p,
    'og:image',
    'og:image:url',
    'og:image:secure_url',
    'twitter:image',
  )
  const large = isAtLeast(img, 600, 315)
  const small = !large && isAtLeast(img, 200, 200)
  const variant = large ? 'large' : small ? 'small' : 'text'

  const media =
    large || small
      ? html`<div class="sk-unfurl__image"><img src="${img?.url}" alt="" loading="lazy" /></div>`
      : null

  return html`
    <div class="sk-unfurl sk-unfurl--${variant}">
      <div class="sk-unfurl__body">
        <div class="sk-unfurl__site">
          <img
            class="sk-unfurl__favicon"
            src="${favicon(p)}"
            alt=""
            onerror="this.style.visibility='hidden'"
          />
          <span>${site}</span>
        </div>
        ${
          title
            ? html`<a
                class="sk-unfurl__title"
                href="${p.page.finalUrl}"
                target="_blank"
                rel="noopener noreferrer"
                >${title}</a
              >`
            : null
        }
        ${description ? html`<div class="sk-unfurl__desc">${description}</div>` : null}
      </div>
      ${media}
    </div>
  `
}

function render(p: Preview): string {
  const finalUrl = p.page.finalUrl

  return html`
    <div class="sk-message">
      <div class="sk-message__avatar">${author.initials}</div>
      <div class="sk-message__main">
        <div class="sk-message__header">
          <span class="sk-message__name">${author.name}</span>
          <span class="sk-message__time">2:41 PM</span>
        </div>
        <div class="sk-message__text">
          Check this out:
          <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
        </div>
        ${unfurl(p)}
      </div>
    </div>
  `.toString()
}

export const slack: Platform = {
  id: 'slack',
  name: 'Slack',
  width: 400,
  render,
}
