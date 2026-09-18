import { image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import './discord.css'

const COLOR_RE = /^#[0-9a-fA-F]{3,8}$|^rgba?\([\d.,%\s]+\)$/

function sanitizeColor(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed && COLOR_RE.test(trimmed) ? trimmed : undefined
}

function embed(p: Preview) {
  const title = meta(p, 'og:title', 'twitter:title', 'title')
  const description = meta(p, 'og:description', 'twitter:description', 'description')
  const site = meta(p, 'og:site_name')
  const accent = sanitizeColor(meta(p, 'theme-color'))
  const accentAttr = accent ? raw(` style="--dc-accent: ${accent}"`) : ''
  const img: CardImage | undefined = image(
    p,
    'og:image',
    'og:image:url',
    'og:image:secure_url',
    'twitter:image',
  )
  const cardType = meta(p, 'twitter:card')
  const large = cardType !== 'summary' && isAtLeast(img, 600, 315)
  const thumb = !large && isAtLeast(img, 80, 80)

  if (!title && !description && !large && !thumb) return null

  const largeImage = large
    ? html`<div class="dc-embed__image"><img src="${img?.url}" alt="" loading="lazy" /></div>`
    : null

  return html`
    <div class="dc-embed"${accentAttr}>
      <div class="dc-embed__row">
        <div class="dc-embed__content">
          ${site ? html`<div class="dc-embed__site">${site}</div>` : null}
          ${
            title
              ? html`<a
                  class="dc-embed__title"
                  href="${p.page.finalUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  >${title}</a
                >`
              : null
          }
          ${description ? html`<div class="dc-embed__desc">${description}</div>` : null}
          ${largeImage}
        </div>
        ${
          thumb
            ? html`<div class="dc-embed__thumb"><img src="${img?.url}" alt="" loading="lazy" /></div>`
            : null
        }
      </div>
    </div>
  `
}

function render(p: Preview): string {
  const finalUrl = p.page.finalUrl

  return html`
    <div class="dc-message">
      <div class="dc-message__avatar">${author.initials}</div>
      <div class="dc-message__main">
        <div class="dc-message__header">
          <span class="dc-message__name">${author.name}</span>
          <span class="dc-message__time">Today at 2:41 PM</span>
        </div>
        <div class="dc-message__text">
          Check this out
          <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
        </div>
        ${embed(p)}
      </div>
    </div>
  `.toString()
}

export const discord: Platform = {
  id: 'discord',
  name: 'Discord',
  width: 432,
  render,
}
