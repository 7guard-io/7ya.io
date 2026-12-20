# Schema review — 2026-12-20

Findings from running the authored manifest through a real Draft 2020-12 validator (Ajv 8.20.0, ajv-formats 3.0.1, canonicalize 2.1.0), not from reading it.

## 1. A placeholder digest passes the public gate

`provenance.sha256` accepts `^([a-f0-9]{64}|PENDING_LOCAL_HASH)$`. The value on the CLEARED_PUBLIC node is

```
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
```

That is the SHA-256 of the empty string. It is 64 hex characters, so the pattern accepts it, and the record emits publicly as `CRYPTO_AUDITED`. The gate therefore passes a digest that attests to nothing.

The build bridge now warns on known-hollow digests (this one and all-zero). Recommendation: reject them in the schema, for example by adding a `not` clause on the known null digests, or by requiring `CRYPTO_AUDITED` to carry a digest that is absent from a denylist checked at build time. A schema pattern alone cannot distinguish a real digest from a placeholder.

## 2. `capture_date` cannot be unknown, but real assets often are

`provenanceRecord.required` includes `capture_date`, typed `string` + `format: date`. `event_date` is `["string","null"]`, so the two are inconsistent: the field that is hardest to establish is mandatory and non-nullable.

On 2026-12-20 the six media wall assets carry `capture_date: null` because only `published_at` is knowable from the channel. Under this schema they cannot be validated at all, which means the gate fails closed on real content and only placeholder content can pass. Options: allow `null` together with `verification_tier: PENDING_VERIFICATION`, or split into `capture_date` (nullable) and `capture_date_basis` (enum: EXIF, PLATFORM_TIMESTAMP, INFERRED, UNKNOWN).

## 3. Strict-mode authoring warnings (15)

Compiling with `strictTypes: true` throws. The complaints are all subschemas that use `properties`, `required`, `pattern` or `maxItems` without a sibling `type`, mostly inside the `if`/`then` blocks of the three invariants and in the `i18nQuad` `allOf` branches.

These do not change validation results under Draft 2020-12, because a `properties` keyword on a non-object instance is a no-op. They do mean the intent is unstated: for example `allOf[0].if.properties.render_policy.required` does not say what happens when `render_policy` is absent, and the answer is "the if matches and the then does not apply", which is the opposite of fail-closed.

The compiler runs with `strictTypes: false` so the authored schema is used unchanged. Hardening is a 15-line patch: add `"type": "object"` or `"type": "string"` or `"type": "array"` at each site.

## 4. Invariant coverage that was proven, not assumed

`tests/invariants.mjs` runs nine mutations against the real validator. All nine behave as specified:

1. Baseline manifest validates.
2. PENDING_VISUAL_QA flipped to `public_emit: true` is rejected on `clearance.status`.
3. One unresolved `verify_before_publishing` entry is rejected on `maxItems: 0`.
4. `PENDING_LOCAL_HASH` on a public node is rejected on the 64-hex pattern.
5. A `command_handoff_queue` with `public_emit: true` is rejected by INVARIANT 2.
6. A `starton_action_dock` without `entity_boundary` is rejected by INVARIANT 3.
7. The same dock with the correct GuideStar entity and lifecycle framing validates.
8. An unknown root property is rejected by `unevaluatedProperties: false`.
9. `auto_deploy_allowed: true` is rejected by the `const: false` gate.

## 5. What the build bridge guarantees

`scripts/compile-public-widgets.mjs` validates, then filters on four independent conditions, then re-asserts the surviving slice is leak-free before writing `dist/data/widgets.public.json`. On the authored manifest it emits 1 of 2 nodes and computes:

```
RFC8785-JCS-SHA256: 85da03531da7acbf732499ac3d1da8fd0dd68fb14d06551d9c8675f43184f9b2
source_manifest_sha256: 17d99d7d3e734d87e0865183594a8f035e452bbef70d915c8ff315cf36d0cc2e
```

The stripped node's file paths and hashes never reach the bundle. That is asserted by exit code 2, not by inspection.

## 6. Exact commands used

```
npm install ajv@8 ajv-formats@3 canonicalize@2 typescript@5
node scripts/compile-public-widgets.mjs      # validate, filter, JCS, digest
node tests/invariants.mjs                    # 9 mutation tests
node tests/strict-report.mjs                 # 15 strict-mode complaints
npx tsc --noEmit --strict --target ES2020 --lib ES2020,DOM --module ESNext \
  --moduleResolution bundler src/state/proof-drawer-fsm.ts
```

Node 20.20.2, npm 10.8.2. Ajv 8.20.0, ajv-formats 3.0.1, canonicalize 2.1.0.
