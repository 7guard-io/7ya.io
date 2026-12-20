import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schema = JSON.parse(readFileSync("schemas/7ya-widget-manifest.schema.json", "utf8"));
const base = JSON.parse(readFileSync("data/manifests/widgets.master.json", "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const clone = (o) => JSON.parse(JSON.stringify(o));
const cases = [];

// 1. Baseline: the manifest as authored must validate.
cases.push({ name: "baseline manifest", expect: true, data: clone(base) });

// 2. INVARIANT 1: pending-visual-QA node flipped to public_emit must fail.
{
  const m = clone(base);
  const pending = m.widgets.find((w) => w.clearance.status === "PENDING_VISUAL_QA");
  pending.render_policy.public_emit = true;
  pending.render_policy.strip_from_public_bundle = false;
  cases.push({ name: "INV1 pending node public_emit=true", expect: false, data: m });
}

// 3. INVARIANT 1: one unresolved verification item must block emission.
{
  const m = clone(base);
  m.widgets[0].clearance.verify_before_publishing = ["unresolved"];
  cases.push({ name: "INV1 unresolved verify item", expect: false, data: m });
}

// 4. INVARIANT 1: PENDING_LOCAL_HASH on a public node must fail.
{
  const m = clone(base);
  m.widgets[0].provenance.sha256 = "PENDING_LOCAL_HASH";
  cases.push({ name: "INV1 placeholder hash public", expect: false, data: m });
}

// 5. INVARIANT 2: operator queue emitting publicly must fail.
{
  const m = clone(base);
  const q = clone(m.widgets[0]);
  q.id = "7ya-20261220-handoff-01";
  q.widget_type = "command_handoff_queue";
  q.render_policy.public_emit = true;
  q.render_policy.operator_only = false;
  q.render_policy.strip_from_public_bundle = false;
  m.widgets.push(q);
  cases.push({ name: "INV2 operator queue public", expect: false, data: m });
}

// 6. INVARIANT 3: StartOn dock without entity_boundary must fail.
{
  const m = clone(base);
  const s = clone(m.widgets[0]);
  s.id = "7ya-20261220-starton-01";
  s.widget_type = "starton_action_dock";
  m.widgets.push(s);
  cases.push({ name: "INV3 starton dock no boundary", expect: false, data: m });
}

// 7. INVARIANT 3: correct entity boundary must pass.
{
  const m = clone(base);
  const s = clone(m.widgets[0]);
  s.id = "7ya-20261220-starton-02";
  s.widget_type = "starton_action_dock";
  s.entity_boundary = { owner_entity: "STARTON_NGO_580752814", lifecycle_framing: "IN_DEVELOPMENT_AND_EXPANSION" };
  m.widgets.push(s);
  cases.push({ name: "INV3 starton dock with boundary", expect: true, data: m });
}

// 8. unevaluatedProperties: unknown root field must be rejected.
{
  const m = clone(base);
  m.smuggled_field = "x";
  cases.push({ name: "unknown root property", expect: false, data: m });
}

// 9. auto_deploy_allowed must never be true.
{
  const m = clone(base);
  m.release_gate.auto_deploy_allowed = true;
  cases.push({ name: "auto_deploy_allowed=true", expect: false, data: m });
}

let pass = 0, fail = 0;
for (const c of cases) {
  const ok = validate(c.data);
  const good = ok === c.expect;
  if (good) pass++; else fail++;
  const detail = !ok && validate.errors ? validate.errors[0] : null;
  console.log(
    `${good ? "PASS" : "FAIL"}  ${c.name.padEnd(34)} expected=${c.expect} actual=${ok}` +
      (detail && !c.expect ? `  [${detail.instancePath} ${detail.message}]` : "")
  );
}
console.log(`\n${pass} passed, ${fail} failed, ${cases.length} total`);
process.exit(fail === 0 ? 0 : 1);
