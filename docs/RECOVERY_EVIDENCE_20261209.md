# Human-first recovery — 2026-12-09

## Production truth (verified)

- Live: https://7ya.io — Cloudflare Pages
- deploy-meta.json: source_commit `a5f78d4abbf0fb2f2213fa69c063b4988d32a409`, branch `main`, provider `cloudflare-pages`, build_date_jerusalem `2026-12-09`
- Repo source homepage: `index.html` @ main (blob SHA `ebdf8e07…`, ~102KB) is the documentary shell
- Live HTML is expanded (~1.2MB) by `scripts/compact-personal-experience.mjs` during build (living-worlds, memory nav, media density)
- Social platforms already present mid-page via `.social-platforms`; hero/footer lacked a first-fold identity strip

## What this branch recovers / implements

1. **Intact index.html** restored from main (no placeholder / emergency shell)
2. **Hero social strip** (`.hero-social`) — all 10 public profiles with `rel=me`, 44px touch targets
3. **Footer social strip** (`.footer-social`) — same graph
4. **JSON-LD sameAs** expanded: Instagram archive + GitHub
5. **link rel=me** for GitHub in `<head>`
6. **CSS** `styles/canonical-social-20261209.css` — warm-paper documentary labels (#9b9288 / #c9b8a0 / #f3eee6)

## Profiles (canonical)

- Instagram https://www.instagram.com/igor.vepretski/
- Instagram archive https://www.instagram.com/vepretski.igor/
- TikTok https://www.tiktok.com/@igor.vepretski
- YouTube https://www.youtube.com/@IgorVepretski
- Facebook https://www.facebook.com/vepretski7
- LinkedIn https://www.linkedin.com/in/vepretski/
- Threads https://www.threads.net/@igor.vepretski
- X https://x.com/igorvepretski
- Telegram https://t.me/vepretski
- GitHub https://github.com/vepretski

## Preserved

- Life album 8 chapters, first-person video, personal-moments grid, audience-pulse, original portrait `/assets/igor-home-portrait-20260712.webp`
- No stock images, no AI faces
- Locale routes HE/EN/RU/AR

## Not done in this commit (next execution)

- New verified media assets from archives (requires authorized Drive/Dropbox curation)
- Igor AI / 7YA Create deep integration beyond existing routes
- Production deploy (approval gate)

## Validation checklist before merge

- [ ] Diff shows only identity/social surgical changes + CSS
- [ ] `node scripts/compact-personal-experience.mjs` (or site build) still succeeds
- [ ] Mobile: hero social wraps, 44px targets
- [ ] Desktop: first-fold shows person + network before system UI
- [ ] Screenshots before/after hero + footer
