# ADR — Production origin and dated Metricool refresh
Date: 2026-12-06 · Status: Accepted for architecture; recurring refresh implementation pending.

## Production authority
Cloudflare Pages project `7ya-io`, GitHub `7guard-io/7ya.io@main`, build `npm run build:cloudflare`, output `dist`. AppDeploy is **SUPERSEDED / DEPRECATED for active production** as of this clarification (2026-12-06); original cutover 2026-09-30. `appdeploy-live/CURRENT.json` is a historical pointer as of 2026-09-05, not current runtime authority. Do not delete historical evidence or redirect traffic. No DNS, cache-rule or environment changes were needed.

## Production receipt — PR #540
- Merged commit b0ea69a130e570632682ac465455dc1e54ed64e8.
- Both canonical and Pages origin cache-busted deployment metadata returned HTTP 200 and the exact commit.
- All eight public home/influence routes HE/EN/RU/AR returned HTTP 200 and the same dated summary: 118 posts; 290232 views; 11057 likes; 1002 comments; 2121 shares (not unique people).
- Mobile browser viewport 390x844: correct document language/direction on eight routes; no document-level horizontal overflow in stable checks; four home cards returned 1218 views and the matching original URL; all four localized home influence navigation links reached correct paths. Archive details/search worked in all four languages, 488 -> 154 for "7YA" -> 488 after clear. HE/RU required fresh direct-route retry; first interactions were not successful. This is scoped browser verification, not real iPhone/Safari or complete pixel, playback, accessibility or E2E acceptance.
- Earlier fresh feed GET returned HTTP 200; existing feed is a dated static curated projection, not proof of current OAuth or live sync.
- No dashboard-level environment/settings access or complete runner log was available. No purge warranted because both public origins converged.
- Rollback: previous Cloudflare production deployment or governed Git revert.

## Decision: build-time refresh, not public provider API
Current source is a frozen, dated observation (2026-12-06), not an automatic pipeline. Keep the static public HTML and the searchable JSON derived from one approved snapshot. Select a scheduled server-side refresh (proposed daily at 06:00 UTC) using owner-authorized read-only Metricool access; don't expose provider tokens or use browser requests to provider APIs. The scheduler identity, secret storage and provider API availability must be verified before activation. A deploy hook alone cannot refresh data.

1. Retrieve post-level observations only for previously approved public IDs and the approved account. Match exact canonical URL, ownership, provider, and existing eligible record. Validate unique string IDs, integer nonnegative counters, valid UTC observation timestamp and monotonic observation date (counters themselves may decrease). Record query coverage and failures; never replace unavailable values with zero. Quarantine unknown IDs for owner review.
2. Store immutable dated, sanitized snapshots; retain last-known-good observations, no tokens, raw captions, private metadata or private records. Use one adapter for the home, influence, atlas, media and public feed projections. Preserve separate platforms and explicit metric types. The curated feed migration is pending; do not describe it as synchronized yet.
3. Generate a focused PR with snapshot delta, evidence coverage, source/date and no unrelated files; run regression/build gate and preview. Do not publish automatically until the gate and owner-authorized automation policy are established.
4. After main promotion, verify both public origins using the exact intended SHA and no-cache requests; check the eight summaries against the deployed archive. Persist outcome, alert on mismatch, do not auto-purge or change DNS. `node scripts/verify-metricool-production.mjs <expected-main-sha>` is the callable read-only smoke test. Executed against b0ea69a on 2026-12-06 with exit 0: two origins, 16 route checks, identical archive-derived totals and matching main commit. Automatic invocation remains pending.
5. Freshness SLO: refresh every 24h; if last successful observation >48h, mark snapshot stale with its actual date in localized UI (implementation pending). On rate limit, timeout, auth failure or incomplete coverage, keep the previous validated snapshot and alert; never erase history or manufacture numbers. Retry with capped exponential backoff; no parallel duplicate jobs.
6. Activation acceptance: two successive authorized refreshes and deployments with reproducible counts, clear failure simulation, no credentials in artifact, and verifiable public data. Until then status is dated snapshot only. No auto-posting.

## Scope and next gate
A working embed or original media player is a separate integration and requires explicit provenance, privacy and fallback checks. No new feed provider activated in this ADR.
