# Canonical Identity & Social Graph — 7YA

**Status:** source of truth for entity, social profiles, and homepage connection  
**Date:** 2026-12-09  
**Scope:** A (social on `/`) + B (identity path) + C (single graph)  
**Rule:** do not invent metrics or private events. Public profiles only.

## Person

- **Name:** Igor Vepretski / איגור ופרצקי
- **Canonical URL:** https://7ya.io/
- **Person route:** https://7ya.io/igor-vepretski/
- **Portrait (real only):** `/assets/igor-home-portrait-20260712.jpg` (+ `.webp`)
- **Line:** from darkness to unity / לצאת מהחושך, לאחד את השינוי

## Primary social (must appear on `/`)

| Network | URL | Notes |
|---------|-----|--------|
| Instagram main | https://www.instagram.com/igor.vepretski/ | Primary |
| Instagram archive | https://www.instagram.com/vepretski.igor/ | Second account |
| TikTok | https://www.tiktok.com/@igor.vepretski | |
| YouTube | https://www.youtube.com/@IgorVepretski | |
| Facebook | https://www.facebook.com/vepretski7 | Prefer over legacy |
| LinkedIn | https://www.linkedin.com/in/vepretski/ | |
| Threads | https://www.threads.net/@igor.vepretski | |
| X | https://x.com/igorvepretski | |
| Telegram | https://t.me/vepretski | Primary contact path |
| GitHub | https://github.com/vepretski | Builder surface |

## Secondary / creative

| Network | URL |
|---------|-----|
| Spotify | https://open.spotify.com/artist/0fgRoQ6PoCHlVCIr8a5d6u |
| Apple Music | https://music.apple.com/us/artist/ido-vepretski/1527248864 |
| Academia | https://igorvepretski.academia.edu/ or independentresearcher.academia.edu/vepretski |
| StartOn | https://starton.org.il/ |

## Homepage contract (`/`)

1. **Head:** keep all `rel="me"` links above; keep Person `sameAs` in JSON-LD aligned with the primary table.
2. **First fold:** person before system — real portrait, human lead, no dashboard chrome.
3. **Visible social row:** after hero actions (or inside hero proof strip), render text labels for every primary network — not generic icon packs.
4. **Footer:** routes stay as-is; add the same primary social set so `/` always exposes the full graph without scrolling the corpus.
5. **Corpus sections:** social posts remain source-linked moments, not a link farm.

## Visual constraints (D)

- Palette: warm paper / ink (`#0b0a09`, `#151311`, `#f3eee6`, `#9b9288`, `#c9b8a0`)
- Real photographs only — no AI faces, no stock
- Geometric 7 mark — not a face logo
- Mobile-first; 44px min hit targets already required on home

## Architecture note

- **Live production content** is served from the **7guard-io/7ya.io** line (Cloudflare-fronted), not from the thinner `vepretski/7ya.io` packages mirror.
- Do not overwrite the richer live human-cut with an older emergency Creatorverse mirror on `gh-pages`.
- Isolated agent branches remain the integration path; promote only after visual QA.
