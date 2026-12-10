import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {refreshCuratedFeed,renderRss,visitorGiftText,renderVisitorGift,installPublicFeedSubscription} from './public-feed-subscription.mjs';
const read=async f=>JSON.parse(await fs.readFile(new URL('../'+f,import.meta.url),'utf8'));
test('curated feed preserves membership and refreshes only eligible source observations',async()=>{
 const feed=await read('api/feed.json'),social=await read('knowledge/social-corpus-20260918.json');
 const next=refreshCuratedFeed(feed,social);
 assert.deepEqual(next.items.map(i=>[i.id,i.url]),feed.items.map(i=>[i.id,i.url]));
 assert.equal(next.items.length,30);
 const row=next.items.find(i=>i.id==='tiktok-hiphop-20260512');
 assert.equal(row._7ya.metrics.views,1218);
 assert.equal(row._7ya.metric_as_of,'2026-12-06');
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

test('visitor gift is downloadable, localized and not gated on data collection',()=>{
 for(const locale of ['he','en','ru','ar']){
  const text=visitorGiftText(locale), html=renderVisitorGift(locale);
  assert.equal(text.split('\n').filter(l=>/^[1-7]\. /.test(l)).length,7);
  assert.ok(html.includes('href="/assets/7ya-creative-worksheet-'+locale+'.txt" download'));
  assert.ok(html.includes('href="'+(locale==='he'?'/':'/'+locale+'/')+'create/"'));
  assert.ok(html.includes('dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'"'));
  assert.doesNotMatch(html,/<(?:form|input|script)\b/i);
 }
 assert.throws(()=>visitorGiftText('unknown'));
});

test('build writes real gift downloads and keeps feed and localized Create links on every intended route',async()=>{
 const out=await fs.mkdtemp(path.join(os.tmpdir(),'7ya-gift-'));
 try{
  const write=async (file,data)=>{await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,data,'utf8');};
  await write(path.join(out,'api/feed.json'),JSON.stringify({title:'7YA',description:'test feed',items:[]}));
  await write(path.join(out,'knowledge/social-corpus-20260918.json'),JSON.stringify({moments:[]}));
  for(const locale of ['he','en','ru','ar']){
   for(const route of ['','influence','media','create']){
    await write(path.join(out,locale==='he'?'':locale,route,'index.html'),'<html><head></head><body><main>original</main><footer>footer</footer></body></html>');
   }
  }
  await installPublicFeedSubscription(out);
  for(const locale of ['he','en','ru','ar']){
   const prefix=locale==='he'?'':locale+'/';
   const gift='assets/7ya-creative-worksheet-'+locale+'.txt';
   assert.equal(await fs.readFile(path.join(out,gift),'utf8'),visitorGiftText(locale));
   await fs.access(path.join(out,prefix,'create/index.html'));
   for(const route of ['','influence','media']){
    const page=await fs.readFile(path.join(out,prefix,route,'index.html'),'utf8');
    assert.equal((page.match(/data-visitor-gift/g)||[]).length,1);
    assert.ok(page.includes('href="/'+gift+'" download'));
    assert.ok(page.includes('href="/'+prefix+'create/"'));
    assert.ok(page.includes('data-public-feed-subscription'));
    assert.ok(page.includes('<main>original</main>'));
    assert.ok(page.includes('<footer>footer</footer>'));
   }
  }
  assert.match(await fs.readFile(path.join(out,'feed.xml'),'utf8'),/<rss version="2.0"/);
 }finally{await fs.rm(out,{recursive:true,force:true});}
});
