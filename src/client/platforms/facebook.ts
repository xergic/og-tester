import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { CardImage, Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html } from '../html'
import { icons } from '../icons'
import './facebook.css'

function linkCard(p: Preview, title: string | undefined, description: string | undefined) {
  const host = displayHost(p).toUpperCase()
  const img: CardImage | undefined = image(p, 'og:image', 'og:image:url', 'og:image:secure_url')
  const large = isAtLeast(img, 600, 315)
  const small = !large && isAtLeast(img, 200, 200)
  const variant = large ? 'large' : small ? 'small' : 'text'
  const cardTitle = title ?? host

  const body = html`
    <div class="fb-linkcard__body">
      <div class="fb-linkcard__host">${host}</div>
      <div class="fb-linkcard__title">${cardTitle}</div>
      ${description ? html`<div class="fb-linkcard__desc">${description}</div>` : null}
    </div>
  `

  if (variant === 'text') {
    return html`<div class="fb-linkcard fb-linkcard--text">${body}</div>`
  }

  const figure = html`
    <div class="fb-linkcard__image">
      <img src="${img?.url}" alt="" loading="lazy" />
    </div>
  `

  return html`
    <div class="fb-linkcard fb-linkcard--${variant}">
      ${figure}
      ${body}
    </div>
  `
}

function render(p: Preview): string {
  const title = meta(p, 'og:title', 'title')
  const description = meta(p, 'og:description', 'description')
  const finalUrl = p.page.finalUrl

  return html`
    <div class="fb-post">
      <div class="fb-post__header">
        <div class="fb-post__avatar">${author.initials}</div>
        <div class="fb-post__meta">
          <div class="fb-post__name">${author.name}</div>
          <div class="fb-post__sub">
            <span>2h</span>
            <span class="fb-post__globe">${icons.globe}</span>
          </div>
        </div>
        <div class="fb-post__more">${icons.moreDots}</div>
      </div>
      <div class="fb-post__text">
        Check this out <a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalUrl}</a>
      </div>
      ${linkCard(p, title, description)}
      <div class="fb-post__stats">
        <div class="fb-post__reactions">
          <span class="fb-post__reaction fb-post__reaction--like">${icons.like}</span>
          <span class="fb-post__reaction fb-post__reaction--heart">${icons.heart}</span>
          <span class="fb-post__reaction-count">128</span>
        </div>
        <div class="fb-post__counts">
          <span>24 comments</span>
          <span>3 shares</span>
        </div>
      </div>
      <div class="fb-post__actions">
        <button type="button" class="fb-post__action">${icons.like} Like</button>
        <button type="button" class="fb-post__action">${icons.comment} Comment</button>
        <button type="button" class="fb-post__action">${icons.share} Share</button>
      </div>
    </div>
  `.toString()
}

export const facebook: Platform = {
  id: 'facebook',
  name: 'Facebook',
  width: 540,
  render,
}
