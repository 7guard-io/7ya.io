# 7YA.IO — Site Operations, Analytics, Social Feeds & Visual QA Tracker

Updated: 2026-12-23 · Repository: `7guard-io/7ya.io` · Production: Cloudflare Pages (`7ya-io` -> `https://7ya.io/`)

---

## 1. Analytics & Measurement (`GA4` + Cloudflare)

| Item | Status | Owner / Location | Next Action |
|---|---|---|---|
| GA4 Measurement ID `G-PVKYN39ZNF` | **FIXED IN PR** | `scripts/inject-ga4.mjs` | Merge & deploy so `gtag('config', 'G-PVKYN39ZNF')` goes live across all 172 HTML pages |
| GA4 Artifact Gate (`config` check) | **ENFORCED** | `scripts/check-ga4-artifact.mjs` | Build now fails if `gtag('config', 'G-PVKYN39ZNF')` is missing |
| Engagement Events (`world_navigation`, `social_outbound_click`, `section_expand`, `ask_igor_open`) | **ADDED IN PR** | `scripts/inject-ga4.mjs` | Verify live events in GA4 Realtime after merge |
| Historical Pre-Fix Traffic Check | **OWNER ACTION** | Cloudflare Dashboard -> `7ya.io` -> `Analytics & Logs -> Traffic` | Check Cloudflare CDN traffic & enable Cloudflare Web Analytics if not enabled |
| Consent-gated PostHog (`PR #657`) | **OPEN / REVIEW** | `7guard-io/7ya.io#657` | Decide whether GA4 + Cloudflare Web Analytics is sufficient before merging PostHog |

---

## 2. Social Networks & Facebook / Meta Visibility

| Source / Network | Current State on `7ya.io` | Technical Note / Next Action |
|---|---|---|
| Reviewed Meta Edition (Instagram + StartOn Facebook — 59 items) | **NOW VISIBLE ON HOMEPAGE & `/media/`** | Unhidden from closed homepage drawer (`scripts/7ya-home-discovery-20261216.js`) and `/media/` default view |
| Viral Front (TikTok / Instagram / YouTube / Facebook highlights) | **NOW VISIBLE ON HOMEPAGE** | Kept visible directly on `/` in all 4 locales |
| Personal Facebook Profile (`vepretski` / `vepretski7` / `Igor Ido Vepretski`) | **ARCHIVED RECORDS VISIBLE (`master-public-record`, `facebook-public-index`, `facebook-archive`)** | Meta Graph API does **not** allow third-party apps to read personal Facebook profile feeds directly (Pages, Instagram Business/Creator, and Threads only). Personal posts are added via owner-authorized exports/recovery waves after privacy review (`audit-public-projection.mjs`). |
| Live `/api/social-feed` Endpoint (`functions/api/social-feed.js`) | **READY FOR CLOUDFLARE SECRETS** | To enable live Instagram, Threads & Facebook Page updates on Cloudflare Pages, configure secrets in Cloudflare Pages (`Settings -> Environment variables`): `IG_ACCOUNTS_JSON`, `THREADS_USER_ID`, `THREADS_ACCESS_TOKEN`, `FACEBOOK_PAGE_ID`, `FACEBOOK_PAGE_ACCESS_TOKEN` (never commit tokens to Git). |
| Metricool TikTok/Instagram Snapshots | **DATED SNAPSHOTS (`2026-12-13` / `2026-12-14`)** | Follow `docs/ADR-20261206-cloudflare-metricool-refresh.md` for scheduled build-time refresh |

---

## 3. Site-Wide Visual & Physical QA Matrix (Desktop `1440×900` + Mobile `390×844`)

| Defect Category | Affected Routes | Fix Applied | Verification |
|---|---|---|---|
| Duplicate legacy header (`header.site-header` / `.topbar` / `.top`) | `/influence/`, `/starton/`, `/contact/`, `/7ya/` | Hidden cleanly via `styles/7ya-sitewide-visual-polish-20261223.css` | Playwright Desktop + Mobile |
| 3–4 stacked top bars eating 390–550px on mobile | All inner world & editorial routes | Unified sleek dark single-row `nav.seven-human-nav`, compact dark `aside.seven-person-anchor` (38px/32px avatar), single-row horizontal `nav.seven-worlds` ribbon | Playwright Desktop + Mobile |
| `<h1>` pushed 2,529–6,868px below fold | `/evidence/`, `/7ya/`, `/articles/`, `/ledger/`, `/entity/`, `/go/` | Moved `seven-route-editorial` insertion after first `<h1>` hero section in `scripts/original-chapter-index-20261209.mjs` | Playwright Desktop + Mobile |
| Floating debug pill (`DAILY COMPOSITION · EVIDENCE STABLE`) overlapping buttons | `/influence/` and legacy pages | Hidden cleanly in `styles/7ya-sitewide-visual-polish-20261223.css` | Playwright Desktop + Mobile |
| Broken external `yitweb` hotlink leaving empty hero box | `/starton/` | Replaced with verified local owned StartOn assets (`legacy-starton-working-portrait.webp`, `starton-founders-portrait.webp`, `SOx8DUXFIEw.webp`) | Build gate + Playwright |
| Repeated identical headphones portrait & black avatar circle | `/contact/` | Distinct owned studio portrait (`igor-studio-headshot-20261218.webp`) + explicit avatar `opacity/filter/object-fit` | Playwright Desktop + Mobile |
| Low contrast on localized `#work` cards | `/en/`, `/ru/`, `/ar/` | Unified dark high-contrast card surfaces & bronze links across all locales | Playwright Desktop + Mobile |
| Unbalanced 2-column empty void on `/evidence/` gallery | `/evidence/` | Balanced 2-column grid in `styles/7ya-sitewide-visual-polish-20261223.css` | Playwright Desktop + Mobile |
| Mid-date line breaks (`2022-` / `09-20`) & collided stat labels | All routes | `white-space: nowrap` on `time`, `bdi[dir="ltr"]`, `.im-metrics span` + flex gap | Playwright Desktop + Mobile |
| English `"Control ⌘K"` pill on Hebrew pages & footer overlap | `/evidence/` & all inner pages | Unconditional localization in `scripts/7ya-control-layer-20260726.js`, hidden on mobile, footer bottom padding clearance | Playwright Desktop + Mobile |
| Legacy neon-green (`#8cff00`) clashing with bronze/editorial theme | `/igor-vepretski/`, `/influence/` | Harmonized to warm editorial bronze (`#e4c99b`) | Playwright Desktop + Mobile |

---

## 4. Release & Verification Discipline

1. Never push directly over production without passing `npm run build:cloudflare`.
2. After PR merge to `main`, verify live `https://7ya.io/deploy-meta.json` matches the merged commit SHA.
3. Verify GA4 Realtime receives `page_view` and custom events from `https://7ya.io/`.
4. Rollback path: Cloudflare Pages deployment history or `git revert`.
