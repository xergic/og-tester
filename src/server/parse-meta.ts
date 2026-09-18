import type { LinkTag, MetaTag, PageMeta } from '../shared/types'

export interface ParsedPageFields {
  requestedUrl: string
  finalUrl: string
  status: number
  redirects: string[]
}

const namedEntities: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: '\u00a0',
  quot: '"',
}

function isValidCodePoint(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 0x10ffff &&
    !(value >= 0xd800 && value <= 0xdfff)
  )
}

export function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const codePoint = Number.parseInt(entity.slice(2), 16)
      return isValidCodePoint(codePoint) ? String.fromCodePoint(codePoint) : match
    }
    if (entity.startsWith('#')) {
      const codePoint = Number.parseInt(entity.slice(1), 10)
      return isValidCodePoint(codePoint) ? String.fromCodePoint(codePoint) : match
    }
    return namedEntities[entity.toLowerCase()] ?? match
  })
}

export async function parseMetaHtml(html: string, fields: ParsedPageFields): Promise<PageMeta> {
  const tags: MetaTag[] = []
  const links: LinkTag[] = []
  let title = ''
  let inSvg = 0
  let foundTitle = false
  let captureTitle = false

  const rewriter = new HTMLRewriter()
    .on('svg', {
      element(element) {
        inSvg += 1
        element.onEndTag(() => {
          inSvg -= 1
        })
      },
    })
    .on('meta', {
      element(element) {
        const key = element.getAttribute('property') ?? element.getAttribute('name')
        const content = element.getAttribute('content')
        if (key !== null && content !== null) {
          tags.push({
            key: decodeHtmlEntities(key).toLowerCase(),
            value: decodeHtmlEntities(content),
          })
        }
      },
    })
    .on('title', {
      element(element) {
        captureTitle = !foundTitle && inSvg === 0
        if (captureTitle) {
          element.onEndTag(() => {
            foundTitle = true
            captureTitle = false
          })
        }
      },
      text(text) {
        if (captureTitle) title += decodeHtmlEntities(text.text)
      },
    })
    .on('link', {
      element(element) {
        const rel = element.getAttribute('rel')
        const href = element.getAttribute('href')
        if (!rel || href === null) return
        const normalizedRel = decodeHtmlEntities(rel).toLowerCase()
        if (!['icon', 'shortcut icon', 'apple-touch-icon', 'canonical'].includes(normalizedRel))
          return
        const sizes = element.getAttribute('sizes')
        links.push({
          rel: normalizedRel,
          href: decodeHtmlEntities(href),
          ...(sizes === null ? {} : { sizes: decodeHtmlEntities(sizes) }),
        })
      },
    })

  await rewriter.transform(new Response(html)).text()
  return { ...fields, title: title.trim() || undefined, tags, links }
}
