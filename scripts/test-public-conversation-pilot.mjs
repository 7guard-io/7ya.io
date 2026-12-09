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
