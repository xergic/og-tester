import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './bluesky.css'

function linkCard(p: Preview): string {
  const title = meta(p, 'og:title', 'twitter:title', 'title')
  const description = meta(p, 'og:description', 'twitter:description', 'description')
  const domain = displayHost(p)
  const img = image(p, 'og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image')
  const hasImage = isAtLeast(img, 1, 1)
  const finalUrl = p.page.finalUrl
  const cardTitle = title ?? finalUrl

  return html`
    <a class="bs-card" href="${finalUrl}" target="_blank" rel="noopener noreferrer">
      ${
        hasImage
          ? html`<div class="bs-card__image"><img src="${img?.url}" alt="" loading="lazy" /></div>`
          : null
      }
      <div class="bs-card__content${hasImage ? ' bs-card__content--bordered' : ''}">
        <div class="bs-card__text">
          <div class="bs-card__title">${cardTitle}</div>
          ${description ? html`<div class="bs-card__desc">${description}</div>` : null}
        </div>
        <div class="bs-card__domain-wrap">
          <div class="bs-card__divider"></div>
          <div class="bs-card__domain-row">
            <span class="bs-card__globe">${icons.globe}</span>
            <span class="bs-card__domain">${domain}</span>
          </div>
        </div>
      </div>
    </a>
  `.toString()
}

function render(p: Preview): string {
  return html`
    <div class="bs-post">
      <div class="bs-post__avatar">${author.initials}</div>
      <div class="bs-post__body">
        <div class="bs-post__header">
          <span class="bs-post__name">${author.name}</span>
          <span class="bs-post__handle">@${author.handle}.bsky.social</span>
          <span class="bs-post__dot">·</span>
          <span class="bs-post__time">2h</span>
        </div>
        <div class="bs-post__text">Check this out</div>
        ${raw(linkCard(p))}
        <div class="bs-post__actions">
          <span class="bs-post__action">${icons.reply}<span>4</span></span>
          <span class="bs-post__action">${icons.repost}<span>12</span></span>
          <span class="bs-post__action">${icons.heart}<span>96</span></span>
          <span class="bs-post__action">${icons.moreDots}</span>
        </div>
      </div>
    </div>
  `.toString()
}

export const bluesky: Platform = {
  id: 'bluesky',
  name: 'Bluesky',
  width: 600,
  render,
}
