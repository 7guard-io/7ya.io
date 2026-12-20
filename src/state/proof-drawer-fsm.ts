export type DrawerState = 'IDLE'|'LOADING_RECORD'|'DRAWER_OPEN_UNCHECKED'|'HASH_VERIFYING'|'DRAWER_OPEN_MATCHED'|'INTEGRITY_ALERT'|'HASH_UNAVAILABLE'|'ERROR_FALLBACK';
export interface PublicWidgetRecord {
  id:string; clearance:{status:'CLEARED_PUBLIC';privacy_cleared:true};
  render_policy:{public_emit:true;expose_hashes_in_drawer:boolean;fallback_anchor:string};
  record_jcs_sha256:string;
}
export class ProofDrawerMachine {
  private state:DrawerState='IDLE';
  private generation=0;
  private invoker:HTMLElement|null=null;
  private record:PublicWidgetRecord|null=null;
  private dialog:HTMLDialogElement;
  private render:(state:DrawerState,record:PublicWidgetRecord|null)=>void;
  private fallback:HTMLElement;
  constructor(dialog:HTMLDialogElement,render:(state:DrawerState,record:PublicWidgetRecord|null)=>void,fallback:HTMLElement) {
    this.dialog=dialog;this.render=render;this.fallback=fallback;
    dialog.addEventListener('cancel', e=>{e.preventDefault();this.close();});
    dialog.addEventListener('close',()=>{if(!dialog.open && this.state!=='IDLE')this.close();});
  }
  getState(){return this.state;}
  private set(state:DrawerState){this.state=state;this.render(state,this.record);}
  async open(id:string,invoker:HTMLElement,load:()=>Promise<PublicWidgetRecord>) {
    this.close(false);
    const generation=++this.generation;
    this.invoker=invoker;
    this.set('LOADING_RECORD');
    try {
      const r=await load();
      if(generation!==this.generation)return;
      if(r.id!==id || r.clearance.status!=='CLEARED_PUBLIC' || r.clearance.privacy_cleared!==true || r.render_policy.public_emit!==true)throw Error('Clearance');
      this.record=r;
      this.set('DRAWER_OPEN_UNCHECKED'); // Render before focusing.
      if(!this.dialog.open)this.dialog.showModal();
      (this.dialog.querySelector<HTMLElement>('[data-drawer-heading]')??this.dialog.querySelector<HTMLElement>('button'))?.focus();
    } catch {
      if(generation!==this.generation)return;
      this.record=null;this.set('ERROR_FALLBACK');
      if(this.dialog.open)this.dialog.close();
      this.fallback.focus();
    }
  }
  async verify(check:(record:PublicWidgetRecord)=>Promise<boolean> = verifyRecordDigest) {
    if(!this.record||!['DRAWER_OPEN_UNCHECKED','DRAWER_OPEN_MATCHED','HASH_UNAVAILABLE'].includes(this.state))return;
    const generation=this.generation, record=this.record;
    this.set('HASH_VERIFYING');
    try {const valid=await check(record);if(generation===this.generation)this.set(valid?'DRAWER_OPEN_MATCHED':'INTEGRITY_ALERT');}
    catch {if(generation===this.generation)this.set('HASH_UNAVAILABLE');}
  }
  close(restore=true) {
    ++this.generation;
    const target=this.invoker;
    this.record=null;this.invoker=null;
    this.set('IDLE');
    if(this.dialog.open)this.dialog.close();
    if(restore)(target?.isConnected&&!target.matches(':disabled')?target:this.fallback).focus();
  }
}

/** RFC 8785 serialization for JSON records (no non-JSON values). */
export function canonicalRecord(value:unknown):string {
  if(value===null||typeof value==='boolean')return JSON.stringify(value);
  if(typeof value==='number'){
    if(!Number.isFinite(value))throw Error('Non-finite number');
    return JSON.stringify(value);
  }
  if(typeof value==='string'){
    for(let i=0;i<value.length;i++){
      const c=value.charCodeAt(i);
      if(c>=0xd800&&c<=0xdbff){
        const next=value.charCodeAt(++i);
        if(!(next>=0xdc00&&next<=0xdfff))throw Error('Invalid Unicode');
      }else if(c>=0xdc00&&c<=0xdfff)throw Error('Invalid Unicode');
    }
    return JSON.stringify(value);
  }
  if(Array.isArray(value))return '['+value.map(canonicalRecord).join(',')+']';
  if(typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype){
    const r=value as Record<string,unknown>;
    return '{'+Object.keys(r).sort().map(k=>canonicalRecord(k)+':'+canonicalRecord(r[k])).join(',')+'}';
  }
  throw Error('Non-JSON value');
}
export async function verifyRecordDigest(record:PublicWidgetRecord):Promise<boolean>{
  const {record_jcs_sha256,...body}=record;
  if(!/^[a-f0-9]{64}$/.test(record_jcs_sha256)||!globalThis.crypto?.subtle)throw Error('Digest verification unavailable');
  const bytes=new TextEncoder().encode(canonicalRecord(body));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===record_jcs_sha256;
}
