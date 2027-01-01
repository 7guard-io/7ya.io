# 7YA chat: interaction and future capability contract (2027-01-01)

Status: candidate, not production evidence. Extend the existing guide and Cloudflare Pages infrastructure; no new service, account, paid model, or private data.

## Current evidence

- The Hebrew and English public chat pages expose an AI disclosure, open-guide button, personal-contact fallback, source links, original portrait and recordings. The static page does not prove live inference.
- The existing widget and /api/guide implement bounded conversation history, four locales, source links, a growth-stage suggestion, and provider fallback. Preserve this architecture and the public-only archive.
- Open PRs #506 (entry experience), #569 (transient AI failures), #470 (keyboard access), #528 (browser acceptance) are related but not automatically mergeable. Review overlap before promotion.

## P0: interaction reliability (this candidate)

- Starter and follow-up buttons fill an editable prompt, never silently send. A nonempty draft is not replaced by a suggestion or a creator/world event.
- Latest successful answer offers source review, conversation summary, and a practical next step. The user explicitly sends every request.
- Retry or revise a failed turn without carrying the unanswered turn into unrelated context or duplicating the visible bubble.
- Preserve current AI identity disclosure, ephemeral history, provider routing, source URL validation, four locales, and explicit failure statuses.
- Six additional mocked widget regressions belong to the existing chat test suite. Execution and browser acceptance remain required.

## P1: useful visitor experience

Use current page and locale as context; give visitors distinct entry choices for public biography, source discovery, creative work, and StartOn. Keep all output editable, show original media only from the approved public manifest, and provide labeled source links with provenance. Avoid fabricated quotations, claims of official endorsement, and personal impersonation.

Conversation flow: choose purpose -> clarify goal -> respond with sources where relevant -> propose one practical action -> visitor edits/confirms -> review progress. Never represent an AI suggestion as an action taken. Keep direct human contact separate, initiated by the visitor.

Use an accessible inline interaction layout on the dedicated chat route only after testing it against the existing floating widget. Validate keyboard focus and screen reader announcements, RTL, long messages, and mobile keyboard. Provide explicit retry, cancel, and reset; avoid destructive reset without confirmation when a conversation exists.

## P2: evidence-led archive retrieval

Use canonical, rights-cleared Moment Engine records and existing public manifest. Retrieve by topic, date, language, and stable ID; distinguish firsthand source, independent coverage, and self-published statement. Render source cards with titles, date, provenance, and canonical links; display insufficient evidence rather than inventing facts. Keep untrusted archive text separate from instructions. No private files or social account credentials.

## P3: consent-based continuity and quality

Default to ephemeral in-page memory. Any cross-page or persistent history requires explicit opt-in, clear retention and deletion controls, and security review; no identity inference, sensitive profiling, or recording prompts in analytics. Aggregate operational telemetry only: open, first explicitly sent message, successful response, failure/timeout, source click, follow-up action, reset; avoid message text and visitor-level political profiling. Use existing infrastructure; no added spend without owner authorization. Existing runtime-isolate caps are best effort, not a global spending guarantee. Assess a fail-closed global quota before adding new inference volume.

## P4: future features after gates

- Opt-in voice input with a typed fallback, not simulated Igor speech.
- Source-linked archive cards and captions; no autoplay.
- Visitor-controlled session summary or local export; no automatic outreach.
- Public Q&A feedback loop: aggregate thumbs-up/down and failure reasons without raw prompts.
- Admin health and release evidence through the existing control plane, separate from public chat.

## Acceptance

Run npm run test:chat and npm run release:gate; test browser preview at 390/1440 and four locales. Include draft/seed behavior, failed-turn retry and edit, network loss, rate limit, RTL, keyboard focus, source links, provider status and privacy. Verify exact Preview revision and live production revision separately after approval. Targets: WCAG 2.2 AA, LCP <=2.5s, INP <=200ms, CLS <=0.1. Measure response latency and error rate before defining numerical SLO. No release claims before evidence. Rollback: revert candidate commits; no storage migration, provider or DNS change.
