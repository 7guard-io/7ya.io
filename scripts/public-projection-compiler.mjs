// Build-time compiler, deliberately not connected to the legacy production build.
// Approval input must come from an owner-authorized private registry.
// Eligibility is not verification; only explicitly approved public fields leave this function.
import {createHash} from 'node:crypto';
import {isPubliclyExposable,publicUrl} from './public-projection-policy.mjs';

export function compilePublicProjection({master,social,supplemental=[],approved=[]}){
  if(!Array.isArray(master)||!Array.isArray(social)||!Array.isArray(supplemental)||!Array.isArray(approved))
    throw new Error('Invalid projection inputs');
  if(!approved.length)throw new Error('No explicit publication approvals');
  const registry=new Map();
  for(const [collection,layer,rows] of [['master','ledger',master],['social','social',social],['supplemental','social',supplemental]]){
    for(const row of rows){
      if(typeof row?.id!=='string'||!row.id.trim())throw new Error('Missing record identity');
      const key=collection+':'+row.id;
      if(registry.has(key))throw new Error('Duplicate record identity');
      registry.set(key,{row,layer});
    }
  }
  const seen=new Set(),records=[];
  for(const approval of approved){
    if(typeof approval!=='string'||seen.has(approval))throw new Error('Invalid or duplicate publication approval');
    seen.add(approval);
    const entry=registry.get(approval);
    if(!entry||!isPubliclyExposable(entry.row,entry.layer))throw new Error('Approval points to ineligible record');
    const r=entry.row;
    // Minimal public schema. No arbitrary nested objects or private notes.
    if(typeof r.title!=='string'||!r.title.trim()||typeof r.platform!=='string'||!r.platform.trim())throw new Error('Invalid public title or platform');
    records.push({id:approval,title:r.title,platform:r.platform,url:publicUrl(r.url),
      date:typeof r.date==='string'&&/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(r.date)?r.date:null});
  }
  records.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  // No timestamp-dependent fields: same source + approvals produce same bytes.
  const manifest=JSON.stringify({schema_version:1,records},null,2)+'\n';
  return {manifest,sha256:createHash('sha256').update(manifest,'utf8').digest('hex')};
}
