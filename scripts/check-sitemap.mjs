import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { canonicalRoutes } from './site-contract.mjs';

const origin='https://7ya.io';
const locales=['he','en','ru','ar'];
export const compatibility=new Map([
 ['impact','influence'],['ask','chat'],['lectures','speaker'],
 ['profiles','go'],['history-song','history'],['about','igor-vepretski']
]);
const prefix=l=>l==='he'?'/':'/'+l+'/';
const urlFor=(l,r)=>origin+prefix(l)+(r?r+'/':'');
export function verifySitemap(xml){
 const expected=new Map(canonicalRoutes.flatMap(r=>locales.map(l=>[urlFor(l,r),r])));
 const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
 assert.equal(entries.length,expected.size,'Sitemap URL count');
 assert.equal([...xml.matchAll(/<loc>/g)].length,entries.length,'Exactly one loc per URL');
 const seen=new Set();
 for(const [,entry] of entries){
  const locs=[...entry.matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.equal(locs.length,1,'One plain loc per entry');
  const loc=locs[0][1];
  assert.ok(expected.has(loc),'Unexpected canonical URL: '+loc);
  assert.ok(!seen.has(loc),'Duplicate loc: '+loc);seen.add(loc);
  assert.doesNotMatch(new URL(loc).pathname,/\/\d{4}-\d{2}-\d{2}\/?$/,'Build date in URL');
  const lastmod=[...entry.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)];
  assert.equal(lastmod.length,1,'Exactly one separate lastmod');
  assert.match(lastmod[0][1],/^\d{4}-\d{2}-\d{2}$/);
  const alternates=[...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)];
  assert.equal(alternates.length,5,'Five reciprocal alternate links: '+loc);
  const map=new Map(alternates.map(m=>[m[1],m[2]]));
  for(const l of [...locales,'x-default'])assert.equal(map.get(l),urlFor(l==='x-default'?'he':l,expected.get(loc)),loc+' alternate '+l);
 }
 return [...seen];
}
export function verifyRedirects(text){
 const redirects=new Map(text.split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith('#')).map(l=>{const [from,to,status]=l.trim().split(/\s+/);return [from,[to,status]];}));
 for(const [from,to] of compatibility)for(const l of locales){
  const source=prefix(l)+from,target=prefix(l)+to+'/';
  assert.ok(canonicalRoutes.includes(to),'Redirect target not canonical');
  for(const suffix of ['','/'])assert.deepEqual(redirects.get(source+suffix),[target,'301'],'Missing permanent redirect: '+source+suffix);
 }
}
export async function checkSitemap(root=process.cwd(),artifact=false){
 const urls=verifySitemap(await fs.readFile(path.join(root,'sitemap.xml'),'utf8'));
 verifyRedirects(await fs.readFile(path.join(root,'_redirects'),'utf8'));
 if(artifact)for(const url of urls){
  const pathname=new URL(url).pathname;
  const html=await fs.readFile(path.join(root,pathname.slice(1),'index.html'),'utf8');
  assert.ok(html.includes('<link rel="canonical" href="'+url+'"'),'Canonical artifact mismatch: '+url);
 }
 console.log('SITEMAP_CONTRACT: PASS ('+urls.length+' unique canonical URLs; 48 permanent redirects; five reciprocal alternates per URL)');
 return urls;
}
export async function live(){
 const r=await fetch(origin+'/sitemap.xml',{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200,'Live sitemap HTTP status');
 const xml=await r.text();const urls=verifySitemap(xml);
 const tasks=[...urls.map(url=>({url,status:200})),...Array.from(compatibility).flatMap(([from,to])=>locales.flatMap(l=>['','/'].map(suffix=>({url:origin+prefix(l)+from+suffix,status:301,target:origin+prefix(l)+to+'/'}))))];
 let cursor=0;const failures=[];
 await Promise.all(Array.from({length:6},async()=>{while(cursor<tasks.length){const t=tasks[cursor++];try{
  const r=await fetch(t.url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
  const location=r.headers.get('location');
  if(r.status!==t.status||(t.target&&(!location||new URL(location,t.url).href!==t.target)))failures.push(t.url+' -> '+r.status+' '+(location||''));
  if(r.body)await r.body.cancel();
 }catch(e){failures.push(t.url+' -> '+e.message)}}}));
 console.log('LIVE_SITEMAP: '+urls.length+' canonical URLs, '+tasks.length+' probes, '+failures.length+' failures');
 assert.deepEqual(failures,[],'Live HTTP acceptance');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 if(process.argv.includes('--live'))await live();
 else await checkSitemap(path.resolve(process.argv.includes('--artifact')?'dist':'.'),process.argv.includes('--artifact'));
}
