import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {snapshotDate} from './metricool-public-refresh-20261206.mjs';
import {refreshCuratedFeed,renderRss,renderTelegramJoin,renderCommunityTools,globalChannels,renderGlobalRss,renderGlobalChannels,buildGlobalFeed} from './public-feed-subscription.mjs';
const read=async f=>JSON.parse(await fs.readFile(new URL('../'+f,import.meta.url),'utf8'));
test('curated feed preserves membership and refreshes only eligible source observations',async()=>{
 const feed=await read('api/feed.json'),social=await read('knowledge/social-corpus-20260918.json');
 const next=refreshCuratedFeed(feed,social);
 assert.deepEqual(next.items.map(i=>[i.id,i.url]),feed.items.map(i=>[i.id,i.url]));
 assert.equal(next.items.length,30);
 const row=next.items.find(i=>i.id==='tiktok-hiphop-20260512');
 const latest=await read('knowledge/metricool-public-tiktok-snapshot-'+snapshotDate.replaceAll('-','')+'.json');
 assert.equal(row._7ya.metrics.views,latest.records.find(r=>r.url===row.url).metrics.views);
 assert.equal(row._7ya.metric_as_of,snapshotDate);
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

test('four global RSS channels preserve unique curated source IDs and exact publication URLs',async()=>{
 const original=await read('api/feed.json'),catalog=await read('knowledge/impact-public-posts-20261205.json'),feed=buildGlobalFeed(original,catalog),ids=new Set();
 assert.equal(original.items.length,30);assert.equal(feed.items.length,35);
 assert.equal(globalChannels.length,4);
 for(const channel of globalChannels){
  const xml=renderGlobalRss(channel,feed);
  assert.ok(xml.includes('https://7ya.io/feeds/'+channel.key+'.xml'));
  assert.ok(xml.includes('<language>en</language>'));
  assert.equal((xml.match(/<item>/g)||[]).length,channel.items.length);
  for(const [id,title] of channel.items){
   assert.ok(!ids.has(id));ids.add(id);
   const row=feed.items.find(r=>r.id===id);assert.ok(row);
   assert.ok(xml.includes('<guid isPermaLink="false">7ya:'+id+'</guid>'));
   assert.ok(xml.includes(row.url.replace(/&/g,'&amp;')));
   assert.ok(title.length>5);
  }
 }
 assert.equal(ids.size,17);
});
test('global channel discovery links remain localized and use only existing public destinations',()=>{
 for(const lang of ['he','en','ru','ar']){
  const html=renderGlobalChannels(lang),prefix=lang==='he'?'/':'/'+lang+'/';
  assert.ok(html.includes('id="global-channels"'));
  assert.equal((html.match(/data-global-feed=/g)||[]).length,4);
  assert.equal((html.match(/data-global-original=/g)||[]).length,4);assert.equal((html.match(/<img /g)||[]).length,4);
  for(const channel of globalChannels){
   assert.ok(html.includes('href="/feeds/'+channel.key+'.xml"'));
   assert.ok(html.includes('href="'+prefix+channel.route+'/"'));
  }
  assert.ok(html.includes('https://t.me/igor7vepretski'));
 }
});
