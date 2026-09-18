import { absoluteUrl, IMAGE_TAG_KEYS } from './meta'
import type { ImageInfo, PageMeta, PlatformId, Warning } from './types'
import { PLATFORM_IDS } from './types'

type ImageEntry = { key: string; raw: string; info?: ImageInfo }
type PageWarningRule = (page: PageMeta) => Warning[]
type ImageWarningRule = (entries: readonly ImageEntry[]) => Warning[]
type ImageConstraint = {
  code: string
  level: Warning['level']
  message: (entry: ImageEntry) => string
  platforms?: PlatformId[]
  applies: (page: PageMeta, entry: ImageEntry) => boolean
}
type ImageFamily = {
  keys: readonly string[]
  constraints: readonly ImageConstraint[]
}

const platforms = {
  facebook: ['facebook'],
  facebookSlackDiscord: ['facebook', 'slack', 'discord'],
  x: ['x'],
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
): PageWarningRule {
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
  return page.tags.flatMap((tag) => {
    const raw = tag.value.trim()
    if (!IMAGE_TAG_KEYS.some((key) => key === tag.key) || !raw) return []
    const url = absoluteUrl(raw, page.finalUrl)
    return [{ key: tag.key, raw, info: images[url ?? raw] }]
  })
}

function normalizedUrl(value: string, base: string): string | undefined {
  try {
    const url = new URL(absoluteUrl(value, base) ?? value)
    const protocol = url.protocol.toLowerCase()
    const hostname = url.hostname.toLowerCase()
    const port =
      (protocol === 'http:' && url.port === '80') || (protocol === 'https:' && url.port === '443')
        ? ''
        : url.port
    const pathname = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '')
    return `${protocol}//${hostname}${port ? `:${port}` : ''}${pathname}${url.search}${url.hash}`
  } catch {
    return undefined
  }
}

function resolvedImage(
  page: PageMeta,
  images: Record<string, ImageInfo>,
  keys: readonly string[],
): ImageEntry | undefined {
  for (const key of keys) {
    const raw = firstTag(page, key)
    if (!raw) continue
    const url = absoluteUrl(raw, page.finalUrl)
    return { key, raw, info: images[url ?? raw] }
  }
  return undefined
}

function hasDimensions(entry: ImageEntry): boolean {
  return Boolean(entry.info?.ok && entry.info.width && entry.info.height)
}

const pageRules: readonly PageWarningRule[] = [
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
  (page) =>
    ['og:image', 'og:image:url', 'og:image:secure_url'].some((key) => firstTag(page, key))
      ? []
      : [
          {
            level: 'error',
            code: 'missing-og-image',
            message: 'Missing og:image; add an absolute social preview image URL.',
          },
        ],
  missingTag('og:url', 'warning', 'Missing og:url; add the canonical shared URL.'),
  missingTag(
    'og:type',
    'warning',
    'Missing og:type; add the page type for Facebook.',
    platforms.facebook,
  ),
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
    if (!ogUrl) return []
    const comparableOgUrl = normalizedUrl(ogUrl, page.finalUrl)
    const expected = normalizedUrl(canonical ?? page.finalUrl, page.finalUrl)
    return comparableOgUrl && expected && comparableOgUrl === expected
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

const imageRules: readonly ImageWarningRule[] = [
  (entries) =>
    entries
      .filter(({ raw }) => !/^https?:\/\//i.test(raw))
      .map(({ key }) => ({
        level: 'warning',
        code: 'relative-image-url',
        message: `${key} is relative; crawlers may reject relative image URLs. Use an absolute https URL.`,
      })),
  (entries) =>
    entries
      .filter(({ raw }) => /^http:\/\//i.test(raw))
      .map(({ key }) => ({
        level: 'warning',
        code: 'insecure-image-url',
        message: `${key} is served over plain http; use https.`,
      })),
  (entries) =>
    entries
      .filter(
        ({ info }) => info && (!info.ok || !info.contentType?.toLowerCase().startsWith('image/')),
      )
      .map(({ key, info }) => ({
        level: 'error',
        code: 'image-fetch-failed',
        message: `${key} could not be fetched as an image${info?.error ? `: ${info.error}` : '.'}`,
      })),
]

const ogImageChain = ['og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image'] as const
const xImageChain = ['twitter:image', 'twitter:image:src', ...ogImageChain] as const
const nonXPlatforms = PLATFORM_IDS.filter((platform) => platform !== 'x')

const imageFamilies: readonly ImageFamily[] = [
  {
    keys: ogImageChain,
    constraints: [
      {
        level: 'error',
        code: 'image-too-small-facebook',
        message: ({ key }) => `${key} is smaller than 200×200; Facebook requires at least 200×200.`,
        platforms: platforms.facebook,
        applies: (_, entry) =>
          hasDimensions(entry) &&
          ((entry.info?.width ?? 0) < 200 || (entry.info?.height ?? 0) < 200),
      },
      {
        level: 'warning',
        code: 'image-small-thumbnail',
        message: ({ key }) =>
          `${key} is smaller than 600×315; Facebook and LinkedIn may show a small thumbnail.`,
        platforms: ['facebook', 'linkedin'],
        applies: (_, entry) =>
          hasDimensions(entry) &&
          (entry.info?.width ?? 0) >= 200 &&
          (entry.info?.height ?? 0) >= 200 &&
          ((entry.info?.width ?? 0) < 600 || (entry.info?.height ?? 0) < 315),
      },
      {
        level: 'warning',
        code: 'image-large-file',
        message: ({ key }) => `${key} exceeds 5 MB; reduce the file size.`,
        platforms: ['linkedin', 'slack'],
        applies: (_, entry) => entry.info?.ok === true && (entry.info.bytes ?? 0) > 5 * 1024 * 1024,
      },
      {
        level: 'error',
        code: 'image-too-large-facebook',
        message: ({ key }) => `${key} exceeds Facebook's 8 MB image limit.`,
        platforms: platforms.facebook,
        applies: (_, entry) => entry.info?.ok === true && (entry.info.bytes ?? 0) > 8 * 1024 * 1024,
      },
      {
        level: 'info',
        code: 'image-large-whatsapp',
        message: ({ key }) => `${key} exceeds 300 KB; WhatsApp may skip the preview.`,
        platforms: platforms.whatsapp,
        applies: (_, entry) => entry.info?.ok === true && (entry.info.bytes ?? 0) > 300 * 1024,
      },
      {
        level: 'info',
        code: 'image-aspect-ratio',
        message: ({ key }) => `${key} is far from 1.91:1 and will be cropped.`,
        platforms: nonXPlatforms,
        applies: (_, entry) =>
          hasDimensions(entry) &&
          ((entry.info?.width ?? 0) / (entry.info?.height ?? 1) < 1.6 ||
            (entry.info?.width ?? 0) / (entry.info?.height ?? 1) > 2.2),
      },
    ],
  },
  {
    keys: xImageChain,
    constraints: [
      {
        level: 'warning',
        code: 'image-small-x',
        message: ({ key }) =>
          `${key} is smaller than 300×157; X falls back to a small card or no large card.`,
        platforms: platforms.x,
        applies: (page, entry) =>
          firstTag(page, 'twitter:card')?.toLowerCase() === 'summary_large_image' &&
          hasDimensions(entry) &&
          ((entry.info?.width ?? 0) < 300 || (entry.info?.height ?? 0) < 157),
      },
      {
        level: 'warning',
        code: 'image-large-file',
        message: ({ key }) => `${key} exceeds 5 MB; reduce the file size.`,
        platforms: platforms.x,
        applies: (_, entry) => entry.info?.ok === true && (entry.info.bytes ?? 0) > 5 * 1024 * 1024,
      },
      {
        level: 'info',
        code: 'image-aspect-ratio',
        message: ({ key }) => `${key} is far from 1.91:1 and will be cropped.`,
        platforms: platforms.x,
        applies: (_, entry) =>
          hasDimensions(entry) &&
          ((entry.info?.width ?? 0) / (entry.info?.height ?? 1) < 1.6 ||
            (entry.info?.width ?? 0) / (entry.info?.height ?? 1) > 2.2),
      },
    ],
  },
]

export function computeWarnings(page: PageMeta, images: Record<string, ImageInfo>): Warning[] {
  const entries = imageEntries(page, images)
  return [
    ...pageRules.flatMap((rule) => rule(page)),
    ...imageRules.flatMap((rule) => rule(entries)),
    ...imageFamilies.flatMap((family) => {
      const entry = resolvedImage(page, images, family.keys)
      return entry
        ? family.constraints
            .filter((constraint) => constraint.applies(page, entry))
            .map((constraint) => ({
              level: constraint.level,
              code: constraint.code,
              message: constraint.message(entry),
              ...(constraint.platforms ? { platforms: constraint.platforms } : {}),
            }))
        : []
    }),
  ]
}

export { PLATFORM_IDS }
