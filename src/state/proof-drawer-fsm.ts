export type DrawerState =
  | "IDLE"
  | "LOADING_RECORD"
  | "DRAWER_OPEN_VERIFIED"
  | "HASH_VERIFYING"
  | "INTEGRITY_ALERT"
  | "ERROR_FALLBACK";

export type DrawerEvent =
  | { type: "OPEN_PROOF"; recordId: string; invoker: HTMLElement | null }
  | { type: "RECORD_HYDRATED"; record: PublicWidgetRecord }
  | { type: "VERIFY_HASH_CLIENT" }
  | { type: "HASH_RESULT"; valid: boolean }
  | { type: "CLOSE" }
  | { type: "FAIL"; reason: string };

export interface PublicWidgetRecord {
  id: string;
  world_slug: string;
  clearance: { status: "CLEARED_PUBLIC"; privacy_cleared: true };
  provenance: {
    prov_entity: string;
    prov_activity: string;
    prov_agent: string;
    source_url: string;
    capture_date: string;
    event_date?: string | null;
    verification_tier: string;
    sha256: string;
    jcs_rfc8785_sha256?: string;
    c2pa_manifest: string;
  };
  render_policy: {
    public_emit: true;
    expose_hashes_in_drawer: boolean;
    fallback_anchor: string;
  };
}

export interface DrawerContext {
  activeRecord: PublicWidgetRecord | null;
  invoker: HTMLElement | null;
  clientDigestVerified: boolean | null;
  lastError: string | null;
}

export class ProofDrawerMachine {
  private state: DrawerState = "IDLE";
  private ctx: DrawerContext = {
    activeRecord: null,
    invoker: null,
    clientDigestVerified: null,
    lastError: null,
  };

  constructor(
    private readonly dialogEl: HTMLDialogElement,
    private readonly onRender: (state: DrawerState, ctx: Readonly<DrawerContext>) => void,
  ) {
    this.dialogEl.addEventListener("close", () => {
      if (this.state !== "IDLE") this.transition({ type: "CLOSE" });
    });
  }

  public getState(): DrawerState {
    return this.state;
  }

  public getContext(): Readonly<DrawerContext> {
    return Object.freeze({ ...this.ctx });
  }

  public transition(event: DrawerEvent): void {
    switch (this.state) {
      case "IDLE":
      case "ERROR_FALLBACK": {
        if (event.type === "OPEN_PROOF") {
          this.ctx = {
            activeRecord: null,
            invoker: event.invoker,
            clientDigestVerified: null,
            lastError: null,
          };
          this.state = "LOADING_RECORD";
        }
        break;
      }

      case "LOADING_RECORD": {
        if (event.type === "RECORD_HYDRATED") {
          const cleared =
            event.record.clearance.status === "CLEARED_PUBLIC" &&
            event.record.clearance.privacy_cleared === true &&
            event.record.render_policy.public_emit === true;

          if (!cleared) {
            this.ctx.lastError = "BLOCKED_BY_RUNTIME_PRIVACY_GUARD";
            this.state = "ERROR_FALLBACK";
            break;
          }

          this.ctx.activeRecord = event.record;
          this.state = "DRAWER_OPEN_VERIFIED";
          if (!this.dialogEl.open) this.dialogEl.showModal();
          const heading = this.dialogEl.querySelector<HTMLElement>("[data-drawer-heading]");
          heading?.focus();
        } else if (event.type === "FAIL") {
          this.ctx.lastError = event.reason;
          this.state = "ERROR_FALLBACK";
        }
        break;
      }

      case "DRAWER_OPEN_VERIFIED": {
        if (event.type === "VERIFY_HASH_CLIENT") this.state = "HASH_VERIFYING";
        else if (event.type === "CLOSE") this.closeAndRestoreFocus();
        break;
      }

      case "HASH_VERIFYING": {
        if (event.type === "HASH_RESULT") {
          this.ctx.clientDigestVerified = event.valid;
          this.state = event.valid ? "DRAWER_OPEN_VERIFIED" : "INTEGRITY_ALERT";
        } else if (event.type === "CLOSE") {
          this.closeAndRestoreFocus();
        }
        break;
      }

      case "INTEGRITY_ALERT": {
        if (event.type === "CLOSE") this.closeAndRestoreFocus();
        break;
      }
    }

    this.onRender(this.state, Object.freeze({ ...this.ctx }));
  }

  private closeAndRestoreFocus(): void {
    if (this.dialogEl.open) this.dialogEl.close();
    const target = this.ctx.invoker;
    this.state = "IDLE";
    this.ctx.activeRecord = null;
    this.ctx.invoker = null;
    if (target && document.contains(target)) target.focus();
  }
}
