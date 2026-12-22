/** Behavioural tests for the Proof Drawer FSM under jsdom.
 *  These assert real DOM effects: showModal, focus move, focus restore, privacy guard. */
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";

const dom = new JSDOM(readFileSync("src/ui/proof-drawer.template.html", "utf8"), { pretendToBeVisual: true });
const { window } = dom;
globalThis.window = window;
globalThis.document = window.document;
globalThis.HTMLElement = window.HTMLElement;
globalThis.document.contains = window.document.contains.bind(window.document);

// jsdom has no modal dialog implementation; provide the two methods under test.
const dialog = document.getElementById("proof-drawer");
let modalCalls = 0;
dialog.showModal = function () { modalCalls++; this.setAttribute("open", ""); };
dialog.close = function () { this.removeAttribute("open"); this.dispatchEvent(new window.Event("close")); };
Object.defineProperty(dialog, "open", { get() { return this.hasAttribute("open"); } });

const { ProofDrawerMachine } = await import("../dist-test/state/proof-drawer-fsm.js");

const cleared = {
  id: "7ya-20261217-archive-plate-01",
  world_slug: "07_7YA",
  clearance: { status: "CLEARED_PUBLIC", privacy_cleared: true },
  provenance: {
    prov_entity: "7YA Historical Media Checksum Manifest (52 Assets)",
    prov_activity: "Local SHA-256 hashing and W3C PROV cataloging",
    prov_agent: "Igor Vepretski / 7YA Systems",
    source_url: "https://7ya.io/methodology/",
    capture_date: "2026-12-17",
    event_date: "2026-12-17",
    verification_tier: "CRYPTO_AUDITED",
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    c2pa_manifest: "PENDING_SIGNING",
  },
  render_policy: { public_emit: true, expose_hashes_in_drawer: true, fallback_anchor: "/worlds/07-7ya/" },
};

const dirty = JSON.parse(JSON.stringify(cleared));
dirty.id = "7ya-20261217-fb-recovery-item-14";
dirty.clearance = { status: "PENDING_VISUAL_QA", privacy_cleared: false };

const states = [];
const machine = new ProofDrawerMachine(dialog, (state, ctx) => states.push({ state, ctx }));
const invoker = document.createElement("button");
document.body.appendChild(invoker);
invoker.focus();

let pass = 0, fail = 0;
const check = (name, cond, extra = "") => {
  if (cond) pass++; else fail++;
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
};

check("initial state is IDLE", machine.getState() === "IDLE");

machine.transition({ type: "OPEN_PROOF", recordId: cleared.id, invoker });
check("OPEN_PROOF -> LOADING_RECORD", machine.getState() === "LOADING_RECORD");

machine.transition({ type: "RECORD_HYDRATED", record: cleared });
check("cleared record -> DRAWER_OPEN_VERIFIED", machine.getState() === "DRAWER_OPEN_VERIFIED");
check("dialog.showModal called exactly once", modalCalls === 1, `calls=${modalCalls}`);
check("dialog has open attribute", dialog.hasAttribute("open"));
const heading = dialog.querySelector("[data-drawer-heading]");
check("focus moved to drawer heading", document.activeElement === heading, `active=${document.activeElement?.id || document.activeElement?.tagName}`);
check("heading has tabindex=-1", heading.getAttribute("tabindex") === "-1");
check("dialog is labelled by the heading", dialog.getAttribute("aria-labelledby") === "proof-drawer-title");
check("dialog is described by the summary", dialog.getAttribute("aria-describedby") === "proof-drawer-summary");

machine.transition({ type: "VERIFY_HASH_CLIENT" });
check("VERIFY_HASH_CLIENT -> HASH_VERIFYING", machine.getState() === "HASH_VERIFYING");
machine.transition({ type: "HASH_RESULT", valid: false });
check("bad digest -> INTEGRITY_ALERT", machine.getState() === "INTEGRITY_ALERT");
machine.transition({ type: "HASH_RESULT", valid: true });
check("HASH_RESULT ignored in INTEGRITY_ALERT (deterministic)", machine.getState() === "INTEGRITY_ALERT");

machine.transition({ type: "CLOSE" });
check("CLOSE -> IDLE", machine.getState() === "IDLE");
check("focus restored to invoker", document.activeElement === invoker);
check("dialog closed", !dialog.hasAttribute("open"));

// Privacy guard: a non-cleared record must never render.
machine.transition({ type: "OPEN_PROOF", recordId: dirty.id, invoker });
machine.transition({ type: "RECORD_HYDRATED", record: dirty });
check("dirty record -> ERROR_FALLBACK", machine.getState() === "ERROR_FALLBACK");
check("privacy guard reason recorded", machine.getContext().lastError === "BLOCKED_BY_RUNTIME_PRIVACY_GUARD");
check("dialog never opened for dirty record", modalCalls === 1, `calls=${modalCalls}`);

// Escape path: native close event must drive the FSM back to IDLE.
machine.transition({ type: "OPEN_PROOF", recordId: cleared.id, invoker });
machine.transition({ type: "RECORD_HYDRATED", record: cleared });
dialog.dispatchEvent(new window.Event("close"));
check("native close event -> IDLE", machine.getState() === "IDLE");

console.log(`\n${pass} passed, ${fail} failed, ${pass + fail} assertions`);
process.exit(fail === 0 ? 0 : 1);
