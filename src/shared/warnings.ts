import { absoluteUrl } from './meta'
import type { ImageInfo, PageMeta, PlatformId, Warning } from './types'
import { PLATFORM_IDS } from './types'

type WarningRule = (page: PageMeta, images: Record<string, ImageInfo>) => Warning[]

const platforms = {
  facebook: ['facebook'],
  facebookSlackDiscord: ['facebook', 'slack', 'discord'],
  x: ['x'],
  xLinkedinSlack: ['x', 'linkedin', 'slack'],
  whatsapp: ['whatsapp'],
} as const satisfies Record<string, PlatformId[]>

function firstTag(page: PageMeta, key: string): string | undefined {
  return page.tags.find((tag) => tag.key === key && tag.value.trim())?.value.trim()
}

function missingTag(
  key: string,
  level: Warning['level'],
  message: string,
  affected?: PlatformId[],
): WarningRule {
  return (page) =>
    firstTag(page, key)
      ? []
      : [
          {
            level,
            code: `missing-${key.replaceAll(':', '-')}`,
            message,
            ...(affected ? { platforms: affected } : {}),
          },
        ]
}

function imageEntries(
  page: PageMeta,
  images: Record<string, ImageInfo>,
): Array<{ key: string; raw: string; info?: ImageInfo }> {
  return page.tags
    .filter(
      (tag) =>
        [
          'og:image',
          'og:image:secure_url',
          'og:image:url',
          'twitter:image',
          'twitter:image:src',
        ].includes(tag.key) && tag.value.trim(),
    )
    .map((tag) => ({
      key: tag.key,
      raw: tag.value.trim(),
      info: absoluteUrl(tag.value, page.finalUrl)
        ? images[absoluteUrl(tag.value, page.finalUrl) ?? '']
        : undefined,
    }))
}

const pageRules: readonly WarningRule[] = [
  (page) =>
    page.status >= 200 && page.status < 300
      ? []
      : [
          {
            level: 'error',
            code: 'page-http-status',
            message: `The page returned HTTP ${page.status}; make the shared URL return a 2xx status.`,
          },
        ],
  missingTag('og:title', 'warning', 'Missing og:title; add it so crawlers have a share title.'),
  missingTag(
    'og:description',
    'warning',
    'Missing og:description; add it for a share description.',
  ),
  missingTag('og:image', 'error', 'Missing og:image; add an absolute social preview image URL.'),
  missingTag('og:url', 'warning', 'Missing og:url; add the canonical shared URL.'),
  missingTag(
    'twitter:card',
    'warning',
    'Missing twitter:card; add summary or summary_large_image.',
    platforms.x,
  ),
  missingTag(
    'og:site_name',
    'info',
    'Missing og:site_name; add your site name.',
    platforms.facebookSlackDiscord,
  ),
  missingTag('og:image:alt', 'info', 'Missing og:image:alt; add accessible image alt text.'),
  missingTag(
    'twitter:image:alt',
    'info',
    'Missing twitter:image:alt; add accessible image alt text.',
    platforms.x,
  ),
  (page) => {
    const title = firstTag(page, 'og:title')
    return title && title.length > 60
      ? [
          {
            level: 'info',
            code: 'og-title-long',
            message: 'og:title is longer than 60 characters and will be truncated.',
          },
        ]
      : []
  },
  (page) => {
    const description = firstTag(page, 'og:description')
    return description && description.length > 160
      ? [
          {
            level: 'info',
            code: 'og-description-long',
            message: 'og:description is longer than 160 characters and will be truncated.',
          },
        ]
      : []
  },
  (page) => {
    const card = firstTag(page, 'twitter:card')
    return card && !['summary', 'summary_large_image', 'app', 'player'].includes(card.toLowerCase())
      ? [
          {
            level: 'warning',
            code: 'invalid-twitter-card',
            message:
              'twitter:card has an unsupported value; use summary, summary_large_image, app, or player.',
            platforms: platforms.x,
          },
        ]
      : []
  },
  (page) => {
    const ogUrl = firstTag(page, 'og:url')
    const canonical = page.links.find((link) => link.rel === 'canonical')?.href
    const comparable = (value: string) => value.replace(/\/$/, '')
    if (
      !ogUrl ||
      (canonical &&
        comparable(ogUrl) === comparable(absoluteUrl(canonical, page.finalUrl) ?? canonical))
    )
      return []
    return comparable(ogUrl) === comparable(page.finalUrl)
      ? []
      : [
          {
            level: 'warning',
            code: 'og-url-mismatch',
            message: 'og:url does not match the final URL; update it to the canonical shared URL.',
          },
        ]
  },
  (page) =>
    page.redirects.length
      ? [
          {
            level: 'info',
            code: 'redirect-chain',
            message: `The crawler followed ${page.redirects.length} redirect${page.redirects.length === 1 ? '' : 's'}; link directly to the final URL where possible.`,
          },
        ]
      : [],
  (page) => {
    const width = firstTag(page, 'og:image:width')
    const height = firstTag(page, 'og:image:height')
    return firstTag(page, 'og:image') && (!width || !height)
      ? [
          {
            level: 'info',
            code: 'missing-og-image-dimensions',
            message:
              'Missing og:image:width or og:image:height; Facebook can render the first share without an image until its cache updates.',
            platforms: platforms.facebook,
          },
        ]
      : []
  },
]

const imageRules: readonly WarningRule[] = [
  (page, images) =>
    imageEntries(page, images)
      .filter(({ raw }) => !/^https?:\/\//i.test(raw))
      .map(({ key }) => ({
        level: 'warning',
        code: 'relative-image-url',
        message: `${key} is relative; crawlers may reject relative image URLs. Use an absolute https URL.`,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(({ raw }) => /^http:\/\//i.test(raw))
      .map(({ key }) => ({
        level: 'warning',
        code: 'insecure-image-url',
        message: `${key} is served over plain http; use https.`,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(
        ({ info }) => info && (!info.ok || !info.contentType?.toLowerCase().startsWith('image/')),
      )
      .map(({ key, info }) => ({
        level: 'error',
        code: 'image-fetch-failed',
        message: `${key} could not be fetched as an image${info?.error ? `: ${info.error}` : '.'}`,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(({ info }) => info?.ok && ((info.width ?? 0) < 200 || (info.height ?? 0) < 200))
      .map(({ key }) => ({
        level: 'error',
        code: 'image-too-small-facebook',
        message: `${key} is smaller than 200×200; Facebook requires at least 200×200.`,
        platforms: platforms.facebook,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(
        ({ info }) =>
          info?.ok &&
          (info.width ?? 0) >= 200 &&
          (info.height ?? 0) >= 200 &&
          ((info.width ?? 0) < 600 || (info.height ?? 0) < 315),
      )
      .map(({ key }) => ({
        level: 'warning',
        code: 'image-small-thumbnail',
        message: `${key} is smaller than 600×315; Facebook and LinkedIn may show a small thumbnail.`,
        platforms: ['facebook', 'linkedin'],
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(({ info }) => info?.ok && ((info.width ?? 0) < 300 || (info.height ?? 0) < 157))
      .map(({ key }) => ({
        level: 'warning',
        code: 'image-small-x',
        message: `${key} is smaller than 300×157; X falls back to a small card or no large card.`,
        platforms: platforms.x,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(({ info }) => info?.ok && (info.bytes ?? 0) > 5 * 1024 * 1024)
      .map(({ key }) => ({
        level: 'warning',
        code: 'image-large-file',
        message: `${key} exceeds 5 MB; reduce the file size.`,
        platforms: platforms.xLinkedinSlack,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(({ info }) => info?.ok && (info.bytes ?? 0) > 8 * 1024 * 1024)
      .map(({ key }) => ({
        level: 'error',
        code: 'image-too-large-facebook',
        message: `${key} exceeds Facebook's 8 MB image limit.`,
        platforms: platforms.facebook,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(({ info }) => info?.ok && (info.bytes ?? 0) > 300 * 1024)
      .map(({ key }) => ({
        level: 'info',
        code: 'image-large-whatsapp',
        message: `${key} exceeds 300 KB; WhatsApp may skip the preview.`,
        platforms: platforms.whatsapp,
      })),
  (page, images) =>
    imageEntries(page, images)
      .filter(
        ({ info }) =>
          info?.ok &&
          info.width &&
          info.height &&
          (info.width / info.height < 1.6 || info.width / info.height > 2.2),
      )
      .map(({ key }) => ({
        level: 'info',
        code: 'image-aspect-ratio',
        message: `${key} is far from 1.91:1 and will be cropped.`,
      })),
]

export function computeWarnings(page: PageMeta, images: Record<string, ImageInfo>): Warning[] {
  return [...pageRules, ...imageRules].flatMap((rule) => rule(page, images))
}

export { PLATFORM_IDS }
