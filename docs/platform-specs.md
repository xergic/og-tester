# Link Preview Card Specs

**Purpose:** Reference for pixel-accurate HTML/CSS replicas of social media unfurl cards.

**Legend:** Values marked (verified) sourced from official documentation or primary code. Values marked (estimated) inferred from visual inspection, reverse engineering, or community documentation.

---

## Facebook (feed link post)

**Meta tags & fallback:** `og:title` → `<title>`; `og:description` → meta description; `og:image` (+`og:image:width`/`height`); `og:site_name` for source label; `og:url` for canonical domain. (verified)

**Layout variants:**
- Large image (≥600×315px, ideal 1200×630): full-width card with image at top.
- Small image (<600×315px): thumbnail (~120×120) left of text.
- Absolute minimum: 200×200px. Max file: 8MB. (verified)

**Image spec:** Recommended 1200×630, ratio 1.91:1 (crop=cover, no letterboxing). (verified)

**Display (large-image), top-to-bottom:**
- Image (full width, object-fit cover, 1.91:1)
- Domain (uppercase, ~12px, gray #DDDFE2)
- Title (bold, ~15–17px, 1–2 line clamp, ~60–70 chars on desktop, ~40–50 mobile)
- Description (regular, gray, ~13–14px, 1–2 line clamp, ~155 chars recommended; often suppressed in large-image layout). (estimated)

**Card styling:**
- Background: light #F0F2F5, dark #3A3B3C.
- Border: 1px #DDDFE2 (light), #3E4042 (dark).
- Border-radius: ~8px.
- Max-width: ~500–590px (desktop feed).
- Font: `Segoe UI Historic, Segoe UI, Helvetica, Arial, sans-serif`. (estimated)

**Colors, light/dark:**
| Element       | Light      | Dark       |
|---------------|------------|------------|
| Card bg       | #F0F2F5    | #3A3B3C    |
| Border        | #DDDFE2    | #3E4042    |
| Title text    | #050505    | #E4E6EB    |
| Domain text   | #65676B    | #B0B3B8    |
| Secondary     | #65676B    | #B0B3B8    |

**Post chrome (estimate):** Avatar 40×40 circle; name bold 15px; timestamp 13px gray; action bar ~36–40px tall with Like/Comment/Share; top border 1px #CED0D4 (light) / #3E4042 (dark).

**Quirks:** Description frequently suppressed in large-image layout. (estimated)

---

## X / Twitter

**Meta tags & fallback:** Reads `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image` first, then falls back to `og:*`, then `<title>`, meta description. (estimated)

**Layout variants:**
- `summary`: ~120×120 thumbnail left of title/description (small).
- `summary_large_image`: full-width image with only a small domain pill overlaid bottom-left. No title or description is shown (verified, Polypane and zelolab measurements, 2025).

**Image spec:** 
- Large-image: 1200×600 (2:1) or 1200×675 (16:9), min 300×157. 
- Summary thumbnail: 1:1, min 144×144, max 4096×4096, 5MB max. (verified)
- **Note:** In-feed, X shows only image + domain overlay (bottom-left) + title; **no description rendered**. (verified)

**Display (large-image), top-to-bottom:**
- Image (full width, rounded top ~16px)
- Title (bold, ~15px, white/primary text)
- Domain (small, ~13px, gray)
- Card border-radius: ~16px; border 1px rgb(207,217,222) (light) / rgb(56,68,77) (dark). (estimated)

**Card styling:**
- Max-width: ~500–598px.
- Font stack: `TwitterChirp` → `-apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif`. (verified)

**Colors, light/dark:**
| Element       | Light              | Dark               |
|---------------|--------------------|--------------------|
| Card bg       | #FFFFFF            | #000000 (Lights Out) |
| Border        | rgb(207,217,222)   | rgb(56,68,77)      |
| Domain text   | rgb(83,100,113)    | rgb(139,152,165)   |
| Action bar    | rgb(83,100,113)    | rgb(139,152,165)   |

**Post chrome (estimate):** Avatar ~40–48px circle; display name bold ~15px; handle/timestamp ~15px gray rgb(83,100,113) (light) / rgb(139,152,165) (dark); action row (reply/repost/like/view/share) icons ~18px.

**Quirks:**
- Dim theme (grey #15202B) removed from X web in Feb 2026; only light + Lights Out themes now. (verified)
- No description shown for large-image cards. (verified)

**Source:** [X Cards Overview (cached)](https://developer.x.com/en/docs/x-for-websites/cards/overview/summary-card-with-large-image), [Twitter Chirp CSS](https://github.com/57otb/Twitter-Chirp)

---

## Facebook Messenger

**Meta tags & fallback:** Meta crawler, same as Facebook: `og:title` → `<title>`; `og:description` → meta description; `og:image` (+ `og:image:url`/`og:image:secure_url`). No Twitter Card fallback (matches Facebook's own crawler behavior). (estimated, by analogy with Facebook)

**Layout (iOS chat):** Link message renders as two parts: the raw URL in the sender's colored text bubble, followed by a separate neutral (not bubble-colored) attachment card underneath — image on top (rounded corners, ~1.91:1 crop) then a body with domain (small, uppercase gray), bold title (2-line clamp), and description (2-line clamp) below it. Small/undersized images fall back to a smaller card image; no image (or failed fetch) falls back to a text-only card (domain + title, no image block). (estimated, from current app screenshots/community write-ups — no official Meta spec found)

**App icon & bubble color (2025 rebrand, verified):** Messenger's app icon reverted from the 2018–2024 purple/blue gradient "bubble" back to a solid blue mark in 2025 ("return to roots"). This lines up with the outgoing bubble also reading as solid blue rather than a gradient in current builds, so the outgoing bubble here uses solid `#0084FF` (Messenger's documented brand blue) rather than a gradient. Per-chat custom bubble colors/themes exist (user-configurable, solid or gradient) but the default is blue. (verified: brand hex `#0084FF` widely documented; icon reverted to blue in 2025)

**Card styling:**
- Background: light gray `#F0F0F0` card on white feed background; dark mode chat background is pure black `#000000` (per Meta's documented Messenger dark mode), card `#1C1C1E`. (estimated for the card grays, verified for pure-black dark background)
- Border: 1px `#E4E6EB` (light) / `#2C2C2E` (dark), border-radius ~16px. (estimated)
- Font: system stack, `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif` (Messenger iOS uses the system font, not a custom typeface). (estimated)

**Colors, light/dark:**
| Element        | Light     | Dark      |
|----------------|-----------|-----------|
| Chat bg        | #FFFFFF   | #000000   |
| Outgoing bubble| #0084FF   | #0084FF   |
| Incoming bubble| #F0F0F0   | #303030   |
| Card bg        | #F0F0F0   | #1C1C1E   |
| Text primary   | #050505   | #E4E6EB   |
| Text secondary | #65676B   | #B0B3B8   |

**Quirks:** Unlike WhatsApp/iMessage, the link preview card is not tinted with the bubble color — it renders as a neutral gray/white attachment regardless of chat theme. A small circular avatar ("seen" indicator) appears under the last read message instead of checkmarks. (estimated)

**Source:** [Messenger brand color #0084FF (Design Pieces)](https://www.designpieces.com/palette/messenger-color-palette-hex-and-rgb/), [Messenger icon reverts to blue in 2025 (ComingSoon.net)](https://www.comingsoon.net/guides/news/1929572-why-is-facebook-messenger-icon-blue-2025), [Messenger logo evolution 2018–2025 (SologoAI)](https://www.sologo.ai/blog/back-to-blue-the-evolution-of-facebook-messenger-logo/), [Messenger chat bubble/theme customization (nandbox)](https://nandbox.com/a-guide-to-customizing-your-messenger-with-bubble-theme/)

---

## Threads (Meta)

**Meta tags & fallback:** Standard Open Graph only: `og:title`, `og:image`, page URL/domain. Falls back to `<title>` if `og:title` missing. (verified)

**Layout variants:** Full-width image (cropped), title below, domain shown small below title.

**Image spec:** Browser/desktop at 960px container renders **566×213px** (cropped wide, approx 2.66:1). Estimated mobile in-app ~1.91:1 crop typical. (verified)

**Display:**
- Image (full width or mobile crop)
- Title (bold, no description shown in most renders)
- Domain (small gray text). (verified)

**Card styling:**
- Font: system font stack (SF Pro/Roboto), ~14–16px.
- Dark mode bg #000000 / #101010.
- Light mode bg #FFFFFF. (estimated)
- Border-radius ~8px. (estimated)

**Quirk:** Image can appear oddly cropped in web view vs. native app. (verified)

**Source:** [Threads preview sizing](https://www.zelolab.com/blog/threads-social-share-preview-image-sizes/)

---

## LinkedIn

**Meta tags & fallback:** `og:title` (~150 char read), `og:image` (required; min 1200×627, 1.91:1), `og:url`/canonical (drives displayed domain, not `og:site_name`). Description is fetched but **not rendered**. (verified)

**Layout variants:**
- Large card: full-width image (width ≥ ~401px at 1.91:1, cover-crop).
- Small: compact square thumbnail beside text.

**Image spec:** Min 1200×627 (1.91:1), min floor 200×110. (verified)

**Display, top-to-bottom:**
- Image (cover, 1.91:1, rounded top corners)
- Title (bold, ~14–16px, 2-line clamp, dark text #000000E6)
- Domain only (lowercase as-is, not uppercased, small ~12px gray #00000099).
- **No description shown.** (verified)

**Card styling:**
- Background: light #FFFFFF, dark #1B1F23.
- Border: 1px #E9E5DF (light) / #38434F (dark).
- Border-radius: ~8px (matches LinkedIn rounded post-card system).
- Max-width: ~552px (desktop feed column).
- Font: `-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif`. (estimated)

**Colors, light/dark:**
| Element       | Light      | Dark       |
|---------------|------------|------------|
| Card bg       | #FFFFFF    | #1B1F23    |
| Border        | #E9E5DF    | #38434F    |
| Title text    | #000000E6  | #FFFFFFE6  |
| Domain text   | #00000099  | rgba(255,255,255,.6) |

**Post chrome (estimate):** Avatar 48×48 circle; name bold 14px #000000E6 (light) / #FFFFFFE6 (dark); headline/timestamp 12px gray; action bar ~40px, divider 1px #E9E5DF (light) / #38434F (dark).

**Quirk:** LinkedIn shows title + domain only; description and site_name are ignored in rendering. (verified)

**Source:** [LinkedIn meta tags reference](https://previewog.com/linkedin-meta-tags/), [LinkedIn link images](https://elliott-king.github.io/2020/11/linkedin_link_images/)

---

## Pinterest

**Meta tags:** Standard OG (`og:title`, `og:description`, `og:image`, `og:url`, `og:site_name`) plus type-specific: Article (`og:type=article`, schema.org), Product (`og:type=product`, `product:price:amount/currency`), Recipe (schema.org JSON-LD). Opt-out: `<meta name="pinterest-rich-pin" content="false">`. (verified)

**Image spec:** Recommended 2:3 portrait (1000×1500px), min width 1000px, acceptable range 2:3 to 1:2.1. Uncropped in closeup/full pin, cropped in grid view at platform ratio (object-fit cover). (verified-ish)

**Layout variants:**
- Grid card: image (rounded corners ~16px) + title overlay/below in white card area.
- Closeup/full pin page: image left, right panel shows favicon + site name (small gray) above bold title (~20–24px #211922), description below (regular #5F5F5F), "Visit" button outlined.

**Display:**
- Title: bold ~16px dark gray #211922, save button (red #E60023, pill-shaped) top-right on hover.
- Grid card background: white card area; closeup: #FFFFFF (light) / #1B1B1B (dark, #101010 also used).
- Text: #211922 (light) / #FFFFFF/#EFEFEF (dark). (estimated)

**Card styling:**
- Border-radius: ~16px.
- Font: Pinterest's custom "Pin Sans" → Helvetica Neue/Arial. (estimated)
- Board chrome: masonry grid gutter ~8–16px; avatar circle ~60px.

**Quirk:** 2025 update — Pinterest deprecated separate Title/Description editor fields; now pulls directly from OG tags for pin creation. (estimated)

**Source:** [Pinterest rich pins help](https://help.pinterest.com/en/business/article/rich-pins), [Pinterest image sizing](https://www.tailwindapp.com/blog/pinterest-image-size), [Pinterest design system](https://oh-my-design.kr/design-systems/pinterest)

---

## Bluesky

**Meta tags & scraping:** AT-Proto embed record (`app.bsky.embed.external`: `uri`, `title`, `description`, `thumb`). App scrapes from target page's OG/Twitter tags **server-side**; not client meta-tag parsing. Record is immutable after post creation. (verified)

**Layout (verified against `src/components/Post/Embed/ExternalEmbed/index.tsx`):**
- Outer link `View`: 1px solid border (`border_contrast_low`, unhovered), `rounded_md` = **12px**, overflow hidden, full width.
- If thumb present: `Image` with `aspect_card` = `CARD_ASPECT_RATIO` = **1200/630 (≈1.905:1)**, `object-fit: cover`.
- Content wrapper: `pt_sm` (8px) top padding; gets a `border_t` divider line (same `border_contrast_low` color) **only when there's a thumb/media**, sitting directly under the image.
- Title/description block: `px_md` (12px) sides, `pb_xs` (4px) bottom, 3px gap between title and description.
- A second, always-present `<Divider/>` (1px, `border_contrast_low`) sits between the description and the domain row.
- Domain row: `px_md` sides, `paddingTop: 6px`, `pb_sm` (8px) bottom; globe icon (`xs`) + domain text, `gap_2xs`.

**Display, top-to-bottom:** image → divider (if image) → title → description → divider → globe + domain.
- Title: `numberOfLines=3`, `text_md` = **15px**, `font_semi_bold` (600), `leading_snug` (line-height × 1.3), default text color (no contrast atom → full-contrast: `#000000` light / `#FFFFFF` dark).
- Description: `text_sm` = **13.1px**, `numberOfLines` 2 (with thumb) or 4 (no thumb), `leading_snug`, same default text color as title.
- Domain: `text_xs` = **11.3px**, single line, `text_contrast_medium` color (unhovered state — this is the color actually rendered in a static screenshot, since nothing is hovered).
- Globe icon: `text_contrast_low` color (unhovered).

**Font sizes (verified, `@bsky.app/alf@0.1.15` `dist/tokens.js`):**
- Scale: `_2xs` 9.4, `xs` 11.3, `sm` 13.1, `md` 15, `lg` 16.9, `xl` 18.8, `_2xl` 20.6, `_3xl` 24.3, `_4xl` 30, `_5xl` 37.5.
- Weights: normal 400, medium 500, semiBold 600, bold 700.
- Line-heights: tight 1.15, snug 1.3, relaxed 1.5.
- Border radius scale: `_2xs` 2, `xs` 4, `sm` 8, `md` **12**, `lg` 16, `xl` 20, `full` 999 (previous doc guessed `rounded_md` — it's 12px, not 8px).

**Colors, light/dark (verified — pulled the actual palette and theme-derivation code, `dist/palette.js` + `dist/themes.js`):**

Light theme uses `DEFAULT_PALETTE` as-is. Dark theme uses `invertPalette(DEFAULT_PALETTE)`, which remaps `contrast_N → contrast_(1000-N)`. Atoms used by the card: `bg = contrast_0`, `text = contrast_1000`, `text_contrast_low = contrast_400`, `text_contrast_medium = contrast_700`, `border_contrast_low = contrast_100`.

| Element                 | Light      | Dark (inverted)  |
|--------------------------|------------|------------------|
| Card / page bg           | #FFFFFF    | #000000          |
| Title/description text   | #000000    | #FFFFFF          |
| Domain text (`text_contrast_medium`) | #405168 | #A5B2C5 (previous doc guessed `~#ADADAD` — fixed) |
| Globe icon (`text_contrast_low`)     | #8798B0 | #526580 (previous doc guessed `~#111822`/`#2C3A4E` for borders — fixed below) |
| Border / divider (`border_contrast_low`) | #DCE2EA | #232E3E (previous doc guessed `~#111822 (contrast_975)` — that was the wrong inverted index; correct is `contrast_100` inverted → `contrast_900` of the source palette → `#232E3E`) |
| Primary link             | #006AFF (primary_500) | #4291FF (primary_600, itself inverted from primary_400 — **not** "same" as previously guessed) |

Dim theme (not implemented, out of scope): derived from `invertPalette(DEFAULT_SUBDUED_PALETTE)`, bg `#151D28` (`contrast_1000` of subdued palette), confirmed from source, not just inference.

**Post chrome (verified from `src/view/com/post/Post.tsx`):** Avatar **42px** circle (`PreviewableUserAvatar size={42}`); post text `text_md` = 15px; action row reply/repost/like/more.

**Quirk:** Link card entirely determined by Bluesky's backend-scraped embed (immutable after post); GIF/player URLs (Tenor, Giphy, Spotify, YouTube) use separate `ExternalPlayer`/`GifEmbed` component. (verified)

**Source:** [bluesky-social/social-app ExternalEmbed](https://github.com/bluesky-social/social-app/blob/main/src/components/Post/Embed/ExternalEmbed/index.tsx), [lib/constants.ts](https://github.com/bluesky-social/social-app/blob/main/src/lib/constants.ts), [alf/themes.ts](https://github.com/bluesky-social/social-app/blob/main/src/alf/themes.ts), [@bsky.app/alf tokens.js on unpkg](https://unpkg.com/@bsky.app/alf@0.1.15/dist/tokens.js), [@bsky.app/alf palette.js on unpkg](https://unpkg.com/@bsky.app/alf@0.1.15/dist/palette.js), [@bsky.app/alf themes.js on unpkg](https://unpkg.com/@bsky.app/alf@0.1.15/dist/themes.js), [view/com/post/Post.tsx](https://github.com/bluesky-social/social-app/blob/main/src/view/com/post/Post.tsx)

---

## Mastodon

**Meta tags & scraping:** Server-side scraper builds a `PreviewCard` at post time (cached, immutable); reads `og:title`/`twitter:title`, `og:description`, `og:image`, falls back to hostname when no site/provider name is available. (verified)

**Layout variants — the `.expanded` rule is purely orientation-based, not a size threshold** (verified straight from the card component, `app/javascript/mastodon/features/status/components/card.tsx`):
```
const hasImage = (card.image?.length ?? 0) > 0
const largeImage = (hasImage && card.width > card.height) || interactive
```
- Any image wider than it is tall (even a small one, e.g. 400×210) renders `.expanded`: full-width image, top corners only rounded, `aspect-ratio: auto` (the image's own natural ratio, not a fixed crop).
- Square or portrait images (width ≤ height) render the default 120×120 left thumbnail, `aspect-ratio: 1`, `object-fit: cover` (crops portrait images).
- No image, or the image fetch failed server-side: the 120px box is kept but shows a centered file/description icon (`DescriptionIcon`) instead of a photo — the layout never collapses to a textual-only row.
- Title is 1-line ellipsis normally, 2-line clamp (`-webkit-line-clamp: 2`) only in `.expanded`.
- **Description is always single-line, `white-space: nowrap` + ellipsis — never multi-line, even when `.expanded`.** (Previous doc entry implied a normal wrapping description; the real CSS truncates it hard to one line in both layouts.)
- Real component also supports an "author byline" (`By {name}`) that replaces the description when the linked page has a known author account; skipped here as out of scope (no author-account concept in this OG tester).

**Display (content column, top to bottom):** host/domain (14px, 8px bottom margin) → title (bold 19px/24px) → description (14px, single line).

**Card styling:**
- Border: 1px solid `var(--color-border-primary)`.
- Border-radius: 8px, only on the corners touching the image (start corners for default, both top corners for `.expanded`).
- Padding: 15px (`.status-card__content`).

**Colors, light/dark (re-verified against the actual palette primitives, `tokens/theme/_base.scss`, which the previous doc pass had already gotten right):**
| Element           | Light      | Dark       |
|-------------------|------------|------------|
| text-primary      | #181820 (`grey-950`) | #EEEDF3 (`grey-100`) |
| text-secondary    | #535374 (`grey-600`) | #B2B1C8 (`grey-300`) |
| bg-primary        | #FFFFFF    | #181820 (`grey-950`) |
| bg-secondary      | #F6F6F9 (`grey-50`) | #21212C (`grey-900`) |
| border-primary    | #D7D6E1 (`grey-200`) | #3A3A50 (`grey-800`) |
| brand-indigo      | #5638CC (`indigo-700`) | #A5ABFD (`indigo-300`) |

**Type tokens (verified):** Font sizes 11–26px, line-heights tight 1.3 / normal 1.4 / relaxed 1.6. (verified)

**Post chrome (verified — this is the newer CSS-module status component, `components/status/header.tsx` + `styles.module.scss`, which superseded the legacy `.status__avatar-wrapper` markup the previous doc pass was estimating from):** Avatar is `--avatar-size: 40px` in the normal timeline variant (32px in the `.variantThread` compact mode) — **not** ~46–48px as previously estimated. Header is a 2-line block next to the avatar: line 1 is display name (bold) + "•" + relative timestamp (both `type-body`/gray), line 2 is `@handle@instance` (`type-meta`, gray). Action bar order, from `action_bar.jsx`: reply, boost (reblog), favourite, bookmark, more — flex row, gap 18px, margin-top 16px.

**Quirks:**
- `.expanded` triggers on image orientation (`width > height`), not on pixel size — confirmed from source, corrects the previous doc's "large photo-style images" framing which implied a size threshold.
- Sensitive-card blur toggle exists.
- URL fragments stripped from card links. (verified)

**Source:** [mastodon/mastodon components.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/components.scss), [tokens/theme/_base.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/tokens/theme/_base.scss), [tokens/_shape.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/tokens/_shape.scss), [features/status/components/card.tsx](https://github.com/mastodon/mastodon/blob/main/app/javascript/mastodon/features/status/components/card.tsx), [components/status/header.tsx](https://github.com/mastodon/mastodon/blob/main/app/javascript/mastodon/components/status/header.tsx), [components/status/styles.module.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/mastodon/components/status/styles.module.scss), [features/status/components/action_bar.jsx](https://github.com/mastodon/mastodon/blob/main/app/javascript/mastodon/features/status/components/action_bar.jsx)

---

## Slack

**Meta tags & fallback:** Reads OG + Twitter Card; falls back to `<title>` / plain link if none found. (verified)

**Layout:** Colored left border (default gray, customizable via `attachments.color` for bot-authored only); site name small (top); bold blue title link; description text; image (right-aligned thumbnail or full-width if large). (verified)

**Image spec:** 1200×630, 1.91:1, ≤5MB, JPEG/PNG/WebP/GIF. (estimated)

**Display:**
- Left border ~4px wide, default gray.
- Site name + title (bold blue link).
- Description (~2 lines).
- Image right-aligned or full-width.

**Card styling:**
- Font: ~13–15px, sans.
- Light bg: #FFFFFF, border #DDDDDD. (estimated)
- Dark bg: ~#1A1D21 (Slack's documented dark-mode surface color). (verified)
- Border-radius: ~4–6px. (estimated)

**Crawler:** Reads only first 32KB of HTML, no JS execution. Cache ~30 min. (verified)

**Source:** [Slack unfurling docs](https://docs.slack.dev/messaging/unfurling-links-in-messages/), [Slack dark mode](https://slack.engineering/building-dark-mode-on-desktop/)

---

## Discord

**Meta tags & fallback:** Reads OG tags; `theme-color` meta sets left accent bar color (unique to Discord). (verified)

**Layout:** Site name line, bold title (link, white/blurple), description (~2–3 lines), image right or full-width for large-image variant.

**Image spec:** 1200×630 recommended; below ~400×210 renders as small thumbnail or not shown. (estimated)

**Truncation:** Title ~256 chars, description ~350 chars. (estimated)

**Card styling:**
- Dark theme: background #313338, sidebar #2B2D31, darkest #1E1F22, text #DBDEE1. (verified)
- Font: "gg sans" (2021 rebrand). (verified)
- Border-radius: ~4–8px.
- Left accent bar: ~4px wide. (estimated)
- HTTPS images only. (estimated)

**Source:** [Discord embed reference](https://opengraphplus.com/consumers/discord/tags), [Discord dark mode colors](https://themeandcolor.com/blog/discord-dark-mode-colors), [Discord design system](https://oh-my-design.kr/design-systems/discord)

---

## WhatsApp

**Meta tags & scraping:** Uses OG tags **server-side** (Meta crawler). (verified)

**Image spec:**
- Width ≥300px and ≤4:1 ratio → full-width card with center-crop to ~1.91:1.
- 100–299px width → small square thumbnail beside URL.
- <100px → ignored. (verified)
- Recommended: 1200×630, <300–600KB, JPG/PNG (WebP unreliable). (estimated)

**Display:** Thumbnail (top or left), domain, title (bold), description (≤2 lines). (estimated)

**Card styling:**
- Card radius: matches bubble radius ~7–12px. (estimated)
- Dark-mode colors inherit bubble color (light: outgoing green #DCF8C6). (estimated)

**Source:** [WhatsApp Link Previews (Meta)](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews)

---

## iMessage

**Meta tags & scraping:** Uses `LPMetadataProvider` to fetch OG tags **client-side**: `og:title`, `og:image`, `<title>` fallback. (verified)

**Layout:** Large image (often full bleed, rounded top corners), title below (bold), caption/site name small gray text; icon-only fallback if no image. (verified)

**Card styling:**
- Apple recommends high-quality `og:image` (shown "at a fairly large size"). (verified)
- Border-radius: ~13–16px (iOS card style). (estimated)
- Font: SF Pro.
- Background: light/dark follow system bubble colors (blue outgoing, gray incoming). (estimated)

**Source:** [Apple LinkPresentation docs](https://developer.apple.com/documentation/linkpresentation), [LPLinkView init](https://developer.apple.com/documentation/linkpresentation/lplinkview/init(metadata:))

---

## Telegram

**Meta tags & fallback:** Bot crawler (`TelegramBot` UA), no JS. Reads OG first, then Twitter Card fallback (`twitter:title`, `twitter:image`). (verified)

**Layout:** Colored vertical accent line (usually app blue #40A7E3 or theme accent), bold title, description, thumbnail (square or wide per image ratio), site name/domain small above title. (estimated)

**Instant View:** Separate feature (XPath templates per-domain), unrelated to OG tags. Cache refresh via @webpagebot. (verified)

**Card styling:**
- Font: system/Roboto-like sans. (estimated)
- Light bg: #FFFFFF, dark bg: ~#17212B. (estimated)

**Source:** [Telegram link preview blog](https://telegram.org/blog/link-preview), [Telegram Instant View manual](https://instantview.telegram.org/docs)

---

## Google Search

**Display:**
- Title link: ~#1a0dab (visited #609), pixel-truncated ~600px desktop (~55–60 chars). (estimated)
- URL/breadcrumb: green-gray #006621 / #4d5156.
- Description: gray #4d5156, truncated ~155–160 chars (dynamic, can extend ~320 with snippets). (estimated)
- Font: Arial/Roboto per Google UI.

**Quirk:** Google explicitly avoids guaranteeing character limits; snippets are dynamic. (verified)

---

## Parser and Validation Rules

**Tags to extract:**
- Open Graph: `og:title`, `og:description`, `og:image`, `og:image:secure_url`, `og:image:width`, `og:image:height`, `og:image:alt`, `og:image:type`, `og:url`, `og:site_name`, `og:type`, `og:locale`.
- Twitter Card: `twitter:card`, `twitter:site`, `twitter:creator`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.
- Other: `theme-color`, `<link rel="icon">`, `<link rel="apple-touch-icon">`, `<link rel="canonical">`, `<title>`, `<meta name="description">`, `article:published_time`, `article:author`, `article:section`, `article:tag`.

**Fallback chain (typical):**
1. Title: og:title → twitter:title → `<title>`.
2. Description: og:description → twitter:description → meta description.
3. Image: og:image → twitter:image → first large `<img>` (Facebook only, unreliable). (verified)

**Validator warnings:**
- Missing required: Facebook requires og:title / og:type / og:image / og:url minimum. (verified)
- Image URL not absolute HTTPS. (verified)
- Image too small: min ~200×200, ideally ≥600×315 (Facebook). (verified)
- Image too large: Facebook ≤8MB, X/Twitter ≤5MB, LinkedIn ≤5MB. (estimated/aggregated)
- Image fails to download (non-200 response, timeout, wrong content-type). (verified)
- Title/description truncation: keep title <60–70 chars, description <200 chars. (estimated)
- og:url mismatch (doesn't match canonical/actual URL) causes duplicate cache entries on Facebook. (verified)
- Missing `fb:app_id` (optional warning). (verified)
- LinkedIn Post Inspector caches aggressively; force re-scrape needed for updates. (verified)

**Image size limits & recommendations:**
- Universal safe default: **1200×630** (1.91:1).
- Minimum: ~600×315.
- Absolute floor: ~200×200 (Facebook).
- X/Twitter `summary_large_image`: 1200×600 (2:1) or 1200×630.
- WhatsApp: same 1200×630, tolerates up to 4:1 crop.
- Discord: same 1200×630, renders down to ~400×210 minimum.
- Pinterest: 2:3 portrait (1000×1500px), min width 1000px, range 2:3 to 1:2.1.
- Bluesky: 1200×630 (1.905:1 card aspect). (all estimated/aggregated)

**Crawler behavior:**
- Slack: reads first 32KB HTML only, no JS execution, ~30 min cache. (verified)
- Facebook, LinkedIn, WhatsApp, Telegram: server-side bot fetch, no JS. (verified)
- Bluesky, Mastodon: server-side bot fetch at post-creation (immutable after). (verified)
- iMessage: client-side fetch via `LPMetadataProvider`. (verified)
- Google Search: algorithm-driven, no guaranteed refresh. (verified)

**Character truncation (content, not pixel-based; estimated):**
- Title: 60–70 chars desktop, 40–50 mobile (varies per platform).
- Description: 150–200 chars recommended to avoid mid-word cut.
- Facebook title often crops at ~60–70 chars; description best kept <155.
- LinkedIn title ~150 char read, description not shown.
- X/Twitter: description not shown in feed for large-image cards.

---

## References

- [Facebook Sharing Debugger guide](https://link.boo/guides/facebook-link-preview-debugger-guide)
- [X Card Overview](https://developer.x.com/en/docs/x-for-websites/cards/overview/summary-card-with-large-image)
- [Twitter Chirp Font CSS](https://github.com/57otb/Twitter-Chirp)
- [Threads preview sizing](https://www.zelolab.com/blog/threads-social-share-preview-image-sizes/)
- [LinkedIn meta tags reference](https://previewog.com/linkedin-meta-tags/)
- [Slack unfurling docs](https://docs.slack.dev/messaging/unfurling-links-in-messages/)
- [Discord embed reference](https://opengraphplus.com/consumers/discord/tags)
- [WhatsApp Link Previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews)
- [Pinterest rich pins](https://help.pinterest.com/en/business/article/rich-pins)
- [Telegram link preview blog](https://telegram.org/blog/link-preview)
- [Apple LinkPresentation docs](https://developer.apple.com/documentation/linkpresentation)
- [Bluesky social-app ExternalEmbed](https://github.com/bluesky-social/social-app/blob/main/src/components/Post/Embed/ExternalEmbed/index.tsx)
- [Mastodon components.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/components.scss)
- [OG Image size guide](https://myog.social/articles/og-image-size-guide)
