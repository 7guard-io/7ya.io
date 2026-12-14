# Meta / Metricool offline intake (2026-12-14)

Extends the approved December 6 Metricool refresh architecture; does not activate a new provider or change the public runtime.

Run from repository root:
`node scripts/metricool-meta-intake.mjs <private-batch.json> [reviewed-allowlist.json]`
`node --test scripts/test-metricool-meta-intake.mjs`

The batch has schemaVersion 1, source "Metricool read-only Facebook analytics", accountId (provider page ID), observedDate (YYYY-MM-DD), and records (id, url, providerDate, format photo or reel, metrics). The approved list is an array with exact id, url, accountId, publicVerified, privacyReviewed and owned flags; all three flags must be explicitly true. Provider-local dates are preserved without guessing a timezone. Missing counters stay null. Reach, impressions and video views remain distinct.

The CLI emits counts only, never rewrites public snapshots. A caller may use the exported reconcile function for a later governed build adapter. Unknown posts stay private; empty or incomplete results never delete historical content. Do not commit private inputs or raw exports.

First observed batch: 7 unique Facebook items (2 feed photos, 5 reels); 0 eligible because originals and visibility could not be independently reviewed. Instagram and Threads are not connected through the observed Metricool brand. Personal Facebook history requires a separately authorized owner export. Live social-feed configuration remains a separate gate. No scheduler, credentials, public projection or release is changed by this patch.
