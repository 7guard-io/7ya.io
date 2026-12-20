// Offline Meta ingestion gate. No network, secrets, or public writes.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const metricKeys = {photo:['comments','impressions','reach','reactions','shares','videoViews'],reel:['likes','videoViews','reach']};
export function reconcile(batch, approved=[]) {
  if(batch?.schemaVersion!==1 || batch.source!=='Metricool read-only Facebook analytics' || !/^\d+$/.test(batch.accountId) || !/^\d{4}-\d{2}-\d{2}$/.test(batch.observedDate) || !Array.isArray(batch.records) || !Array.isArray(approved)) throw Error('Invalid batch');
  const ids=new Set(), eligible=[], pending=[];
  for(const r of batch.records){
    if(typeof r.id!=='string'||ids.has(r.id)||!/^\d+(?:_\d+)?$/.test(r.id)||!/^\d{14}$/.test(r.providerDate)||!Object.hasOwn(metricKeys,r.format)) throw Error('Invalid or duplicate native ID');
    ids.add(r.id);
    const u=new URL(r.url);
    const native=r.id.split('_').at(-1);
    if(u.protocol!=='https:'||!['facebook.com','www.facebook.com'].includes(u.hostname)||u.username||u.password||u.port||u.search||u.hash||!(r.format==='reel'?u.pathname==='/reel/'+native+'/':new RegExp('^/\\d+/posts/'+native+'/?$').test(u.pathname))) throw Error('Noncanonical source URL');
    const keys=metricKeys[r.format];
    const metrics=Object.fromEntries(keys.map(k=>{const v=r.metrics?.[k]??null;if(v!==null&&(!Number.isSafeInteger(v)||v<0))throw Error('Invalid metric');return [k,v]}));
    const a=approved.find(x=>x.id===r.id&&x.url===r.url&&x.accountId===batch.accountId&&x.publicVerified===true&&x.privacyReviewed===true&&x.owned===true);
    if(!a){pending.push(r.id);continue}
    eligible.push({platform:'Facebook',id:r.id,url:r.url,format:r.format,providerDate:r.providerDate,metricSource:'Metricool',asOf:batch.observedDate,metrics});
  }
  return {discovered:ids.size,eligible:eligible.length,pending:pending.length,records:eligible,pendingIds:pending,coverageComplete:false};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [input,allowlist]=process.argv.slice(2);
  if(!input)throw Error('Usage: node metricool-meta-intake.mjs PRIVATE_BATCH [REVIEWED_ALLOWLIST]');
  const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
  const result=reconcile(read(input),allowlist?read(allowlist):[]);
  // Never print pending IDs or records by default, never update public snapshots.
  console.log(JSON.stringify({discovered:result.discovered,eligible:result.eligible,pending:result.pending,coverageComplete:false},null,2));
}
