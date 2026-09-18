import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './threads.css'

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
          <span class="th-post__action">${icons.heartOutline}<span>128</span></span>
          <span class="th-post__action">${icons.commentOutline}<span>24</span></span>
          <span class="th-post__action">${icons.repostOutline}<span>8</span></span>
          <span class="th-post__action">${icons.shareOutline}</span>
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
