import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './x.css'

const viewsIcon = raw(
  '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 14h3V8H2zm6.5 0h3V4h-3zm6.5 0h3v-7h-3z"/></svg>',
)

type CardVariant = 'large' | 'small' | 'text'

function cardVariant(img: CardImage | undefined, requestedCard: string | undefined): CardVariant {
  if (!isAtLeast(img, 1, 1)) return 'text'
  const large = isAtLeast(img, 300, 157)
  if (requestedCard === 'summary') return large || isAtLeast(img, 144, 144) ? 'small' : 'text'
  return large ? 'large' : isAtLeast(img, 144, 144) ? 'small' : 'text'
}

function linkCard(p: Preview): string {
  const title = meta(p, 'twitter:title', 'og:title', 'title')
  const description = meta(p, 'twitter:description', 'og:description', 'description')
  const img = image(
    p,
    'twitter:image',
    'twitter:image:src',
    'og:image',
    'og:image:url',
    'og:image:secure_url',
  )
  const requestedCard = meta(p, 'twitter:card')
  const variant = cardVariant(img, requestedCard)
  const domain = displayHost(p)
  const cardTitle = title ?? domain

  if (variant === 'large') {
    return html`
      <div class="x-card x-card--large">
        <div class="x-card__image">
          <img src="${img?.url}" alt="" loading="lazy" />
          <span class="x-card__pill">${domain}</span>
        </div>
      </div>
    `.toString()
  }

  if (variant === 'small') {
    return html`
      <div class="x-card x-card--small">
        <div class="x-card__thumb">
          <img src="${img?.url}" alt="" loading="lazy" />
        </div>
        <div class="x-card__body">
          <div class="x-card__domain">${domain}</div>
          <div class="x-card__title">${cardTitle}</div>
          ${description ? html`<div class="x-card__desc">${description}</div>` : null}
        </div>
      </div>
    `.toString()
  }

  return html`
    <div class="x-card x-card--text">
      <div class="x-card__body">
        <div class="x-card__domain">${domain}</div>
        <div class="x-card__title">${cardTitle}</div>
        ${description ? html`<div class="x-card__desc">${description}</div>` : null}
      </div>
    </div>
  `.toString()
}

function render(p: Preview): string {
  const finalUrl = p.page.finalUrl

  return html`
    <div class="x-post">
      <div class="x-post__header">
        <div class="x-post__avatar">${author.initials}</div>
        <div class="x-post__meta">
          <span class="x-post__name">${author.name}</span>
          <span class="x-post__handle">@${author.handle} · 2h</span>
        </div>
        <div class="x-post__more">${icons.moreDots}</div>
      </div>
      <div class="x-post__text">
        Check this out <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
      </div>
      ${raw(linkCard(p))}
      <div class="x-post__actions">
        <span class="x-post__action">${icons.reply}<span>24</span></span>
        <span class="x-post__action">${icons.repost}<span>8</span></span>
        <span class="x-post__action">${icons.heart}<span>128</span></span>
        <span class="x-post__action">${viewsIcon}<span>12.4K</span></span>
        <span class="x-post__action x-post__action--end">${icons.bookmark}</span>
        <span class="x-post__action x-post__action--end">${icons.share}</span>
      </div>
    </div>
  `.toString()
}

export const x: Platform = {
  id: 'x',
  name: 'X',
  width: 598,
  render,
}
