import test from 'node:test';
import assert from 'node:assert/strict';
import {selection,approvedSelection,readSelection} from '../shared/archive-discovery-20261217.mjs';
import {inject} from './archive-discovery-20261217.mjs';
const s=selection[0];
const a={id:s.id,status:'published',ownership:'owned',provenance_id:'a',source_url:s.source};
const m={archive_id:s.id,kind:'image',provenance_id:'m',source_url:s.source,url:'https://7ya.io'+s.asset};
test('allows exact public owned source with matching media provenance',()=>assert.deepEqual(approvedSelection([a],[m]),[s.id]));
test('fails closed on unapproved states, missing evidence or mismatched links',()=>{for(const x of [{...a,status:'private'},{...a,ownership:'unknown'},{...a,provenance_id:null},{...a,source_url:'https://example.com'}])assert.deepEqual(approvedSelection([x],[m]),[]);for(const x of [{...m,url:'https://example.com/a.jpg'},{...m,provenance_id:null},{...m,kind:'video'}])assert.deepEqual(approvedSelection([a],[x]),[]);assert.deepEqual(approvedSelection([{...a,id:'unreviewed'}],[{...m,archive_id:'unreviewed'}]),[])});
test('reads fixed public upstream and returns only approved ids',async()=>{const items=await readSelection(async url=>new Response(JSON.stringify(url.includes('/media?')?{data:[m]}:{data:[a],pagination:{total:1}})));assert.deepEqual(items,[s.id]);await assert.rejects(readSelection(async()=>new Response('unavailable',{status:503})))});
test('injects the compact discovery into the hero in all four locales, preserving original html',()=>{const src='<html><head></head><body><main><section class="hero"><h1>Original</h1><section><p>Nested</p></section></section><section id="existing">Content</section></main></body></html>';for(const l of ['he','en','ru','ar']){const h=inject(src,l);assert(h.includes('<h1>Original</h1>'));assert(h.includes('<section id="existing">Content</section>'));assert(h.indexOf('archive-live-discovery')>h.indexOf('Nested'));assert(h.indexOf('archive-live-discovery')<h.indexOf('id="existing"'));assert(h.includes('lang="'+l+'"'));assert.equal(inject(h,l),h)}});

test('manual redirect never follows unapproved upstream',async()=>{await assert.rejects(readSelection(async(url,init)=>{assert.equal(init.redirect,'manual');return new Response('',{status:302,headers:{location:'https://example.com'}})}),/archive_http_302/)});

test('localized meaning search is part of the existing media archive, not a duplicate experience',()=>{
 const src='<html><head></head><body><section class="hero"><h1>Original</h1></section></body></html>';
 for(const locale of ['he','en','ru','ar']){
  const html=inject(src,locale);
  assert.match(html,/class="ald-search"/);assert.match(html,/id="ald-query"[^>]+maxlength="160"/);
  assert.match(html,/data-search-status/);assert.match(html,/data-search-results/);
  assert.equal((html.match(/id="ald-query"/g)||[]).length,1);
 }
});
