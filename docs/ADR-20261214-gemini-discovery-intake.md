# Gemini discovery intake — proposed, zero additional spend

Use the existing Collector and Intelligence adapters, not a second archive or D1 database. Google Gemini Search grounding is a discovery source, not proof of identity, ownership, media rights, engagement or publication approval. Google API pricing as checked 2026-12-14: https://ai.google.dev/gemini-api/docs/pricing . Do not enable paid API calls, new billing, cron, or secret changes. Do not send private or minor-related material to a free-tier model.

## Offline workflow

1. Research public publications about the subject (name variants in Hebrew, English, Russian and Arabic); prioritize third-party original publisher URLs. Use already-authorized no-cost research tools or AI Studio where available. Do not scrape logged-in Meta pages. Observe Google Search grounding terms and applicable attribution / retention rules before retaining or displaying output.
2. If an authorized full Interactions API JSON response is already available, save it locally outside the repo; do not commit raw interaction, prompts, tokens or thought steps. The adapter accepts documented completed responses with Google search result steps and URL citation annotations in model output. It does not treat plain output text or arbitrary links as evidence.
3. Run `node scripts/gemini-discovery-intake.mjs --self-test` and then `node scripts/gemini-discovery-intake.mjs /path/to/interaction.json /path/to/known-urls.json` (optional known URLs JSON string array). Output is a review-only collector-compatible targets object on stdout. Do not store raw export or unreviewed output under public/ or dist/.
4. Review every candidate against the actual publisher, subject identity, rights, public visibility, and existing archive. Copy only approved URLs into a reviewed collector configuration and enable those entries; do not enable the complete candidate batch. Existing collector uses `node scripts/collector/index.js --config <reviewed-config> --out <local-archive-file>`. Fetching metadata is not publication approval. Review network safety, publisher terms and evidence before collection.
5. Use existing intelligence ingestion, evidence and publication gates. Preserve original sources and independently observed metrics; unknown metrics remain unknown. Run existing CI and verify actual public pages before claiming any release. No direct Meta API sync is implemented by this change.

## Acceptance

- Self-test succeeds; invalid URLs, repeated URLs, known URLs, non-grounded exports and failed interactions are rejected or excluded.
- All candidate targets disabled by default; no network activity, no dependency additions, no writes to public archive.
- Live API, real exports, legal retention/attribution, end-to-end collector and production verification remain pending. No new public records claimed.
