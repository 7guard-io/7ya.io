# 7YA — Living Life Album
Owner-approved direction, 2026-12-13. Implementation and production acceptance remain separate.

## Product
A documentary life album, not a CV or an administrative dashboard. Original media leads; human captions connect moments. Provenance, rights, dated metrics and uncertainty remain available on demand, not in the primary story. No stock or AI-generated faces.

## Seven editorial worlds
| World | Existing route/lane mapping |
| --- | --- |
| Human | origin |
| Service | service |
| Voice | voice |
| Artist | music |
| Change | starton |
| Mind | research |
| Future | now |
Impact remains a cross-cutting evidence/distribution layer; retain existing routes and anchors until migration is verified.

Four visitor paths: meet the person, watch/listen, explore ideas, participate/create. Use canonical existing localized routes. HE/EN/RU/AR, responsive and keyboard accessible.

## Source intake
Facebook first (2008 onward), then YouTube/Shorts, Instagram/Threads, TikTok, public press/interviews/podcasts, music catalogues, authorized Drive/Dropbox/album media. Record source access and review completeness; distinguish index coverage, actual media assets, visible placement and live playback. Prioritize unseen original material and avoid exact source/asset duplicates. A public link is not rights clearance. Do not publish private, family/minor, financial, legal or operational information without explicit current approval. Preserve withheld material outside public outputs.

One canonical record per publication/asset identity, with source URL, type, date/date-type, editorial world, multilingual title and human caption, rights/approval, actual asset and verification status. External redistribution may have separate evidence records; never add overlapping metrics. Existing data and schemas should be reused rather than introducing parallel catalogs.

## Delivery order
P0: existing site and release integrity; visible original chapter media and four visitor paths.
P1: source coverage reconciliation; missing original visuals; playable and source-linked interviews, creator work, public reception; curated 100 moments.
P2: cross-world search, discovery, accessible AI references and actionable community/create pathways.
777 distinct visual items is an aspirational curatorial target, not a quota or a claim. Publish fewer if source, rights or quality are insufficient.

## Acceptance
- Every world has relevant original media, with no misleading placeholders.
- Four visitor paths work on all four locales; no broken links or mobile overflow.
- Original assets render, and playback is checked independently of URL presence.
- Coverage report distinguishes searched, indexed, approved, visually placed and verified-live records; excludes duplicates.
- Human storytelling is separate from internal audit language.
- No new paid services; retain canonical 7guard-io/7ya.io and Cloudflare Pages.
- Run npm run ci:local, then required release checks and verify the deployed commit, desktop/mobile and public routes before claiming completion.
- Production deployment requires the explicit release trigger; this document does not grant it.

This contract documents the approved product direction, not completion of all phases.

## Film and counter refresh

- For each candidate, check the original public YouTube publication and channel, embed availability, publication date, poster and privacy. Add an individually cleared entry to `data/reviewed-story-films.json` only after the public impact catalog contains the same owned ID. Store the SHA-256 of the reviewed hqdefault.jpg bytes, four editorial titles, topic and review date. The date on a card refers to publication. Exclude private, restricted and unreviewed material. A changed or removed poster needs a fresh review.
- Keep the order of the editorial manifest. The build creates the home strip and topic-specific chapter selections, and sorts `/feeds/films.xml` by publication time. Use the film URL for attribution. Repeated appearances across chapters count as one publication. The browser starts a single film or a playlist of filtered results only after a visitor chooses it.
- The next approved Metricool refresh needs one new sanitized `knowledge/metricool-public-tiktok-snapshot-YYYYMMDD.json` with the same schema as 20261213. Retain earlier observations. The adapter validates that the newest snapshot covers the same 118 canonical posts as 20261210 and rejects unknown fields, gaps, duplicates and invalid counters. A failed build leaves the deployed observation in place. Preserve the read-only collection and review process in the Metricool ADR.
- Run `npm run ci:local` and `npm run release:gate`. Check the preview in all four languages on desktop and mobile. Check thumbnail delivery, filtered playback, original links, chapter actions and feed separately. An embed loading is insufficient evidence of playback. Production requires the existing owner trigger.
