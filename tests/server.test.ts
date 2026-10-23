import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { FetchPageError, fetchPage } from '../src/server/fetch-page'
import { probeImage, probePageImages } from '../src/server/image-info'
import { decodeHtmlEntities, parseMetaHtml } from '../src/server/parse-meta'
import { isPrivateHost } from '../src/server/private-host'
import { absoluteUrl, favicon, host, image, isAtLeast, meta, metaAll } from '../src/shared/meta'
import type { ImageInfo, PageMeta } from '../src/shared/types'
import { computeWarnings } from '../src/shared/warnings'

let fixtureServer: ReturnType<typeof Bun.serve>
let baseUrl = ''
let paddedPng: Uint8Array<ArrayBuffer>

beforeAll(async () => {
  const image = new Uint8Array(
    await Bun.file(`${import.meta.dir}/fixtures/img/1200x630.png`).arrayBuffer(),
  )
  paddedPng = new Uint8Array(128 * 1024)
  paddedPng.set(image)
  fixtureServer = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const url = new URL(request.url)
      if (url.pathname === '/redirect/one') return Response.redirect(`${baseUrl}/redirect/two`, 302)
      if (url.pathname === '/redirect/two') return Response.redirect('/redirect/three', 302)
      if (url.pathname === '/redirect/three') return Response.redirect('/fixtures/full.html', 302)
      if (url.pathname === '/slow') return new Promise<Response>(() => undefined)
      if (url.pathname === '/stalled-body') {
        return new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(new TextEncoder().encode('<!doctype html><title>Waiting</title>'))
            },
          }),
          { headers: { 'content-type': 'text/html; charset=utf-8' } },
        )
      }
      if (url.pathname === '/windows-1252') {
        const prefix = new TextEncoder().encode(
          '<!doctype html><meta property="og:title" content="Caf',
        )
        const suffix = new TextEncoder().encode('">')
        const body = new Uint8Array(prefix.byteLength + 1 + suffix.byteLength)
        body.set(prefix)
        body[prefix.byteLength] = 0xe9
        body.set(suffix, prefix.byteLength + 1)
        return new Response(body, {
          headers: { 'content-type': 'text/html; charset=windows-1252' },
        })
      }
      if (url.pathname === '/crawlers-only.png') {
        if (!request.headers.get('user-agent')?.startsWith('facebookexternalhit/')) {
          return new Response('Blocked', { status: 403 })
        }
        return new Response(paddedPng, { headers: { 'content-type': 'image/png' } })
      }
      if (url.pathname === '/padded-image.png') {
        return new Response(paddedPng, {
          headers: {
            'content-length': String(paddedPng.byteLength),
            'content-type': 'image/png',
          },
        })
      }
      if (url.pathname.startsWith('/fixtures/')) {
        const relative = decodeURIComponent(url.pathname.slice('/fixtures/'.length))
        if (!relative || relative.includes('..')) return new Response('Not found', { status: 404 })
        const file = Bun.file(`${import.meta.dir}/fixtures/${relative}`)
        return (await file.exists())
          ? new Response(file)
          : new Response('Not found', { status: 404 })
      }
      return new Response('Not found', { status: 404 })
    },
  })
  baseUrl = `http://127.0.0.1:${fixtureServer.port}`
})

afterAll(() => fixtureServer.stop(true))

async function parsed(name: string): Promise<PageMeta> {
  const url = `${baseUrl}/fixtures/${name}`
  return parseMetaHtml(await Bun.file(`${import.meta.dir}/fixtures/${name}`).text(), {
    requestedUrl: url,
    finalUrl: url,
    status: 200,
    redirects: [],
  })
}

function page(overrides: Partial<PageMeta> = {}): PageMeta {
  return {
    requestedUrl: 'https://example.test/page',
    finalUrl: 'https://example.test/page',
    status: 200,
    redirects: [],
    title: 'Document title',
    tags: [
      { key: 'og:title', value: 'A useful title' },
      { key: 'og:description', value: 'A useful description' },
      { key: 'og:image', value: 'https://example.test/image.png' },
      { key: 'og:image:width', value: '1200' },
      { key: 'og:image:height', value: '630' },
      { key: 'og:image:alt', value: 'An image' },
      { key: 'og:url', value: 'https://example.test/page' },
      { key: 'og:site_name', value: 'Example' },
      { key: 'twitter:card', value: 'summary_large_image' },
      { key: 'twitter:image:alt', value: 'An image' },
    ],
    links: [],
    ...overrides,
  }
}

function info(overrides: Partial<ImageInfo> = {}): ImageInfo {
  return {
    url: 'https://example.test/image.png',
    ok: true,
    status: 200,
    contentType: 'image/png',
    bytes: 100,
    width: 1200,
    height: 630,
    ...overrides,
  }
}

function codes(value: WarningReturn): string[] {
  return value.map((warning) => warning.code)
}

type WarningReturn = ReturnType<typeof computeWarnings>

describe('meta parser', () => {
  test('collects full metadata, links, duplicate keys, and lowercases keys', async () => {
    const full = await parsed('full.html')
    expect(full.title).toBe('Full OG Tester Fixture')
    expect(full.tags.find((tag) => tag.key === 'og:title')?.value).toBe('Full OG Tester Fixture')
    expect(full.tags.find((tag) => tag.key === 'twitter:card')?.value).toBe('summary_large_image')
    expect(full.tags.find((tag) => tag.key === 'theme-color')?.value).toBe('#14532d')
    expect(full.tags.find((tag) => tag.key === 'article:author')?.value).toBe('OG Tester')
    expect(full.links).toEqual([
      { rel: 'icon', href: '/fixtures/img/400x400.png', sizes: '400x400' },
      { rel: 'canonical', href: '/fixtures/full.html' },
    ])
    const duplicate = await parseMetaHtml(
      '<meta property="OG:TITLE" content="first"><meta name="og:title" content="second">',
      {
        requestedUrl: 'https://example.test',
        finalUrl: 'https://example.test',
        status: 200,
        redirects: [],
      },
    )
    expect(duplicate.tags).toEqual([
      { key: 'og:title', value: 'first' },
      { key: 'og:title', value: 'second' },
    ])
  })

  test('parses the remaining fixture shapes', async () => {
    const [titleOnly, twitterOnly, small, portrait, broken] = await Promise.all([
      parsed('title-only.html'),
      parsed('twitter-only.html'),
      parsed('small-image.html'),
      parsed('portrait.html'),
      parsed('broken-image.html'),
    ])
    expect(titleOnly.tags).toEqual([{ key: 'description', value: 'Only a normal description.' }])
    expect(twitterOnly.tags.filter((tag) => tag.key.startsWith('twitter:'))).toHaveLength(5)
    expect(small.tags.find((tag) => tag.key === 'og:image')?.value).toBe('img/400x210.png')
    expect(portrait.tags.find((tag) => tag.key === 'og:image')?.value).toBe(
      '/fixtures/img/1000x1500.png',
    )
    expect(broken.tags.find((tag) => tag.key === 'og:image')?.value).toContain('does-not-exist')
  })

  test('HTMLRewriter leaves entities encoded, and the parser decodes them', async () => {
    let raw = ''
    await new HTMLRewriter()
      .on('meta', {
        element: (element) => {
          raw = element.getAttribute('content') ?? ''
        },
      })
      .transform(new Response('<meta content="A &amp; B &#39; C">'))
      .text()
    expect(raw).toBe('A &amp; B &#39; C')
    const longText = await parsed('long-text.html')
    expect(longText.title).toBe("Long & detailed 'fixture' title")
    expect(longText.tags.find((tag) => tag.key === 'og:title')?.value).toContain('&')
    expect(longText.tags.find((tag) => tag.key === 'og:description')?.value).toContain(
      "'quoted text'",
    )
    expect(decodeHtmlEntities('&#x1f680; &nbsp; &unknown;')).toBe('🚀 \u00a0 &unknown;')
    const entityPage = await parseMetaHtml(
      '<title>Caf&eacute; &mdash; &#128;</title><meta property="og:title" content="Caf&eacute; &mdash; &#128;">',
      {
        requestedUrl: 'https://example.test',
        finalUrl: 'https://example.test',
        status: 200,
        redirects: [],
      },
    )
    expect(entityPage.title).toBe('Café — €')
    expect(entityPage.tags).toEqual([{ key: 'og:title', value: 'Café — €' }])
  })

  test('matches supported rel tokens and normalizes shortcut icon to icon', async () => {
    const parsedPage = await parseMetaHtml(
      '<link rel="preload icon" href="/favicon.ico"><link rel="shortcut icon" href="/shortcut.ico">',
      {
        requestedUrl: 'https://example.test',
        finalUrl: 'https://example.test',
        status: 200,
        redirects: [],
      },
    )
    expect(parsedPage.links).toEqual([
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'icon', href: '/shortcut.ico' },
    ])
  })

  test('uses only the first title outside SVG', async () => {
    const parsedPage = await parseMetaHtml(
      '<svg><title>SVG title</title></svg><title>First title</title><title>Second title</title>',
      {
        requestedUrl: 'https://example.test',
        finalUrl: 'https://example.test',
        status: 200,
        redirects: [],
      },
    )
    expect(parsedPage.title).toBe('First title')
  })
})

describe('fetching and images', () => {
  test('resolves relative URLs and follows the recorded redirect chain', async () => {
    expect(absoluteUrl('img/400x210.png', `${baseUrl}/fixtures/small-image.html`)).toBe(
      `${baseUrl}/fixtures/img/400x210.png`,
    )
    const redirected = await fetchPage(`${baseUrl}/redirect/one`)
    expect(redirected.finalUrl).toBe(`${baseUrl}/fixtures/full.html`)
    expect(redirected.redirects).toEqual([
      `${baseUrl}/redirect/two`,
      `${baseUrl}/redirect/three`,
      `${baseUrl}/fixtures/full.html`,
    ])
  })

  test('uses specific timeout and connection-refused errors', async () => {
    await expect(fetchPage(`${baseUrl}/slow`, { timeoutMs: 30 })).rejects.toThrow(
      'did not respond within 0 s',
    )
    const closed = (fixtureServer.port ?? 0) + 1000
    await expect(fetchPage(`http://127.0.0.1:${closed}`, { timeoutMs: 100 })).rejects.toThrow(
      'Could not connect',
    )
  })

  test('rejects private hosts only in public-only mode', async () => {
    await expect(fetchPage(`${baseUrl}/fixtures/full.html`, { publicOnly: true })).rejects.toThrow(
      'local or private address',
    )
    expect((await fetchPage(`${baseUrl}/fixtures/full.html`)).status).toBe(200)
  })

  test('decodes pages using the declared windows-1252 charset', async () => {
    const result = await fetchPage(`${baseUrl}/windows-1252`)
    expect(result.tags).toEqual([{ key: 'og:title', value: 'Café' }])
  })

  test('reports a timeout when a response body stalls after headers', async () => {
    await expect(fetchPage(`${baseUrl}/stalled-body`, { timeoutMs: 30 })).rejects.toMatchObject({
      kind: 'timeout',
    })
  })

  test('rejects invalid schemes and non-HTML responses', async () => {
    await expect(fetchPage('ftp://example.test')).rejects.toBeInstanceOf(FetchPageError)
    await expect(fetchPage(`${baseUrl}/fixtures/img/400x400.png`)).rejects.toThrow(
      'returned image/png, not an HTML page',
    )
  })

  test('probes image sizes and safely reports broken images', async () => {
    const expected = [
      ['1200x630.png', 1200, 630],
      ['400x400.png', 400, 400],
      ['400x210.png', 400, 210],
      ['1000x1500.png', 1000, 1500],
    ] as const
    for (const [name, width, height] of expected) {
      const result = await probeImage(`${baseUrl}/fixtures/img/${name}`)
      expect(result).toMatchObject({ ok: true, width, height, contentType: 'image/png' })
    }
    const broken = await probeImage(`${baseUrl}/fixtures/img/does-not-exist.png`)
    expect(broken).toMatchObject({ ok: false, status: 404 })
    const smallPage = await fetchPage(`${baseUrl}/fixtures/small-image.html`)
    const all = await probePageImages(smallPage)
    expect(all[`${baseUrl}/fixtures/img/400x210.png`]).toMatchObject({
      ok: true,
      width: 400,
      height: 210,
    })
  })

  test('probes images with the crawler user agent', async () => {
    const result = await probeImage(`${baseUrl}/crawlers-only.png`)
    expect(result).toMatchObject({ ok: true, width: 1200, height: 630 })
  })

  test('uses Content-Length after determining dimensions for a large image', async () => {
    const result = await probeImage(`${baseUrl}/padded-image.png`)
    expect(result).toMatchObject({
      ok: true,
      width: 1200,
      height: 630,
    })
    expect(result.bytes).toBe(paddedPng.byteLength)
  })

  test('probes every non-empty image tag and retains malformed image URLs as failures', async () => {
    const imagePage = page({
      finalUrl: `${baseUrl}/fixtures/full.html`,
      tags: [
        { key: 'og:image', value: 'img/1200x630.png' },
        { key: 'og:image:url', value: 'img/400x400.png' },
        { key: 'og:image:secure_url', value: 'https://[' },
        { key: 'twitter:image', value: 'img/400x210.png' },
      ],
    })
    const result = await probePageImages(imagePage)
    expect(result[`${baseUrl}/fixtures/img/1200x630.png`]).toMatchObject({ ok: true })
    expect(result[`${baseUrl}/fixtures/img/400x400.png`]).toMatchObject({ ok: true })
    expect(result[`${baseUrl}/fixtures/img/400x210.png`]).toMatchObject({ ok: true })
    expect(result['https://[']).toMatchObject({ ok: false, error: 'Invalid image URL.' })
    expect(codes(computeWarnings(imagePage, result))).toContain('image-fetch-failed')
  })
})

describe('shared meta helpers', () => {
  test('supplies metadata, image and favicon fallbacks', () => {
    const preview = {
      page: page({ links: [{ rel: 'icon', href: '/favicon.png' }] }),
      images: { 'https://example.test/image.png': info() },
      warnings: [],
    }
    expect(meta(preview, 'og:title')).toBe('A useful title')
    expect(metaAll(preview, 'og:title')).toEqual(['A useful title'])
    expect(image(preview, 'og:image')).toMatchObject({ url: 'https://example.test/image.png' })
    expect(isAtLeast(image(preview, 'og:image'), 1200, 630)).toBe(true)
    expect(favicon(preview)).toBe('https://example.test/favicon.png')
    expect(host(preview)).toBe('example.test')
    expect(absoluteUrl('http://[', 'https://example.test')).toBeUndefined()
  })
})

describe('private hosts', () => {
  test('flags loopback, LAN and private addresses', () => {
    const host = (url: string) => new URL(url).hostname
    for (const url of [
      'http://localhost:3000',
      'http://app.localhost',
      'http://printer.local',
      'http://127.0.0.1',
      'http://2130706433',
      'http://10.1.2.3',
      'http://172.20.0.1',
      'http://192.168.1.10',
      'http://100.100.1.1',
      'http://169.254.1.1',
      'http://0.0.0.0',
      'http://[::1]',
      'http://[fd00::1]',
      'http://[fe80::1]',
      'http://[::ffff:127.0.0.1]',
    ]) {
      expect(isPrivateHost(host(url)), url).toBe(true)
    }
    for (const url of [
      'https://example.com',
      'http://8.8.8.8',
      'http://172.32.0.1',
      'http://[2606:4700::1]',
    ]) {
      expect(isPrivateHost(host(url)), url).toBe(false)
    }
  })
})

describe('warning rules', () => {
  test('emits all missing metadata rules with their prescribed platform scope', () => {
    const result = computeWarnings(page({ tags: [] }), {})
    expect(codes(result)).toEqual(
      expect.arrayContaining([
        'missing-og-title',
        'missing-og-description',
        'missing-og-image',
        'missing-og-type',
        'missing-og-url',
        'missing-twitter-card',
        'missing-og-site_name',
        'missing-og-image-alt',
        'missing-twitter-image-alt',
      ]),
    )
    expect(result.find((warning) => warning.code === 'missing-twitter-card')?.platforms).toEqual([
      'x',
    ])
    expect(result.find((warning) => warning.code === 'missing-og-site_name')?.platforms).toEqual([
      'facebook',
      'slack',
      'discord',
    ])
  })

  test('emits page, text, URL, card, redirect, and image-dimension rules', () => {
    const changed = page({
      status: 404,
      finalUrl: 'https://example.test/final/',
      redirects: ['https://example.test/old'],
      links: [{ rel: 'canonical', href: '/different' }],
      tags: [
        { key: 'og:title', value: 'A'.repeat(61) },
        { key: 'og:description', value: 'B'.repeat(161) },
        { key: 'og:image', value: 'https://example.test/image.png' },
        { key: 'og:url', value: 'https://example.test/old' },
        { key: 'twitter:card', value: 'nonsense' },
        { key: 'og:site_name', value: 'Example' },
      ],
    })
    expect(codes(computeWarnings(changed, { 'https://example.test/image.png': info() }))).toEqual(
      expect.arrayContaining([
        'page-http-status',
        'og-title-long',
        'og-description-long',
        'invalid-twitter-card',
        'og-url-mismatch',
        'redirect-chain',
        'missing-og-image-dimensions',
      ]),
    )
  })

  test('does not flag og:url that matches canonical even when final URL differs', () => {
    const changed = page({
      finalUrl: 'https://example.test/final',
      links: [{ rel: 'canonical', href: '/canonical/' }],
      tags: page().tags.map((tag) =>
        tag.key === 'og:url' ? { ...tag, value: 'https://example.test/canonical' } : tag,
      ),
    })
    expect(
      codes(computeWarnings(changed, { 'https://example.test/image.png': info() })),
    ).not.toContain('og-url-mismatch')
  })

  test('accepts alternate OG image keys and normalizes equivalent URLs before comparing', () => {
    const changed = page({
      finalUrl: 'https://example.test/page',
      tags: [
        { key: 'og:title', value: 'A useful title' },
        { key: 'og:description', value: 'A useful description' },
        { key: 'og:image:secure_url', value: 'https://example.test/image.png' },
        { key: 'og:url', value: 'HTTPS://EXAMPLE.TEST:443/page/' },
        { key: 'twitter:card', value: 'summary' },
      ],
    })
    const result = computeWarnings(changed, { 'https://example.test/image.png': info() })
    expect(codes(result)).not.toContain('missing-og-image')
    expect(codes(result)).not.toContain('og-url-mismatch')
    expect(result.find((warning) => warning.code === 'missing-og-type')?.platforms).toEqual([
      'facebook',
    ])
  })

  test('emits every image URL, response, dimension, size and aspect rule', () => {
    const raw = page({
      tags: page().tags.map((tag) =>
        tag.key === 'og:image' ? { ...tag, value: 'http://example.test/image.png' } : tag,
      ),
    })
    const hugeSmall = info({
      url: 'http://example.test/image.png',
      width: 199,
      height: 156,
      bytes: 9 * 1024 * 1024,
    })
    const result = computeWarnings(raw, { 'http://example.test/image.png': hugeSmall })
    expect(codes(result)).toEqual(
      expect.arrayContaining([
        'insecure-image-url',
        'image-too-small-facebook',
        'image-small-x',
        'image-large-file',
        'image-too-large-facebook',
        'image-large-whatsapp',
        'image-aspect-ratio',
      ]),
    )
    const relative = page({
      tags: page().tags.map((tag) =>
        tag.key === 'og:image' ? { ...tag, value: '/image.png' } : tag,
      ),
    })
    expect(
      codes(
        computeWarnings(relative, {
          'https://example.test/image.png': info({ width: 400, height: 210 }),
        }),
      ),
    ).toEqual(expect.arrayContaining(['relative-image-url', 'image-small-thumbnail']))
    expect(
      codes(
        computeWarnings(page(), {
          'https://example.test/image.png': info({ ok: false, error: 'Image returned HTTP 404.' }),
        }),
      ),
    ).toContain('image-fetch-failed')
  })

  test('uses the effective OG image for Facebook instead of a smaller Twitter image', () => {
    const changed = page({
      tags: [
        ...page().tags.filter((tag) => tag.key !== 'twitter:image:alt'),
        { key: 'twitter:image', value: 'https://example.test/twitter-small.png' },
      ],
    })
    const result = computeWarnings(changed, {
      'https://example.test/image.png': info({ width: 1200, height: 630 }),
      'https://example.test/twitter-small.png': info({
        url: 'https://example.test/twitter-small.png',
        width: 100,
        height: 100,
      }),
    })
    expect(codes(result)).not.toContain('image-too-small-facebook')
    expect(codes(result)).not.toContain('image-small-thumbnail')
    expect(codes(result)).toContain('image-small-x')
  })
})
