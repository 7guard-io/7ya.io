import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {records}=JSON.parse(fs.readFileSync('data/public-media.json','utf8'));
for(const lang of ['he','en','ru','ar'])for(const route of ['index.html','influence/index.html']){
 test(lang+' '+route,()=>{
 const html=fs.readFileSync(path.join('dist',lang==='he'?'':lang,route),'utf8');
 assert.equal((html.match(/id="generative-canon"/g)||[]).length,1);
 assert.ok(html.includes('/scripts/generative-canon-20261214.js'));
 assert.ok(html.includes('/styles/generative-canon-20261214.css'));
 const section=html.match(/<section id="generative-canon"[\s\S]*?<\/section>/)[0];
 const ids=[...section.matchAll(/data-gc-id="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(ids.length>=10);assert.equal(new Set(ids).size,ids.length);
 for(const id of ids){const r=records.find(x=>x.id===id);assert.ok(r&&r['caption_'+lang]&&r.source);assert.ok(fs.existsSync(path.join('dist',r.src.slice(1))))}
 assert.equal((section.match(/class="gc-card"[^>]* hidden>/g)||[]).length,ids.length-6);
 if(route==='index.html')assert.ok(html.indexOf('data-first-fold-life')<html.indexOf('id="generative-canon"'));
 });
}

import vm from 'node:vm';
test('MASTER 7 runtime parses and keeps progress local',()=>{
 const js=fs.readFileSync('dist/scripts/generative-canon-20261214.js','utf8');
 assert.doesNotThrow(()=>new vm.Script(js));
 assert.match(js,/7ya\.discovery\.v1/);
 assert.match(js,/sources\.size>=7/);
 assert.match(js,/state\.exported/);
 assert.match(js,/localStorage\.setItem/);
 assert.doesNotMatch(js,/\bfetch\s*\(|sendBeacon|XMLHttpRequest/);
 assert.match(fs.readFileSync('dist/styles/generative-canon-20261214.css','utf8'),/\.gc-discovery-meter/);
});
