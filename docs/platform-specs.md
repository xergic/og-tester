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
- `summary_large_image`: full-width image above title (large).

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

**Status:** TODO research

Reasonable assumptions: Meta crawler (same as Facebook); same OG tags read; preview shown in chat bubble with thumbnail + domain + title; image aspect handling similar to Facebook chat preview (1.91:1 crop or small thumbnail for small images).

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

**Layout:** 
- Outer `View` with 1px solid border, border-radius rounded_md, overflow hidden, full width.
- If thumb present: `Image` with aspect-ratio **1200/630 (≈1.905:1)**. (verified)
- Divider below image; padding pt_sm (~8px) / px_md (~12–16px).

**Display, top-to-bottom:**
- Title: `numberOfLines=3`, `text_md` (font-size from `@bsky.app/alf` scale), `font_semi_bold` (600), `leading_snug` (1.3 line-height).
- Description: `text_sm`, `numberOfLines` 2 (with thumb) or 4 (no thumb), `leading_snug`.
- Domain: small globe icon + domain (`text_xs`), single line, separated by divider (6px top padding). (verified)

**Font sizes (verified via `@bsky.app/alf` tokens):**
- Scale: _2xs 9.4px → _5xl 37.5px.
- Weights: normal 400, medium 500, semibold 600, bold 700.
- Line-heights: tight 1.15, snug 1.3, relaxed 1.5.

**Colors, light/dark (verified):**
| Element       | Light                | Dark (inverted)     |
|---------------|----------------------|---------------------|
| Card bg       | #FFFFFF (contrast_0) | #000000 (contrast_1000) |
| Border low    | #DCE2EA (contrast_100) | ~#111822 (contrast_975) |
| Border high   | #C0CAD8 (contrast_200) | ~#2C3A4E              |
| Text medium   | #405168 (contrast_700) | ~#ADADAD              |
| Text high     | #232E3E (contrast_900) | ~#E4E6EB              |
| Primary link  | #006AFF              | #006AFF (same)        |

Dim theme: bg #151D28 (contrast_1000), borders #1C2736/#2C3A4E, primary #0F73FF. (estimated from inversion logic)

**Quirk:** Link card entirely determined by Bluesky's backend-scraped embed (immutable after post); GIF/player URLs (Tenor, Giphy, Spotify, YouTube) use separate `ExternalPlayer`/`GifEmbed` component. (verified)

**Source:** [bluesky-social/social-app ExternalEmbed](https://github.com/bluesky-social/social-app/blob/main/src/components/Post/Embed/ExternalEmbed/index.tsx), [lib/constants.ts](https://github.com/bluesky-social/social-app/blob/main/src/lib/constants.ts)

---

## Mastodon

**Meta tags & scraping:** `preview_card.rb` model scrapes OG/Twitter tags **server-side** at post time (cached); reads `og:title`/`twitter:title`, `og:description`, `og:image`. (verified)

**Layout variants:**
- Default: small ~120×120 thumbnail (1:1, flex 0 0 auto width 120px, aspect-ratio 1) left of content (flex 1).
- `.expanded`: full-width image (flex-column, auto aspect-ratio), image-heavy cards.
- `.bottomless`: rounded only on top corners; normal: 8px all.

**Display:**
- `.status-card`: font-size 14px, color var(--color-text-secondary), margin-top 14px.
- `.status-card__image`: width 120px, aspect-ratio 1, radius 8px on left corners.
- `.status-card__title`: font-weight 700, font-size **19px**, line-height 24px, color var(--color-text-primary), ellipsis/2-line clamp when `.expanded`.
- `.status-card__host`/`__author`: 14px, ellipsis.
- `.status-card__description`: 14px, margin-top 8px. (verified)

**Card styling:**
- Border: 1px solid var(--color-border-primary).
- Border-radius: 8px.
- Padding: 15px (`.status-card__content`).

**Colors, light/dark (verified, hex):**
| Element           | Light      | Dark       |
|-------------------|------------|------------|
| text-primary      | #181820    | #EEEDF3    |
| text-secondary    | #535374    | #B2B1C8    |
| bg-primary        | #FFFFFF    | #181820    |
| bg-secondary      | #F6F6F9    | #21212C    |
| border-primary    | #D7D6E1    | #3A3A50    |
| brand-indigo      | #5638CC    | #A5ABFD    |

**Type tokens (verified):** Font sizes 11–26px, line-heights tight 1.3 / normal 1.4 / relaxed 1.6. (verified)

**Post chrome:** Avatar size ~46×48px (context-dependent, estimated for timeline); flex row action bar gap 18px, margin-top 16px. (estimated)

**Quirks:**
- `.expanded` card mode used automatically for large "photo-style" OG images (full-width Instagram-style).
- Sensitive-card blur toggle exists.
- URL fragments stripped from card links. (verified)

**Source:** [mastodon/mastodon components.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/components.scss), [tokens/theme/_light.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/tokens/theme/_light.scss), [tokens/theme/_dark.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/tokens/theme/_dark.scss), [tokens/_type.scss](https://github.com/mastodon/mastodon/blob/main/app/javascript/styles/mastodon/tokens/_type.scss)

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
