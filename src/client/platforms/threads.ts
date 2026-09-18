import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './threads.css'

const heartIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 17.3 8.6 16C4 11.8 1 9.1 1 5.8 1 3.1 3.1 1 5.8 1c1.5 0 3 .7 3.9 1.9C10.6 1.7 12.1 1 13.6 1 16.3 1 18.4 3.1 18.4 5.8c0 3.3-3 6-7.6 10.2z" stroke-linejoin="round"/></svg>',
)
const commentIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H8l-4 4v-4H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke-linejoin="round"/></svg>',
)
const repostIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 6h7a3 3 0 0 1 3 3v2M15 14H8a3 3 0 0 1-3-3V9M7 3 5 6l2 3M13 17l2-3-2-3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
)
const shareIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M17 3 2 9l6 2 2 6zM17 3 10 11" stroke-linecap="round" stroke-linejoin="round"/></svg>',
)

function linkCard(p: Preview): string {
  const title = meta(p, 'og:title', 'title')
  const domain = displayHost(p)
  const img = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')
  const hasImage = isAtLeast(img, 1, 1)
  const cardTitle = title ?? domain

  const body = html`
    <div class="th-card__body">
      <div class="th-card__title">${cardTitle}</div>
      <div class="th-card__domain">${domain}</div>
    </div>
  `

  if (!hasImage) {
    return html`<div class="th-card th-card--text">${body}</div>`.toString()
  }

  return html`
    <div class="th-card">
      <div class="th-card__image">
        <img src="${img?.url}" alt="" loading="lazy" />
      </div>
      ${body}
    </div>
  `.toString()
}

function render(p: Preview): string {
  const finalUrl = p.page.finalUrl

  return html`
    <div class="th-post">
      <div class="th-post__avatar">${author.initials}</div>
      <div class="th-post__body">
        <div class="th-post__header">
          <span class="th-post__name">${author.handle}</span>
          <span class="th-post__time">2h</span>
          <span class="th-post__more">${icons.moreDots}</span>
        </div>
        <div class="th-post__text">
          Check this out <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
        </div>
        ${raw(linkCard(p))}
        <div class="th-post__actions">
          <span class="th-post__action">${heartIcon}<span>128</span></span>
          <span class="th-post__action">${commentIcon}<span>24</span></span>
          <span class="th-post__action">${repostIcon}<span>8</span></span>
          <span class="th-post__action">${shareIcon}</span>
        </div>
      </div>
    </div>
  `.toString()
}

export const threads: Platform = {
  id: 'threads',
  name: 'Threads',
  width: 470,
  render,
}
