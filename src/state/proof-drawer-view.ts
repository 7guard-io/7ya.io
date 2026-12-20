import {ProofDrawerMachine, type PublicWidgetRecord} from './proof-drawer-fsm.js';
interface RecordView extends PublicWidgetRecord {
  i18n:Record<string,{title:string;summary:string}>;
  provenance:{prov_entity:string;prov_activity:string;prov_agent:string;source_url:string;capture_date:string;event_date:string|null;verification_tier:string;sha256?:string;c2pa_manifest:string};
}
const section=document.querySelector<HTMLElement>('[data-proof-section]');
const dialog=section?.querySelector<HTMLDialogElement>('dialog');
const fallback=section?.querySelector<HTMLElement>('[data-proof-fallback]');
if(section&&dialog&&fallback&&typeof dialog.showModal==='function'){
 const lang=document.documentElement.lang.slice(0,2);
 const status=dialog.querySelector<HTMLElement>('[data-proof-status]')!;
 const notice=section.querySelector<HTMLElement>('[data-proof-notice]')!;
 const heading=dialog.querySelector<HTMLElement>('[data-drawer-heading]')!;
 const fields=dialog.querySelector<HTMLElement>('[data-proof-fields]')!;
 const verify=dialog.querySelector<HTMLButtonElement>('[data-proof-verify]')!;
 const messages=JSON.parse(section.dataset.proofMessages!);
 const labels=JSON.parse(section.dataset.proofLabels!);
 let active:HTMLElement|null=null;
 const machine=new ProofDrawerMachine(dialog,(state,record)=>{
   if(state==='IDLE'||state==='ERROR_FALLBACK')active?.removeAttribute('aria-busy');
   if(state==='LOADING_RECORD'){active?.setAttribute('aria-busy','true');notice.textContent=messages.LOADING_RECORD;return;}
   if(state==='ERROR_FALLBACK'){notice.textContent=messages.ERROR_FALLBACK;return;}
   if(state==='IDLE'){notice.textContent='';fields.replaceChildren();return;}
   if(record){
     const r=record as RecordView,p=r.provenance,t=r.i18n[lang]??r.i18n.en;
     active?.removeAttribute('aria-busy');
     heading.textContent=t.title;
     fields.replaceChildren();
     const entries=[t.summary,p.prov_entity,p.prov_activity,p.prov_agent,p.capture_date,p.event_date??'—',p.verification_tier,p.c2pa_manifest];
     if(r.render_policy.expose_hashes_in_drawer&&p.sha256)entries.push(p.sha256);
     entries.forEach((value,i)=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=labels[i];dd.textContent=value;fields.append(dt,dd);});
   }
   status.textContent=messages[state]??'';
   notice.textContent='';
   verify.disabled=!['DRAWER_OPEN_UNCHECKED','DRAWER_OPEN_MATCHED','HASH_UNAVAILABLE'].includes(state);
 },fallback);
 for(const trigger of section.querySelectorAll<HTMLButtonElement>('[data-proof-open]')){
   trigger.hidden=false;
   trigger.addEventListener('click',()=>{active=trigger;void machine.open(trigger.dataset.proofOpen!,trigger,async()=>{
     const response=await fetch('/data/widgets.public.json',{credentials:'same-origin'});
     if(!response.ok)throw Error('Unavailable');
     const bundle=await response.json();const r=bundle.widgets.find((w:RecordView)=>w.id===trigger.dataset.proofOpen);
     if(!r||!r.provenance||!r.i18n)throw Error('Missing record');return r;
   });});
 }
 dialog.querySelector('[data-proof-close]')?.addEventListener('click',()=>machine.close());
 verify.addEventListener('click',()=>void machine.verify());
}
