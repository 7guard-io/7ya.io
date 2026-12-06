# Decision: continuous 7YA release acceptance

Date: 2026-12-05. Review date: 2026-12-19.

## Observed state
- PR #526 is already merged at 2f67efdee04664b572a4feea811f10bb73372147; it is not awaiting merge.
- GitHub Actions push-run lookup for that SHA returned no runs. The existing CI workflow is deliberately manual-only under the runner recovery runbook. Issue #83 was closed as not planned, not proof of recovery.
- Cloudflare reported build in progress for PR head 76fefc6. No completed deployment or immutable preview was available in that comment.
- Public Russian and Arabic homepage text still showed Hebrew story actions when inspected on 2026-12-05. Canonical deploy-meta was not independently retrievable; this is not proof of a particular deployed SHA.
- Codex review quota is exhausted; no AI review pass is inferred.

## Decision
Separate source validation, immutable preview acceptance and canonical production acceptance. AI review is supplementary, not a substitute for executable checks. Maintain manual-only runner policy until a real Actions Smoke run passes. Do not change branch protection, provider credentials, DNS, Cloudflare production settings, or deploy destinations in this PR.

1. Existing release gate plus typecheck and core tests.
2. Independent Chromium smoke at 390x844 and 1440x900, HE/EN/RU/AR, six routes: home, identity, media, influence, talk, chat. Save screenshots and JSON results. External playback, live AI responses and pixel baseline comparison are explicitly not tested by this local static check.
3. On an immutable Cloudflare preview, confirm the exact commit via deploy-meta and repeat browser acceptance. Approve real screenshots before establishing a comparison baseline; compare subsequent releases against approved baselines. Check original playback and AI source-linked response separately.
4. Only promote a new release after verified checks and preview evidence. For an already-merged revision such as #526, verify actual production revision and revert only if a confirmed regression warrants it. Do not roll back unrelated work.
5. Confirm canonical 7ya.io separately using a unique no-cache probe, exact source SHA and a short runtime check. Record rollback reference and evidence.

## Product sequence
Start with identity and shared design tokens/RTL-LTR templates together. Then curate original media and dated platform-specific impact, build documentary Journey on those sources, connect grounded AI, and extend the shared design to all remaining routes. Apply release acceptance continuously at every stage, not at the end.

## Review on 2026-12-19
Compare open PR count, age of unverified merges, preview completion, browser test results and dated engagement by platform against a measured baseline. No target or improvement is claimed until measurements exist. Do not infer unique audience from summed platform views.

## Rollback
Revert the focused validation PR. No production configuration or content is modified by this decision and browser harness.

## Follow-up: both production origins checked independently
Fresh read-only probes returned HTTP 200 on both 7ya.io and 7ya-io.pages.dev, with identical stale source SHA e4fa1322822e12a20f3fd608740337d8bf333fde. Main includes PR #526 at 2f67efdee04664b572a4feea811f10bb73372147. The immutable #525 preview returned its exact head SHA fb9899f4bee18ff9a84f6d34576df5fda834b6c7. All four localized Talk previews contain the three original source links and poster references. This narrows the discrepancy to production publication or build selection, not just custom-domain routing; actual cause still requires deployment logs.

Use `node scripts/check-deployed-revision.mjs <full-intended-sha>` for both production origins, or pass an explicit immutable preview origin. The gate rejects stale commits, incorrect provider/artifact and HTTP failures. Unit tests use mocked responses. It does not prove actual visual or playback quality, nor perform deployments.


## Follow-up 2026-12-06: portable browser QA and public route taxonomy

PR #537 is merged and production readback observed merge SHA 4024ca61bacfbfaa0aacbdc82ebb97b4c99f5f4f. Treat it as the initial deployed visual reference, not an approved pixel baseline. #534 is still a separate semantic-token proposal; reconcile its palette against the deployed V3 before activation.

The browser acceptance harness now covers nine public routes (72 combinations: HE/EN/RU/AR × 375x812 and 1440x900):
- Identity: home and /igor-vepretski/
- Journey: /journey/
- Influence and media: /influence/ and /media/
- Archive: /library/
- Mission: /starton/
- Conversation context: /talk/
- Dedicated AI interaction: /chat/

Keep Talk and Chat separate: their source HTML titles and canonical URLs identify different jobs. No redirect or AI submission is introduced. PRIVATE COMMAND is excluded; it requires its own authenticated security and runtime acceptance.

The same harness runs in the existing manual CI workflow or a standalone container. It captures PNG screenshots, JSON including axe A/AA findings and incomplete checks, hero image attributes, and before/after exact hosted revision receipts. This does not measure field Core Web Vitals, compare approved pixel baselines, test third-party media, or certify WCAG compliance. A failed axe scan blocks acceptance, not automatically publication.

From an authorized container host with Docker, use a minimal build context containing only the four QA files:
```bash
context=$(mktemp -d)
cp scripts/{Dockerfile.browser-qa,check-browser-acceptance.mjs,check-deployed-revision.mjs,run-browser-qa.sh} "$context/"
docker build -f "$context/Dockerfile.browser-qa" -t 7ya-browser-qa "$context"
rm -rf "$context"
mkdir -p qa-evidence
# On a Linux runner, ensure the mount is writable by its selected UID.
# Use the exact current production/preview SHA; the example below is historical.
docker run --rm --init --ipc=host --user "$(id -u):$(id -g)" \
  -v "$PWD/qa-evidence:/qa/evidence" 7ya-browser-qa \
  https://7ya.io/ 4024ca61bacfbfaa0aacbdc82ebb97b4c99f5f4f
```

For a managed cloud job, provision and configure a writable persistent evidence volume or artifact export before running. No external cloud account, paid compute, deployment, workflow trigger, or new credential is provisioned by this PR. Container image, browser suite and accessibility results remain unexecuted until a real runner reports evidence. The version pins do not imply an immutable image digest or a full transitive dependency lock.
