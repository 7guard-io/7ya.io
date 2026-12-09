import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import { installLivingPages } from './living-pages-20261209.mjs';
test('distinct media routes retain their content, working sources and no new homepage section', async()=>{
 const out=await mkdtemp(path.join(tmpdir(),'7ya-lived-test-'));
 const locales=['he','en','ru','ar'];
 const routes=['','starton','research','create','museum','speaker','talk','library','history','entity'];
 const input='<html><head></head><body><main><section id="hero">hero</section><section id="keep">keep</section></main></body></html>';
 try {
  for(const l of locales)for(const r of routes){const d=path.join(out,l==='he'?'':l,r);await fs.mkdir(d,{recursive:true});await fs.writeFile(path.join(d,'index.html'),input);}
  await installLivingPages(out);
  for(const l of locales){
   const pr=l==='he'?'':l;
   const get=r=>fs.readFile(path.join(out,pr,r,'index.html'),'utf8');
   assert.equal(await get(''),input);
   for(const r of routes.filter(Boolean)){const h=await get(r);assert.ok(h.includes('data-living-page="'+r+'"'));assert.ok(h.includes('id="keep"'));assert.ok(h.indexOf('id="hero"')<h.indexOf('data-living-page='));assert.ok(!h.includes('<iframe'));}
   assert.match(await get('museum'),/<video[^>]+controls[^>]+preload="none"/);
   assert.match(await get('museum'),/life-album-2022-2025\.mp4/);
   assert.match(await get('museum'),/poster="\/assets\/recordings\/life-album-2022-2025-poster\.webp"/);
   assert.match(await get('talk'),/podbean\.com\/player-v2/);
   assert.match(await get('speaker'),/ByBQX5K9z6U/);
   assert.match(await get('research'),/theoptimist\.news\/the-door-is-digital-the-change-is-human/);
   assert.match(await get('create'),/k9haTADKG3M/);
   assert.match(await get('starton'),/Youth|מטרות|молодёжи|الشباب/i);
   assert.match(await get('library'),/id="life-scene-library"/);
   assert.match(await get('entity'),/UCyxk2AupRjm7KQ5EeWrV1Fw/);
  }
 } finally {await fs.rm(out,{force:true,recursive:true});}
});
