import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {refreshCuratedFeed,renderRss,renderTelegramJoin,renderCommunityTools} from './public-feed-subscription.mjs';
const read=async f=>JSON.parse(await fs.readFile(new URL('../'+f,import.meta.url),'utf8'));
test('curated feed preserves membership and refreshes only eligible source observations',async()=>{
 const feed=await read('api/feed.json'),social=await read('knowledge/social-corpus-20260918.json');
 const next=refreshCuratedFeed(feed,social);
 assert.deepEqual(next.items.map(i=>[i.id,i.url]),feed.items.map(i=>[i.id,i.url]));
 assert.equal(next.items.length,30);
 const row=next.items.find(i=>i.id==='tiktok-hiphop-20260512');
 assert.equal(row._7ya.metrics.views,1218);
 assert.equal(row._7ya.metric_as_of,'2026-12-10');
 assert.equal(row._7ya.metrics.reach,undefined);
 assert.equal(feed.items.find(i=>i.id===row.id)._7ya.metrics.views,1202);
 assert.deepEqual(next.items.filter(i=>i._7ya.platform!=='TikTok'),feed.items.filter(i=>i._7ya.platform!=='TikTok'));
 const blocked=refreshCuratedFeed(feed,{moments:social.moments.map(r=>({...r,archive_only:true}))});
 assert.deepEqual(blocked.items,feed.items);
 const external=refreshCuratedFeed(feed,{moments:social.moments.map(r=>({...r,owned:false}))});
 assert.deepEqual(external.items,feed.items);
});
test('RSS escapes XML and preserves stable GUIDs and source URLs',()=>{
 const feed={title:'A & B',description:'<test>',items:[{id:'a',title:'x & y',url:'https://example.org/?a=1&b=2',content_text:'<script>text</script>'}]};
 const xml=renderRss(feed);
 assert.match(xml,/A &amp; B/);
 assert.match(xml,/a=1&amp;b=2/);
 assert.match(xml,/7ya:a/);
 assert.ok(xml.includes('&lt;script&gt;text&lt;/script&gt;'));
 assert.ok(!xml.includes('<script>'));
});

test('Telegram CTA uses verified public channel in all four supported languages',()=>{
 const labels=new Set();
 for(const locale of ['he','en','ru','ar']){
  const html=renderTelegramJoin(locale);
  assert.match(html,/href="https:\/\/t\.me\/igor7vepretski"/);
  assert.match(html,/data-7ya-telegram-join/);
  assert.match(html,/rel="noopener noreferrer"/);
  assert.match(html,/min-height:44px/);
  assert.ok(!html.includes('Vepretski_bot'));
  assert.ok(!html.includes('t.me/+'));
  labels.add(html);
 }
 assert.equal(labels.size,4);
 assert.throws(()=>renderTelegramJoin('unsupported'));
});

test('Community tools preserve original source links, localized labels and the existing public join destination',()=>{
 const variants=new Set();
 for(const locale of ['he','en','ru','ar']){
  const html=renderCommunityTools(locale);
  assert.match(html,/id="community-tools"/);
  assert.match(html,/cRdXv2txHwA-reviewed\.jpg/);
  assert.match(html,/D8E876SaWpI\.webp/);
  assert.match(html,/youtube\.com\/watch\?v=cRdXv2txHwA/);
  assert.match(html,/youtube\.com\/watch\?v=D8E876SaWpI/);
  assert.match(html,/https:\/\/t\.me\/igor7vepretski/);
  assert.equal((html.match(/<details>/g)||[]).length,2);
  assert.ok(!html.includes('t.me/+'));
  variants.add(html);
 }
 assert.equal(variants.size,4);
});
