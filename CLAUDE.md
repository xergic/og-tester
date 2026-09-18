# OG Tester

Local page that previews how a URL (mainly localhost) looks when shared on social and chat apps.

## Stack
- Bun only. `Bun.serve` with HTML imports, no Vite, no framework. Vanilla TS client.
- Runtime dep: `image-size`. Lint/format: Biome. Tests: `bun test`.

## Commands
- `bun run dev` (http://127.0.0.1:4321), `bun test`, `bun run typecheck`, `bun run lint`, `bun run format`.

## Layout
- `server.ts`, `src/server/` fetch page like a crawler (no JS), parse tags with `HTMLRewriter`, probe images.
- `src/shared/types.ts` is the contract between server and client. `src/shared/meta.ts` has lookup helpers for cards.
- `src/client/platforms/<id>.ts` + `<id>.css`, one module per service. CSS scoped by `.pf-<id>`, themed via `data-theme` on the frame.
- `docs/platform-specs.md` holds researched sizes, colors, and fallback rules per service.
- `tests/fixtures/*.html` are served at `/fixtures/*` for manual checks.
