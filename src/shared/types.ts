export type Theme = 'light' | 'dark'

/** Key is lowercased `property` or `name` (e.g. `og:title`, `twitter:card`, `description`). Document order, duplicates kept. */
export interface MetaTag {
  key: string
  value: string
}

/** `href` is raw, as written in the page. */
export interface LinkTag {
  rel: string
  href: string
  sizes?: string
}

export interface PageMeta {
  requestedUrl: string
  finalUrl: string
  status: number
  redirects: string[]
  title?: string
  tags: MetaTag[]
  links: LinkTag[]
}

export interface ImageInfo {
  /** Absolute URL. */
  url: string
  ok: boolean
  status?: number
  contentType?: string
  bytes?: number
  width?: number
  height?: number
  error?: string
}

export type WarningLevel = 'error' | 'warning' | 'info'

export interface Warning {
  level: WarningLevel
  code: string
  message: string
  /** Platform ids affected, omitted when it applies to all. */
  platforms?: string[]
}

/** Response of `GET /api/preview?url=`. */
export interface Preview {
  page: PageMeta
  /** Keyed by absolute image URL. */
  images: Record<string, ImageInfo>
  warnings: Warning[]
}

export interface PreviewError {
  error: string
}

/** Resolved image for a card. `info` is missing only when the server did not probe it. */
export interface CardImage {
  url: string
  info?: ImageInfo
}

export interface Platform {
  id: string
  name: string
  /** Frame width in CSS px, matching the real feed or chat column. */
  width: number
  /** Returns HTML. Theme is applied by the shell via `data-theme="light|dark"` on the frame. */
  render(p: Preview): string
}
