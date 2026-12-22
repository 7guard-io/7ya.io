import { ProofDrawerMachine, type PublicWidgetRecord } from "../state/proof-drawer-fsm.js";

/** Minimal RFC 8785-compatible canonical JSON for the payload shapes used here
 *  (objects, arrays, strings, finite numbers, booleans, null). Keys sorted by
 *  UTF-16 code units, no insignificant whitespace. */
export function canonicalize(value: unknown): string {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("JCS: non-finite number");
    return JSON.stringify(value);
  }
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`).join(",")}}`;
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface ProofDrawerOptions {
  dialog: HTMLDialogElement;
  /** Public bundle produced by scripts/compile-public-widgets.mjs */
  records: PublicWidgetRecord[];
  locale?: "he" | "en" | "ru" | "ar";
  strings?: Partial<DrawerStrings>;
}

export interface DrawerStrings {
  verified: string;
  mismatch: string;
  unavailable: string;
  missing: string;
  pending: string;
  verifiedBadge: string;
}

const DEFAULT_STRINGS: DrawerStrings = {
  verified: "גיבוב אומת",
  mismatch: "הגיבוב שחושב בדפדפן אינו תואם לרשומה. אל תצטט את הנתון הזה עד לבירור.",
  unavailable: "אימות בדפדפן אינו זמין בסביבה הזו.",
  missing: "הרשומה הזו אינה בחבילה הציבורית.",
  pending: "לא אומת",
  verifiedBadge: "אומת מול הרשומה",
};

export function mountProofDrawer(opts: ProofDrawerOptions): ProofDrawerMachine {
  const { dialog, records } = opts;
  const t: DrawerStrings = { ...DEFAULT_STRINGS };
  for (const [key, value] of Object.entries(opts.strings ?? {})) {
    if (typeof value === "string") (t as unknown as Record<string, string>)[key] = value;
  }
  const byId = new Map(records.map((r) => [r.id, r]));
  const q = <T extends HTMLElement>(sel: string) => dialog.querySelector<T>(sel);

  const live = q<HTMLElement>("[data-drawer-live]");
  const announce = (msg: string) => {
    if (live) live.textContent = msg;
  };

  const set = (key: string, value: string) => {
    const el = dialog.querySelector<HTMLElement>(`[data-prov="${key}"]`);
    if (el) el.textContent = value || "—";
  };

  const machine = new ProofDrawerMachine(dialog, (state, ctx) => {
    const record = ctx.activeRecord;
    const alert = q<HTMLElement>("[data-drawer-alert]");
    const alertText = q<HTMLElement>("[data-drawer-alert-text]");
    const status = q<HTMLElement>("[data-drawer-status]");

    if (state === "DRAWER_OPEN_VERIFIED" && record) {
      set("prov_entity", record.provenance.prov_entity);
      set("prov_activity", record.provenance.prov_activity);
      set("prov_agent", record.provenance.prov_agent);
      set("capture_date", record.provenance.capture_date);
      set("event_date", record.provenance.event_date ?? "לא ידוע");
      set("verification_tier", record.provenance.verification_tier);
      set("sha256", record.provenance.sha256);
      set("c2pa_manifest", record.provenance.c2pa_manifest);

      const link = q<HTMLAnchorElement>("[data-prov-link]");
      if (link) {
        link.href = record.provenance.source_url;
        link.textContent = record.provenance.source_url;
      }

      if (alert) alert.hidden = true;
      if (status) {
        const verified = ctx.clientDigestVerified === true;
        status.textContent = verified ? t.verifiedBadge : t.pending;
        status.className = `proof-status proof-status--${verified ? "verified" : "pending"}`;
      }
      if (state === "DRAWER_OPEN_VERIFIED" && ctx.clientDigestVerified === true) announce(t.verified);
    }

    if (state === "INTEGRITY_ALERT") {
      if (alert) alert.hidden = false;
      if (alertText) alertText.textContent = t.mismatch;
      if (status) {
        status.textContent = t.mismatch.split(".")[0];
        status.className = "proof-status proof-status--pending";
      }
      announce(t.mismatch);
    }

    if (state === "ERROR_FALLBACK") {
      announce(ctx.lastError === "BLOCKED_BY_RUNTIME_PRIVACY_GUARD" ? t.missing : ctx.lastError ?? t.missing);
    }
  });

  // Trigger wiring: any element with data-proof-id opens the drawer.
  document.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-proof-id]");
    if (!target) return;
    const id = target.dataset.proofId ?? "";
    machine.transition({ type: "OPEN_PROOF", recordId: id, invoker: target });
    const record = byId.get(id);
    if (!record) {
      machine.transition({ type: "FAIL", reason: t.missing });
      return;
    }
    machine.transition({ type: "RECORD_HYDRATED", record });
  });

  dialog.querySelectorAll("[data-drawer-close]").forEach((btn) => {
    btn.addEventListener("click", () => machine.transition({ type: "CLOSE" }));
  });

  q<HTMLElement>("[data-drawer-verify]")?.addEventListener("click", async () => {
    const record = machine.getContext().activeRecord;
    if (!record) return;
    machine.transition({ type: "VERIFY_HASH_CLIENT" });
    try {
      if (!crypto?.subtle) {
        announce(t.unavailable);
        machine.transition({ type: "HASH_RESULT", valid: false });
        return;
      }
      // The digest field must not be part of its own input, otherwise a correct
      // record can never verify. Canonicalize the provenance without it.
      const { jcs_rfc8785_sha256: _omit, ...hashable } = record.provenance;
      const digest = await sha256Hex(canonicalize(hashable));
      const expected = record.provenance.jcs_rfc8785_sha256 ?? "";
      const valid = expected !== "" && digest === expected;
      machine.transition({ type: "HASH_RESULT", valid });
    } catch {
      announce(t.unavailable);
      machine.transition({ type: "HASH_RESULT", valid: false });
    }
  });

  return machine;
}
