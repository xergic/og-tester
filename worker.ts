import { createPreviewHandler, errorResponse } from './src/server/handler'

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  PREVIEW_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const handlePreview = createPreviewHandler({ publicOnly: true })

// Marks the page as hosted for the client. Crawlers need absolute og:image and og:url,
// and the deploy domain is only known per request.
function hostedPage(response: Response, requestUrl: string): Response {
  return new HTMLRewriter()
    .on('html', {
      element(element) {
        element.setAttribute('data-hosted', '')
      },
    })
    .on('meta[property="og:image"], meta[property="og:url"]', {
      element(element) {
        const content = element.getAttribute('content')
        if (content) element.setAttribute('content', new URL(content, requestUrl).href)
      },
    })
    .transform(response)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/preview') {
      if (request.method !== 'GET') return errorResponse('Use GET for /api/preview.', 405)
      const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
      const { success } = await env.PREVIEW_LIMITER.limit({ key: ip })
      if (!success) {
        console.warn({ event: 'preview-rate-limited', ip })
        return errorResponse(
          'Too many previews from your network. Wait a minute and try again.',
          429,
          {
            'Retry-After': '60',
          },
        )
      }
      return handlePreview(request)
    }

    const response = await env.ASSETS.fetch(request)
    return pathname === '/' ? hostedPage(response, request.url) : response
  },
}
