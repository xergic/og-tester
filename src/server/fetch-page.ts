import type { PageMeta } from '../shared/types'
import { parseMetaHtml } from './parse-meta'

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

async function readBody(response: Response, maximumBytes: number): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array()
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      size += next.value.byteLength
      if (size > maximumBytes) {
        await reader.cancel('Response body is too large')
        throw new FetchPageError('upstream', 'The page response exceeds the 5 MB limit.')
      }
      chunks.push(next.value)
    }
  } catch (error: unknown) {
    if (error instanceof FetchPageError) throw error
    throw new FetchPageError('upstream', `Could not read the page response: ${errorMessage(error)}`)
  } finally {
    reader.releaseLock()
  }

  const result = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.byteLength
  }
  return result
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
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
      throw new FetchPageError('upstream', `Expected an HTML page but received ${contentType}.`)
    }
    const body = await readBody(response, maxPageBytes)
    return parseMetaHtml(new TextDecoder().decode(body), {
      requestedUrl: firstUrl.href,
      finalUrl: currentUrl.href,
      status: response.status,
      redirects,
    })
  }

  throw new FetchPageError('upstream', `Too many redirects while fetching ${firstUrl.host}.`)
}
