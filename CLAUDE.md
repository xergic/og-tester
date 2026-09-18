# OG Tester

Local page that previews how a URL (mainly localhost) looks when shared on social and chat apps.

## Stack
- Bun only. `Bun.serve` with HTML imports, no Vite, no framework. Vanilla TS client.
- Runtime deps: `image-size`, `entities`. Lint/format: Biome. Tests: `bun test`.

## Commands
- `bun run dev` (http://127.0.0.1:4321), `bun test`, `bun run typecheck`, `bun run lint`, `bun run format`.

## Layout
- `server.ts`, `src/server/` fetch page like a crawler (no JS), parse tags with `HTMLRewriter`, probe images.
- `src/shared/types.ts` is the contract between server and client. `src/shared/meta.ts` has lookup helpers for cards.
- `src/client/platforms/<id>.ts` + `<id>.css`, one module per service. CSS scoped by `.pf-<id>`, themed via `data-theme` on the frame.
- `docs/platform-specs.md` holds researched sizes, colors, and fallback rules per service.
- `tests/fixtures/*.html` are served at `/fixtures/*` for manual checks.
- Client shell: `main.ts` (state, theme, events), `panel.ts` (left panel), `frames.ts` (card grid). `platforms/index.ts` has `PLATFORM_META` (group per platform, exhaustive). `brand-icons.ts` has brand marks and colors (Simple Icons, CC0) for card labels and warning chips.
- Shared client helpers: `icons.ts` (all SVG icons, wrapped with `raw()`), `author.ts` (placeholder author), `text.ts` (`truncate`). Broken `<img>` are hidden by one delegated listener in `main.ts`, do not add inline `onerror`.

## Visual checks
- `?url=`, `?theme=light|dark`, `?platforms=a,b` query params exist for headless screenshots.
- `scripts/screenshot.sh <port> <fixture.html> <theme> <ids> <out.png> [w] [h]` uses headless Chrome. Run a server on a spare port first (`PORT=4401 bun server.ts &`).
- LinkedIn shows the compact card for organic posts. X large cards show only the image with a domain pill.
