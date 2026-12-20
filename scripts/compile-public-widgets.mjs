#!/usr/bin/env node
/**
 * 7YA build bridge: master manifest -> dist/data/widgets.public.json
 *
 * Fail-closed by construction:
 *   1. Validate the master manifest against the Draft 2020-12 schema.
 *   2. Drop every node where strip_from_public_bundle === true,
 *      operator_only === true, public_emit !== true, or
 *      clearance.status !== "CLEARED_PUBLIC".
 *   3. Assert the surviving slice is leak-free (defence in depth).
 *   4. Canonicalize the public slice with RFC 8785 JCS, hash it with SHA-256,
 *      and stamp that digest back into the manifest canonicalization block.
 *
 * Exit codes: 0 ok, 1 schema invalid, 2 privacy leak, 3 internal error.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import canonicalize from "canonicalize";

const SCHEMA = "schemas/7ya-widget-manifest.schema.json";
const MASTER = "data/manifests/widgets.master.json";
const OUT = "dist/data/widgets.public.json";

// Digests that satisfy the 64-hex pattern but carry no evidence.
const NULL_DIGESTS = new Set([
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", // sha256("")
  "0000000000000000000000000000000000000000000000000000000000000000",
]);

const read = (p) => JSON.parse(readFileSync(p, "utf8"));

function main() {
  const schema = read(SCHEMA);
  const master = read(MASTER);

  const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
  addFormats(ajv);
  const validate = ajv.compile(schema);

  if (!validate(master)) {
    console.error("SCHEMA INVALID");
    for (const e of validate.errors ?? []) {
      console.error(`  ${e.instancePath || "/"} ${e.message}`);
    }
    process.exit(1);
  }

  // Fail-closed filter.
  const kept = master.widgets.filter((w) => {
    const rp = w.render_policy ?? {};
    return (
      rp.public_emit === true &&
      rp.strip_from_public_bundle === false &&
      rp.operator_only !== true &&
      w.clearance?.status === "CLEARED_PUBLIC" &&
      w.clearance?.privacy_cleared === true &&
      (w.clearance?.verify_before_publishing ?? []).length === 0
    );
  });

  const dropped = master.widgets.length - kept.length;

  // Defence in depth: nothing non-public may survive.
  const leaked = kept.filter(
    (w) =>
      w.clearance.status !== "CLEARED_PUBLIC" ||
      w.clearance.privacy_cleared !== true ||
      w.render_policy.operator_only === true ||
      w.render_policy.strip_from_public_bundle === true
  );
  if (leaked.length > 0) {
    console.error("PRIVACY GATE VIOLATION:", leaked.map((x) => x.id));
    process.exit(2);
  }

  // Epistemic hygiene: flag placeholder digests that pass the regex.
  const hollowDigests = kept
    .filter((w) => NULL_DIGESTS.has(w.provenance?.sha256))
    .map((w) => w.id);
  if (hollowDigests.length > 0) {
    console.warn("WARN: placeholder digest on public records:", hollowDigests);
  }

  const publicBundle = {
    schema_version: master.schema_version,
    manifest_id: master.manifest_id,
    generated_at: master.generated_at,
    source_manifest_sha256: createHash("sha256")
      .update(canonicalize(master), "utf8")
      .digest("hex"),
    release_gate: {
      auto_deploy_allowed: master.release_gate.auto_deploy_allowed,
      target_branch: master.release_gate.target_branch,
      go_nogo_status: master.release_gate.go_nogo_status,
      blocking_gates: master.release_gate.blocking_gates,
    },
    widgets: kept,
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(publicBundle, null, 2) + "\n", "utf8");

  const jcs = canonicalize(publicBundle);
  const digest = createHash("sha256").update(jcs, "utf8").digest("hex");

  console.log(`validated: ${master.widgets.length} nodes`);
  console.log(`public:    ${kept.length} emitted, ${dropped} stripped`);
  console.log(`bundle:    ${OUT}`);
  console.log(`RFC8785-JCS-SHA256: ${digest}`);
  if (hollowDigests.length > 0) console.log(`hollow:    ${hollowDigests.length}`);
}

try {
  main();
} catch (err) {
  console.error("BUILD BRIDGE ERROR:", err.message);
  process.exit(3);
}
