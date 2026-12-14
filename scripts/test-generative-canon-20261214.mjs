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

class DiscoveryEl {
 constructor(){this.children=[];this.dataset={};this.listeners={};this.hidden=false;this.value='';this.textContent=''}
 append(...es){for(const e of es){this.children=this.children.filter(x=>x!==e);this.children.push(e)}}
 setAttribute(k,v){this[k]=v}
 addEventListener(k,v){(this.listeners[k]??=[]).push(v)}
 fire(k,e={preventDefault(){}}){for(const f of this.listeners[k]||[])f(e)}
 click(){this.fire('click')}
 remove(){}
 insertBefore(e){this.panel=e}
}
for(const lang of ['he','en','ru','ar'])test('MASTER 7 '+lang+' discovery progression, duplicate sources, export, persistence and reset',()=>{
 const js=fs.readFileSync('dist/scripts/generative-canon-20261214.js','utf8');
 const storage=new Map();let downloads=0;
 function setup(){
  const root=new DiscoveryEl(),grid=new DiscoveryEl(),form=new DiscoveryEl(),status=new DiscoveryEl(),next=new DiscoveryEl(),share=new DiscoveryEl();
  form.q=new DiscoveryEl();form.theme=new DiscoveryEl();root.dataset.copy=JSON.stringify({count:'items',empty:'empty',copied:'copied'});
  root.querySelector=s=>({'form':form,'.gc-grid':grid,'.gc-status':status,'[data-gc-next]':next,'[data-gc-share]':share})[s];
  const tags=['immigration','jersey','police','starton','now','now','now','now'];
  const cards=tags.map((t,i)=>{const c=new DiscoveryEl(),a=new DiscoveryEl(),h=new DiscoveryEl();c.dataset={gcId:'c'+i,gcTags:t,gcSearch:t};a.href='https://example.com/'+(i===7?6:i);h.textContent=t;c.querySelector=s=>s==='h3'?h:a;a.closest=s=>s==='[data-gc-id]'?c:a;c.anchor=a;return c});
  grid.append(...cards);
  const u=class extends URL{static createObjectURL(){downloads++;return 'blob:test'}static revokeObjectURL(){}};
  const context={document:{documentElement:{lang},querySelector:()=>root,createElement:()=>new DiscoveryEl(),body:new DiscoveryEl()},location:{search:'',href:'https://7ya.io/'},URL:u,URLSearchParams,Blob,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:f=>f(),navigator:{}};
  vm.runInNewContext(js,context);
  const [,,meter,summary,steps,actions]=root.panel.children;
  return {meter,summary,steps,actions,grid,cards,form,next,open:i=>grid.fire('click',{target:cards[i].anchor})};
 }
 const x=setup();assert.equal(x.meter.value,0);assert.equal(x.steps.children.length,7);assert.equal(x.cards.filter(c=>!c.hidden).length,6);
 for(let i=0;i<6;i++)x.open(i);assert.equal(x.meter.value,5);
 x.next.click();x.open(6);assert.equal(x.meter.value,6);x.open(7);assert.equal(x.meter.value,6);
 x.actions.children[0].click();assert.equal(x.meter.value,7);assert.match(x.summary.textContent,/100%/);assert.equal(downloads,1);
 const y=setup();assert.equal(y.meter.value,7);y.form.q.value='no-match';y.form.fire('submit');assert.equal(y.actions.children[0].disabled,true);y.actions.children[1].click();assert.equal(y.meter.value,0);
});

for(const lang of ['he','en','ru','ar'])test('MASTER 7 '+lang+' quiz answers cite original records',()=>{
 const js=fs.readFileSync('dist/scripts/generative-canon-20261214.js','utf8');
 const root=new DiscoveryEl(),grid=new DiscoveryEl(),form=new DiscoveryEl(),status=new DiscoveryEl(),next=new DiscoveryEl(),share=new DiscoveryEl();
 form.q=new DiscoveryEl();form.theme=new DiscoveryEl();root.dataset.copy=JSON.stringify({count:'items',empty:'empty',copied:'copied'});
 root.querySelector=s=>({'form':form,'.gc-grid':grid,'.gc-status':status,'[data-gc-next]':next,'[data-gc-share]':share})[s];
 const ids=['roots','return-interview','police-voice','starton','music-bizzi'];
 const cards=ids.map((id,i)=>{const c=new DiscoveryEl(),a=new DiscoveryEl(),h=new DiscoveryEl(),img=new DiscoveryEl();c.dataset={gcId:id,gcTags:['immigration','jersey','police','starton','now'][i],gcSearch:id};a.href='https://example.com/'+id;h.textContent=id;img.src='https://example.com/'+id+'.jpg';c.querySelector=s=>s==='h3'?h:s==='img'?img:a;return c});
 grid.append(...cards);
 const el=()=>{const e=new DiscoveryEl();e.replaceChildren=(...children)=>{e.children=children};return e};
 vm.runInNewContext(js,{document:{documentElement:{lang},querySelector:()=>root,createElement:el,body:el()},location:{search:'',href:'https://7ya.io/'},URL,URLSearchParams,Blob,localStorage:{getItem:()=>null,setItem:()=>{}},setTimeout,navigator:{}});
 const quiz=root.panel.children[6],[,,count,,choices,feedback,nextQ]=quiz.children;
 assert.equal(choices.children.length,3);assert.equal(nextQ.hidden,true);
 for(let i=0;i<5;i++){
  const correct=choices.children.find(c=>c.textContent===ids[i]);assert.ok(correct);
  const pick=i===1?choices.children.find(c=>c!==correct):correct;pick.click();
  assert.equal(pick.dataset.answer,i===1?'incorrect':'correct');
  assert.ok(choices.children.every(c=>c.disabled));assert.equal(feedback.children[1].src,'https://example.com/'+ids[i]+'.jpg');
  assert.equal(feedback.children[2].href,'https://example.com/'+ids[i]);assert.equal(nextQ.hidden,false);
  pick.click();nextQ.click();
 }
 assert.match(count.textContent,/4\/5/);assert.equal(choices.children.length,0);nextQ.click();assert.equal(count.textContent,'1 / 5');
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
