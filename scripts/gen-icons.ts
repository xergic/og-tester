// Generates public/favicon.svg, app icons and the share image. Edit the glyph here, not the SVG.
// Needs rsvg-convert, ImageMagick and Google Chrome (set CHROME for a non-macOS path).
// Run: bun run icons
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brandIcon } from '../src/client/brand-icons'
import { PLATFORM_IDS } from '../src/shared/types'

const root = join(import.meta.dir, '..')
const publicDir = join(root, 'public')
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const work = await mkdtemp(join(tmpdir(), 'og-tester-icons-'))

const accent = '#3457e8'
const glyph = `<rect x="4" y="4" width="5.5" height="5.5" rx="1.2" fill="#fff"/>
  <rect x="4" y="12" width="12" height="1.8" rx="0.9" fill="#fff" opacity="0.85"/>
  <rect x="4" y="15" width="7.5" height="1.8" rx="0.9" fill="#fff" opacity="0.65"/>`
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
  <title>OG Tester</title>
  <rect width="20" height="20" rx="4.5" fill="${accent}"/>
  ${glyph}
</svg>
`
// Full bleed with the glyph scaled into the maskable safe zone, for iOS and Android masks.
const fullBleed = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><rect width="20" height="20" fill="${accent}"/><g transform="translate(10 10) scale(0.82) translate(-10 -10)">${glyph}</g></svg>`

async function run(...command: string[]): Promise<void> {
  const proc = Bun.spawn(command, { stdout: 'ignore', stderr: 'pipe' })
  if ((await proc.exited) !== 0) {
    throw new Error(`${command[0]} failed: ${await new Response(proc.stderr).text()}`)
  }
}

const png = (svg: string, size: number, out: string) =>
  run('rsvg-convert', '-w', `${size}`, '-h', `${size}`, svg, '-o', out)

const faviconPath = join(publicDir, 'favicon.svg')
const fullBleedPath = join(work, 'full-bleed.svg')
await Promise.all([Bun.write(faviconPath, favicon), Bun.write(fullBleedPath, fullBleed)])

const icoSizes = [16, 32, 48]
const icoPng = (size: number) => join(work, `ico-${size}.png`)
const ogHtml = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1200px; height: 630px; padding: 72px 80px;
    display: flex; flex-direction: column;
    background: radial-gradient(900px 500px at 100% 0%, #3457e833, transparent 70%), #0f0f11;
    color: #f1f1f3; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .brand { display: flex; align-items: center; gap: 16px; font-size: 32px; font-weight: 600; letter-spacing: -0.01em; }
  .brand svg { width: 52px; height: 52px; }
  h1 { margin-top: 64px; font-size: 68px; line-height: 1.08; font-weight: 700; letter-spacing: -0.025em; max-width: 920px; }
  p { margin-top: 24px; font-size: 30px; color: #9a9aa5; }
  .icons { margin-top: auto; display: flex; gap: 14px; }
  .icons span {
    width: 62px; height: 62px; display: grid; place-items: center;
    border-radius: 14px; background: #18181b; border: 1px solid #29282d;
  }
  .brand-icon { width: 32px; height: 32px; color: #f1f1f3; fill: var(--brand-dark, var(--brand)); }
</style></head><body>
  <div class="brand">${favicon}OG Tester</div>
  <h1>See your link preview before you share it</h1>
  <p>${PLATFORM_IDS.length} social and chat apps side by side, from one URL.</p>
  <div class="icons">${PLATFORM_IDS.map((id) => `<span>${brandIcon(id)}</span>`).join('')}</div>
</body></html>`
const ogHtmlPath = join(work, 'og.html')
await Bun.write(ogHtmlPath, ogHtml)

await Promise.all([
  png(faviconPath, 192, join(publicDir, 'icon-192.png')),
  png(faviconPath, 512, join(publicDir, 'icon-512.png')),
  png(fullBleedPath, 512, join(publicDir, 'icon-maskable-512.png')),
  png(fullBleedPath, 180, join(publicDir, 'apple-touch-icon.png')),
  Promise.all(icoSizes.map((size) => png(faviconPath, size, icoPng(size)))).then(() =>
    run('magick', ...icoSizes.map(icoPng), join(publicDir, 'favicon.ico')),
  ),
  run(
    chrome,
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--user-data-dir=${join(work, 'chrome')}`,
    '--window-size=1200,630',
    `--screenshot=${join(publicDir, 'og.png')}`,
    `file://${ogHtmlPath}`,
  ),
])

await rm(work, { recursive: true, force: true })
console.info('Icons written to public/')
