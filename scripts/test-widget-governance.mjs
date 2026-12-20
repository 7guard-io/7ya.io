import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import canonicalize from 'canonicalize';
import {compilePublicWidgets} from './compile-public-widgets.ts';
const hash = value=>createHash('sha256').update(value).digest('hex');
const jcsHash = value=>hash(canonicalize(value));
const sample = JSON.parse(await fs.readFile(new URL('../data/manifests/widgets.example.json',import.meta.url),'utf8'));
const bytes=Buffer.from('SYNTHETIC TEST FIXTURE — NOT REAL EVIDENCE');
const digest=hash(bytes);
const i18n=Object.fromEntries([['he','rtl'],['en','ltr'],['ru','ltr'],['ar','rtl']].map(([l,dir])=>[l,{dir,title:'TEST ONLY',summary:'Synthetic test fixture'}]));
const provenance={prov_entity:'TEST ENTITY',prov_activity:'TEST ACTIVITY',prov_agent:'TEST AGENT',source_url:'https://example.invalid/',capture_date:'2026-12-20',event_date:null,verification_tier:'PRIMARY_SOURCE_VERIFIED',sha256:digest,c2pa_manifest:'NOT_APPLICABLE'};
const render_policy={public_emit:true,expose_hashes_in_drawer:true,fallback_anchor:'/evidence/'};
const record={id:'7ya-20261220-fixture',widget_type:'proof_drawer_trigger',world_slug:'07_7YA',category:'Systems',i18n,provenance,clearance:{status:'CLEARED_PUBLIC',privacy_cleared:true},render_policy,entity_boundary:{owner_entity:'7YA_SYSTEMS',lifecycle_framing:'ARCHIVAL_RECORD'}};
const node={...structuredClone(record),provenance:{...provenance,evidence_path:'evidence.txt'},clearance:{...record.clearance,rights_cleared:true,publication_approved:true,minor_or_face_screening:'PASSED',sensitive_categories_absent:{family_private:true,minors:true,operational_security:true,legal_financial:true},verify_before_publishing:[],reviewer_signoff:{reviewer_id:'TEST-ONLY',signed_at:'2026-12-20T15:20:00Z',approved_sha256:digest,approved_record_sha256:jcsHash(record)}},render_policy:{...render_policy,strip_from_public_bundle:false,operator_only:false}};
async function run(nodes,mutate=()=>{},body=bytes) {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'7ya-widget-test-'));
  try {
    const m={...structuredClone(sample),widgets:structuredClone(nodes)};
    mutate(m);
    await fs.writeFile(path.join(dir,'master.json'),JSON.stringify(m));
    await fs.writeFile(path.join(dir,'evidence.txt'),body);
    return await compilePublicWidgets(path.join(dir,'master.json'),dir);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
}
function held(){const n=structuredClone(node);n.id='7ya-20261220-held';n.clearance.status='HOLD';n.clearance.privacy_cleared=false;n.provenance.evidence_path='PRIVATE_SENTINEL.txt';n.provenance.sha256='PENDING_LOCAL_HASH';n.render_policy={...n.render_policy,public_emit:false,strip_from_public_bundle:true,expose_hashes_in_drawer:false,operator_only:true};return n}
test('only cleared projection; deterministic detached digests; held sentinel omitted',async()=>{
  const out=await run([node,held()]);
  assert.equal(out.widgets.length,1);
  assert.equal(out.widgets[0].record_jcs_sha256,jcsHash(record));
  const {public_jcs_sha256,...body}=out;assert.equal(public_jcs_sha256,jcsHash(body));
  assert.deepEqual(out,await run([node,held()]));
  assert.doesNotMatch(JSON.stringify(out),/PRIVATE_SENTINEL|evidence_path|reviewer_id|TEST-ONLY|7ya-20261220-held/);
});
const failCases={
 'pending privacy':n=>n.clearance.privacy_cleared=false,
 'unresolved CoVe':n=>n.clearance.verify_before_publishing=['unresolved'],
 'rights missing':n=>n.clearance.rights_cleared=false,
 'publication missing':n=>n.clearance.publication_approved=false,
 'minor unscreened':n=>n.clearance.minor_or_face_screening='REQUIRED_UNSCREENED',
 'sensitive flag':n=>n.clearance.sensitive_categories_absent.operational_security=false,
 'operator public':n=>n.render_policy.operator_only=true,
 'command public':n=>n.widget_type='command_handoff_queue',
 'unknown payload':n=>n.payload={private:'sentinel'},
 'wrong language direction':n=>n.i18n.ar.dir='ltr',
 'StartOn isolation':n=>n.widget_type='starton_action_dock',
 'missing signoff':n=>n.clearance.reviewer_signoff=null,
 'pending verification':n=>n.provenance.verification_tier='PENDING_VERIFICATION',
 'empty bytes hash':n=>n.provenance.sha256=hash(Buffer.alloc(0)),
 'metadata changed after approval':n=>n.i18n.en.title='changed',
 'path escapes':n=>n.provenance.evidence_path='../outside',
 'invalid capture date':n=>n.provenance.capture_date='2026-02-30',
 'held strip false':n=>{n.render_policy.public_emit=false;n.render_policy.strip_from_public_bundle=false;}
};
for(const [name,mutate] of Object.entries(failCases))test(name,async()=>assert.rejects(run([node],m=>mutate(m.widgets[0]))));
test('actual bytes mismatch',async()=>assert.rejects(run([node],()=>{},Buffer.from('different'))));
test('duplicate id',async()=>assert.rejects(run([node,node])));
test('GO with blocking gates rejected',async()=>assert.rejects(run([],m=>m.release_gate.go_nogo_status='GO')));
test('zero assets safe',async()=>assert.equal((await run([])).widgets.length,0));

import {ProofDrawerMachine,verifyRecordDigest,canonicalRecord} from '../src/state/proof-drawer-fsm.ts';
import {releaseState,editorialTransition,gates} from '../src/state/widget-release-fsm.ts';
test('browser JCS matches compiler and detects metadata tampering',async()=>{
 const r=(await run([node])).widgets[0];
 assert.equal(canonicalRecord(record),canonicalize(record));
 assert.equal(await verifyRecordDigest(r),true);
 assert.equal(await verifyRecordDigest({...r,id:'changed'}),false);
 assert.throws(()=>canonicalRecord(String.fromCharCode(0xd800)));
});
test('release requires all 15 receipts tied to same artifact and human approval',()=>{
 const artifactSha256='a'.repeat(64);
 const receipts=Object.fromEntries(gates.map(g=>[g,{status:'PASS',artifactSha256,evidenceRef:'TEST-ONLY'}]));
 const base={artifactSha256,receipts};
 assert.equal(releaseState(base),'PREVIEW_ELIGIBLE');
 assert.equal(releaseState({...base,previewArtifactSha256:artifactSha256}),'PREVIEW_STAGED');
 assert.equal(releaseState({...base,previewArtifactSha256:artifactSha256,explicitHumanAuthorization:{artifactSha256,approved:true}}),'PRODUCTION_AUTHORIZED');
 assert.equal(releaseState({...base,receipts:{...receipts,P11:undefined}}),'LOCKED');
 assert.equal(releaseState({...base,previewArtifactSha256:artifactSha256,explicitHumanAuthorization:{artifactSha256:'b'.repeat(64),approved:true}}),'PREVIEW_STAGED');
});
test('editorial transitions cannot skip QA or leave quarantine',()=>{
 assert.throws(()=>editorialTransition('INGESTED','COVE_PASS',{fullClearance:true}));
 assert.equal(editorialTransition('PENDING_VISUAL_QA','SCREEN_FAIL_SENSITIVE',{}),'QUARANTINE');
 assert.throws(()=>editorialTransition('QUARANTINE','RESOLVE_COVE',{fullClearance:true}));
 assert.equal(editorialTransition('QUARANTINE','REVOKE',{}),'QUARANTINE');
 assert.throws(()=>editorialTransition('HOLD','RESOLVE_COVE',{fullClearance:false}));
});
class MockDialog extends EventTarget {
 open=false; heading={focus:()=>{this.focused=true}};focused=false;
 querySelector(){return this.heading}
 showModal(){this.open=true}
 close(){this.open=false;this.dispatchEvent(new Event('close'))}
}
function mockDrawer(){
 const dialog=new MockDialog();let focus=0;const invoker={isConnected:true,matches:()=>false,focus:()=>focus++},fallback={focus:()=>focus++};
 const states=[];const fsm=new ProofDrawerMachine(dialog,s=>states.push(s),fallback);
 return {dialog,invoker,fsm,states,focus:()=>focus};
}
test('drawer close during hydration ignores late record',async()=>{
 const {fsm,dialog,invoker,focus}=mockDrawer();
 let resolve;const pending=fsm.open(record.id,invoker,()=>new Promise(r=>resolve=r));
 fsm.close();resolve(record);await pending;
 assert.equal(fsm.getState(),'IDLE');assert.equal(dialog.open,false);assert.equal(focus(),1);
});
test('drawer distinguishes unchecked, mismatch and unavailable; Escape restores focus',async()=>{
 const {fsm,dialog,invoker,focus}=mockDrawer();const r=(await run([node])).widgets[0];
 await fsm.open(r.id,invoker,async()=>r);
 assert.equal(fsm.getState(),'DRAWER_OPEN_UNCHECKED');assert.equal(dialog.focused,true);
 await fsm.verify();assert.equal(fsm.getState(),'DRAWER_OPEN_MATCHED');
 await fsm.verify(async()=>false);assert.equal(fsm.getState(),'INTEGRITY_ALERT');
 dialog.dispatchEvent(new Event('cancel',{cancelable:true}));assert.equal(fsm.getState(),'IDLE');assert.equal(focus(),1);
 await fsm.open(r.id,invoker,async()=>r);await fsm.verify(async()=>{throw Error('unavailable')});assert.equal(fsm.getState(),'HASH_UNAVAILABLE');
});
test('drawer blocks wrong record id and nonpublic runtime record',async()=>{
 const {fsm,dialog,invoker}=mockDrawer();await fsm.open('wrong',invoker,async()=>record);assert.equal(fsm.getState(),'ERROR_FALLBACK');assert.equal(dialog.open,false);
 await fsm.open(record.id,invoker,async()=>({...record,clearance:{status:'HOLD',privacy_cleared:false}}));assert.equal(fsm.getState(),'ERROR_FALLBACK');
});

import {installProofDrawers} from './install-proof-drawers.mjs';
test('static evidence template in all four locales, no operator FSM or held record',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'7ya-proof-template-'));
 try{
  for(const locale of ['he','en','ru','ar']){
   const page=path.join(dir,...(locale==='he'?[]:[locale]),'evidence');
   await fs.mkdir(page,{recursive:true});await fs.writeFile(path.join(page,'index.html'),'<html lang="'+locale+'"><head></head><body><main><h1>TEST FIXTURE</h1></main></body></html>');
  }
  await installProofDrawers(dir,await run([node,held()]));
  for(const locale of ['he','en','ru','ar']){
   const html=await fs.readFile(path.join(dir,...(locale==='he'?[]:[locale]),'evidence','index.html'),'utf8');
   assert.match(html,/<dialog aria-labelledby="widget-proof-heading"/);
   assert.match(html,/hidden data-proof-open="7ya-20261220-fixture"/);
   assert.match(html,/href="https:\/\/example\.invalid\//);
   assert.doesNotMatch(html,/PRIVATE_SENTINEL|7ya-20261220-held|reviewer_id/);
  }
  assert.deepEqual((await fs.readdir(path.join(dir,'scripts'))).sort(),['proof-drawer-fsm.js','proof-drawer-view.js']);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
