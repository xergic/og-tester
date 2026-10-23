// Builds the client into dist/ for the Cloudflare Worker static assets.
import { cp, rm } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const outdir = join(root, 'dist')

await rm(outdir, { recursive: true, force: true })
const result = await Bun.build({
  entrypoints: [join(root, 'src/client/index.html')],
  outdir,
  minify: true,
})
if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}
// The manifest, og:image and /favicon.ico fallback need stable root paths.
await cp(join(root, 'public'), outdir, { recursive: true })
console.info(`Built ${result.outputs.length} files and public/ into dist/`)
