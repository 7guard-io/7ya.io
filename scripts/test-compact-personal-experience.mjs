import {viralFront} from './viral-front-20261213.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compactHomepage,topLevelChildren,humanOpening,recognitionPanel,lifePremiere} from './compact-personal-experience.mjs';
test('retain original sections and deep anchor IDs while grouping nonessential homepage material',()=>{
 const source='<html><head></head><body><main><section id="home"><h1>Person</h1></section><section id="editorial-opening"><img src="/real.webp"><h2>Media</h2></section><section id="media"><div id="nested"><p>Original content</p></div><script>const x="<div>";</script></section><section id="work">Original work</section><section id="listen"><audio controls></audio></section></main></body></html>';
 for(const l of ['he','en','ru','ar']){
  const html=compactHomepage(source,l);
  for(const {start,end} of topLevelChildren(source.match(/<main>([\s\S]*?)<\/main>/)[1])){
   assert.ok(html.includes(source.match(/<main>([\s\S]*?)<\/main>/)[1].slice(start,end)));
  }
  assert.equal((html.match(/class="seven-compact-fold"/g)||[]).length,2);
  assert.ok(html.includes('data-seven-compact-search'));
  assert.ok(html.includes('id="nested"'));
  assert.ok(html.includes('impact-archive-20261205.json'));
  assert.ok(html.includes('addEventListener("hashchange",openHash)'));
 }
});
test('tokenizer ignores raw script markup and comments',()=>{
 const chunks=topLevelChildren('<section id="a"><!-- <div> --><script>let x="<i>";</script><img src="a"></section><nav>n</nav>');
 assert.equal(chunks.length,2);
});

test('each homepage exposes the life album before the editorial opening', () => {
 const source = '<html><head></head><body><main><section id="home"></section><section id="editorial-opening"></section><section id="media"></section><section id="work"></section><section id="listen"></section></main></body></html>';
 for (const locale of ['he','en','ru','ar']) {
  const html = compactHomepage(source, locale);
  const children = topLevelChildren(html.match(/<main>([\s\S]*?)<\/main>/)[1]);
  assert.match(children[1].opening, /id="service-archive"/);
  assert.match(children[2].opening, /id="mixed-life-mosaic"/);
  assert.match(children[3].opening, /id="life-publications"/);
  assert.match(children[4].opening, /id="editorial-opening"/);
  assert.equal((html.match(/class="album-frame"/g)||[]).length, 6);
  assert.ok(html.includes('preload="none"'));
 }
});

test('life mosaic offers thirteen distinct opt-in players and matching public source links in every locale',async()=>{
 const {lifeMosaic}=await import('./personal-editorial-build.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=lifeMosaic(locale);
  const ids=[...html.matchAll(/data-seven-embed="https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})"/g)].map(m=>m[1]);
  assert.equal(ids.length,13);
  assert.equal(new Set(ids).size,13);
  assert.equal((html.match(/data-seven-play\b/g)||[]).length,13);
  assert.ok(!html.includes('<iframe'));
  for(const id of ids){
   assert.ok(html.includes('href="https://www.youtube.com/watch?v='+id+'"'));
   assert.ok(html.includes('aria-controls="life-mosaic-player-'+id+'" hidden'));
   assert.ok(html.includes('id="life-mosaic-player-'+id+'" class="seven-media-slot" hidden'));
  }
  assert.equal(topLevelChildren(html).length,1);
 }
});

 test('public reception connects actual sources and public profile links in all locales',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=mixedLifeMosaic(locale);
  assert.equal((html.match(/data-meet-igor\b/g)||[]).length,1);
  for(const value of ['5,132,419','129,731','Ugy3tte1OSYVqvpyD8V4AaABAg','https://www.hidabroot.org/article/1179015','https://www.youtube.com/channel/UCyxk2AupRjm7KQ5EeWrV1Fw','https://www.instagram.com/vepretski.igor/','https://www.facebook.com/vepretski7']) assert.ok(html.includes(value),value);
  assert.ok(!html.includes('<iframe'));
  assert.equal(topLevelChildren(html).length,1);
 }
 });


test('first homepage mosaic has expanding source-backed cards, four added interviews and localized topic filters',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=mixedLifeMosaic(locale);
  const kinds=[...html.matchAll(/data-mosaic-kind="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(kinds.length>=200, String(kinds.length));
  assert.ok(html.includes("data-mosaic-more hidden"));
  assert.ok(kinds.filter(x=>x==='interview').length>=8);
  assert.ok(kinds.filter(x=>x==='press').length>=3);
  assert.ok(kinds.filter(x=>x==='post').length>=3);
  assert.ok(kinds.filter(x=>x==='music').length>=2);
  assert.ok(kinds.filter(x=>x==='video').length>=8);
  assert.equal((html.match(/data-mosaic-filter="/g)||[]).length,6);
  assert.match(html,/data-mosaic-filter="all" aria-pressed="true"/);
  assert.match(html,/data-mosaic-filters hidden/);
  assert.match(html,/data-mosaic-count role="status" hidden/);
  const ids=[...html.matchAll(/data-seven-embed="https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})"/g)].map(m=>m[1]);
  assert.equal(ids.length,42);
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(!ids.includes('hDcKJ46PBJ4'),'Known blocked embed must not be offered');
  assert.ok(html.includes('https://www.youtube.com/watch?v=hDcKJ46PBJ4'));
  for(const id of ['UfvyxFbILHc','3mG7qVapcII']){
   assert.ok(ids.includes(id));
   assert.ok(html.includes('https://www.youtube.com/watch?v='+id));
  }
  for(const id of ['ASlpxqylMSg','fZklLCu7jKc','zx2JmfcHoL0','qOt4MSs7aOg']){
   assert.ok(ids.includes(id));
   assert.ok(html.includes('https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'));
   assert.ok(html.includes('https://www.youtube.com/watch?v='+id));
  }
  assert.ok(!html.includes('<iframe'));
  assert.equal(topLevelChildren(html).length,1);
  const runtime=html.match(/<script data-mosaic-runtime>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(()=>new Function(runtime));
  assert.match(html,/class="mixed-life-search" hidden/);
  assert.match(runtime,/input.addEventListener\("input"/);
  for(const id of ["fxFAUrb1h0M","ZbJOUaNPmD8","SOx8DUXFIEw","AE5hDzLM5XU","R58T4DQu33w","5qxA4hgUhV8"]) assert.ok(ids.includes(id),id);
 }
});

test('first mosaic exposes direct archive, search, journey and creation destinations in all locales', async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const prefix=locale==='he'?'/':'/'+locale+'/';
  const html=mixedLifeMosaic(locale);
  const nav=html.match(/<nav class="mosaic-discovery"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav);
  for(const href of ['#home-media-archive','#seven-compact-title',prefix+'journey/',prefix+'create/']) assert.ok(nav.includes('href="'+href+'"'),href);
  assert.ok(html.indexOf(nav)<html.indexOf('data-mosaic-filters'));
 }
});


test('documentary opening elevates the first-person film and keeps a stable, localized editorial rank',async()=>{
 const {mixedLifeMosaic,albumStyle}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=mixedLifeMosaic(locale);
  const ranks=[...html.matchAll(/data-editorial-rank="(\d+)"/g)].map(m=>Number(m[1]));
  assert.ok(ranks.length>=200);
  assert.deepEqual(ranks,Array.from({length:ranks.length},(_,i)=>i+1));
  const first=html.match(/<article class="mixed-life-card[^>]*>[\s\S]*?<\/article>/)[0];
  assert.ok(first.includes('https://www.youtube.com/watch?v=fxFAUrb1h0M'));
  assert.ok(html.includes('card.dataset.editorialRank=String(n)'));
 }
 assert.ok(albumStyle.includes('data-editorial-rank="1"'));
 assert.ok(albumStyle.includes('@media(max-width:760px)'));
});


test('editorial mobile opening stacks original portrait above copy and expands the canonical archive in all locales', async()=>{
 const {mixedLifeMosaic,albumStyle}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=mixedLifeMosaic(locale);
  assert.match(html,/<details class="mosaic-find-panel" open>/);
  const runtime=html.match(/<script data-mosaic-runtime>([\s\S]*?)<\/script>/)[1];
  assert.match(runtime,/let active="all",limit=36/);
  assert.match(runtime,/limit\+=36;set\(active\)/);
  assert.doesNotThrow(()=>new Function(runtime));
  const urls=[...html.matchAll(/class="mixed-life-cover" href="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(urls.length>=297, String(urls.length));
  assert.equal(new Set(urls).size,urls.length);
 }
 assert.match(albumStyle,/grid-template-columns:minmax\(0,1fr\)!important;grid-template-rows:auto auto!important/);
 assert.match(albumStyle,/\.hero-copy\{grid-area:2\/1!important/);
 assert.match(albumStyle,/\.portrait\{grid-area:1\/1!important/);
 assert.match(albumStyle,/\.mixed-life-cover img\{aspect-ratio:16\/10;object-fit:contain/);
});

test('Human Cut opening exposes actual archive media, human story and localized paths',()=>{
 const hero='<section data-first-fold-life id="home"><div class="hero-copy"><p class="eyebrow">Intro</p><h1 id="home-title">Person</h1><p class="mobile-home-intro">Original intro</p><div class="actions"><a href="#watch-my-story">Story</a></div></div><figure class="portrait"><img src="/assets/igor-home-portrait-20260712.webp"></figure></section>';
 for(const locale of ['he','en','ru','ar']){
  const html=humanOpening(hero,locale),prefix=locale==='he'?'/':'/'+locale+'/';
  assert.match(html,/data-human-cut="v3"/);
  assert.equal((html.match(/class="human-scene"/g)||[]).length,3);
  for(const id of ['fxFAUrb1h0M','R58T4DQu33w','5qxA4hgUhV8'])assert.ok(html.includes('https://www.youtube.com/watch?v='+id));
  assert.ok(html.includes('href="'+prefix+'starton/"'));
  assert.ok(html.includes('href="'+prefix+'chat/"'));
  assert.ok(html.includes('Original intro'));
  assert.ok(html.includes('href="#watch-my-story"'));
  assert.equal(topLevelChildren(html).length,1);
 }
});

test('publication year filter exposes only explicit dates and keeps undated items',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=mixedLifeMosaic(locale);
  const select=html.match(/<select data-mosaic-year>([\s\S]*?)<\/select>/)?.[1];
  assert.ok(select);
  const years=[...select.matchAll(/<option value="(\d{4})">/g)].map(x=>x[1]);
  assert.ok(years.length>=3);
  assert.deepEqual(years,[...new Set(years)].sort().reverse());
  assert.match(select,/value="all"/);
  assert.match(select,/value="undated"/);
  const dates=[...html.matchAll(/data-mosaic-year-value="([^"]*)"/g)].map(x=>x[1]);
  assert.equal(dates.length,(html.match(/data-mosaic-kind="/g)||[]).length);
  assert.ok(dates.includes(''));
  assert.ok(dates.every(d=>d===''||years.includes(d)));
  const runtime=html.match(/<script data-mosaic-runtime>([\s\S]*?)<\/script>/)[1];
  assert.match(runtime,/year.addEventListener\("change"/);
  assert.match(runtime,/card.dataset.mosaicYearValue===year.value/);
  assert.doesNotThrow(()=>new Function(runtime));
 }
});

test('reviewed public covers match their exact source URLs and exclude placeholder art',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const cards=[...mixedLifeMosaic(locale).matchAll(/<article class="mixed-life-card[^>]*>([\s\S]*?)<\/article>/g)].map(m=>m[1]);
  for(const id of ['7504811986866794496','7504087285517336576']){
   const card=cards.find(c=>c.includes('href="https://www.linkedin.com/feed/update/urn:li:share:'+id+'"'));
   assert.ok(card?.includes('<img src="https://media.licdn.com/dms/image/'));
  }
  for(const id of ['42PO14etZLk1D1hvkTUP1h','7pp988VKcWZDrpACnGxC4U','6NAWKyKNuPC0AvWzLfb1Dh']){
   const card=cards.find(c=>c.includes('/'+id+'"'));
   assert.ok(card?.includes('<img src="https://image-cdn-fa.spotifycdn.com/image/ab67656300005f1ffdcbc024002b66c1cb894735"'));
  }
  const rejected=cards.find(c=>c.includes('7503449606756925440'));
  assert.ok(rejected&&!rejected.includes('<img '));
  // Preserve all 346 prior cards and add exactly one verified graduation source.
  assert.equal(cards.length,347);
  const graduation=cards.filter(card=>card.includes("https://www.linkedin.com/feed/update/urn:li:activity:7095095389808148480/"));
  assert.equal(graduation.length,1);
  assert.ok(!graduation[0].includes("<img "),"Do not fabricate a graduation poster");
  const corpus=JSON.parse((await import('node:fs')).readFileSync('knowledge/social-corpus-20260918.json','utf8')).moments;
  for(const id of ['li-public-7155454127370600448','li-public-7197552505034010625','li-public-7077193146585014272','li-public-7145689710412156928','li-article-starton-20240518','li-article-education-20221208']){
   const record=corpus.find(r=>r.id===id);
   assert.ok(record?.url,id);
   assert.equal(cards.filter(card=>card.includes(record.url)).length,1,id);
  }
 }
});

test('native Meta embeds retain exact source links from both Instagram accounts',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=mixedLifeMosaic(locale);
  for(const id of ['Df6R0B_gAf8','DfZteNqAR1n','DgHYVMmgbuz','DbqUcI1Mwj9','Dbdgi9TMR2n']){
   const card=[...html.matchAll(/<article class="mixed-life-card[^>]*>[\s\S]*?<\/article>/g)].find(x=>x[0].includes('/reel/'+id+'/'))?.[0];
   assert.ok(card?.includes('data-seven-embed="https://www.instagram.com/reel/'+id+'/embed/"'));
   assert.ok(!card.includes('<iframe'));
   assert.ok(!card.includes('/assets/meta-original-covers-20261208/'));
   assert.ok(card.includes('meta-portrait'));
  }
  assert.ok(html.includes('Instagram @vepretski.igor'));
  assert.ok(html.includes('Instagram @igor.vepretski'));
  assert.ok(html.includes('https://www.facebook.com/vepretski"'));
 }
});

test('thirty-one additional exact public source objects are visible in archive with native player and original thumbnail where supplied',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 const records=JSON.parse((await import('node:fs')).readFileSync(new URL('../knowledge/reviewed-public-media-expansion-20261208.json',import.meta.url),'utf8')).records;
 assert.equal(records.length,31);
 for(const locale of ['he','en','ru','ar']){const html=mixedLifeMosaic(locale);for(const r of records){const card=[...html.matchAll(/<article class="mixed-life-card[^>]*>[\s\S]*?<\/article>/g)].find(x=>x[0].includes('href="'+r.url+'"'))?.[0];assert.ok(card,r.id);assert.ok(card.includes('data-seven-embed="'+r.player.replaceAll('&','&amp;')+'"'));if(r.image)assert.ok(card.includes(r.image));}}
});

test('service archive shows genuine reviewed photos and original cropped certificate across four locales',async()=>{
 const {serviceArchive}=await import('./service-archive-20261208.mjs');
 for(const l of ['he','en','ru','ar']){const h=serviceArchive(l);assert.ok(h.includes('id="service-archive"'));assert.equal((h.match(/class="service-exhibit"/g)||[]).length,6);for(const x of ['police-archive.webp','officer-course-excerpt.webp','police-course-distinction-2016.webp','police-patrol-helmet.webp','idf-dead-sea-overlook.webp','idf-palsar-briefing.webp','kS2CRiqRaXo','ART2/235/169.html','journey/'])assert.ok(h.includes(x));assert.ok(!h.includes('.pdf'));assert.ok(!h.includes('drive.google.com'));}
});

test('additional visual media from YouTube, Spotify and Apple Music plus exact TikTok players',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');const {records,tiktok_players}=JSON.parse((await import('node:fs')).readFileSync(new URL('../knowledge/reviewed-media-chapters-20261208.json',import.meta.url),'utf8'));assert.equal(records.length,15);assert.equal(tiktok_players.length,9);
 for(const locale of ['he','en','ru','ar']){const h=mixedLifeMosaic(locale),cards=[...h.matchAll(/<article class="mixed-life-card[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]);for(const r of records){const c=cards.find(c=>c.includes('href="'+r.url+'"'));assert.ok(c,r.id);assert.ok(c.includes(r.image));if(r.player)assert.ok(c.includes(r.player));assert.ok(cards.indexOf(c)<36);}for(const r of tiktok_players){const c=cards.find(c=>c.includes('href="'+r.url+'"'));assert.ok(c?.includes('data-seven-embed="https://www.tiktok.com/player/v1/'+r.id+'"'));assert.ok(!c.includes('<iframe'));}}
});

test('original media galleries are visible on media, music and StartOn routes, with source links and opt-in controls',async()=>{
 const {chapterGallery}=await import('./chapter-galleries-20261208.mjs');
 for(const l of ['he','en','ru','ar'])for(const [route,count,images] of [['media',126,88],['influence',6,6],['starton',6,6]]){const html=chapterGallery(l,route);assert.equal((html.match(/class="seven-chapter-card"/g)||[]).length,count);assert.equal((html.match(/<img /g)||[]).length,images);assert.equal((html.match(/class="seven-source-only"/g)||[]).length,count-images);assert.ok(!html.includes('<iframe'));assert.ok(html.includes('id="original-'+route+'-gallery"'));}
});


test('Living Human Experience exposes seven localized paths without JavaScript or new external requests',async()=>{
 const {livingWorlds}=await import('./compact-personal-experience.mjs');
 for(const locale of ['he','en','ru','ar']){
  const prefix=locale==='he'?'/':'/'+locale+'/';
  const html=livingWorlds(locale);
  assert.equal((html.match(/data-world="/g)||[]).length,7);
  for(const target of [prefix+'journey/','#service-archive','#mixed-life-mosaic',prefix+'media/',prefix+'starton/',prefix+'research/',prefix+'create/'])assert.ok(html.includes('href="'+target+'"'),target);
  assert.ok(!html.includes('<script'));
  assert.equal(topLevelChildren(html).length,1);
  const fixture='<html><head></head><body><main><section id="home"></section><section id="editorial-opening"></section><section id="media"></section><section id="work"></section><section id="listen"></section></main></body></html>';
  const page=compactHomepage(fixture,locale);
  assert.match(page,/data-living-human-experience/);
  assert.match(page,/prefers-reduced-motion:reduce/);
  assert.match(page,/object-fit:contain!important/);
 }
});


test('seven worlds and three memory groups have distinct existing documentary previews, without signature placeholders',async()=>{
 const {livingWorlds,researchGateway}=await import('./compact-personal-experience.mjs');
 const {readFile}=await import('node:fs/promises');
 const registry=JSON.parse(await readFile(new URL('../data/public-media.json',import.meta.url),'utf8'));
 const allowed=new Set(registry.records.map(r=>r.src));
 for(const locale of ['he','en','ru','ar']){
  const html=livingWorlds(locale).replace(researchGateway(locale),'');
  const images=[...html.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(images.length,10);
  assert.equal(new Set(images).size,10);
  assert.ok(images.every(x=>x.startsWith('/assets/')));
  assert.ok(images.includes('/assets/recordings/tL8ofb9d2dY.webp'));
  for(const x of images.filter(x=>x.includes('tL8ofb9d2dY')||x.includes('qOt4MSs7aOg')||x.includes('hisArYLNszw')||x.includes('KFbjQv243x8')||x.includes('D8E876SaWpI')))assert.ok(allowed.has(x),x);
  assert.equal((html.match(/<figcaption>/g)||[]).length,10);
  assert.equal((html.match(/class="living-world-copy"/g)||[]).length,7);
  assert.equal((html.match(/class="living-memory-media"/g)||[]).length,3);
  assert.ok(!html.includes('class="living-world-signature"'));
  assert.equal((html.match(/loading="lazy"/g)||[]).length,10);
 }
});


test('opening films preserve three direct source links and expose only opt-in localized players',()=>{
 const hero='<section data-first-fold-life id="home"><div class="hero-copy"><p class="eyebrow">Intro</p><h1 id="home-title">Person</h1><p class="mobile-home-intro">Original intro</p></div><figure class="portrait"><img src="/assets/igor-home-portrait-20260712.webp"></figure></section>';
 for(const locale of ['he','en','ru','ar']){
  const html=humanOpening(hero,locale);
  const ids=['fxFAUrb1h0M','R58T4DQu33w','5qxA4hgUhV8'];
  assert.equal((html.match(/class="human-screening"/g)||[]).length,3);
  assert.equal((html.match(/data-seven-play\b/g)||[]).length,3);
  for(const id of ids){
   assert.ok(html.includes('href="https://www.youtube.com/watch?v='+id+'"'));
   assert.ok(html.includes('data-seven-embed="https://www.youtube-nocookie.com/embed/'+id+'"'));
   assert.ok(html.includes('aria-controls="human-reel-player-'+id+'" hidden'));
   assert.ok(html.includes('id="human-reel-player-'+id+'" class="seven-media-slot" hidden'));
  }
  assert.ok(!html.includes('<iframe'));
  assert.equal(topLevelChildren(html).length,1);
 }
});

test('opening film reel stops the previous player without disturbing independent media',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {runInNewContext}=await import('node:vm');
 const runtime=await readFile(new URL('./media-facades-20261204.js',import.meta.url),'utf8');
 const reel={};
 const make=(id,group)=>{
  const attributes={};
  const button={hidden:true,textContent:'Play',dataset:{sevenClose:'Close'},setAttribute:(k,v)=>attributes[k]=v,addEventListener:(_,fn)=>button.click=fn};
  const slot={hidden:true,children:[],replaceChildren(...children){this.children=children;}};
  return {button,slot,attributes,dataset:{sevenEmbed:'https://www.youtube-nocookie.com/embed/'+id,sevenPlayerTitle:id},closest:()=>group,querySelector:s=>s==='[data-seven-play]'?button:slot};
 };
 const a=make('fxFAUrb1h0M',reel),b=make('R58T4DQu33w',reel),c=make('5qxA4hgUhV8',reel),outside=make('fxFAUrb1h0M',null),blocked=make('hDcKJ46PBJ4',reel);
 runInNewContext(runtime,{URL,document:{querySelectorAll:()=>[a,b,c,outside,blocked],createElement:()=>({})}});
 assert.equal(blocked.button.hidden,true);
 for(const item of [a,b,c,outside]){assert.equal(item.button.hidden,false);assert.equal(item.slot.hidden,true);assert.equal(item.slot.children.length,0);}
 outside.button.click();a.button.click();
 assert.equal(a.attributes['aria-expanded'],'true');
 b.button.click();
 assert.equal(a.slot.hidden,true);assert.equal(a.slot.children.length,0);assert.equal(a.button.textContent,'Play');assert.equal(a.attributes['aria-expanded'],'false');
 assert.equal(b.slot.hidden,false);assert.equal(outside.slot.hidden,false);
 c.button.click();assert.equal(b.slot.hidden,true);assert.equal(c.slot.hidden,false);
 c.button.click();assert.equal(c.slot.hidden,true);assert.equal(c.attributes['aria-expanded'],'false');
 a.button.click();assert.equal(a.slot.hidden,false);assert.equal(outside.slot.hidden,false);
});

 test('three newly surfaced originals appear near the top of the existing home mosaic and media gallery without duplicate cards',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');const {chapterGallery}=await import('./chapter-galleries-20261208.mjs');
 const expected=["3u9j0U6ugf0","hisArYLNszw","nEowNMk5IDc"];
 for(const locale of ['he','en','ru','ar']){
  const home=[...mixedLifeMosaic(locale).matchAll(/<article class="mixed-life-card[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]);
  const media=[...chapterGallery(locale,'media').matchAll(/<article class="seven-chapter-card"[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]);
  for(const id of expected){const url='https://www.youtube.com/watch?v='+id;
   for(const [cards,limit] of [[home,5],[media,3]]){const matches=cards.filter(c=>c.includes('href="'+url+'"'));assert.equal(matches.length,1,id);assert.ok(cards.indexOf(matches[0])<limit,id);assert.ok(matches[0].includes('https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'));assert.ok(matches[0].includes('https://www.youtube-nocookie.com/embed/'+id));assert.ok(!matches[0].includes('<iframe'));}
  }
 }
});

 test('personal opening connects all eleven existing library and tool destinations in every locale',async()=>{
 const {livingWorlds,memoryNavigation}=await import('./compact-personal-experience.mjs');
 for(const locale of ['he','en','ru','ar']){
  const prefix=locale==='he'?'/':'/'+locale+'/';const html=memoryNavigation(locale),worlds=livingWorlds(locale);
  const hrefs=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(hrefs,['library/','history/','museum/','media/','influence/','articles/','chat/','create/','research/','evidence/','go/'].map(r=>prefix+r));
  assert.equal(new Set(hrefs).size,11);assert.equal((html.match(/class="living-memory-group"/g)||[]).length,3);
  assert.ok(worlds.includes(html));assert.ok(!html.includes('<script'));assert.equal(topLevelChildren(worlds).length,1);
  assert.ok(worlds.includes('BIZZI'));assert.ok(worlds.includes('SUPERNOAH'));assert.ok(worlds.includes('StartOn'));
 }
});

test('recognition is visible in the human opening with dated external evidence and original source links in all locales',()=>{
 const hero='<section data-first-fold-life id="home"><div class="hero-copy"><p class="eyebrow">Intro</p><h1 id="home-title">Person</h1><p class="mobile-home-intro">Original intro</p></div><figure class="portrait"><img src="/assets/igor-home-portrait-20260712.webp"></figure></section>';
 for(const locale of ['he','en','ru','ar']){
  const panel=recognitionPanel(locale),html=humanOpening(hero,locale),prefix=locale==='he'?'/':'/'+locale+'/';
  assert.ok(html.includes(panel));
  assert.ok(html.indexOf('data-human-recognition')>html.indexOf('</figure>'));
  assert.ok(html.indexOf('data-human-recognition')<html.indexOf('data-human-reel'));
  assert.match(panel,/<details><summary>/);
  assert.doesNotMatch(panel,/<details\s+open\b/); // preserve the sources but keep the secondary list collapsed by default
  assert.match(panel,/5[, ]132[, ]419/);
  assert.ok(panel.includes('vidIQ'));
  assert.ok(panel.includes('human-recognition-note'));
  for(const href of ['https://www.youtube.com/shorts/k9haTADKG3M','https://holon.mynet.co.il/local_news/article/hjxqegkiq','https://www.hidabroot.org/article/1179015','https://www.tiktok.com/@igor.vepretski',prefix+'influence/'])assert.ok(panel.includes('href="'+href+'"'),href);
  assert.equal((panel.match(/<img /g)||[]).length,5);
  for(const id of ['AE5hDzLM5XU','O3v309CA4ao','2HGMUN2jDwQ']) {
   assert.ok(panel.includes('https://www.youtube.com/watch?v='+id));
   assert.ok(panel.includes('/assets/recordings/'+id+'.webp'));
  }
  assert.ok(panel.includes('lan2lan.sta2sim'));
  assert.equal(topLevelChildren(html).length,1);
 }
});

test('defining moments headings preserve all four original localized strings',()=>{
 const expected={"he":"רגעים משמעותיים · ראיונות, כתבות והשפעה","en":"Defining moments · interviews, press and impact","ru":"Ключевые моменты · интервью, пресса и влияние","ar":"لحظات مفصلية · مقابلات وصحافة وتأثير"};
 for(const [locale,label] of Object.entries(expected)){const h=recognitionPanel(locale);assert.ok(h.includes('<h3 class="viral-recognition-label">'+label+'</h3>'),locale);}
});

test('recognition answers the visitor before exposing the full source trail',()=>{
 for(const locale of ['he','en','ru','ar']){
  const prefix=locale==='he'?'/':'/'+locale+'/';
  const panel=recognitionPanel(locale), at=panel.indexOf('<details');
  assert.ok(at>0,'expand the remaining sources on demand');
  const primary=panel.slice(0,at);
  for(const url of ['https://www.youtube.com/watch?v=AE5hDzLM5XU','https://www.youtube.com/watch?v=O3v309CA4ao','https://holon.mynet.co.il/local_news/article/hjxqegkiq','https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/','https://www.instagram.com/reel/C-Is_PmMEZB/','https://www.youtube.com/shorts/k9haTADKG3M'])assert.ok(primary.includes(url),url);
  assert.ok(primary.indexOf('AE5hDzLM5XU')<primary.indexOf('k9haTADKG3M'));
  assert.ok(primary.indexOf('O3v309CA4ao')<primary.indexOf('k9haTADKG3M'));
  assert.equal((primary.match(/<li data-life-publication>/g)||[]).length,6);
  for(const metric of [/5[, ]132[, ]272/,/213[, ]000/,/129[, ]728/,/4[, ]124/,/91[, ]170/])assert.match(panel,metric);
  assert.ok(panel.slice(at).includes('VIRAL ALL TIME'));
  assert.ok(panel.includes('6977884403410563072'));
  assert.ok(panel.includes('https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/'));
  assert.ok(panel.includes('https://www.tiktok.com/@igor.vepretski/video/7704679704673996053'));
  for(const href of ['influence/#meta-standouts','influence/#external-echoes','library/#publication-atlas','go/#public-profiles'])assert.ok(panel.includes('href="'+prefix+href+'"'),href);
  assert.equal((panel.match(/<li data-life-publication>/g)||[]).length,13);
 }
});

test('the lead recognition image uses the original TV interview poster',()=>{
 for(const locale of ['he','en','ru','ar']){
  const first=recognitionPanel(locale).split('<details')[0];
  assert.equal(first.match(/<img src="([^"]+)"/)?.[1],"/assets/recordings/AE5hDzLM5XU.webp");
  assert.match(first,/src="\/assets\/recordings\/O3v309CA4ao\.webp"/);
 }
});

test('recognition precedes the archive grid and the reviewed media collection is complete',async()=>{
 const {mixedLifeMosaic}=await import('./life-publications.mjs');
 const {chapterGallery}=await import('./chapter-galleries-20261208.mjs');
 const {readFile}=await import('node:fs/promises');
 const reviewed=JSON.parse(await readFile(new URL('../knowledge/reviewed-public-media-expansion-20261208.json',import.meta.url),'utf8')).records;
 for(const locale of ['he','en','ru','ar']){
  const mosaic=mixedLifeMosaic(locale),media=chapterGallery(locale,'media');
  assert.ok(mosaic.indexOf('id="recognition"')>=0);
  assert.ok(mosaic.indexOf('id="recognition"')<mosaic.indexOf('class="mixed-life-grid"'));
  for(const record of reviewed) assert.ok(media.includes(record.url.replaceAll('&','&amp;')),record.id);
  assert.ok(!media.includes('src="undefined"'));
 }
});


test('expanded gallery presents unique registry videos and native opt-in players',async()=>{
 const {chapterGallery}=await import('./chapter-galleries-20261208.mjs');
 const expected=["SOx8DUXFIEw","fxFAUrb1h0M","dhIiamSyKZk","jRjZjpqAgEw","k9haTADKG3M","iJyEgWnGA5M","feGSc663qww","SOpAglwkJ8I","s6aTBikwhKk","3XxoBtSL2pg","U2d_hulZAC0","rQbAXagOZBU","qOt4MSs7aOg","eOFZPvUa-Z0","ByBQX5K9z6U","EsaD-lVsKHc","ASlpxqylMSg","fZklLCu7jKc","OHp0meapudc","5F8-g_ACPlk","O3v309CA4ao","DHxxrglp1Gk","mXAGZawQUPM","FyWSwDXX47A","2HGMUN2jDwQ","R58T4DQu33w","pGABP5n6DnM","5th6T8wIYWk","MoCZ9TlT1rA","AE5hDzLM5XU","K2w_U45Q6ic","WArv9mnBmGE","vgIdB58f8QA","7704679704673996053","7701782471444024596","7701344075357752597","7700168727408446741","7700106827287022869","7699822085950049556","7699394131935644949","7699135814269160724","7698735988335594772","7698721094726847765","7698000665896946964","7697619969307135252","7696990562976550164","7696901039320042753","7695486363172441364","7633532135948700949","7633393184558664980","7633376290632125717","7630592258869349653","zx2JmfcHoL0"];
 for(const locale of ['he','en','ru','ar']){
  const html=chapterGallery(locale,'media');
  const embeds=[...html.matchAll(/data-seven-embed="([^"]+)"/g)].map(m=>m[1]);
  for(const id of expected){const matches=embeds.filter(v=>v.endsWith('/'+id));assert.equal(matches.length,1,id);}
  assert.ok(!html.includes('<iframe'));
  assert.ok(html.includes('class="seven-archive-count">126 · '));
 }
});

 test('next creator cohort uses exact source IDs and opt-in reels from both profiles',async()=>{const {chapterGallery}=await import('./chapter-galleries-20261208.mjs');for(const locale of ['he','en','ru','ar']){const html=chapterGallery(locale,'media');for(const id of ["ZRrVRuSF4cA","eDtVMFWmf1I","C0v8GwOoXoQ","cScvxSNbutk","d3Lz-UkVvr4","lLOTStCqRpI","BzKzKyicLE4","n9Xyx-96bNw","jE97U69fmEc","RNWrGvipAqY","M25mWyG7TLg","Xsea3ePcDDw","C_gIXXaeasI","aoV7Geh2Lus","TkLu_dOWKB8","1xKnaonFb-4","zaMtD5ZrKF0","2fTGH_s_btw","RZZ2SdCSGac","yxa7rtDrnfs","xYkj997RRMg"])assert.equal(html.split('data-seven-embed="https://www.youtube-nocookie.com/embed/'+id+'"').length-1,1,id);for(const id of ["Df6R0B_gAf8","DfZteNqAR1n","DgHYVMmgbuz","DbqUcI1Mwj9","Dbdgi9TMR2n"])assert.equal(html.split('data-seven-embed="https://www.instagram.com/reel/'+id+'/embed/"').length-1,1,id);assert.ok(html.includes('@vepretski.igor'));assert.ok(!html.includes('<iframe'));}});


test('cinematic gateway links original archived artwork to localized research chapters',async()=>{
 const {researchGateway,livingWorlds}=await import('./compact-personal-experience.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=researchGateway(locale),prefix=locale==='he'?'/':'/'+locale+'/';
  for(const id of ['work-resonant-self','work-strategic-sedation','work-supernoah-research']) assert.ok(html.includes('href=\"'+prefix+'research/#'+id+'\"'));
  assert.equal((html.match(/<img /g)||[]).length,3);
  assert.equal((html.match(/loading=\"lazy\"/g)||[]).length,3);
  assert.ok(!html.includes('data:image'));
  assert.ok(livingWorlds(locale).includes(html));
 }
});


test('StartOn field notes remains discoverable, source-linked and opt-in',async()=>{
 const fs=await import('node:fs/promises');
 const article=await fs.readFile(new URL('../articles/starton-institutional-catch22.html',import.meta.url),'utf8');
 const index=await fs.readFile(new URL('../articles/index.html',import.meta.url),'utf8');
 assert.match(index,/href="\/articles\/starton-institutional-catch22\.html"/);
 assert.match(article,/<html lang="he" dir="rtl"/);
 assert.match(article,/data-seven-embed="https:\/\/www\.youtube-nocookie\.com\/embed\/ASlpxqylMSg"/);
 assert.match(article,/aria-controls="field-notes-player" hidden/);
 assert.match(article,/id="field-notes-player" hidden/);
 assert.ok(!/<iframe\b/i.test(article));
 assert.ok(article.includes('/scripts/media-facades-20261204.js'));
 for(const id of ['ASlpxqylMSg','ZbJOUaNPmD8','SOx8DUXFIEw'])assert.ok(article.includes('https://www.youtube.com/watch?v='+id));
 for(const match of article.matchAll(/href="#([^"]+)"/g))assert.ok(article.includes('id="'+match[1]+'"'));
 for(const match of article.matchAll(/<img src="\/(assets\/[^"]+)"/g))await fs.access(new URL('../'+match[1],import.meta.url));
});

test('six authentic premiere scenes precede profile copy in all locales',()=>{const hero='<section data-first-fold-life id="home"><div class="hero-copy" lang="he" dir="rtl"><p class="eyebrow">Intro</p><h1 id="home-title">Person</h1><p class="mobile-home-intro">Intro</p></div><figure class="portrait"><img src="/assets/igor-home-portrait-20260712.webp"></figure></section>';for(const l of ['he','en','ru','ar']){const p=lifePremiere(l),h=humanOpening(hero,l);assert.equal((p.match(/data-premiere-kind=/g)||[]).length,6);assert.ok(h.indexOf('data-life-premiere')<h.indexOf('class="hero-copy" lang='));assert.ok(p.includes('AE5hDzLM5XU'));assert.ok(p.includes('O3v309CA4ao'));assert.ok(p.includes('starton-president-hall.webp'));assert.ok(p.includes('legacy-holon-newspaper-cover.webp'));assert.ok(!p.includes('<iframe'));}});

test('viral highlights preserve eighteen source links and five networks without inventing images or a shared ranking',()=>{for(const locale of ['he','en','ru','ar']){const h=viralFront(locale);assert.equal((h.match(/data-viral-id=/g)||[]).length,18);for(const p of ['YouTube','Instagram','TikTok','Facebook','LinkedIn'])assert.ok(h.includes(p));assert.ok(h.includes('data-viral-id=\"DMG-001\"'));assert.ok(h.includes('2026-08-19'));assert.equal((h.match(/<img /g)||[]).length,7);assert.doesNotMatch(h,/<iframe/);}});

test('viral showcase does not truncate existing hero section contracts',()=>{const h=viralFront('he');assert.doesNotMatch(h,/<\/?(?:section|footer)\b/);assert.match(h,/role="region"/);});


test('expanded viral highlights link to exact original video covers',()=>{for(const locale of ['he','en','ru','ar']){const h=viralFront(locale);for(const [id,asset] of [['jRjZjpqAgEw','jRjZjpqAgEw.webp'],['EsaD-lVsKHc','EsaD-lVsKHc.jpg'],['R58T4DQu33w','R58T4DQu33w.jpg']]){const link=h.split('<a class="viral-front-card"').find(c=>c.includes('href="https://www.youtube.com/watch?v='+id+'"'));assert.ok(link?.split('</a>')[0].includes('src="/assets/recordings/'+asset+'"'),locale+id);}}});


test('viral cards expose opt-in original players without eager third-party frames',()=>{for(const locale of ['he','en','ru','ar']){const html=viralFront(locale);assert.equal((html.match(/data-life-publication>/g)||[]).length,18);assert.match(html,/data-life-publication-player="https:\/\/www\.instagram\.com\/reel\/C-Is_PmMEZB\/embed\/"/);assert.match(html,/data-life-publication-player="https:\/\/www\.youtube-nocookie\.com\/embed\//);assert.match(html,/data-life-publication-player="https:\/\/www\.tiktok\.com\/player\/v1\//);assert.match(html,/data-life-publication-player="https:\/\/www\.facebook\.com\/plugins\/video\.php/);assert.doesNotMatch(html,/<iframe/);assert.doesNotMatch(html,/data-life-publication-player="https:\/\/www\.linkedin\.com/);}});

 test('recognition exposes exact original interview and reel players before the archive disclosure',()=>{for(const locale of ['he','en','ru','ar']){const lead=recognitionPanel(locale).split('<details')[0];for(const id of ['AE5hDzLM5XU','O3v309CA4ao','k9haTADKG3M'])assert.ok(lead.includes('https://www.youtube-nocookie.com/embed/'+id),id);assert.ok(lead.includes('https://www.instagram.com/reel/C-Is_PmMEZB/embed/'));assert.doesNotMatch(lead,/<iframe/);}});


test('viral response maps use only present interaction counts, with no inferred diffusion or zero-fill',()=>{
 for(const locale of ['he','en','ru','ar']){
  const html=viralFront(locale);
  const cards=html.split('<article class="viral-front-item"').slice(1);
  assert.equal(cards.length,18);
  for(const card of cards){
   assert.match(card,/<figure class="viral-response"/);
   for(const m of card.matchAll(/<meter min="0" max="(\d+)" value="(\d+)"/g)){
    assert.ok(Number(m[1])>0);
    assert.ok(Number(m[2])<=Number(m[1]));
   }
  }
  const noDetails=cards.find(c=>c.includes('data-viral-id="DMG-079"'));
  assert.ok(noDetails);assert.doesNotMatch(noDetails,/<meter/);
  const original=cards.find(c=>c.includes('data-viral-id="DMG-001"'));
  assert.ok(original);assert.match(original,/<meter min="0" max="83292" value="82575"/);
  assert.match(original,/<meter min="0" max="83292" value="717"/);
 }
});


test('fatherhood evidence map links the recorded Facebook, LinkedIn and press sources without adding viral cards',()=>{
 for(const locale of ['he','en','ru','ar']){
  const html=viralFront(locale);
  const map=html.match(/<figure class="viral-theme-map"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(map,locale);
  assert.equal((map.match(/<a href=/g)||[]).length,3);
  assert.match(map,/760747985420866/);
  assert.match(map,/7032741993654988800/);
  assert.match(map,/hidabroot\.org\/article\/1179015/);
  assert.match(map,/2026-06-08/);
  assert.equal((html.match(/data-viral-id=/g)||[]).length,18);
 }
});
