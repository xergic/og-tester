import index from './src/client/index.html'
import { buildPreview, FetchPageError } from './src/server/preview'
import type { PreviewError } from './src/shared/types'

const port = Number(process.env.PORT ?? 4321)
const fixturesDirectory = `${import.meta.dir}/tests/fixtures/`

function errorStatus(error: unknown): number {
  return error instanceof FetchPageError
    ? error.kind === 'input'
      ? 400
      : error.kind === 'timeout'
        ? 504
        : 502
    : 502
}

async function serveFixture(pathname: string): Promise<Response> {
  let relativePath: string
  try {
    relativePath = decodeURIComponent(pathname.slice('/fixtures/'.length))
  } catch (error: unknown) {
    console.error({ event: 'fixture-path-error', pathname, error: String(error) })
    return new Response('Not found', { status: 404 })
  }
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) {
    return new Response('Not found', { status: 404 })
  }

  const file = Bun.file(`${fixturesDirectory}${relativePath}`)
  if (!(await file.exists())) return new Response('Not found', { status: 404 })
  return new Response(file)
}

const server = Bun.serve({
  hostname: '127.0.0.1',
  port,
  development: process.env.NODE_ENV === 'production' ? undefined : { hmr: true, console: true },
  async fetch(request) {
    const requestUrl = new URL(request.url)

    if (requestUrl.pathname === '/') return new Response(index as unknown as BodyInit)

    if (requestUrl.pathname.startsWith('/fixtures/')) return serveFixture(requestUrl.pathname)

    if (requestUrl.pathname === '/api/preview' && request.method === 'GET') {
      const targetUrl = requestUrl.searchParams.get('url')
      const startedAt = performance.now()
      if (!targetUrl) {
        const body: PreviewError = { error: 'Missing required url query parameter.' }
        console.error({
          event: 'preview',
          url: targetUrl,
          status: 400,
          ms: performance.now() - startedAt,
        })
        return Response.json(body, { status: 400, headers: { 'Cache-Control': 'no-store' } })
      }

      try {
        const preview = await buildPreview(targetUrl)
        console.info({
          event: 'preview',
          url: targetUrl,
          status: 200,
          ms: performance.now() - startedAt,
        })
        return Response.json(preview, { headers: { 'Cache-Control': 'no-store' } })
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
        return Response.json({ error: message } satisfies PreviewError, {
          status,
          headers: { 'Cache-Control': 'no-store' },
        })
      }
    }

    return new Response('Not found', { status: 404 })
  },
})

console.info(`OG Tester listening at http://${server.hostname}:${server.port}`)
