import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html } from '../html'
import { icons } from '../icons'
import './linkedin.css'

const HEADLINE = 'Software Engineer · sharing things worth a look'

function linkCard(p: Preview, title: string | undefined) {
  const domain = displayHost(p)
  const img: CardImage | undefined = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')
  const hasImage = isAtLeast(img, 200, 110)
  const large = isAtLeast(img, 600, 315)
  const cardTitle = title ?? domain

  const body = html`
    <div class="li-card__body">
      <div class="li-card__title">${cardTitle}</div>
      <div class="li-card__domain">${domain}</div>
    </div>
  `

  if (!hasImage) {
    return html`<div class="li-card li-card--text">${body}</div>`
  }

  if (large) {
    return html`
      <div class="li-card li-card--large">
        <div class="li-card__image"><img src="${img?.url}" alt="" loading="lazy" /></div>
        ${body}
      </div>
    `
  }

  return html`
    <div class="li-card li-card--compact">
      <div class="li-card__thumb"><img src="${img?.url}" alt="" loading="lazy" /></div>
      ${body}
    </div>
  `
}

function render(p: Preview): string {
  const title = meta(p, 'og:title', 'title')
  const finalUrl = p.page.finalUrl

  return html`
    <div class="li-post">
      <div class="li-post__header">
        <div class="li-post__avatar">${author.initials}</div>
        <div class="li-post__meta">
          <div class="li-post__name">${author.name} <span class="li-post__degree">· 1st</span></div>
          <div class="li-post__headline">${HEADLINE}</div>
          <div class="li-post__sub">
            <span>2h</span>
            <span class="li-post__dot">·</span>
            <span class="li-post__globe">${icons.globe}</span>
          </div>
        </div>
        <div class="li-post__more">${icons.moreDots}</div>
      </div>
      <div class="li-post__text">
        Worth a look: <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
      </div>
      ${linkCard(p, title)}
      <div class="li-post__stats">
        <div class="li-post__reactions">
          <span class="li-post__reaction li-post__reaction--like">${icons.like}</span>
          <span class="li-post__reaction li-post__reaction--heart">${icons.heart}</span>
          <span class="li-post__reaction-count">86</span>
        </div>
        <div class="li-post__counts">
          <span>14 comments</span>
          <span>6 reposts</span>
        </div>
      </div>
      <div class="li-post__actions">
        <button type="button" class="li-post__action">${icons.like} Like</button>
        <button type="button" class="li-post__action">${icons.comment} Comment</button>
        <button type="button" class="li-post__action">${icons.repost} Repost</button>
        <button type="button" class="li-post__action">${icons.send} Send</button>
      </div>
    </div>
  `.toString()
}

export const linkedin: Platform = {
  id: 'linkedin',
  name: 'LinkedIn',
  width: 584,
  render,
}
