// Offline read-only reconciliation: no credentials, no auto-publication, no unapproved IDs in reports.
// Rows must follow the column order documented in docs/meta-coverage-20261214.md.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export function auditMetaCoverage(edition,batches){
  if(!Array.isArray(edition.items)||!Array.isArray(batches))throw Error('Invalid input');
  const map={IGPO:{type:'album',keys:['comments','likes','reach','saves','shares','views']},IGRE:{type:'igReel',keys:['comments','likes','reach','saves','shares','views']},FBPO:{type:'photo',keys:['comments','impressions','reach','reactions','shares']},FBRE:{type:'fbReel',keys:['likes','views','reach']}};
  const approved=new Map(edition.items.map(item=>[item.type+':'+item.id,item]));
  const seen=new Set(),counts={},drift=[];
  for(const batch of batches){
    const spec=map[batch.connector];
    if(!spec||!Array.isArray(batch.rows))throw Error('Invalid connector batch');
    const stat=counts[batch.connector]??={returned:0,matched:0,unmatched:0,duplicates:0,invalid:0};
    for(const row of batch.rows){
      const [date,nativeId,link,...values]=row;
      let u;try{u=new URL(link)}catch{stat.invalid++;continue}
      const ig=batch.connector.startsWith('IG'),parts=u.pathname.split('/').filter(Boolean),id=parts.at(-1);
      const validPath=ig?parts.length===2&&parts[0]===(spec.type==='album'?'p':'reel')&&/^[\w-]{11}$/.test(id):
        /^\d+$/.test(id)&&(spec.type==='photo'?parts.length===3&&parts[0]==='1154042590758814'&&parts[1]==='posts':parts.length===2&&parts[0]==='reel');
      if(u.protocol!=='https:'||u.username||u.password||u.port||u.search||u.hash||!(ig?['instagram.com','www.instagram.com']:['facebook.com','www.facebook.com']).includes(u.hostname)||!validPath||! /^\d{14}$/.test(date)||!(ig?/^\d+$/:/^\d+(?:_\d+)?$/).test(nativeId)||(!ig&&nativeId.split('_').at(-1)!==id)||values.length!==spec.keys.length||values.some(v=>v!==null&&v!==''&&!/^\d+$/.test(String(v)))){stat.invalid++;continue}
      const key=spec.type+':'+id;
      if(seen.has(key)){stat.duplicates++;continue}
      seen.add(key);stat.returned++;
      const item=approved.get(key);
      if(!item){stat.unmatched++;continue}
      stat.matched++;
      for(let i=0;i<spec.keys.length;i++){const k=spec.keys[i],v=values[i];if(v!==null&&v!==''&&Object.hasOwn(item.metrics,k)&&Number(v)!==item.metrics[k])drift.push({type:spec.type,id,metric:k,previous:item.metrics[k],observed:Number(v)})}
    }
  }
  return {coverageComplete:false,counts,approvedMetricDrift:drift};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [edition,batches]=process.argv.slice(2);
 if(!edition||!batches)throw Error('Usage: node scripts/audit-meta-coverage.mjs EDITION PRIVATE_BATCHES');
 const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
 console.log(JSON.stringify(auditMetaCoverage(read(edition),read(batches)),null,2));
}
