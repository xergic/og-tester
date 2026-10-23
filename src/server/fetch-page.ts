import type { PageMeta } from '../shared/types'
import { errorMessage, readLimitedBody } from './http'
import { parseMetaHtml } from './parse-meta'
import { isPrivateHost } from './private-host'

const crawlerUserAgent = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
const maxPageBytes = 5 * 1024 * 1024

export type FetchPageErrorKind = 'input' | 'upstream' | 'timeout'

export class FetchPageError extends Error {
  constructor(
    readonly kind: FetchPageErrorKind,
    message: string,
  ) {
    super(message)
    this.name = 'FetchPageError'
  }
}

export interface FetchPageOptions {
  timeoutMs?: number
  maxRedirects?: number
  /** Reject localhost and private addresses up front, for the hosted deploy that cannot reach them. */
  publicOnly?: boolean
}

function validatedUrl(value: string): URL {
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new FetchPageError('input', 'Only http and https URLs can be previewed.')
    }
    return url
  } catch (error: unknown) {
    if (error instanceof FetchPageError) throw error
    throw new FetchPageError('input', `Invalid URL: ${value}`)
  }
}

async function readBody(
  response: Response,
  maximumBytes: number,
  signal: AbortSignal,
): Promise<Uint8Array> {
  try {
    return await readLimitedBody(
      response,
      maximumBytes,
      () => new FetchPageError('upstream', 'The page response exceeds the 5 MB limit.'),
    )
  } catch (error: unknown) {
    if (error instanceof FetchPageError) throw error
    if (signal.aborted) {
      throw new FetchPageError(
        'timeout',
        'The page response body did not finish before the timeout.',
      )
    }
    throw new FetchPageError('upstream', `Could not read the page response: ${errorMessage(error)}`)
  }
}

function charsetFromContentType(contentType: string): string | undefined {
  const match = contentType.match(/(?:^|;)\s*charset\s*=\s*(?:"([^"]*)"|'([^']*)'|([^;\s]*))/i)
  return (match?.[1] ?? match?.[2] ?? match?.[3])?.trim() || undefined
}

function charsetFromBom(body: Uint8Array): string | undefined {
  if (body[0] === 0xef && body[1] === 0xbb && body[2] === 0xbf) return 'utf-8'
  if (body[0] === 0 && body[1] === 0 && body[2] === 0xfe && body[3] === 0xff) return 'utf-32be'
  if (body[0] === 0xff && body[1] === 0xfe && body[2] === 0 && body[3] === 0) return 'utf-32le'
  if (body[0] === 0xff && body[1] === 0xfe) return 'utf-16le'
  if (body[0] === 0xfe && body[1] === 0xff) return 'utf-16be'
  return undefined
}

function attributeValue(tag: string, name: string): string | undefined {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  return match?.[1] ?? match?.[2] ?? match?.[3]
}

function charsetFromMeta(body: Uint8Array): string | undefined {
  const head = String.fromCharCode(...body.subarray(0, 1024))
  for (const tag of head.matchAll(/<meta\b[^>]*>/gi)) {
    const charset = attributeValue(tag[0], 'charset')
    if (charset) return charset.trim()
    const httpEquiv = attributeValue(tag[0], 'http-equiv')
    const content = attributeValue(tag[0], 'content')
    if (httpEquiv?.toLowerCase() === 'content-type' && content) {
      const fromContentType = charsetFromContentType(content)
      if (fromContentType) return fromContentType
    }
  }
  return undefined
}

function decodeHtml(body: Uint8Array, contentType: string): string {
  const charset =
    charsetFromContentType(contentType) ?? charsetFromBom(body) ?? charsetFromMeta(body) ?? 'utf-8'
  try {
    return new TextDecoder(charset).decode(body)
  } catch {
    return new TextDecoder().decode(body)
  }
}

function connectionError(message: string): boolean {
  return /ECONNREFUSED|ConnectionRefused|connection refused|unable to connect|failed to connect/i.test(
    message,
  )
}

export async function fetchPage(
  requestedUrl: string,
  options: FetchPageOptions = {},
): Promise<PageMeta> {
  const firstUrl = validatedUrl(requestedUrl)
  if (options.publicOnly && isPrivateHost(firstUrl.hostname)) {
    throw new FetchPageError(
      'input',
      `${firstUrl.host} is a local or private address. The hosted OG Tester can only fetch public URLs. To preview localhost, run OG Tester on your machine: https://github.com/xergic/og-tester`,
    )
  }
  const timeoutMs = options.timeoutMs ?? 10_000
  const maxRedirects = options.maxRedirects ?? 5
  const redirects: string[] = []
  let currentUrl = firstUrl

  for (let attempt = 0; attempt <= maxRedirects; attempt += 1) {
    const signal = AbortSignal.timeout(timeoutMs)
    let response: Response
    try {
      response = await fetch(currentUrl, {
        headers: { Accept: 'text/html', 'User-Agent': crawlerUserAgent },
        redirect: 'manual',
        cache: 'no-store',
        signal,
      })
    } catch (error: unknown) {
      const message = errorMessage(error)
      if (signal.aborted || (error instanceof DOMException && error.name === 'TimeoutError')) {
        throw new FetchPageError(
          'timeout',
          `${currentUrl.host} did not respond within ${Math.round(timeoutMs / 1000)} s.`,
        )
      }
      if (connectionError(message)) {
        throw new FetchPageError(
          'upstream',
          `Could not connect to ${currentUrl.host}. Is your dev server running?`,
        )
      }
      throw new FetchPageError('upstream', `Could not fetch ${currentUrl.host}: ${message}`)
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) {
        throw new FetchPageError(
          'upstream',
          `Redirect from ${currentUrl.href} did not include a Location header.`,
        )
      }
      if (attempt === maxRedirects) {
        throw new FetchPageError('upstream', `Too many redirects while fetching ${firstUrl.host}.`)
      }
      try {
        currentUrl = new URL(location, currentUrl)
      } catch {
        throw new FetchPageError(
          'upstream',
          `Redirect from ${currentUrl.href} has an invalid Location header.`,
        )
      }
      if (currentUrl.protocol !== 'http:' && currentUrl.protocol !== 'https:') {
        throw new FetchPageError(
          'upstream',
          `Redirected to unsupported URL scheme: ${currentUrl.protocol}`,
        )
      }
      redirects.push(currentUrl.href)
      continue
    }

    const contentType = response.headers.get('content-type') ?? 'missing content-type'
    if (!contentType.toLowerCase().startsWith('text/html')) {
      const status = response.ok ? '' : `HTTP ${response.status} `
      throw new FetchPageError(
        'upstream',
        `${currentUrl.href} returned ${status}${contentType}, not an HTML page.`,
      )
    }
    const body = await readBody(response, maxPageBytes, signal)
    return parseMetaHtml(decodeHtml(body, contentType), {
      requestedUrl: firstUrl.href,
      finalUrl: currentUrl.href,
      status: response.status,
      redirects,
    })
  }

  throw new FetchPageError('upstream', `Too many redirects while fetching ${firstUrl.host}.`)
}
