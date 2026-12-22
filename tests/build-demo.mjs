import { createHash } from "node:crypto";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { canonicalize } from "../dist-test/ui/proof-drawer.js";

const prov = {
  prov_entity: "7YA Historical Media Checksum Manifest (52 Assets)",
  prov_activity: "Local SHA-256 hashing and W3C PROV cataloging",
  prov_agent: "Igor Vepretski / 7YA Systems",
  source_url: "https://7ya.io/methodology/",
  capture_date: "2026-12-17",
  event_date: "2026-12-17",
  verification_tier: "CRYPTO_AUDITED",
  sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  c2pa_manifest: "PENDING_SIGNING",
};
const digest = createHash("sha256").update(canonicalize(prov), "utf8").digest("hex");
console.log("expected JCS digest:", digest);

const template = readFileSync("src/ui/proof-drawer.template.html", "utf8");
const css = readFileSync("src/ui/proof-drawer.css", "utf8").replace('@import "./tokens.css";', readFileSync("src/ui/tokens.css", "utf8"));

const makePage = (title, expected) => `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<title>${title}</title>
<style>
body{background:#0e1210;color:#f2efe6;font-family:system-ui,Arial,sans-serif;padding:2rem;line-height:1.6}
.trigger{min-height:44px;padding:.6rem 1.1rem;border-radius:.5rem;background:#ff5a1f;color:#0b0c0b;font-weight:700;border:0;cursor:pointer}
.note{color:#b9c0b6;font-size:.85rem;margin-top:1rem}
${css}
</style></head><body>
<h1 style="font-size:1.2rem;margin-bottom:.4rem">7YA · Proof Drawer</h1>
<p class="note">לחיצה על הכפתור פותחת את חלון הראיות. הגיבוב נבדק מול הרשומה בדפדפן.</p>
<button class="trigger" data-proof-id="7ya-20261217-archive-plate-01">פתח ראיות</button>
${template}
<script type="module">
import { mountProofDrawer } from "./dist-test/ui/proof-drawer.js";
const record = {
  id: "7ya-20261217-archive-plate-01",
  world_slug: "07_7YA",
  clearance: { status: "CLEARED_PUBLIC", privacy_cleared: true },
  provenance: ${JSON.stringify({ ...prov, jcs_rfc8785_sha256: expected }, null, 2)},
  render_policy: { public_emit: true, expose_hashes_in_drawer: true, fallback_anchor: "/worlds/07-7ya/" },
};
mountProofDrawer({ dialog: document.getElementById("proof-drawer"), records: [record] });
document.querySelector("[data-drawer-summary]").textContent = "תיעוד גיבוב SHA-256 עבור אצוות הארכיון ההיסטורי.";
document.querySelector("[data-drawer-title]").textContent = "אימות ארכיון 52 נצים".replace("נצים","נכסים");
setTimeout(() => {
  document.querySelector("[data-proof-id]").click();
  setTimeout(() => document.querySelector("[data-drawer-verify]").click(), 120);
}, 60);
</script></body></html>`;

mkdirSync("demo", { recursive: true });
writeFileSync("demo/verified.html", makePage("Proof Drawer — verified", digest));
writeFileSync("demo/tampered.html", makePage("Proof Drawer — tampered", "f".repeat(64)));
console.log("demo pages written");
