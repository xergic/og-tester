import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { html } from '../html'
import './telegram.css'

function preview(p: Preview) {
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
  const ratio = img?.info?.width && img.info.height ? img.info.width / img.info.height : undefined
  const large = isAtLeast(img, 600, 315) && (ratio === undefined || ratio >= 1.2)
  const thumb = !large && isAtLeast(img, 60, 60)

  if (!title && !description && !large && !thumb) return null

  const largeImage = large
    ? html`<div class="tg-preview__image"><img src="${img?.url}" alt="" loading="lazy" /></div>`
    : null

  return html`
    <div class="tg-preview">
      <div class="tg-preview__row">
        <div class="tg-preview__bar"></div>
        <div class="tg-preview__body">
          <div class="tg-preview__site">${site}</div>
          ${title ? html`<div class="tg-preview__title">${title}</div>` : null}
          ${description ? html`<div class="tg-preview__desc">${description}</div>` : null}
        </div>
        ${
          thumb
            ? html`<div class="tg-preview__thumb"><img src="${img?.url}" alt="" loading="lazy" /></div>`
            : null
        }
      </div>
      ${largeImage}
    </div>
  `
}

function render(p: Preview): string {
  const finalUrl = p.page.finalUrl

  return html`
    <div class="tg-chat">
      <div class="tg-bubble">
        <div class="tg-bubble__text">
          Check this out
          <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
        </div>
        ${preview(p)}
        <div class="tg-bubble__meta">
          <span class="tg-bubble__time">14:41</span>
          <span class="tg-bubble__ticks">✓✓</span>
        </div>
      </div>
    </div>
  `.toString()
}

export const telegram: Platform = {
  id: 'telegram',
  name: 'Telegram',
  width: 320,
  render,
}
