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
      const ig=batch.connector.startsWith('IG');
      const pattern=spec.type==='album'?/^https:\/\/(?:www\.)?instagram\.com\/p\/([\w-]{11})\/?$/:
        spec.type==='igReel'?/^https:\/\/(?:www\.)?instagram\.com\/reel\/([\w-]{11})\/?$/:
        spec.type==='photo'?/^https:\/\/(?:www\.)?facebook\.com\/1154042590758814\/posts\/(\d+)\/?$/:
        /^https:\/\/(?:www\.)?facebook\.com\/reel\/(\d+)\/?$/;
      const id=typeof link==='string'?link.match(pattern)?.[1]:undefined;
      if(!id||!/^\d{14}$/.test(date)||!(ig?/^\d+$/:/^\d+(?:_\d+)?$/).test(nativeId)||(!ig&&String(nativeId).split('_').at(-1)!==id)||values.length!==spec.keys.length||values.some(v=>v!==null&&v!==''&&(!/^\d+$/.test(String(v))||!Number.isSafeInteger(Number(v))))){stat.invalid++;continue}
      const key=spec.type+':'+id;
      if(seen.has(key)){stat.duplicates++;continue}
      seen.add(key);stat.returned++;
      const item=approved.get(key);
      if(!item){stat.unmatched++;continue}
      stat.matched++;
      for(let i=0;i<spec.keys.length;i++){const k=spec.keys[i],v=values[i],previous=k==='reach'?item.reach:item.metrics[k];if(v!==null&&v!==''&&Number.isSafeInteger(previous)&&Number(v)!==previous)drift.push({type:spec.type,id,metric:k,previous,observed:Number(v)})}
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
