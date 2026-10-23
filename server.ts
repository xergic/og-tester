import index from './src/client/index.html'
import { createPreviewHandler } from './src/server/handler'

const port = Number(process.env.PORT ?? 4321)
const fixturesDirectory = `${import.meta.dir}/tests/fixtures/`
const publicDirectory = `${import.meta.dir}/public/`
const handlePreview = createPreviewHandler()

async function serveFile(directory: string, encodedPath: string): Promise<Response> {
  let relativePath: string
  try {
    relativePath = decodeURIComponent(encodedPath)
  } catch (error: unknown) {
    console.error({ event: 'static-path-error', path: encodedPath, error: String(error) })
    return new Response('Not found', { status: 404 })
  }
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) {
    return new Response('Not found', { status: 404 })
  }

  const file = Bun.file(`${directory}${relativePath}`)
  if (!(await file.exists())) return new Response('Not found', { status: 404 })
  return new Response(file)
}

const server = Bun.serve({
  hostname: '127.0.0.1',
  port,
  development: process.env.NODE_ENV === 'production' ? false : { hmr: true, console: true },
  routes: {
    '/': index,
    '/api/preview': { GET: handlePreview },
    '/fixtures/*': (request) =>
      serveFile(fixturesDirectory, new URL(request.url).pathname.slice('/fixtures/'.length)),
  },
  fetch: (request) => serveFile(publicDirectory, new URL(request.url).pathname.slice(1)),
})

console.info(`OG Tester listening at http://${server.hostname}:${server.port}`)
