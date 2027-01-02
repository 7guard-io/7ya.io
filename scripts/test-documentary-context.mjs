import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { test } from 'node:test';
import { contexts } from './igor-context-build.mjs';

for (const [route, [scene]] of Object.entries(contexts)) {
  test(`context and source survive localization on /${route}/`, async () => {
    let original;
    for (const language of ['', 'en/', 'ru/', 'ar/']) {
      const html = await fs.readFile(`dist/${language}${route}/index.html`, 'utf8');
      const context = html.match(/<aside id="igor-in-context"[\s\S]*?<\/aside>/g);
      assert.equal(context?.length, 1);
      const source = context[0].match(/<a href="([^"]+)"/)[1];
      original ??= source;
      assert.equal(source, original);
      if (scene === 'portrait') {
        assert.doesNotMatch(context[0], /data-seven-play/);
      } else {
        const id = new URL(source).searchParams.get('v');
        assert.match(id, /^[\w-]{11}$/);
        assert.ok(context[0].includes('youtube-nocookie.com/embed/'+id));
        assert.ok(context[0].includes('/'+id+'.'));
        assert.ok(context[0].includes('aria-controls="context-player"'));
        assert.equal(html.match(/<script[^>]*src="\/scripts\/media-facades-20261204.js"/g)?.length, 1);
      }
    }
  });
}


test('Journey is a source-led documentary in all four public editions', async () => {
  const ids=['life','roots','service','interview','press','identity','fraud','fatherhood','radio','music'];
  const videos={life:'fxFAUrb1h0M',roots:'xyNS6o07uEo',service:'kS2CRiqRaXo',interview:'hDcKJ46PBJ4',radio:'KFbjQv243x8',music:'jRjZjpqAgEw'};
  let reference;
  for(const language of ['', 'en/', 'ru/', 'ar/']){
    const html=await fs.readFile('dist/'+language+'journey/index.html','utf8');
    const matches=html.match(/<section\b[^>]*id="journey-public-echo"[^>]*>[\s\S]*?<\/section>/g)||[];
    assert.equal(matches.length,1,language+' single documentary section');
    const section=matches[0];
    assert.deepEqual([...section.matchAll(/data-journey-story="([^"]+)"/g)].map(m=>m[1]),ids);
    assert.ok(html.includes('href="/styles/7ya-tokens.css?v=1"'));
    assert.ok(html.indexOf('id="journey-public-echo"')<html.indexOf('id="seven"'));
    assert.doesNotMatch(section,/<iframe\b/i, 'media must remain opt-in');
    const cards=[...section.matchAll(/<article\b[^>]*data-journey-story="([^"]+)"[\s\S]*?<\/article>/g)];
    const sources=cards.map(([,id,])=>id);
    assert.deepEqual(sources,ids);
    const links=cards.map(m=>m[0].match(/<a href="([^"]+)"/)?.[1]);
    reference??=links;
    assert.deepEqual(links,reference,'original source URLs match across locales');
    for(const card of cards){
      const id=card[1], video=videos[id];
      if(video){
        assert.ok(card[0].includes('https://www.youtube.com/watch?v='+video));
        assert.ok(card[0].includes('youtube-nocookie.com/embed/'+video));
        assert.ok(card[0].includes('/'+video+'.'));
        assert.ok(card[0].includes('aria-controls="journey-video-'+id+'"'));
      } else {
        assert.doesNotMatch(card[0],/data-seven-play/);
      }
    }
  }
});


test('Historical impact timeline preserves ten source-led entries and five original posters in every locale', async () => {
  let sources;
  for(const prefix of ['', 'en/', 'ru/', 'ar/']){
    const html=await fs.readFile('dist/'+prefix+'influence/index.html','utf8');
    const sections=html.match(/<section id="social-impact-timeline"[\s\S]*?<\/section>/g)||[];
    assert.equal(sections.length,1,prefix);
    const section=sections[0];
    assert.equal((section.match(/data-impact-year="/g)||[]).length,10);
    const years=[...section.matchAll(/data-impact-year="(\d{4})"/g)].map(m=>m[1]);
    assert.deepEqual(years,[...years].sort());
    const posters=[...section.matchAll(/<a class="impact-history-visual" href="([^"]+)"[^>]*><img src="([^"]+)"/g)];
    assert.equal(posters.length,5);
    const pairs=posters.map(m=>[m[1],m[2]]);
    sources??=pairs;
    assert.deepEqual(pairs,sources);
    assert.equal(new Set(pairs.map(p=>p[1])).size,5);
    for(const [url,src] of pairs){
      assert.equal(new URL(url).hostname,'www.youtube.com');
      assert.ok(src.startsWith('/assets/recordings/'));
      assert.ok((await fs.stat('dist'+src)).size>0);
    }
    assert.doesNotMatch(section,/<iframe\b/i);
  }
});
test('Every canonical editorial world has multiple original source-linked visual records in four locales', async () => {
  const {canonicalRoutes}=await import('./site-contract.mjs');
  const manifest=JSON.parse(await fs.readFile('data/public-media.json','utf8'));
  const records=new Map(manifest.records.map(r=>[r.id,r]));
  for(const route of canonicalRoutes.filter(r=>r&&r!=='journey')){
    let original;
    for(const locale of ['he','en','ru','ar']){
      const prefix=locale==='he'?'':locale+'/';
      const html=await fs.readFile('dist/'+prefix+route+'/index.html','utf8');
      const blocks=html.match(/<section\b[^>]*data-seven-route-editorial[^>]*>[\s\S]*?<\/section>/g)||[];
      assert.equal(blocks.length,1,prefix+route);
      const block=blocks[0];
      assert.ok(block.includes('lang="'+locale+'"'));
      assert.ok(block.includes('dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'"'));
      const ids=[...block.matchAll(/data-route-media-id="([^"]+)"/g)].map(m=>m[1]);
      assert.ok(ids.length>=2,prefix+route);
      assert.equal(new Set(ids).size,ids.length);
      const preview=block.match(/<div class="route-scenes route-scenes-preview">([\s\S]*?)<\/div>/)?.[1];
      assert.ok(preview,prefix+route+' preview exists');
      const limit=block.includes('data-layout="evidence"')?2:['museum','igor-vepretski','starton','speaker','media','library','history','influence','research'].includes(route)?12:route==='create'?8:4;
      const previewIds=[...preview.matchAll(/data-route-media-id="([^"]+)"/g)].map(m=>m[1]);
      assert.deepEqual(previewIds,ids.slice(0,limit),prefix+route+' bounded first view');
      const more=block.match(/<details class="route-more">([\s\S]*?)<\/details>/);
      if(ids.length>limit){
        assert.ok(more,prefix+route+' accessible closed disclosure');
        assert.deepEqual([...more[1].matchAll(/data-route-media-id="([^"]+)"/g)].map(m=>m[1]),ids.slice(limit));
      }else assert.equal(more,null);
      original??=ids;
      assert.deepEqual(ids,original,prefix+route+' source parity');
      for(const id of ids){
        const record=records.get(id);
        assert.ok(record,id);
        assert.ok(block.includes('src="'+record.src+'"'),id);
        assert.ok(block.includes('href="'+record.source.replace(/&/g,'&amp;')+'"'),id);
        assert.ok((await fs.stat('dist'+record.src)).size>0,id);
      }
    }
  }
});

test('Facebook original archive exposes twenty-two exact source videos in thematic groups on media and influence', async()=>{
 const ledger=JSON.parse(await fs.readFile('knowledge/master-public-record-20260918.json','utf8'));
 const ids=["DMG-068","DMG-045","DMG-046","DMG-170","DMG-053","DMG-051","DMG-054","DMG-057","DMG-052","DMG-069","DMG-066","DMG-311","DMG-159","DMG-062","DMG-060","DMG-070","DMG-061","DMG-065","DMG-056","DMG-064","DMG-055","DMG-308"];
 const records=ids.map(id=>ledger.records.find(r=>r.id===id));
 for(const locale of ['he','en','ru','ar'])for(const route of ['media','influence']){
  const prefix=locale==='he'?'':locale+'/';
  const html=await fs.readFile('dist/'+prefix+route+'/index.html','utf8');
  const sections=html.match(/<section id="original-facebook-gallery"[\s\S]*?<\/section>/g)||[];
  assert.equal(sections.length,1,prefix+route);
  const section=sections[0];
  assert.equal((section.match(/data-seven-embed=/g)||[]).length,records.length);
  assert.doesNotMatch(section,/<iframe\b/i);
  const companions=[...section.matchAll(/<a class="seven-facebook-companion" href="([^"]+)"[^>]*><img src="([^"]+)"/g)];
  assert.equal(companions.length,3);
  assert.deepEqual(new Set(companions.map(m=>new URL(m[1]).searchParams.get('v'))),new Set(['2HGMUN2jDwQ','jRjZjpqAgEw','FyWSwDXX47A']));
  assert.equal((section.match(/<img\b/g)||[]).length,companions.length);
  const {playerFor}=await import('./publication-atlas-build.mjs');
  for(const [,url,image] of companions)assert.equal(image,playerFor(url).image);
  assert.ok(html.indexOf('id="original-facebook-gallery"')<html.indexOf('id="original-standouts-gallery"'));
  for(const r of records){
   assert.ok(r.archive_only===false&&r.political===false);
   assert.ok(section.includes('href="'+r.url+'"'),r.id);
   assert.ok(section.includes(encodeURIComponent(r.url)+'&amp;show_text=false'),r.id);
  }
  assert.ok(section.includes('2026-08-20'));
 }
});


test('Every canonical page exposes additional exact contextual film sources, with four-language parity',async()=>{
  const {canonicalRoutes}=await import('./site-contract.mjs');
  const ledger=JSON.parse(await fs.readFile('dist/knowledge/master-public-record-20260918.json','utf8'));
  const manifest=JSON.parse(await fs.readFile('data/public-media.json','utf8'));
  const records=new Map(ledger.records.map(r=>[r.id,r]));
  const seen=new Set();
  let placements=0;
  for(const route of canonicalRoutes){
    let reference;
    for(const locale of ['he','en','ru','ar']){
      const prefix=locale==='he'?'':locale+'/';
      const html=await fs.readFile('dist/'+prefix+(route?route+'/':'')+'index.html','utf8');
      assert.equal((html.match(/data-seven-context-films aria-label=/g)||[]).length,1,prefix+route);
      assert.equal((html.match(/data-seven-context-films-css>/g)||[]).length,1,prefix+route+' CSS');
      const cards=[...html.matchAll(/<a data-route-archive-id="([^"]+)" href="([^"]+)"[^>]*><span class="film-poster"><img src="([^"]+)"[^>]*loading="lazy"[^>]*>/g)];
      assert.ok(cards.length>=2,prefix+route);
      const ids=cards.map(m=>m[1]);
      if(!route){
        assert.equal(ids.length,33);
        const links=[...html.matchAll(/href="#(films-[a-z]+)"/g)].map(m=>m[1]);
        assert.equal(new Set(links).size,8);
        for(const link of links) assert.ok(html.includes('id="'+link+'"'));
      }
      assert.equal(new Set(ids).size,ids.length);
      reference??=ids;
      assert.deepEqual(ids,reference,prefix+route+' source parity');
      for(const [,id,url,image] of cards){
        const row=records.get(id);
        assert.ok(row&&row.archive_only===false&&row.source_class==='public-url'&&row.political===false);
        assert.equal(url,row.url.replace(/&/g,'&amp;'));
        const video=new URL(row.url).searchParams.get('v');
        const canonical=manifest.records.find(r=>r.source===row.url);
        assert.equal(image,canonical?.src||'https://i.ytimg.com/vi/'+video+'/hqdefault.jpg');
        seen.add(video);
        placements++;
      }
    }
  }
  assert.equal(seen.size,39);
  for (const video of ['qOt4MSs7aOg','1kanO9dQCvU','fZklLCu7jKc','hDcKJ46PBJ4','O3v309CA4ao','Q768zYsm7Cg','iJyEgWnGA5M','5th6T8wIYWk']) assert.ok(seen.has(video), 'Missing expanded archive source '+video);
  assert.ok(placements>=300);
});


test('Recovered public portfolio films are available in the intended worlds and preserve source identity',async()=>{
 const routes={
  "journey":["R_zfXdJ5URU","ZbJOUaNPmD8","5SFPoRsI7U8","YM1hVWP-qgA","HtQtsRF0tmw","xyNS6o07uEo","NX5NHRfDNUQ","fxFAUrb1h0M"],
  "starton":["R_zfXdJ5URU","ZbJOUaNPmD8","g9sibxfsjys","YM1hVWP-qgA","HtQtsRF0tmw","NX5NHRfDNUQ","vGLT5uKnll0","SOx8DUXFIEw"],
  "speaker":["R_zfXdJ5URU","HtQtsRF0tmw","NX5NHRfDNUQ","D8E876SaWpI","KFbjQv243x8"],
  "media":["R_zfXdJ5URU","5SFPoRsI7U8","2Dk1J4y-CXs","M25mWyG7TLg","YM1hVWP-qgA","DYGmSk2Pyms","jY4GcUNVOQg","D8E876SaWpI","KFbjQv243x8","aFGLZHqwAXw","tL8ofb9d2dY"],
  "influence":["5SFPoRsI7U8","2fTGH_s_btw","KFbjQv243x8","D8E876SaWpI","aFGLZHqwAXw"],
  "create":["2Dk1J4y-CXs","2fTGH_s_btw","RNWrGvipAqY","M25mWyG7TLg","g9sibxfsjys","DYGmSk2Pyms","jY4GcUNVOQg","aFGLZHqwAXw","tL8ofb9d2dY"],
  "museum":["xyNS6o07uEo","NX5NHRfDNUQ","fxFAUrb1h0M","aFGLZHqwAXw"],
  "history":["xyNS6o07uEo","fxFAUrb1h0M"],
  "igor-vepretski":["NX5NHRfDNUQ","xyNS6o07uEo","fxFAUrb1h0M"],
  "library":["D8E876SaWpI","KFbjQv243x8","NX5NHRfDNUQ","aFGLZHqwAXw","tL8ofb9d2dY"],
  "research":["D8E876SaWpI","NX5NHRfDNUQ"],
  "articles":["KFbjQv243x8","NX5NHRfDNUQ"],
  "7ya":["fxFAUrb1h0M","tL8ofb9d2dY"],
  "talk":["D8E876SaWpI","KFbjQv243x8","NX5NHRfDNUQ"],
  "radar":["vGLT5uKnll0"],
  "chat":["fxFAUrb1h0M"],
  "go":["fxFAUrb1h0M"],
  "entity":["fxFAUrb1h0M"],
  "contact":["fxFAUrb1h0M"],
  "ai":["D8E876SaWpI"],
  "response-ai":["KFbjQv243x8"],
  "verify":["KFbjQv243x8"],
  "evidence":["KFbjQv243x8"],
  "ledger":["KFbjQv243x8"],
  "control":["fxFAUrb1h0M"],
  "delta-audit":["SOx8DUXFIEw"]
 };
 const impact=JSON.parse(await fs.readFile('knowledge/impact-public-posts-20261205.json','utf8'));
 const approved=new Set(Object.values(routes).flat());
 let added=0;
 for(const [route,expected] of Object.entries(routes)){
  for(const locale of ['','en/','ru/','ar/']){
   const html=await fs.readFile('dist/'+locale+route+'/index.html','utf8');
   for(const id of expected){
    assert.ok(impact.records.some(r=>r.platform==='YouTube'&&r.id===id&&r.url==='https://www.youtube.com/watch?v='+id));
    const links=[...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].map(m=>m[1].replace(/&amp;/g,'&'));
    assert.ok(links.some(href=>{try{const u=new URL(href);return ['www.youtube.com','youtube.com','m.youtube.com','youtu.be'].includes(u.hostname)&&(u.searchParams.get('v')===id||u.pathname==='/shorts/'+id||(u.hostname==='youtu.be'&&u.pathname==='/'+id))}catch{return false}}),locale+route+' missing original source link '+id);
   }
   const cards=[...html.matchAll(/<a data-portfolio-video-id="([^"]+)" href="([^"]+)"[^>]*><span class="film-poster"><img src="([^"]+)"/g)];
   const ids=cards.map(m=>m[1]);
   assert.equal(ids.length,new Set(ids).size);
   for(const [,id,url,poster] of cards){
    assert.ok(approved.has(id)&&expected.includes(id),locale+route+' unexpected film '+id);
    assert.equal(url,'https://www.youtube.com/watch?v='+id);
    const local=['DYGmSk2Pyms','jY4GcUNVOQg'].includes(id);
    const registry=JSON.parse(await fs.readFile('data/public-media.json','utf8'));
    const canonical=registry.records.find(r=>r.source===url);
    assert.equal(poster,canonical?.src||(local?'/assets/recordings/'+id+'-reviewed.jpg':'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'));
    if(local)assert.ok((await fs.stat('dist'+poster)).size>0,poster);
   }
   added+=cards.length;
  }
 }
 assert.ok(added>0,'Recovery must render actual new contextual cards, not only catalog entries');
});


test('reviewed portfolio thumbnails are actual source-linked scenes in the visible home album across four locales',async()=>{const manifest=JSON.parse(await fs.readFile('data/public-media.json','utf8'));for(const id of ["R_zfXdJ5URU","s6aTBikwhKk","3XxoBtSL2pg","5SFPoRsI7U8","2Dk1J4y-CXs"]){const record=manifest.records.find(r=>r.id==='portfolio-'+id);assert.ok(record,id);assert.equal(record.source,'https://www.youtube.com/watch?v='+id);assert.ok((await fs.stat('dist'+record.src)).size>2000);for(const locale of ['','en/','ru/','ar/']){const html=await fs.readFile('dist/'+locale+'index.html','utf8');const cards=[...html.matchAll(/<article class="life-media-scene">[\s\S]*?<\/article>/g)].map(m=>m[0]);const matching=cards.filter(c=>c.includes(record.src)&&c.includes(record.source));assert.equal(matching.length,1,locale+id);}}});


test('Consolidated visible archive retains newly assigned contextual sources on every affected route', async()=>{
 const expected={"journey":["DMG-175","DMG-016"],"museum":["DMG-081","DMG-022","DMG-327","DMG-292"],"history":["DMG-175","DMG-292"],"igor-vepretski":["DMG-291","DMG-087"],"starton":["DMG-292"],"speaker":["DMG-175"],"media":["DMG-025","DMG-087"],"library":["DMG-292","DMG-175","DMG-291","DMG-087"],"influence":["DMG-087","DMG-081","DMG-022"],"research":["DMG-292","DMG-175","DMG-087","DMG-293"],"articles":["DMG-016","DMG-292","DMG-175"],"evidence":["DMG-087"],"ledger":["DMG-291"],"go":["DMG-022","DMG-291"],"entity":["DMG-175","DMG-291"],"7ya":["DMG-022","DMG-349"],"talk":["DMG-175"],"create":["DMG-326","DMG-327","DMG-324","DMG-349"],"radar":["DMG-016","DMG-175"],"ai":["DMG-292","DMG-175"],"response-ai":["DMG-087","DMG-292"],"verify":["DMG-087"],"chat":["DMG-175","DMG-292"],"contact":["DMG-175","DMG-292"],"control":["DMG-175"],"delta-audit":["DMG-016"]};
 for(const [route,ids] of Object.entries(expected))for(const locale of ['','en/','ru/','ar/']){
  const html=await fs.readFile('dist/'+locale+route+'/index.html','utf8');
  for(const id of ids)assert.ok(html.includes('data-route-archive-id="'+id+'"'),locale+route+' missing '+id);
 }
});


test('Context film cards provide opt-in players, exact source fallback and unique accessible controls in all editions',async()=>{
 const {canonicalRoutes}=await import('./site-contract.mjs');
 for(const route of canonicalRoutes)for(const locale of ['','en/','ru/','ar/']){
  const html=await fs.readFile('dist/'+locale+(route?route+'/':'')+'index.html','utf8');
  const cards=[...html.matchAll(/<div class="context-film-card"(?: data-context-film-card data-seven-embed="([^"]+)" data-seven-player-title="([^"]*)")?>([\s\S]*?)(?:<\/div><\/div>|<\/a><\/div>)/g)];
  const anchors=[...html.matchAll(/<a data-(?:route-archive-id|portfolio-video-id)="[^"]+" href="([^"]+)"/g)];
  assert.equal(cards.length,anchors.length,locale+route+' all cards have original links');
  assert.equal((html.match(/<script[^>]*src="\/scripts\/media-facades-20261204.js(?:\?[^"]*)?"/g)||[]).length,1,locale+route+' one runtime');
  const slots=new Set();
  for(const [whole,embed,title] of cards){
   const source=whole.match(/<a data-(?:route-archive-id|portfolio-video-id)="[^"]+" href="([^"]+)"/)?.[1];
   assert.ok(source);
   const id=new URL(source.replace(/&amp;/g,'&')).searchParams.get('v');
   assert.match(id,/^[A-Za-z0-9_-]{11}$/);
   assert.doesNotMatch(whole,/<iframe\b/i);
   if(id==='hDcKJ46PBJ4'){assert.equal(embed,undefined);continue}
   assert.equal(embed,'https://www.youtube-nocookie.com/embed/'+id);
   assert.ok(title);
   const slot='context-film-player-'+id;
   assert.ok(whole.includes('aria-controls="'+slot+'" aria-expanded="false" hidden'));
   assert.ok(whole.includes('id="'+slot+'" hidden'));
   assert.ok(!slots.has(slot),locale+route+' duplicate '+slot);
   slots.add(slot);
  }
 }
});


test('Context players load only on click, switch within their own rail and keep blocked embeds hidden',async()=>{
 const {runInNewContext}=await import('node:vm');
 const runtime=await fs.readFile(new URL('./media-facades-20261204.js',import.meta.url),'utf8');
 const rail={};
 const make=(id,group,context=true,suffix='')=>{
  const attrs={};
  const button={hidden:true,textContent:'Play here',dataset:{sevenClose:'Close player'},setAttribute:(k,v)=>attrs[k]=v,addEventListener:(_,fn)=>button.click=fn};
  const slot={hidden:true,children:[],replaceChildren(...children){this.children=children}};
  const dataset={sevenEmbed:'https://www.youtube-nocookie.com/embed/'+id+suffix,sevenPlayerTitle:id,...(context?{contextFilmCard:''}:{})};
  return {button,slot,attrs,dataset,closest:()=>group,querySelector:s=>s==='[data-seven-play]'?button:slot};
 };
 const a=make('R_zfXdJ5URU',rail),b=make('DYGmSk2Pyms',rail),blocked=make('hDcKJ46PBJ4',rail),invalid=make('bad',rail),query=make('R_zfXdJ5URU',rail,true,'?autoplay=1'),outside=make('fxFAUrb1h0M',null,false);
 runInNewContext(runtime,{URL,document:{querySelectorAll:()=>[a,b,blocked,invalid,query,outside],createElement:tag=>({tag})}});
 for(const item of [a,b,outside]){assert.equal(item.button.hidden,false);assert.equal(item.slot.hidden,true);assert.equal(item.slot.children.length,0)}
 for(const item of [blocked,invalid,query])assert.equal(item.button.hidden,true);
 outside.button.click();a.button.click();
 assert.equal(a.slot.children[0].src,'https://www.youtube-nocookie.com/embed/R_zfXdJ5URU');
 assert.equal(a.attrs['aria-expanded'],'true');
 b.button.click();
 assert.equal(a.slot.hidden,true);assert.equal(a.slot.children.length,0);assert.equal(a.attrs['aria-expanded'],'false');
 assert.equal(b.slot.hidden,false);assert.equal(outside.slot.hidden,false);
 b.button.click();
 assert.equal(b.slot.hidden,true);assert.equal(b.slot.children.length,0);
 assert.equal(b.attrs['aria-label'],'Play here — DYGmSk2Pyms');
});


test('Expanded contextual originals remain available in each selected world', async()=>{
 const placements={"research":["yt-hkz2hKD3RnE","portfolio-3XxoBtSL2pg","yt-hisArYLNszw","legacy-lecture-presentation"],"create":["portfolio-2Dk1J4y-CXs","meta-vis-00652","music-excel"],"starton":["portfolio-R_zfXdJ5URU","portfolio-s6aTBikwhKk"],"media":["portfolio-2Dk1J4y-CXs","portfolio-3XxoBtSL2pg","portfolio-R_zfXdJ5URU"],"museum":["portfolio-R_zfXdJ5URU","portfolio-s6aTBikwhKk","portfolio-3XxoBtSL2pg","portfolio-5SFPoRsI7U8","portfolio-2Dk1J4y-CXs"]};
 for(const [route,ids] of Object.entries(placements)) for(const locale of ['he','en','ru','ar']){
  const prefix=locale==='he'?'':locale+'/';
  const html=await fs.readFile('dist/'+prefix+route+'/index.html','utf8');
  const block=html.match(/<section\b[^>]*data-seven-route-editorial[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(block,prefix+route);
  for(const id of ids) assert.equal(block.split('data-route-media-id="'+id+'"').length-1,1,prefix+route+' '+id);
 }
});

test('Create preserves the studio original in the dedicated workshop exactly once', async()=>{
 const {records}=JSON.parse(await fs.readFile('data/public-media.json','utf8'));
 const record=records.find(r=>r.id==='legacy-studio-behind-scenes');
 assert.ok(record);
 for(const prefix of ['','en/','ru/','ar/']){
  const html=await fs.readFile('dist/'+prefix+'create/index.html','utf8');
  assert.equal(html.split('data-route-original="'+record.id+'"').length-1,1,prefix+' workshop original');
  assert.equal(html.split('data-route-media-id="'+record.id+'"').length-1,0,prefix+' no duplicate editorial placement');
  assert.equal(html.split('src="'+record.src+'"').length-1,1,prefix+' single original image');
 }
});


test('thematic Facebook originals appear in their own worlds, and all gallery players pass the exact runtime allowlist', async()=>{
 const ledger=JSON.parse(await fs.readFile('knowledge/master-public-record-20260918.json','utf8'));
 const runtime=await fs.readFile(new URL('./media-facades-20261204.js',import.meta.url),'utf8');
 const allowed=new Set(JSON.parse(runtime.match(/const reviewedFacebookVideos=new Set\((\[.*\])\);/)[1]));
 for(const l of ['he','en','ru','ar']){const prefix=l==='he'?'':l+'/';
 for(const [route,ids] of Object.entries({create:['DMG-051','DMG-054','DMG-057','DMG-052'],library:['DMG-069','DMG-066','DMG-311','DMG-159']})){const html=await fs.readFile('dist/'+prefix+route+'/index.html','utf8');const section=html.match(/<section id="original-facebook-gallery"[\s\S]*?<\/section>/)?.[0];assert.ok(section,route);assert.equal((section.match(/data-seven-embed=/g)||[]).length,ids.length);for(const id of ids){const row=ledger.records.find(r=>r.id===id);assert.ok(section.includes(encodeURIComponent(row.url)));assert.ok(allowed.has(row.url));}}
 const influence=await fs.readFile('dist/'+prefix+'influence/index.html','utf8');const music= influence.match(/<section id="music-archive"[\s\S]*?<\/section>/)?.[0];assert.ok(music?.includes('href="#facebook-theme-music"'));
 const media=await fs.readFile('dist/'+prefix+'media/index.html','utf8');const section=media.match(/<section id="original-facebook-gallery"[\s\S]*?<\/section>/)[0];for(const m of section.matchAll(/data-seven-embed="([^"]+)"/g)){const p=new URL(m[1].replaceAll('&amp;','&'));assert.ok(allowed.has(p.searchParams.get('href')),p.href);}assert.ok(media.includes('https://www.instagram.com/reel/DfC5yqqAh_M/embed/'));assert.ok(media.includes('Instagram via Metricool · 2026-12-15'));}
});

test('localized editorial depth does not fall back to Hebrew or alter original-source quotations',async()=>{
 const {editorialDepthTranslations}=await import('./editorial-depth-locales-20270102.mjs');
 const checks={
  research:['מי מחליט?','מחקר טוב לא צריך להיראות סגור.','הוא צריך להיות פתוח לבדיקה.','איפה הם פורסמו.'],
  starton:['חוזר לשכונה עם רעיון.','הגבול הוא חלק מהמודל.','שלב יישום מוצע:'],
  speaker:['הרצאות מוכנות להזמנה.','ביו קצר למפיקים.','לפני הבמה היו'],
  journey:['אדם אחד. שלוש תשתיות.','לא “כל האינטרנט”. אינדקס חי שניתן לבקר.']
 };
 for(const locale of ['en','ru','ar'])for(const [route,keys] of Object.entries(checks)){
  const html=await fs.readFile(`dist/${locale}/${route}/index.html`,'utf8');
  const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
  assert.ok(main,`${locale}/${route} main`);
  const visible=main.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const translations=new Map(editorialDepthTranslations(route,locale));
  for(const key of keys){
   assert.ok(translations.has(key),key);
   assert.ok(!visible.includes('>'+key+'<'),`${locale}/${route}: untranslated ${key}`);
   assert.ok(visible.includes(translations.get(key)),`${locale}/${route}: missing authored translation ${key}`);
  }
  if(route==='research')assert.ok(visible.includes('הרשתות החברתיות הן בעצם זירות קרב על תשומת ליבם של המשתמשים'));
  if(route==='journey')assert.ok(visible.includes('איגור אתה אלוף. תמשיך ככה וששום דבר לא יעצור אותך.'));
 }
});
