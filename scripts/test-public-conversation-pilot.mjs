import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {test} from 'node:test';
import {renderConversation} from './public-conversation-pilot.mjs';

const map=JSON.parse(await fs.readFile(new URL('../knowledge/igor-public-content-map-20260714.json',import.meta.url),'utf8'));
const media=JSON.parse(await fs.readFile(new URL('../data/public-media.json',import.meta.url),'utf8'));
const record=map.records.find(r=>r.id==='IV-2024-002');
const photo=media.records.find(r=>r.id==='police-photo');

test('conversation rejects mismatched sources or unowned context',()=>{
 assert.throws(()=>renderConversation({...record,url:'https://example.com'},photo,'he'));
 assert.throws(()=>renderConversation(record,{...photo,rights:'unknown'},'he'));
});

test('canonical source and context labels are rendered in all four locales',()=>{
 for(const lang of ['he','en','ru','ar']){
  const html=renderConversation(record,photo,lang);
  assert.ok(html.includes(record.url));
  assert.ok(html.includes(photo.src));
  assert.ok(html.includes('data-embed-src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7240289437606150145"'));
  assert.ok(html.includes('aria-expanded="false"'));
  assert.ok(html.includes('datetime="2024-09-13"'));
  assert.doesNotMatch(html,/\b190\b|\b10 comments\b|<iframe/i);
  assert.equal((html.match(/data-public-record="IV-2024-002"/g)||[]).length,1);
 }
});

test('built site contains the exhibit and three discovery links per locale',async()=>{
 for(const lang of ['he','en','ru','ar']){
  const prefix=lang==='he'?'':lang+'/';
  const journey=await fs.readFile('dist/'+prefix+'journey/index.html','utf8');
  const exhibit=journey.match(/<section\b[^>]*id="public-conversation-iv-2024-002"[^>]*>[\s\S]*?<\/section>/g);
  assert.equal(exhibit?.length,1);
  assert.ok(exhibit[0].includes(record.url));
  assert.ok(exhibit[0].includes(photo.src));
  assert.ok(journey.indexOf(exhibit[0])<journey.indexOf('id="seven"'));
  for(const route of ['','influence/','library/']){
   const page=await fs.readFile('dist/'+prefix+route+'index.html','utf8');
   assert.ok(page.includes('href="/'+prefix+'journey/#public-conversation-iv-2024-002"'),lang+'/'+route);
  }
 }
});

test('production artifact renders a single Facebook-first conversation projection on home and influence in all four locales',async()=>{
 const canonical='https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl';
 for(const lang of ['he','en','ru','ar']){
  const prefix=lang==='he'?'':lang+'/';
  for(const route of ['','influence/']){
   const html=await fs.readFile('dist/'+prefix+route+'index.html','utf8');
   assert.equal((html.match(/data-conversation-first(?=[\s>])/g)||[]).length,1,lang+'/'+route);
   const i=html.indexOf('data-conversation-first'),facebook=html.indexOf('data-conversation-platform="Facebook"',i);
   assert.ok(facebook>i,lang+'/'+route);
   let last=facebook;
   for(const platform of ['Instagram','TikTok','YouTube','LinkedIn']){
    const next=html.indexOf('data-conversation-platform="'+platform+'"',i);
    assert.ok(next>last,lang+'/'+route+'/'+platform);last=next;
   }
   assert.ok(html.slice(facebook,html.indexOf('data-conversation-platform="Instagram"',i)).includes(canonical));
   assert.ok(html.includes('פוסט מעולה. חזק'));
   if(!route)assert.ok(i<html.indexOf('id="home-media-archive"'),lang);
  }
 }
});

test('built archive and public pages include reviewed Facebook media plus original indexed links',async()=>{
 const data=JSON.parse(await fs.readFile('dist/knowledge/impact-archive-20261205.json','utf8'));
 const fb=data.records.filter(r=>r.platform==='Facebook'&&r.recovery==='reviewed-media');
 assert.equal(fb.length,4);
 assert.ok(fb.every(r=>r.media?.embed&&!r.sourceOnly));
 for(const lang of ['he','en','ru','ar']){
  const prefix=lang==='he'?'':lang+'/';
  for(const route of ['','influence/']){
   const html=await fs.readFile('dist/'+prefix+route+'index.html','utf8');
   assert.equal((html.match(/data-recovered-media(?=[\s>])/g)||[]).length,1);
   assert.ok(html.includes('data-recovery-platform="Facebook"'));
   assert.ok(fb.every(r=>html.includes(r.url)));
  }
 }
});
