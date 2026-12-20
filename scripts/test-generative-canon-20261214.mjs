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
 if(route==='index.html'){
  const lifeRoute=html.indexOf('<section class="life-media-route" data-life-media-route id="life-media-route"');
  const hero=html.match(/<section class="hero[^>]*id="home"[\s\S]*?<nav class="life-visitor-routes"/i)?.[0];
  assert.ok(hero && !hero.includes('id="generative-canon"'));
  assert.ok(lifeRoute>0 && html.indexOf('id="generative-canon"')<lifeRoute);
 }
 });
}

import vm from 'node:vm';
test('action runtime parses without quiz or tracking',()=>{
 const js=fs.readFileSync('dist/scripts/generative-canon-20261214.js','utf8');
 assert.doesNotThrow(()=>new vm.Script(js));
 assert.doesNotMatch(js,/quiz|localStorage|MASTER 7|discovery\.v1/);
 assert.match(js,/data-gc-save/);
 assert.match(js,/7ya-source-collection\.txt/);
});
for(const lang of ['he','en','ru','ar'])for(const route of ['index.html','influence/index.html'])test('action hub '+lang+' '+route,()=>{
 const html=fs.readFileSync(path.join('dist',lang==='he'?'':lang,route),'utf8');
 assert.equal((html.match(/data-gc-action-hub/g)||[]).length,1);
 assert.ok(!html.includes('data-dj-quiz'));
 assert.ok(!html.includes('id="discovery-journey"'));
 assert.match(html,/data-gc-save/);
 const prefix=lang==='he'?'':'/'+lang;
 for(const p of ['create','starton','contact','media'])assert.ok(html.includes('href="'+prefix+'/'+p+'/'));
});

for(const lang of ['he','en','ru','ar'])for(const [route,theme] of Object.entries({media:'now',journey:'roots',library:'all',create:'now'}))test('discovery bridge '+lang+' '+route,()=>{
 const prefix=lang==='he'?'':lang;
 const html=fs.readFileSync(path.join('dist',prefix,route,'index.html'),'utf8');
 const marker='data-discovery-bridge="'+route+'"';assert.equal(html.split(marker).length-1,1);
 const block=html.match(/<aside class="gc-bridge"[\s\S]*?<\/aside>/)?.[0];assert.ok(block);
 assert.ok(block.includes((prefix?'/'+prefix:'')+'/?gcTheme='+theme+'#generative-canon'));
 const images=[...block.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);assert.equal(images.length,3);
 for(const src of images){assert.ok(records.some(r=>r.src===src));assert.ok(fs.existsSync(path.join('dist',src.slice(1))))}
});


import {renderMomentConnections} from './generative-canon-build-20261214.mjs';
test('connection map draws only shared catalog tags and escapes source text',()=>{
 const base={width:100,height:80,src:'/assets/test.webp',source:'https://example.com/source?a=1&b=2',caption_en:'<source>',tags:[],chapters:[]};
 const a={...base,tags:['jersey','starton']},b={...base,tags:['police']};
 const html=renderMomentConnections('en',[a,b]);
 assert.match(html,/data-gc-map-edge="roots-starton"/);
 assert.doesNotMatch(html,/data-gc-map-edge="roots-police"/);
 assert.match(html,/\?gcTheme=roots#generative-canon/);
 assert.ok(html.includes('&lt;source&gt;'));
 assert.ok(html.includes('a=1&amp;b=2'));
 assert.doesNotMatch(html,/data-gc-map-theme="now"/);
});
for(const lang of ['he','en','ru','ar'])for(const route of ['index.html','influence/index.html'])test('moment map uses eligible media '+lang+' '+route,()=>{
 const html=fs.readFileSync(path.join('dist',lang==='he'?'':lang,route),'utf8');
 assert.equal((html.match(/data-gc-moment-map>/g)||[]).length,1);
 const section=html.match(/<section id="generative-canon"[\s\S]*?<\/section>/)[0];
 const ids=[...section.matchAll(/data-gc-id="([^"]+)"/g)].map(m=>m[1]);
 const eligible=records.filter(r=>ids.includes(r.id));
 const map=renderMomentConnections(lang,eligible);
 assert.ok(section.includes(map));
 for(const src of [...map.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1])){
  assert.ok(eligible.some(r=>r.src===src));
  assert.ok(fs.existsSync(path.join('dist',src.slice(1))));
 }
 for(const key of ['roots','police','starton','now'])assert.ok(map.includes('data-gc-map-theme="'+key+'"'));
 assert.ok(map.includes('data-gc-map-edge="roots-starton"'));
});
