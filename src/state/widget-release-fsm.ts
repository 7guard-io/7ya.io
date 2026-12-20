export const gates = Array.from({length:15},(_,i)=>'P'+i);
export type GateStatus = 'PASS'|'FAIL'|'PENDING';
export type ReleaseState = 'LOCKED'|'PREVIEW_ELIGIBLE'|'PREVIEW_STAGED'|'PRODUCTION_AUTHORIZED';
export interface GateReceipt { status:GateStatus; artifactSha256:string; evidenceRef:string }
export interface ReleaseContext {
  artifactSha256:string; receipts:Readonly<Record<string,GateReceipt|undefined>>;
  previewArtifactSha256?:string; explicitHumanAuthorization?:{artifactSha256:string;approved:boolean};
}
export function releaseState(c:ReleaseContext):ReleaseState {
  if(!/^[a-f0-9]{64}$/.test(c.artifactSha256))return 'LOCKED';
  if(!gates.every(g=>{const r=c.receipts[g];return r?.status==='PASS'&&r.artifactSha256===c.artifactSha256&&!!r.evidenceRef.trim()}))return 'LOCKED';
  if(c.previewArtifactSha256!==c.artifactSha256)return 'PREVIEW_ELIGIBLE';
  if(c.explicitHumanAuthorization?.approved===true&&c.explicitHumanAuthorization.artifactSha256===c.artifactSha256)return 'PRODUCTION_AUTHORIZED';
  return 'PREVIEW_STAGED';
}
// An authorization result is not a deployment. No network or release side effects.
export type EditorialState='INGESTED'|'PENDING_VISUAL_QA'|'REDACT'|'QUARANTINE'|'PENDING_VERIFICATION'|'HOLD'|'CLEARED_PUBLIC';
export type EditorialEvent='CLASSIFY'|'SCREEN_FAIL_SENSITIVE'|'REQUIRE_MASKING'|'SCREEN_PASS'|'UPLOAD_REDACTED'|'COVE_GAP_FOUND'|'COVE_PASS'|'RESOLVE_COVE'|'REVOKE';
export function editorialTransition(state:EditorialState,event:EditorialEvent,checks:{schemaValid?:boolean;screened?:boolean;newDerivativeHash?:boolean;fullClearance?:boolean}):EditorialState {
  if(event==='REVOKE')return state==='QUARANTINE'?'QUARANTINE':'HOLD';
  if(state==='INGESTED'&&event==='CLASSIFY'&&checks.schemaValid)return 'PENDING_VISUAL_QA';
  if(state==='PENDING_VISUAL_QA'){
    if(event==='SCREEN_FAIL_SENSITIVE')return 'QUARANTINE';
    if(event==='REQUIRE_MASKING')return 'REDACT';
    if(event==='SCREEN_PASS'&&checks.screened)return 'PENDING_VERIFICATION';
  }
  if(state==='REDACT'&&event==='UPLOAD_REDACTED'&&checks.newDerivativeHash)return 'PENDING_VISUAL_QA';
  if(state==='PENDING_VERIFICATION'&&event==='COVE_GAP_FOUND')return 'HOLD';
  if(((state==='PENDING_VERIFICATION'&&event==='COVE_PASS')||(state==='HOLD'&&event==='RESOLVE_COVE'))&&checks.fullClearance)return 'CLEARED_PUBLIC';
  throw Error('Invalid or unguarded editorial transition');
}
