
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {contextualRoutes,buildAtlas,publicUrl,playerFor,withoutAtlasOriginals,isPubliclyExposable,allowedMetrics,ledgerRelationship} from './publication-atlas-build.mjs';
const social=JSON.parse(fs.readFileSync('knowledge/social-corpus-20260918.json','utf8'));
const master=JSON.parse(fs.readFileSync('knowledge/master-public-record-20260918.json','utf8'));
test('source URLs and player endpoints are constrained',()=>{
  assert.equal(publicUrl('javascript:alert(1)'),'');
  assert.equal(publicUrl('https://drive.google.com/file/d/private'),'');
  assert.equal(publicUrl('https://u:p@youtube.com/watch?v=fxFAUrb1h0M'),'');
  assert.equal(playerFor('https://youtube.com.evil.test/watch?v=fxFAUrb1h0M'),null);
  assert.equal(playerFor('https://www.youtube.com/watch?v=fxFAUrb1h0M').url,'https://www.youtube-nocookie.com/embed/fxFAUrb1h0M');
  assert.equal(playerFor('https://www.tiktok.com/@igor.vepretski/video/7683551768625564946').url,'https://www.tiktok.com/player/v1/7683551768625564946');
});
test('localized atlas contains source-backed media and separated collections',()=>{
  for(const l of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,l);
    assert.match(html,new RegExp('lang="'+l+'"'));
    assert.match(html,/data-ya-collection="social"/);
    assert.match(html,/data-ya-collection="ledger"/);
    assert.match(html,/youtube-nocookie\.com\/embed\/fxFAUrb1h0M/);
    assert.doesNotMatch(html,/https:\/\/drive\.google\.com/);
    assert.match(html,/data-ya-play="https:\/\/www\.instagram\.com\//);
    assert.match(html,/data-ya-play="https:\/\/www\.facebook\.com\/plugins\//);
    assert.doesNotMatch(html,/<iframe/);
    assert.match(html,/data-ya-more/);
  }
});

test('media collection includes ledger videos and Spotify embeds without merging duplicate players',()=>{const html=buildAtlas(social,master,'en');assert.match(html,/data-ya-collection="media"/);assert.match(html,/youtube-nocookie\.com\/embed\/hDcKJ46PBJ4/);assert.equal(playerFor('https://open.spotify.com/episode/7pp988VKcWZDrpACnGxC4U').url,'https://open.spotify.com/embed/episode/7pp988VKcWZDrpACnGxC4U');const section=html.match(/<template data-ya-collection="media">([\s\S]*?)<\/template>/)[1];const urls=[...section.matchAll(/data-ya-play="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(urls).size,urls.length);assert.ok(urls.length>40);});
test('new snapshot preserves historical source and only overlays explicit fields',()=>{const data=JSON.parse(fs.readFileSync('knowledge/metricool-public-tiktok-snapshot-20261204.json','utf8'));assert.equal(data.records.length,4);const html=buildAtlas(social,master,'en',data.records);assert.match(html,/782 views/);assert.match(html,/Metricool · TikTok video analytics/);assert.match(html,/2026-12-04/);});

test('original source titles remain visible and explicitly tagged, while UI remains localizable',()=>{const html=buildAtlas(social,master,'en');assert.match(html,/<span data-ya-original lang="he" dir="auto">/);assert.match(html,/alt="Play here"/);assert.doesNotMatch(withoutAtlasOriginals(html),/<span data-ya-original/);assert.match(withoutAtlasOriginals(html),/Every publication\. One life\./);});

test('original-language platform map labels retain language and do not leak into localized UI checks',()=>{for(const locale of ['en','ru','ar']){const html=buildAtlas(social,master,locale);assert.match(html,/data-ya-filter="זמן ישראל"><span data-ya-original lang="he" dir="auto">זמן ישראל<\/span>/);assert.doesNotMatch(withoutAtlasOriginals(html),/>זמן ישראל · /);}});

 test('verified supplemental media is included with dated evidence and deduplicated player IDs',()=>{const extra=JSON.parse(fs.readFileSync('knowledge/verified-public-media-20261204.json','utf8'));assert.equal(extra.records.length,22);assert.ok(extra.records.every(r=>r.verification.checked_at==='2026-12-04'));for(const l of ['he','en','ru','ar']){const html=buildAtlas(social,master,l,[],extra.records);assert.match(html,/player\/v1\/7704679704673996053/);assert.match(html,/youtube-nocookie\.com\/embed\/UfvyxFbILHc/);const section=html.match(/<template data-ya-collection="media">([\s\S]*?)<\/template>/)[1];const ids=[...section.matchAll(/data-ya-play="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);assert.ok(ids.length>=80);}});

test('top three dated verified owned TikTok publications are visible before explorer controls in every locale',()=>{
  const extra=JSON.parse(fs.readFileSync('knowledge/verified-public-media-20261204.json','utf8')).records;
  const expected=extra.filter(r=>r.owned===true&&r.platform==='TikTok'&&r.verification?.checked_at&&r.metric_as_of&&r.metric_source&&Number.isFinite(r.metrics?.views)&&r.metrics.views>=0)
    .sort((a,b)=>b.metrics.views-a.metrics.views||String(a.id).localeCompare(String(b.id))).slice(0,3);
  assert.equal(expected.length,3);
  for(const l of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,l,[],extra);
    const featured=html.split('<div class="ya-feature">')[1].split('<div data-ya-controls')[0];
    const ids=[...featured.matchAll(/data-ya-play="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(ids.filter(id=>expected.some(r=>playerFor(r.url).url===id)),expected.map(r=>playerFor(r.url).url));
    assert.equal(new Set(ids).size,ids.length);
    assert.match(featured,/2026-12-04/);
  }
});

test('original Meta posts and historical public metrics share the first editorial gallery',()=>{
  assert.equal(playerFor('https://www.instagram.com/igor.vepretski/'),null);
  assert.equal(playerFor('https://www.instagram.com.evil.test/reel/DQMkhhJjA_f/'),null);
  assert.equal(playerFor('https://www.instagram.com/reel/DQMkhhJjA_f/').url,'https://www.instagram.com/reel/DQMkhhJjA_f/embed/');
  assert.equal(playerFor('https://www.facebook.com/vepretski7'),null);
  assert.equal(new URL(playerFor('https://www.facebook.com/example/videos/123456789/').url).pathname,'/plugins/video.php');
  for(const l of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,l);
    const gallery=html.split('<div class="ya-feature">')[1].split('<div data-ya-controls')[0];
    assert.match(gallery,/instagram\.com\/reel\/DQMkhhJjA_f\/embed\//);
    assert.match(gallery,/facebook\.com\/plugins\/post\.php/);
    assert.match(gallery,/instagram\.com\/p\/CsnfS5WoSw8\/embed\//);
    assert.match(gallery,/2026-09-30/);
    assert.match(gallery,/ya-social-on-demand/);
    assert.doesNotMatch(gallery,/<iframe/);
    assert.match(gallery,/https:\/\/www\.instagram\.com\/reel\/DQMkhhJjA_f\//);
    assert.doesNotMatch(gallery,/\/igor\.vepretski\/embed\//);
  }
});


test('social load-button accessibility titles use localized UI rather than original post language',()=>{
  for(const locale of ['en','ru','ar']){
    const html=buildAtlas(social,master,locale);
    const titles=[...html.matchAll(/class="ya-media ya-social-on-demand"><button[^>]+data-ya-label="([^"]+)"/g)].map(m=>m[1]);
    assert.ok(titles.length>0);
    assert.ok(titles.every(title=>!/[\u0590-\u05ff]/u.test(title)),locale+' iframe title leaks Hebrew');
  }
});

test('known unavailable Facebook videos remain visible as original-source links, not broken players',()=>{
  for(const url of [
    'https://www.facebook.com/vepretski7/videos/715032976227492/',
    'https://www.facebook.com/reel/715032976227492/',
    'https://www.facebook.com/hazinor/videos/legacy-show/10153274636619662/',
  ]) assert.equal(playerFor(url),null);
  assert.ok(playerFor('https://www.facebook.com/example/videos/123456789/'));
  for(const locale of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,locale);
    const gallery=html.split('<div class="ya-feature">')[1].split('<div data-ya-controls')[0];
    for(const id of ['715032976227492','10153274636619662']){
      const card=gallery.split('</article>').find(item=>item.includes(id));
      assert.ok(card,locale+' lost original reference '+id);
      assert.match(card,/ya-source-only/);
      assert.match(card,/<a href="https:\/\/www\.facebook\.com\//);
      assert.doesNotMatch(card,/<iframe|data-ya-play/);
    }
  }
});


test('a family post keeps a public source without amplifying a child name or embedding its media',()=>{
  const gallery=buildAtlas(social,master,'he').split('<div class="ya-feature">')[1].split('<div data-ya-controls')[0];
  const card=gallery.split('</article>').find(item=>item.includes('894091596665017'));
  assert.ok(card);
  assert.match(card,/תחילת השבוע הגננת מתקשרת/);
  assert.doesNotMatch(card,/מיאל|<iframe|data-ya-play/);
});


test('Hebrew personal moments retain seven original previews and three source-matched recognition previews before introductory cards',()=>{
  const html=fs.readFileSync('index.html','utf8');
  const section=html.match(/<section class="personal-moments"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  const images=[...section.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g)].map(m=>m[1]);
  assert.equal(images.length,10);
  assert.equal(new Set(images).size,10);
  for(const src of images.slice(0,7)){assert.ok(src.startsWith('/assets/'));assert.ok(fs.statSync(src.slice(1)).size>0,src);}
  for(const id of ['AE5hDzLM5XU','3h-oEuW8GJI','EsaD-lVsKHc']){
    const card=section.match(new RegExp('<a[^>]*data-recognition-source="'+id+'"[^>]*>[\\s\\S]*?</a>'))?.[0];
    assert.ok(card,id);
    assert.ok(card.includes('href="https://www.youtube.com/watch?v='+id+'"'),id);
    const poster='/assets/recordings/'+id+(id==='EsaD-lVsKHc'?'.jpg':'.webp');
    assert.ok(card.includes('src="'+poster+'"'),id);
    assert.ok(fs.statSync(poster.slice(1)).size>0,poster);
  }
  assert.ok(html.indexOf(section)<html.indexOf('id="start-here"'));
  assert.equal((html.match(/id="personal-moments"/g)||[]).length,1);
});
test('the three leading original films have locally served source-matched posters',()=>{
  for(const id of ['fxFAUrb1h0M','SOx8DUXFIEw','jRjZjpqAgEw']){
    const player=playerFor('https://www.youtube.com/watch?v='+id);
    assert.equal(player.image,'/assets/recordings/'+id+'.webp');
    assert.ok(fs.statSync(player.image.slice(1)).size>0);
    assert.equal(player.url,'https://www.youtube-nocookie.com/embed/'+id);
  }
});

test('archive filter shortcut points to one localized focusable region without removing featured media',()=>{
  for(const locale of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,locale);
    const jump=html.match(/<a class="ya-search-jump" href="#archive-search" data-ya-search-jump hidden>([^<]+)<\/a>/);
    assert.ok(jump,locale);
    assert.equal((html.match(/id="archive-search"/g) || []).length,1);
    assert.ok(html.indexOf(jump[0])<html.indexOf('<div class="ya-feature">'));
    assert.match(html,/<div data-ya-controls hidden id="archive-search" tabindex="-1" aria-labelledby="archive-search-title" role="region"><h3 id="archive-search-title">/);
  }
});

test('archive-only records stay out of public atlas projections and snapshots cannot promote or rename records',()=>{
  const hidden={id:'fixture-hidden-social',title:'FIXTURE_HIDDEN_SOCIAL',platform:'YouTube',url:'https://www.youtube.com/watch?v=zzzzzzzzzz1',archive_only:true};
  const hiddenExtra={...hidden,id:'fixture-hidden-extra',title:'FIXTURE_HIDDEN_EXTRA',url:'https://www.youtube.com/watch?v=zzzzzzzzzz2'};
  const visible={id:'fixture-public-social',title:'FIXTURE_PUBLIC_TITLE',platform:'YouTube',url:'https://www.youtube.com/watch?v=zzzzzzzzzz3',owned:true};
  const input={...social,moments:[...social.moments,hidden,visible]};
  const snapshot=[{url:hidden.url,archive_only:false,metric_as_of:'2026-12-06',metric_source:'Test fixture',metrics:{views:123}},{url:visible.url,title:'FIXTURE_SNAPSHOT_RENAME',archive_only:true,metric_as_of:'2026-12-06',metric_source:'Test fixture',metrics:{views:456}}];
  for(const locale of ['he','en','ru','ar']){
    const html=buildAtlas(input,master,locale,snapshot,[hiddenExtra]);
    assert.doesNotMatch(html,/FIXTURE_HIDDEN_SOCIAL|FIXTURE_HIDDEN_EXTRA|zzzzzzzzzz[12]|FIXTURE_SNAPSHOT_RENAME/);
    assert.match(html,/FIXTURE_PUBLIC_TITLE/);
    assert.ok(html.includes(new Intl.NumberFormat(locale).format(456)+' views'));
    assert.match(html,/Test fixture/);
  }
});

test('actual archive-only records and non-public ledger classes are ineligible for atlas publication',()=>{
  const restricted=social.moments.filter(r=>r.archive_only);
  assert.ok(restricted.length>0);
  for(const row of restricted) assert.equal(isPubliclyExposable(row,'social'),false);
  for(const row of master.records.filter(r=>r.archive_only||r.source_class!=='public-url'))
    assert.equal(isPubliclyExposable(row,'ledger'),false);
  const eligible=new Set([...social.moments.filter(r=>isPubliclyExposable(r,'social')),...master.records.filter(r=>isPubliclyExposable(r,'ledger'))].map(r=>publicUrl(r.url)));
  for(const locale of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,locale);
    for(const row of restricted){
      const url=publicUrl(row.url);
      if(url&&!eligible.has(url)) assert.ok(!html.includes('href="'+url.replaceAll('&','&amp;')+'"'));
    }
  }
});
test('metric field allowlist excludes unknown, negative, non-finite and string values',()=>{
  assert.deepEqual(allowedMetrics({views:12,likes:0,comments:-1,reach:Infinity,shares:'4',private_note:'fixture',id:8}),{views:12,likes:0});
});

test('atlas eligibility fails closed for omitted layers, ambiguous flags and unreviewed hosts',()=>{
  const row={url:'https://www.youtube.com/watch?v=fxFAUrb1h0M'};
  assert.equal(isPubliclyExposable(row,'social'),true);
  for(const layer of [undefined,null,'Ledger','atlas',''])assert.equal(isPubliclyExposable(row,layer),false);
  for(const flag of [true,'true','false',null,0,1,undefined])assert.equal(isPubliclyExposable({...row,archive_only:flag},'social'),false);
  assert.equal(isPubliclyExposable({...row,source_class:'owner-evidence'},'social'),false);
  assert.equal(isPubliclyExposable({...row,source_class:'public-url',archive_only:false},'ledger'),true);
  for(const url of ['https://localhost/x','https://127.0.0.1/x','https://notion.so/private','https://www.youtube.com.evil.test/x','http://www.youtube.com/x','data:text/plain,x','https://drive.google.com/x'])assert.equal(publicUrl(url),'');
});


test('explicit archive themes link to localized story routes without inventing unknown contexts',()=>{
  assert.deepEqual(contextualRoutes('impact fatherhood'),['journey','influence']);
  assert.deepEqual(contextualRoutes('starton press'),['starton']);
  assert.deepEqual(contextualRoutes('music impact archive'),['media','influence']);
  assert.deepEqual(contextualRoutes('archive analytics'),[]);
  for(const locale of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,locale);
    const prefix=locale==='he'?'/':'/'+locale+'/';
    for(const route of ['journey','starton','media','influence','research','create']){
      assert.ok(html.includes('data-ya-context="'+route+'" href="'+prefix+route+'/"'),locale+' '+route);
    }
  }
});

test('editorial posters link directly to approved original sources and never imply a screenshot',()=>{
  for(const locale of ['he','en','ru','ar']){
    const html=buildAtlas(social,master,locale);
    const posters=[...html.matchAll(/<a class="ya-post-poster[^"]*" href="([^"]+)"[^>]*data-ya-poster>/g)];
    assert.ok(posters.length>20,locale);
    assert.ok(posters.every(p=>publicUrl(p[1].replaceAll('&amp;','&'))));
    assert.match(html,/ya-poster-facebook/);
    assert.match(html,/ya-poster-metrics/);
    assert.match(html,/ya-poster-label/);
    assert.doesNotMatch(html,/<iframe/);
  }
  const fixture=buildAtlas(social,master,'en');
  assert.match(fixture,/Editorial poster · not a screenshot/);
});

test('external publisher scope distinguishes ownership and preserves original-source safety gates',()=>{
 for(const locale of ['he','en','ru','ar']){
  const html=buildAtlas(social,master,locale);
  const block=html.match(/<template data-ya-collection="external">([\s\S]*?)<\/template>/)?.[1];assert.ok(block);
  assert.match(html,/data-ya-scope="external"/);
  assert.match(block,/1236100457341531/);
  assert.match(block,/u0uoy-903061791/);
  assert.doesNotMatch(block,/<iframe/);
  assert.doesNotMatch(block,/\/vepretski7\/videos\/715032976227492/);
  const embeds=[...block.matchAll(/data-ya-play="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(embeds).size,embeds.length);
 }
});

test('ledger relationship labels do not infer ownership for affiliated or associated accounts',()=>{
 assert.equal(ledgerRelationship({relationship:'external host upload'}),'external');
 assert.equal(ledgerRelationship({relationship:'owned Facebook video'}),'owned');
 assert.equal(ledgerRelationship({relationship:'owned/associated dual-account reel'}),'unknown');
 assert.equal(ledgerRelationship({relationship:'associated alternate-account reel'}),'unknown');
});

test('all reviewed Meta edition records are searchable with original sources and StartOn remains separate',async()=>{
 const {metaAtlasRecords}=await import('./meta-edition.mjs');const meta=metaAtlasRecords();
 assert.equal(meta.length,59);assert.equal(meta.filter(r=>r.owned).length,52);assert.equal(meta.filter(r=>r.kind==='affiliated_starton_publication').length,7);
 for(const l of ['he','en','ru','ar']){
  const h=buildAtlas(social,master,l,[],[],meta);
  const block=h.match(/<template data-ya-collection="meta">([\s\S]*?)<\/template>/)?.[1];assert.ok(block);assert.match(h,/data-ya-scope="meta"/);
  for(const r of meta){const encoded=r.url.replace(/&/g,'&amp;');assert.ok(block.includes('href="'+encoded+'"'),r.id)}
  assert.equal((block.match(/<article class="ya-card/g)||[]).length,59);
  assert.doesNotMatch(block,/<iframe|Dg0Fm5YgQN5/);
  const fb=block.split('</article>').find(x=>x.includes('1154023744094032'));assert.match(fb,/StartOn/);
 }
});
