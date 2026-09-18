import type { CardImage, Preview } from './types'

/** Meta keys whose value is an image URL, in crawler preference order. */
export const IMAGE_TAG_KEYS = [
  'og:image',
  'og:image:secure_url',
  'og:image:url',
  'twitter:image',
  'twitter:image:src',
] as const

export function absoluteUrl(url: string, base: string): string | undefined {
  try {
    return new URL(url, base).href
  } catch {
    return undefined
  }
}

/** First non-empty value for the given keys. Key `title` falls back to the document `<title>`. */
export function meta(p: Preview, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value =
      key === 'title'
        ? p.page.title
        : p.page.tags.find((t) => t.key === key && t.value.trim())?.value
    if (value?.trim()) return value.trim()
  }
  return undefined
}

export function metaAll(p: Preview, key: string): string[] {
  return p.page.tags.filter((t) => t.key === key).map((t) => t.value)
}

export function image(p: Preview, ...keys: string[]): CardImage | undefined {
  const raw = meta(p, ...keys)
  const url = raw && absoluteUrl(raw, p.page.finalUrl)
  return url ? { url, info: p.images[url] } : undefined
}

/** Host of the shared page without `www.`, port kept (useful for localhost). */
export function host(p: Preview): string {
  return new URL(p.page.finalUrl).host.replace(/^www\./, '')
}

/** Host from `og:url` when present, else the final URL's host (both without `www.`). */
export function displayHost(p: Preview): string {
  const value = meta(p, 'og:url')
  if (!value) return host(p)
  const absolute = absoluteUrl(value, p.page.finalUrl)
  try {
    return new URL(absolute ?? value).host.replace(/^www\./, '')
  } catch {
    return host(p)
  }
}

export function favicon(p: Preview): string {
  const link =
    p.page.links.find((l) => l.rel === 'icon' || l.rel === 'shortcut icon') ??
    p.page.links.find((l) => l.rel === 'apple-touch-icon')
  return absoluteUrl(link?.href ?? '/favicon.ico', p.page.finalUrl) ?? ''
}

/** True when the image loaded and is at least `minWidth` × `minHeight`. */
export function isAtLeast(img: CardImage | undefined, minWidth: number, minHeight = 0): boolean {
  const w = img?.info?.width ?? 0
  const h = img?.info?.height ?? 0
  return Boolean(img?.info?.ok) && w >= minWidth && h >= minHeight
}
