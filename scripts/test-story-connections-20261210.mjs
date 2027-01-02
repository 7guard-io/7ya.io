import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {test} from 'node:test';
import {renderStoryConnections} from './public-conversation-pilot.mjs';
const read=async p=>JSON.parse(await fs.readFile(new URL('../'+p,import.meta.url),'utf8'));
const social=(await read('knowledge/social-corpus-20260918.json')).moments,ledger=(await read('knowledge/master-public-record-20260918.json')).records,media=(await read('data/public-media.json')).records;
test('six connected stories preserve original posters, exact public URLs and four locales',()=>{let first;for(const lang of ['he','en','ru','ar']){const html=renderStoryConnections(social,ledger,media,lang);assert.equal((html.match(/data-story-connection=/g)||[]).length,6);assert.equal((html.match(/<img /g)||[]).length,6);assert.doesNotMatch(html,/<iframe/);const links=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);first??=links;assert.deepEqual(links,first);assert.ok(links.length>=19);assert.equal(links.length,new Set(links).size);assert.ok(links.some(u=>u.includes('facebook.com')));assert.ok(links.some(u=>u.includes('1658215122070911')));for(const id of ['facebook-grandmother-scam-statusim-20230207','instagram-grandmother-scam-statusim']){const row=social.find(r=>r.id===id);if(row)assert.ok(!links.includes(row.url.replace(/&/g,'&amp;')));}}assert.throws(()=>renderStoryConnections([],ledger,media,'he'),/Missing public story source/);});

test('story discovery renders six real clickable film previews on the built journey pages',async()=>{for(const lang of ['he','en','ru','ar']){const prefix=lang==='he'?'':lang+'/';const html=await fs.readFile('dist/'+prefix+'journey/index.html','utf8');const section=html.match(/<section id="public-story-connections"[\s\S]*?<\/section>/)?.[0];assert.ok(section,lang);assert.equal((section.match(/data-story-connection=/g)||[]).length,6);assert.equal((section.match(/<img /g)||[]).length,6);assert.doesNotMatch(section,/<iframe/);for(const m of section.matchAll(/<img src="([^"]+)"/g)){assert.ok(m[1].startsWith('/assets/'));assert.ok((await fs.stat('dist'+m[1])).size>0);}}});

test('fresh Instagram source stories show exact co-profile publications, source metrics and privacy-cropped previews in eight locales/routes', async()=>{
 const records=['igor-audience-reply-20261007','igor-life-story-20270102'].map(id=>media.find(r=>r.id===id));
 for(const lang of ['he','en','ru','ar'])for(const route of ['','influence/']){
  const prefix=lang==='he'?'':lang+'/';const html=await fs.readFile('dist/'+prefix+route+'index.html','utf8');
  assert.equal(html.split('id="latest-original-posts"').length,2);
  const section=html.match(/<div class="fresh-source-stories" id="latest-original-posts"[\s\S]*?<\/article><\/div>[\s\S]*?<\/div>/)?.[0];
  assert.ok(section,lang+route);
  assert.equal((section.match(/data-original-ig=/g)||[]).length,2);
  for(const r of records){assert.ok(r&&section.includes(r.source)&&section.includes(r.src)&&section.includes(r['caption_'+lang]));assert.ok((await fs.stat('dist'+r.src)).size>0)}
  assert.ok(section.includes('≈102,800')&&section.includes('88')&&section.includes('Hhhhhh'));
  assert.doesNotMatch(section,/kfc_lola|shalev|DhaXuQ_OFhT|<iframe|autoplay/iu);
 }
});
