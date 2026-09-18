import { decodeHTML, decodeHTMLAttribute } from 'entities'
import type { LinkTag, MetaTag, PageMeta } from '../shared/types'

export interface ParsedPageFields {
  requestedUrl: string
  finalUrl: string
  status: number
  redirects: string[]
}

export function decodeHtmlEntities(value: string): string {
  return decodeHTML(value)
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
            key: decodeHTMLAttribute(key).toLowerCase(),
            value: decodeHTMLAttribute(content),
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
        if (captureTitle) title += decodeHTML(text.text)
      },
    })
    .on('link', {
      element(element) {
        const rel = element.getAttribute('rel')
        const href = element.getAttribute('href')
        if (!rel || href === null) return
        const relTokens = decodeHTMLAttribute(rel).toLowerCase().trim().split(/\s+/)
        const normalizedRel = ['icon', 'apple-touch-icon', 'canonical'].find((token) =>
          relTokens.includes(token),
        )
        if (!normalizedRel) return
        const sizes = element.getAttribute('sizes')
        links.push({
          rel: normalizedRel,
          href: decodeHTMLAttribute(href),
          ...(sizes === null ? {} : { sizes: decodeHTMLAttribute(sizes) }),
        })
      },
    })

  await rewriter.transform(new Response(html)).text()
  return { ...fields, title: title.trim() || undefined, tags, links }
}
