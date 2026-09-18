import { displayHost, image, isAtLeast, meta } from '../../shared/meta'
import type { Platform, Preview } from '../../shared/types'
import { author } from '../author'
import { html, raw } from '../html'
import { icons } from '../icons'
import './mastodon.css'

const fileIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 2h7l3 3v13H5z" stroke-linejoin="round"/><path d="M12 2v3h3M7.5 10h5M7.5 13h5M7.5 7h2" stroke-linecap="round"/></svg>',
)
const starIcon = raw(
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2.5l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.4l-4.7 2.55.9-5.23-3.8-3.7 5.25-.76z" stroke-linejoin="round" stroke-linecap="round"/></svg>',
)

function linkCard(p: Preview): string {
  const title = meta(p, 'og:title', 'twitter:title', 'title')
  const description = meta(p, 'og:description', 'twitter:description', 'description')
  const domain = displayHost(p)
  const img = image(p, 'og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image')
  const hasImage = isAtLeast(img, 1, 1)
  const landscape = hasImage && (img?.info?.width ?? 0) > (img?.info?.height ?? 0)
  const cardTitle = title ?? domain
  const ratio = img?.info?.width && img.info.height ? img.info.width / img.info.height : 1.91

  const thumb = hasImage
    ? html`<img class="md-card__image-img" src="${img?.url}" alt="" loading="lazy" />`
    : html`<span class="md-card__image-icon">${fileIcon}</span>`

  return html`
    <a class="md-card${landscape ? ' md-card--expanded' : ''}" href="${p.page.finalUrl}" target="_blank" rel="noopener noreferrer">
      <div class="md-card__image" style="${landscape ? `aspect-ratio:${ratio}` : ''}">${thumb}</div>
      <div class="md-card__content">
        <span class="md-card__host">${domain}</span>
        <strong class="md-card__title">${cardTitle}</strong>
        ${description ? html`<span class="md-card__description">${description}</span>` : null}
      </div>
    </a>
  `.toString()
}

function render(p: Preview): string {
  return html`
    <div class="md-status">
      <div class="md-status__avatar">${author.initials}</div>
      <div class="md-status__body">
        <div class="md-status__name">
          ${author.name}
          <span class="md-status__dot">&bull;</span>
          <span class="md-status__time">2h</span>
        </div>
        <div class="md-status__handle">@${author.handle}@mastodon.social</div>
        <div class="md-status__text">Check this out</div>
        ${raw(linkCard(p))}
        <div class="md-status__actions">
          <span class="md-status__action">${icons.reply}</span>
          <span class="md-status__action">${icons.repost}</span>
          <span class="md-status__action">${starIcon}</span>
          <span class="md-status__action">${icons.bookmark}</span>
          <span class="md-status__action">${icons.moreDots}</span>
        </div>
      </div>
    </div>
  `.toString()
}

export const mastodon: Platform = {
  id: 'mastodon',
  name: 'Mastodon',
  width: 600,
  render,
}
