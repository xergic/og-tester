import { imageSize } from 'image-size'
import { absoluteUrl } from '../shared/meta'
import type { ImageInfo, PageMeta } from '../shared/types'

const imageKeys = [
  'og:image',
  'og:image:secure_url',
  'og:image:url',
  'twitter:image',
  'twitter:image:src',
]
const maxImageBytes = 20 * 1024 * 1024

export interface ProbeImageOptions {
  timeoutMs?: number
}

async function readImageBody(response: Response): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array()
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      size += next.value.byteLength
      if (size > maxImageBytes) {
        await reader.cancel('Image is too large')
        throw new Error('Image exceeds the 20 MB limit.')
      }
      chunks.push(next.value)
    }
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

function reason(error: unknown): string {
  if (error instanceof DOMException && error.name === 'TimeoutError')
    return 'Image request timed out.'
  return error instanceof Error ? error.message : String(error)
}

export async function probeImage(url: string, options: ProbeImageOptions = {}): Promise<ImageInfo> {
  const timeoutMs = options.timeoutMs ?? 10_000
  const signal = AbortSignal.timeout(timeoutMs)
  try {
    const response = await fetch(url, { cache: 'no-store', signal })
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
    const bytes = await readImageBody(response)
    const dimensions = imageSize(bytes)
    if (!dimensions.width || !dimensions.height) {
      return {
        url,
        ok: false,
        status: response.status,
        contentType,
        bytes: bytes.byteLength,
        error: 'Could not determine image dimensions.',
      }
    }
    return {
      url,
      ok: true,
      status: response.status,
      contentType,
      bytes: bytes.byteLength,
      width: dimensions.width,
      height: dimensions.height,
    }
  } catch (error: unknown) {
    return { url, ok: false, error: signal.aborted ? 'Image request timed out.' : reason(error) }
  }
}

export async function probePageImages(
  page: PageMeta,
  options: ProbeImageOptions = {},
): Promise<Record<string, ImageInfo>> {
  const urls = [
    ...new Set(
      imageKeys.flatMap((key) => {
        const raw = page.tags.find((tag) => tag.key === key)?.value
        const url = raw ? absoluteUrl(raw, page.finalUrl) : undefined
        return url ? [url] : []
      }),
    ),
  ]
  const info = await Promise.all(
    urls.map(async (url) => [url, await probeImage(url, options)] as const),
  )
  return Object.fromEntries(info)
}
