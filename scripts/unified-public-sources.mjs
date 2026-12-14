// Group only known platform object aliases or exact approved source URLs.
// Reposts across platforms remain distinct; no title-based identity inference.
import {publicUrl,allowedMetrics} from './public-projection-policy.mjs';
export function sourceIdentity(value){
  const safe=publicUrl(value); if(!safe)return '';
  const u=new URL(safe), host=u.hostname.replace(/^www\./,'');
  let id;
  if(['youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(host)){
    id=host==='youtu.be'?u.pathname.match(/^\/([\w-]{11})\/?$/)?.[1]:
      u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})\/?$/)?.[1];
    if(id&&/^[\w-]{11}$/.test(id))return 'yt:'+id;
  }
  if(host==='instagram.com'){
    id=u.pathname.match(/^\/(?:p|reel|tv)\/([\w-]+)\/?$/)?.[1];
    if(id)return 'ig:'+id;
  }
  return 'url:'+safe;
}
function ownership(row){
  const external=/external|third.party|syndication/i.test([row.object_type,row.relationship].join(' '));
  if(external&&row.owned===true)return 'unknown';
  if(external||row.owned===false)return 'external';
  if(row.owned===true)return 'owned';
  return 'unknown';
}
export function unifyPublicSources(projected){
  const groups=new Map();
  for(const [layer,rows] of [['social',projected.social.moments],['ledger',projected.master.records]]){
    for(const r of rows){
      const key=sourceIdentity(r.url);if(!key)continue;
      const g=groups.get(key)||{canonical_id:key,url:r.url,title:r.title||'',platform:r.platform||'',publisher:r.publisher||'',date:r.date||'',kind:r.kind||r.object_type||'',theme:r.theme||'',verification:r.verification||'',observations:[],ownership:'unknown'};
      for(const k of ['title','platform','publisher','date','theme','verification'])if(!g[k]&&typeof r[k]==='string')g[k]=r[k];
      const metrics=allowedMetrics(r.metrics);
      g.observations.push({layer,ownership:ownership(r),metrics,metric_as_of:typeof r.metric_as_of==='string'?r.metric_as_of:'',metric_source:typeof r.metric_source==='string'?r.metric_source:''});
      groups.set(key,g);
    }
  }
  const records=[...groups.values()].map(g=>{
    const owners=[...new Set(g.observations.map(o=>o.ownership))];
    g.ownership=owners.length===1?owners[0]:'unknown';
    // Select one dated observation only. Never sum, maximize, or splice counters.
    const dated=g.observations.filter(o=>/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(o.metric_as_of)&&o.metric_source&&Object.keys(o.metrics).length).sort((a,b)=>b.metric_as_of.localeCompare(a.metric_as_of));
    const latest=dated[0];
    if(latest){g.metrics=latest.metrics;g.metric_as_of=latest.metric_as_of;g.metric_source=latest.metric_source;}
    return g;
  }).sort((a,b)=>b.date.localeCompare(a.date)||a.canonical_id.localeCompare(b.canonical_id));
  return {schema_version:1,projection:'unified-source-v1',counts:{source_groups:records.length,observations:records.reduce((n,r)=>n+r.observations.length,0),owned:records.filter(r=>r.ownership==='owned').length,external:records.filter(r=>r.ownership==='external').length,unknown:records.filter(r=>r.ownership==='unknown').length},records};
}
