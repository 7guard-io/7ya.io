# 7YA cumulative evidence archive — operating contract
Date: 2026-12-07. Extends the metadata-first lookup; does not activate a provider or deploy.
Production authority remains the accepted ADR-20261206-cloudflare-metricool-refresh.

## Capture once, reuse
For each discovered publication, first search the existing indexes by exact platform ID,
normalized URL and aliases. Preserve the original URL and any alternate URLs.
Store a new dated observation rather than overwriting earlier evidence. A cross-platform
repost is a distinct distribution connected to a common story, not a duplicate to delete.
Unknown or missing values remain unknown. Never add account counters to post counters.

## Evidence stages (independent)
- Located: original URL or platform ID known.
- Source read: timestamped retrieval of caption/title, publication date and publisher.
- Media referenced: original image/video/audio locator known, with source and rights status.
- Media verified: actual content inspected, identity/association and source checked.
- Playback verified: tested in a real browser with recorded date and route.
- Public approved: rights/privacy and editorial eligibility explicitly established.
- Live verified: exact deployment SHA, locale, visible image/player or documented fallback.
A lookup result, embed URL, thumbnail or HTTP 200 alone never advances later stages.

## Collection and privacy
Use authorized connected provider reads first; Facebook and both Instagram profiles are
priority gaps. Fall back to public source inspection and owner-approved exports, without
bypassing access controls. Keep full captions, comments, original media, exports and
private material in approved private storage; the GitHub repository is public.
Public projection is allowlisted and sanitized, with original-source links, attribution,
publication date, metric observation date, and media/fallback where eligible.
Do not publish third-party media copies without rights, private records, signed URLs,
tokens or raw provider payloads. Prefer original authorized embeds, and retain source links
when a player is unavailable. No stock or synthesized substitute for archival evidence.

## Accumulation and release
Persist an immutable observation with source ID, observed_at, retrieval method, explicit
field availability, verification state and reference to approved original asset if available.
Maintain last-known-good data when a source fails. Never promote an unverified candidate.
Only a focused approved change feeds the existing home, atlas, media and feed projections;
do not create a second production origin or bypass the existing release gate.
Run the metadata coverage audit before and after acquisition, then existing build and
browser release checks. Keep a separate private queue for missing sources, source reading,
rights review and playback checks. Every cycle should resolve actual evidence gaps rather
than repeat discovery of already indexed records.

## Baseline for this change
Three existing main-branch datasets inspected on 2026-12-07: master 434 rows, curated 77,
verified 22; 533 observations before exact-URL grouping, not 533 unique publications.
The public coverage audit is read-only and reports counts without emitting personal content.
Metricool account metadata confirmed TikTok and YouTube connections; EmbedSocial historical
item query returned zero records. Neither response proves full captions or playback.
No new original asset or production deployment is claimed by this change.
