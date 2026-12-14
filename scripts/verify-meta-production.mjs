// Read-only production acceptance; never promote or alter a deployment.
import assert from 'node:assert/strict';
import {buildMetaPublicCatalog,loadMetaHistoryRecords} from './meta-edition.mjs';
const sha=process.argv[2];
assert.match(sha||'',/^[a-f0-9]{40}$/,'Usage: node scripts/verify-meta-production.mjs <exact main SHA>');
const expected=buildMetaPublicCatalog(loadMetaHistoryRecords());
const rows=[...expected.records,...expected.historical_records];
const origins=['https://7ya.io','https://7ya-io.pages.dev'];
const nonce=Date.now();
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function get(origin,route,json=false){
 const url=new URL(route,origin);url.searchParams.set('accept',sha+'-'+nonce);
 const res=await fetch(url,{headers:{'Cache-Control':'no-cache, no-store','Pragma':'no-cache'},signal:AbortSignal.timeout(30000),redirect:'error'});
 assert.equal(res.status,200,origin+route+' HTTP');
 if(json)assert.match(res.headers.get('content-type')||'',/application\/json/i,origin+route+' MIME');
 return json?res.json():res.text();
}
const failures=[];
for(const origin of origins){
 try{
  const [deployment,release]=await Promise.all([get(origin,'/deploy-meta.json',true),get(origin,'/release.json',true)]);
  assert.equal(deployment.source_commit,sha,origin+' deploy SHA');
  assert.equal(release.source_sha,sha,origin+' release SHA');
  assert.equal(deployment.source_branch,'main',origin+' branch');
  assert.equal(deployment.provider,'cloudflare-pages',origin+' provider');
  const actual=await get(origin,'/api/meta-public.json',true);
  assert.deepEqual(actual,expected,origin+' reviewed catalog');
  assert.equal(new Set(rows.map(r=>r.url)).size,rows.length);
  const routes=[];
  for(const prefix of ['','en/','ru/','ar/'])for(const route of ['','media/','influence/','library/']){
   const path='/'+prefix+route;
   const html=await get(origin,path);
   const block=html.match(/<template data-ya-collection="meta">([\s\S]*?)<\/template>/)?.[1]||'';
   assert.equal((block.match(/<article class="ya-card/g)||[]).length,rows.length,path+' count');
   for(const row of rows)assert.ok(block.includes('href="'+esc(row.url)+'"'),path+' missing '+row.id);
   routes.push(path);
  }
  console.log(JSON.stringify({origin,sha,records:rows.length,verifiedRoutes:routes.length,pass:true}));
 }catch(error){failures.push(origin);console.error(JSON.stringify({origin,pass:false,error:String(error.message).slice(0,300)}));}
}
if(failures.length)process.exitCode=1;
// Scoped HTTP/data verification, not playback or visual-browser acceptance.
