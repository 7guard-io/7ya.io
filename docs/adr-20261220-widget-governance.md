# Widget governance pilot — 2026-12-20

Status: LOCAL PREVIEW CANDIDATE / NO-GO. No deployment authorization.

Base: origin/main 07171f42. Branch: preview/widgets-v1. Existing static build and evidence routes are preserved; widget generation is opt-in. No new service or paid dependency.

## Privacy and integrity contract

- The real master manifest and original evidence belong in a private directory disjoint from the repository. Never commit a master or operator export. The checked-in example contains zero records; it is not approval evidence.
- JSON Schema 2020-12 validates structure, all four locales, explicit render policy, clearance, rights, publication approval, StartOn scope and closed payloads. No field defaults grant clearance.
- The compiler checks actual nonempty evidence bytes, duplicate widget IDs, path containment and approval hashes for both evidence and the exact public projection. A held record is omitted entirely. The master and private bytes are not copied. Source URL syntax is checked, not factual source authority.
- The public digest covers the canonical public body excluding its digest field. Per-record digests cover the exact public record excluding its own digest. JCS digests are consistency checks, not signatures or proof of the underlying claim.
- C2PA verification and authenticated reviewer identity are not implemented. Only pending / not-applicable C2PA states are supported. A human approval receipt must come from the authorized operator process; a JSON boolean is not independent evidence.
- The provided empty-content SHA-256 (e3b0c442...) was not accepted as proof of a 52-asset archive. No metrics or media were approved by this change.
- The editorial and release FSMs have no deploy side effects. The release evaluator requires 15 PASS receipts on the same artifact and distinct explicit human approval. Exact P0–P14 evidence definitions and trusted receipt integration remain to be reconciled with the canonical release ledger.

## Local verification

```sh
npm run test:widget-governance
npx --no-install tsc --noEmit --strict --skipLibCheck --target ES2022 --module NodeNext --moduleResolution NodeNext scripts/compile-public-widgets.ts src/state/proof-drawer-fsm.ts src/state/proof-drawer-view.ts src/state/widget-release-fsm.ts
```

To compile an approved private master in a fresh local output directory:

```sh
node --experimental-strip-types scripts/compile-public-widgets.ts PATH_TO_PRIVATE_MASTER PATH_TO_PRIVATE_ROOT NEW_OUTPUT
```

For the canonical preview build, set 7YA_WIDGETS_MASTER and 7YA_WIDGETS_PRIVATE_ROOT to the authorized private inputs, then use npm run build:site. Both variables are required together. The build checks preview branch and manifest target before copying public content. Without both variables the pilot is disabled. Only proof_drawer_trigger is rendered in this pilot, on the four existing evidence routes; other widget payloads are intentionally closed pending reviewed contracts. The native dialog has a direct-source no-JS fallback, localized status and focus restoration. Operator FSM is not compiled into browser output.

30 automated tests passed on local Windows Node 24.19.0, including synthetic-only schema failures, byte mismatch, metadata changes, deterministic JCS, release guard, mock dialog lifecycle and four-locale static template. Targeted TypeScript checks passed. Full static site build and real browser WCAG 2.2 AA QA remain pending due to sparse checkout and available disk space. No approved real content, no Notion export, no new public page, no deployment.
