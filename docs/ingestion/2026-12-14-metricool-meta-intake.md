# Meta / Metricool offline intake (2026-12-14)

Extends the approved December 6 Metricool refresh architecture; does not activate a new provider or change the public runtime.

Run from repository root:
`node scripts/metricool-meta-intake.mjs <private-batch.json> [reviewed-allowlist.json]`
`node --test scripts/test-metricool-meta-intake.mjs`

The batch has schemaVersion 1, source "Metricool read-only Facebook analytics", accountId (provider page ID), observedDate (YYYY-MM-DD), and records (id, url, providerDate, format photo or reel, metrics). The approved list is an array with exact id, url, accountId, publicVerified, privacyReviewed and owned flags; all three flags must be explicitly true. Provider-local dates are preserved without guessing a timezone. Missing counters stay null. Reach, impressions and video views remain distinct.

The CLI emits counts only, never rewrites public snapshots. A caller may use the exported reconcile function for a later governed build adapter. Unknown posts stay private; empty or incomplete results never delete historical content. Do not commit private inputs or raw exports.

First observed batch: 7 unique Facebook items (2 feed photos, 5 reels); 0 eligible because originals and visibility could not be independently reviewed. Instagram and Threads are not connected through the observed Metricool brand. Personal Facebook history requires a separately authorized owner export. Live social-feed configuration remains a separate gate. No scheduler, credentials, public projection or release is changed by this patch.

## Instagram connection follow-up
The authorized @igor.vepretski connection returned 20 feed posts and 76 reels in 2026; stories returned zero. The 2025 query returned no rows in all three formats, not proof of no historical publications. Combined with the prior Facebook batch, 103 distinct normalized URLs were compared against the live 560-record impact archive: three exact owned public matches and 100 pending public/privacy review. Only the three existing Instagram records are projected by the dated refresh adapter; no new public items are added. Older plays are retained as a separate historical observation, not equated with new views. The homepage viral card uses the same date, source and metrics. The second Instagram account and Threads were not returned by brand settings. Private provider inputs and pending URLs remain outside Git. No new scheduler or live API activation.

## Public embed preview review — follow-up
After the first refresh, four original Instagram embed previews were rendered in a clean browser without login. Three adult-focused public previews were selected for the existing impact index and native opt-in players: DfXJfMjgm95, Dfq3FNEgg5V, DgJ5pbYg9F-. Titles describe visible preview/audio labels only. Full playback was not verified; source links remain available. The family-themed Dflv_QUgLkL candidate remains private pending full privacy review. No screenshot, media file, raw caption, or ephemeral URL is committed. Three new public archive candidates and three existing metric updates are now in the build, leaving 97 pending candidates. No production promotion.
