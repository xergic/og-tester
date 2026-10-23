import type { PreviewError } from '../shared/types'
import type { FetchPageOptions } from './fetch-page'
import { buildPreview, FetchPageError } from './preview'

const noStore = { 'Cache-Control': 'no-store' }

function errorStatus(error: unknown): number {
  return error instanceof FetchPageError
    ? error.kind === 'input'
      ? 400
      : error.kind === 'timeout'
        ? 504
        : 502
    : 502
}

export function errorResponse(
  message: string,
  status: number,
  headers: Record<string, string> = {},
): Response {
  return Response.json({ error: message } satisfies PreviewError, {
    status,
    headers: { ...noStore, ...headers },
  })
}

export function createPreviewHandler(
  options?: FetchPageOptions,
): (request: Request) => Promise<Response> {
  return (request) => handlePreview(request, options)
}

async function handlePreview(request: Request, options?: FetchPageOptions): Promise<Response> {
  const targetUrl = new URL(request.url).searchParams.get('url')
  const startedAt = performance.now()
  if (!targetUrl) {
    console.error({ event: 'preview', url: targetUrl, status: 400 })
    return errorResponse('Missing required url query parameter.', 400)
  }

  try {
    const preview = await buildPreview(targetUrl, options)
    console.info({
      event: 'preview',
      url: targetUrl,
      status: 200,
      ms: performance.now() - startedAt,
    })
    return Response.json(preview, { headers: noStore })
  } catch (error: unknown) {
    const status = errorStatus(error)
    const message = error instanceof Error ? error.message : 'Unable to preview this URL.'
    console.error({
      event: 'preview-error',
      url: targetUrl,
      status,
      ms: performance.now() - startedAt,
      error: message,
    })
    return errorResponse(message, status)
  }
}
