import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const dist=path.resolve('dist');
const routes=['igor-vepretski','journey','starton','media','influence','museum','history','library','research','articles','speaker','talk','create','7ya','evidence','entity'];
const locales=['he','en','ru','ar'];
const count=(s,re)=>(s.match(re)||[]).length;

for(const locale of locales)test('Built living media: '+locale,async()=>{
 const counts={items:0,images:0,players:0};
 const exhibitIds=[];
 const localAssets=new Set();
 for(const route of routes){
  const file=path.join(dist,locale==='he'?'':locale,route,'index.html');
  const html=await fs.readFile(file,'utf8');
  const marker='data-living-page="'+route+'"';
  assert.equal(html.split(marker).length,2,file+': exactly one editorial scene');
  const start=html.lastIndexOf('<section',html.indexOf(marker));
  const end=html.indexOf('</section>',html.indexOf(marker));
  assert.ok(start>=0&&end>start,file+': complete scene');
  const scene=html.slice(start,end);
  const items=count(scene,/<article class="life-item"/g);
  const images=count(scene,/<img\b/g);
  const controls=[...scene.matchAll(/data-seven-play\b[^>]*aria-controls="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(items>=2,file+': editorial content present');
  assert.equal(count(scene,/class="life-source"/g),items,file+': source for every item');
  assert.equal(count(scene,/<iframe\b/g),0,file+': no eager embed');
  assert.equal(count(scene,/data-seven-embed="/g),controls.length,file+': every player has a control');
  assert.equal(new Set(controls).size,controls.length,file+': unique player controls');
  for(const id of controls)assert.ok(scene.includes('id="'+id+'" hidden'),file+': missing hidden player slot '+id);
  assert.ok(html.includes('/scripts/media-facades-20261204.js'),file+': player runtime missing');
  exhibitIds.push(...[...scene.matchAll(/data-life-exhibit="([^"]+)"/g)].map(m=>m[1]));
  for(const m of scene.matchAll(/<(?:img|video|source)\b[^>]*>/g)){
   for(const a of m[0].matchAll(/\b(?:src|poster)="(\/assets\/[^"]+)"/g))localAssets.add(a[1]);
  }
  counts.items+=items;counts.images+=images;counts.players+=controls.length;
 }
 assert.deepEqual(counts,{items:75,images:47,players:51},'Unexpected media coverage in '+locale);
 assert.equal(exhibitIds.length,23);
 assert.equal(new Set(exhibitIds).size,23);
 assert.ok(localAssets.has('/assets/recordings/life-album-2022-2025-poster.webp'));
 assert.ok(localAssets.has('/assets/recordings/life-album-2022-2025.mp4'));
 for(const url of localAssets){
  const file=path.resolve(dist,'.'+url);
  assert.ok(file.startsWith(dist+path.sep),'Asset outside output: '+url);
  const stat=await fs.stat(file);
  assert.ok(stat.isFile()&&stat.size>0,'Missing or empty packaged asset: '+url);
 }
});
