import { imageSize } from 'image-size'
import { absoluteUrl, IMAGE_TAG_KEYS } from '../shared/meta'
import type { ImageInfo, PageMeta } from '../shared/types'
import { crawlerUserAgent, errorMessage, readLimitedBody } from './http'

const maxImageBytes = 20 * 1024 * 1024
const dimensionsProbeBytes = 64 * 1024

export interface ProbeImageOptions {
  timeoutMs?: number
}

function tooLarge(): Error {
  return new Error('Image exceeds the 20 MB limit.')
}

function contentLength(response: Response): number | undefined {
  if (response.headers.has('content-encoding')) return undefined
  const value = response.headers.get('content-length')
  if (value === null) return undefined
  const bytes = Number(value)
  return Number.isSafeInteger(bytes) && bytes >= 0 ? bytes : undefined
}

function dimensionsFrom(bytes: Uint8Array): { width: number; height: number } | undefined {
  const dimensions = imageSize(bytes)
  return dimensions.width && dimensions.height
    ? { width: dimensions.width, height: dimensions.height }
    : undefined
}

function tryDimensions(bytes: Uint8Array): { width: number; height: number } | undefined {
  try {
    return dimensionsFrom(bytes)
  } catch {
    return undefined
  }
}

function joinedChunks(chunks: readonly Uint8Array[], size: number): Uint8Array {
  const result = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.byteLength
  }
  return result
}

async function readImageBody(
  response: Response,
): Promise<{ bytes: number; width?: number; height?: number }> {
  if (!response.body) {
    const bytes = await readLimitedBody(response, maxImageBytes, tooLarge)
    const dimensions = dimensionsFrom(bytes)
    return { bytes: bytes.byteLength, ...dimensions }
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  let released = false
  const releaseReader = () => {
    if (!released) {
      reader.releaseLock()
      released = true
    }
  }

  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      size += next.value.byteLength
      if (size > maxImageBytes) {
        await reader.cancel('Image is too large')
        throw tooLarge()
      }
      chunks.push(next.value)

      if (size >= dimensionsProbeBytes) {
        const dimensions = tryDimensions(joinedChunks(chunks, size))
        if (!dimensions) continue

        const headerBytes = contentLength(response)
        if (headerBytes !== undefined) {
          if (headerBytes > maxImageBytes) {
            await reader.cancel('Image is too large')
            throw tooLarge()
          }
          await reader.cancel('Image dimensions determined')
          return { bytes: headerBytes, ...dimensions }
        }

        releaseReader()
        const remaining = await readLimitedBody(response, maxImageBytes - size, tooLarge)
        return { bytes: size + remaining.byteLength, ...dimensions }
      }
    }
  } finally {
    releaseReader()
  }

  const dimensions = dimensionsFrom(joinedChunks(chunks, size))
  return { bytes: size, ...dimensions }
}

function reason(error: unknown): string {
  if (error instanceof DOMException && error.name === 'TimeoutError')
    return 'Image request timed out.'
  return errorMessage(error)
}

export async function probeImage(url: string, options: ProbeImageOptions = {}): Promise<ImageInfo> {
  const timeoutMs = options.timeoutMs ?? 10_000
  const signal = AbortSignal.timeout(timeoutMs)
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      headers: { 'User-Agent': crawlerUserAgent },
      signal,
    })
    const contentType = response.headers.get('content-type') ?? undefined
    if (!response.ok) {
      return {
        url,
        ok: false,
        status: response.status,
        contentType,
        error: `Image returned HTTP ${response.status}.`,
      }
    }
    if (!contentType?.toLowerCase().startsWith('image/')) {
      return {
        url,
        ok: false,
        status: response.status,
        contentType,
        error: `Expected an image but received ${contentType ?? 'no content-type'}.`,
      }
    }
    const image = await readImageBody(response)
    if (!image.width || !image.height) {
      return {
        url,
        ok: false,
        status: response.status,
        contentType,
        bytes: image.bytes,
        error: 'Could not determine image dimensions.',
      }
    }
    return {
      url,
      ok: true,
      status: response.status,
      contentType,
      bytes: image.bytes,
      width: image.width,
      height: image.height,
    }
  } catch (error: unknown) {
    return { url, ok: false, error: signal.aborted ? 'Image request timed out.' : reason(error) }
  }
}

export async function probePageImages(
  page: PageMeta,
  options: ProbeImageOptions = {},
): Promise<Record<string, ImageInfo>> {
  const urls = new Set<string>()
  const invalid = new Set<string>()
  for (const key of IMAGE_TAG_KEYS) {
    for (const tag of page.tags) {
      if (tag.key !== key || !tag.value.trim()) continue
      const raw = tag.value.trim()
      const url = absoluteUrl(raw, page.finalUrl)
      if (url) urls.add(url)
      else invalid.add(raw)
    }
  }
  const info = await Promise.all(
    [...urls].map(async (url) => [url, await probeImage(url, options)] as const),
  )
  return Object.fromEntries([
    ...info,
    ...[...invalid].map((url) => [url, { url, ok: false, error: 'Invalid image URL.' }] as const),
  ])
}
