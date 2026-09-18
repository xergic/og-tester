# Contributing

Thanks for helping. Bug reports, accuracy fixes, and new platforms are all welcome.

## Setup

Requirements: [Bun](https://bun.sh) 1.4 or newer. Google Chrome only for `scripts/screenshot.sh`.

```bash
bun install
bun run dev        # http://127.0.0.1:4321
```

Before you open a pull request, run:

```bash
bun test
bun run typecheck
bun run lint       # bun run format fixes most issues
```

## Project layout

| Path | What it holds |
|---|---|
| `server.ts`, `src/server/` | Fetches the page like a crawler, parses tags, probes images |
| `src/shared/` | Types shared by server and client, tag lookup helpers, warning rules |
| `src/client/` | App shell (`main.ts`, `panel.ts`, `frames.ts`) and shared UI helpers |
| `src/client/platforms/<id>.ts` + `.css` | One card replica per service |
| `docs/platform-specs.md` | Researched sizes, colors, and fallback rules per service |
| `tests/` | `bun test` suite and HTML fixtures served at `/fixtures/*` |

## Fixing how a card looks

The cards should look as close to the real apps as possible.

- Attach a screenshot of the real post and of OG Tester, in the same theme.
- Keep all CSS scoped under `.pf-<id>`. Put light values in CSS variables and override them in `.pf-<id>[data-theme='dark']`.
- Record new sizes or colors in `docs/platform-specs.md`, with a source and a `verified` or `estimated` mark.
- Check your change in both themes:

```bash
PORT=4401 bun server.ts &
scripts/screenshot.sh 4401 full.html dark x /tmp/x.png
```

Fixtures in `tests/fixtures/` cover large, small, portrait, missing, and broken images, plus long text.

## Adding a platform

1. Add the id to `PLATFORM_IDS` in `src/shared/types.ts`.
2. Create `src/client/platforms/<id>.ts` and `<id>.css`. Copy `facebook.ts` as a starting point.
3. Register it in `src/client/platforms/index.ts` and add its group to `PLATFORM_META`.
4. Add its brand icon and color to `src/client/brand-icons.ts`.
5. Add a section to `docs/platform-specs.md`.

TypeScript fails the build until every step that uses a `Record<PlatformId, …>` is complete.

## Warnings

Warning rules live in `src/shared/warnings.ts`. Each rule needs a stable `code`, a short message that names the tag and the fix, and a test in `tests/server.test.ts`.

## Code style

- TypeScript strict, no `any`. Biome formats and lints.
- Keep it small. No frameworks, and add a dependency only when it clearly beats a few lines of code.
- Escape all page content through the `html` template in `src/client/html.ts`. Use `raw()` only for trusted strings like icons.
- Write commit messages in [Conventional Commits](https://www.conventionalcommits.org/) format, for example `fix(x): crop large card to 2:1`.

## Reporting bugs

Open an issue with the URL or a minimal HTML page that reproduces it, what you expected, and what you saw. For card accuracy issues, add a screenshot of the real platform.
