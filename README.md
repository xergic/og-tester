# OG Tester

Preview how a URL looks when shared on Facebook, Messenger, X, Threads, LinkedIn, Pinterest, Bluesky, Mastodon, Slack, Discord, WhatsApp, iMessage, Telegram, and Google search. Works with `localhost` pages.

The server fetches the page like a social crawler (no JavaScript), so client-side meta tags will not show up, just like on the real platforms.

## Run

```bash
bun install
bun run dev
```

Open http://127.0.0.1:4321 and paste a URL, for example `http://localhost:3000/`.

## Features

- Light, dark, and system theme for every card.
- Warnings like the official debuggers: missing tags, relative image URLs, small or heavy images, long titles.
- Image checks: real size, type, and file size.
- Recent URLs are kept in the browser.

## URL parameters

- `?url=<page>` fetches on load.
- `?theme=light|dark` overrides the theme without saving it.
- `?platforms=x,facebook` shows only these cards.

## Development

```bash
bun test
bun run typecheck
bun run lint
scripts/screenshot.sh 4321 full.html dark x,threads /tmp/shot.png
```

Test pages live in `tests/fixtures/` and are served at `/fixtures/*`. Card sizes and colors come from `docs/platform-specs.md`. Many values are estimates, because most platforms are closed source.
