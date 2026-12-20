// Read-only post-deployment check. Requires the intended main commit, never accepts a merely valid-looking marker.
import assert from 'node:assert/strict';
const sha=process.argv[2];
if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('Usage: node scripts/verify-metricool-production.mjs <40-character expected main SHA>');
const origins=['https://7ya.io','https://7ya-io.pages.dev'];
const nonce=Date.now();
async function read(origin,route,json=false){
  const u=new URL(route,origin);u.searchParams.set('accept',sha+'-'+nonce);
  const r=await fetch(u,{headers:{'Cache-Control':'no-cache, no-store','Pragma':'no-cache'},signal:AbortSignal.timeout(30000),redirect:'error'});
  assert.equal(r.status,200,u.href);
  return json?r.json():r.text();
}
const normalize=s=>s.replace(/&#(?:160|8239);|&nbsp;/g,' ').replace(/[\s,\u066c]/g,'').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
const keys=['views','likes','comments','shares'];
for(const origin of origins){
  const meta=await read(origin,'/deploy-meta.json',true);
  assert.equal(meta.source_commit,sha,origin+' source commit');
  assert.equal(meta.source_branch,'main',origin+' branch');
  assert.equal(meta.provider,'cloudflare-pages',origin+' provider');
  const archive=await read(origin,'/knowledge/impact-archive-20261205.json',true);
  assert.match(archive.snapshot,/^\d{4}-\d{2}-\d{2}$/);
  const rows=archive.records.filter(r=>r.platform==='TikTok'&&r.asOf===archive.snapshot&&r.source==='TikTok via Metricool');
  assert.ok(rows.length>0,origin+' missing sample');
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,origin+' duplicates');
  const totals=keys.map(k=>rows.reduce((a,r)=>{
    assert.ok(Number.isSafeInteger(r.metrics?.[k])&&r.metrics[k]>=0,'Invalid '+k+' for '+r.id);
    return a+r.metrics[k];
  },0));
  const evidence=await Promise.all(['','en/','ru/','ar/'].flatMap(prefix=>['','influence/'].map(async route=>{
    const path='/'+prefix+route,html=await read(origin,path);
    const blocks=[...html.matchAll(/<p\b[^>]*\bdata-metricool-summary(?:\s[^>]*)?>[\s\S]*?<\/p>/gi)];
    assert.equal(blocks.length,1,path+' summary count');
    const raw=blocks[0][0],plain=raw.replace(/<[^>]*>/g,' ');
    const text=normalize(plain);
    assert.ok(text.includes(String(rows.length)+'TikTok'),path+' sample count');
    assert.ok(text.includes(archive.snapshot)&&text.includes('Metricool'),path+' provenance');
    for(const t of totals)assert.ok(text.includes(String(t)),path+' metric '+t);
    return path;
  })));
  console.log(JSON.stringify({origin,sha,snapshot:archive.snapshot,posts:rows.length,totals:Object.fromEntries(keys.map((k,i)=>[k,totals[i]])),verifiedRoutes:evidence}));
}
