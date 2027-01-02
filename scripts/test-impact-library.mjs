import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {compileImpact,standout,directPost} from './impact-library-build.mjs';
import {refreshPublishedTikTok,refreshPublicSocialMetric,projectLegacyTikTokCard,snapshotDate} from './metricool-public-refresh-20261206.mjs';
const read=async f=>JSON.parse(await fs.readFile(new URL('../knowledge/'+f,import.meta.url),'utf8'));
const latest=await read('metricool-public-tiktok-snapshot-'+snapshotDate.replaceAll('-','')+'.json');
const countsFor=id=>latest.records.find(r=>r.url.endsWith('/'+id)).metrics;
const dump=await read('impact-public-posts-20261205.json');
const corpus=await read('social-corpus-20260918.json');
const rows=compileImpact(dump.records,corpus.moments);
test('deduplicates by platform post identity and removes trackers',()=>{
 assert.equal(new Set(rows.map(x=>x.platform+':'+x.id)).size,rows.length);
 assert.equal(directPost('https://www.instagram.com/igor.vepretski/'),null);
 assert.equal(directPost('https://www.facebook.com/share/p/123'),null);
 assert.equal(directPost('https://www.youtube.com/watch?v=ZqxzyLiC87k&feature=share')[2],'https://www.youtube.com/watch?v=ZqxzyLiC87k');
 assert.equal(directPost('https://evil.example/watch?v=ZqxzyLiC87k'),null);
 assert.equal(directPost('https://www.tiktok.com/@igor.vepretski/video/7704679704673996053?utm_source=test')[2],'https://www.tiktok.com/@igor.vepretski/video/7704679704673996053');
});
test('preserves dates and source of metric, does not promote profiles or merge metric types',()=>{
 const t=rows.find(r=>r.id==='7704679704673996053');assert.equal(t.metrics.views,90850);assert.equal(t.metrics.shares,1613);
 const ig=rows.find(r=>r.id==='DQMkhhJjA_f');assert.equal(ig.metrics.plays,133300);assert.equal(ig.metrics.views,undefined);
 assert.ok(rows.flatMap(r=>r.metrics?.views??[]).every(n=>n!==213000));
 assert.ok(rows.every(r=>!r.metrics||(r.asOf&&r.source)));
 assert.deepEqual([...new Set(standout(rows).map(r=>r.platform))],['Facebook','Instagram','TikTok','YouTube','LinkedIn']);
});
test('snapshot source coverage is bounded and TikTok totals count posts, not people',()=>{
 const t=rows.filter(r=>r.platform==='TikTok'&&r.source==='TikTok via Metricool');
 assert.equal(t.length,118);assert.equal(t.reduce((n,r)=>n+r.metrics.views,0),289864);
 assert.equal(t.reduce((n,r)=>n+r.metrics.shares,0),2120);
 assert.equal(t.reduce((n,r)=>n+r.metrics.comments,0),1002);
 assert.equal(dump.records.filter(r=>r.platform==='YouTube').length,339);
});

test('Metricool refresh preserves historic source and restricts updates to known public TikTok posts',()=>{
 const refreshed=refreshPublishedTikTok(dump.records);
 assert.equal(refreshed.length,dump.records.length);
 const changed=refreshed.filter((r,i)=>r!==dump.records[i]);
 assert.equal(changed.length,118);
 assert.ok(changed.every(r=>r.platform==='TikTok'&&r.asOf===snapshotDate&&r.source==='TikTok via Metricool'));
 assert.equal(dump.snapshot,'2026-12-05');
 assert.deepEqual(refreshed.find(r=>r.id==='7704679704673996053').metrics,countsFor('7704679704673996053'));
 const rows=compileImpact(refreshed,corpus.moments);
 const t=rows.filter(r=>r.platform==='TikTok'&&r.asOf===snapshotDate&&r.source==='TikTok via Metricool');
 assert.equal(t.length,118);
 for (const key of ['views','likes','comments','shares']) {
   const sum=rows=>rows.reduce((n,r)=>n+r.metrics[key],0);
   assert.equal(sum(t),sum(latest.records));
 }
 const original=dump.records.find(r=>r.id==='7704679704673996053');
 const foreign={...original,url:'https://www.tiktok.com/@other/video/'+original.id};
 const external={...original,owned:false};
 assert.deepEqual(refreshPublishedTikTok([foreign,external]),[foreign,external]);
});

test('same post observation feeds editorial and impact projections without widening visibility',async()=>{
 const extra=await read('verified-public-media-20261204.json');
 const refreshed=refreshPublishedTikTok(dump.records);
 for(const id of ['7704679704673996053','7700106827287022869']){
  const old=extra.records.find(r=>r.url.endsWith('/'+id));
  const next=refreshPublicSocialMetric(old);
  const impact=refreshed.find(r=>r.id===id);
  assert.deepEqual(next.metrics,impact.metrics);
  assert.equal(next.metric_as_of,impact.asOf);
  assert.equal(next.metric_source,impact.source);
  assert.equal(next.url,old.url);
  for(const excluded of [{...old,owned:false},{...old,archive_only:true},{...old,metric_as_of:snapshotDate},{...old,private:true}])assert.equal(refreshPublicSocialMetric(excluded),excluded);
 }
});

test('legacy editorial cards use the dated shared snapshot in four languages',async()=>{
 const url='https://www.tiktok.com/@igor.vepretski/video/7638959410114546965';
 const root=new URL('../',import.meta.url);
 for(const l of ['he','en','ru','ar']){
  for(const route of ['','media']){
   const file=(l==='he'?'':l+'/')+(route?route+'/':'')+'index.html';
   const html=await fs.readFile(new URL(file,root),'utf8');
   const projected=projectLegacyTikTokCard(html,l,route);
   const card=projected.match(new RegExp('<a\\b[^>]*href="'+url+'"[^>]*>[\\s\\S]*?<\\/a>','g')).find(x=>x.includes('<h3>#7YA × HIP-HOP</h3>'));
   assert.match(card,/data-metricool-card/);
   assert.ok(card.includes(new Intl.NumberFormat(l).format(countsFor('7638959410114546965').views)));
   assert.ok(card.includes('Metricool · '+snapshotDate));
   assert.equal(projected.split(url).length,html.split(url).length);
  }
 }
 assert.throws(()=>projectLegacyTikTokCard('<main></main>','he',''),/Expected one/);
});

test('Meta standout collection uses nine distinct dated public posts without profile-level metrics',async()=>{
 const {collectMetaStandouts}=await import('./impact-library-build.mjs');
 const master=await read('master-public-record-20260918.json');
 const items=collectMetaStandouts(rows,master.records);
 assert.equal(items.length,9);
 assert.equal(new Set(items.map(r=>r.platform+':'+r.id)).size,9);
 assert.equal(items.filter(r=>r.platform==='Instagram').length,5);
 assert.equal(items.filter(r=>r.platform==='Facebook').length,4);
 assert.ok(items.every(r=>r.asOf&&r.source&&directPost(r.url)));
 assert.equal(items.find(r=>r.id==='1069464309366360').metrics.views,43000);
 assert.equal(items.find(r=>r.id==='DQMkhhJjA_f').metrics.plays,133300);
 assert.ok(items.every(r=>r.metrics.views!==213000));
});

test('supportive comments are exact documented quotes from original public posts',async()=>{
 const {collectMetaVoices}=await import('./impact-library-build.mjs');
 const voices=collectMetaVoices(corpus.moments);
 assert.equal(voices.length,3);
 assert.equal(voices.flatMap(x=>x.quotes).length,8);
 assert.ok(voices.every(x=>directPost(x.url)));
 assert.throws(()=>collectMetaVoices([]),/Missing documented audience response/);
});

test('cross-media selection includes six documented source groups without duplicate URLs or invented metrics',async()=>{
 const {collectCrossMedia}=await import('./impact-library-build.mjs');
 const master=await read('master-public-record-20260918.json');
 const groups=collectCrossMedia(rows,corpus.moments,master.records);
 assert.deepEqual(groups.map(g=>g.length),[3,3,3,4,5,4]);
 assert.equal(new Set(groups.flat().map(r=>r.url)).size,22);
 assert.ok(['DMG-087','DMG-089','DMG-093'].every(id=>groups[4].some(r=>r.id===id)));
 assert.ok(groups[5].some(r=>r.id==='DMG-020'));
 assert.ok(groups[0].every(r=>r.platform==='TikTok'&&r.metrics.views>0));
 assert.ok(groups[1].every(r=>r.platform==='YouTube'&&r.metrics.views>0));
 assert.ok(groups[2].every(r=>r.platform==='LinkedIn'&&r.asOf&&r.source));
 assert.ok(groups.slice(3).flat().every(r=>!r.metrics&&r.impressions===undefined));
 assert.throws(()=>collectCrossMedia(rows,[],[]),/Missing cross-media source/);
});

test('external echoes preserve distinct publishers and source provenance, not inferred sharing paths',async()=>{
 const {collectEchoGroups}=await import('./impact-library-build.mjs');
 const master=await read('master-public-record-20260918.json');
 const groups=collectEchoGroups(corpus.moments,master.records);
 assert.deepEqual(groups.map(g=>g.length),[4,5,5,2]);
 assert.equal(new Set(groups.flat().map(r=>r.url)).size,16);
 const hatzinor=groups[0].find(r=>r.id==='DMG-035');
 assert.ok(hatzinor?.url.startsWith('https://www.facebook.com/share/'));
 assert.equal(hatzinor.owner,false);
 assert.equal(hatzinor.metrics,undefined);
 const hit=groups[2].find(r=>r.id==='DMG-001');
 assert.equal(hit.metrics.views,5132272);
 assert.equal(hit.owner,false);
 assert.equal(hit.asOf,'2026-08-19');
 assert.ok(groups.flat().every(r=>!r.metrics||r.asOf&&r.source));
 assert.throws(()=>collectEchoGroups([],[]),/Missing external echo/);
});

test('new original quotes and source titles do not leak Hebrew into localized interface',async()=>{
 const {collectMetaVoices,collectCrossMedia,collectEchoGroups,voicesPanel,placesPanel,crossMediaPanel,echoesPanel}=await import('./impact-library-build.mjs');
 const {withoutAtlasOriginals}=await import('./publication-atlas-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const master=await read('master-public-record-20260918.json');
 const projected=projectRegistries(master,corpus);
 const source=projected.social.moments,ledger=projected.master.records;
 const selected=compileImpact(dump.records,source);
 for(const l of ['en','ru','ar']){
  const labels=Array(28).fill('source');
  const markup=voicesPanel(collectMetaVoices(source),l)+placesPanel(l)
    +crossMediaPanel(collectCrossMedia(selected,source,ledger),l,labels,'/'+l+'/')
    +echoesPanel(collectEchoGroups(source,ledger),l,labels);
  assert.match(markup,/<span data-ya-original lang="he" dir="auto">/);
  assert.doesNotMatch(withoutAtlasOriginals(markup).replace(/<[^>]+>/g,' '),/[\u0590-\u05ff]/u,l);
 }
});

test('viral visual selection uses distinct canonical records, dated external attribution and opt-in players',async()=>{
 const {mergeVisualRows,viralSelection,viralPanel,collectEchoGroups,collectMetaStandouts}=await import('./impact-library-build.mjs');
 const master=await read('master-public-record-20260918.json');
 const merged=mergeVisualRows(rows,collectMetaStandouts(rows,master.records),collectEchoGroups(corpus.moments,master.records));
 assert.equal(new Set(merged.map(r=>r.platform+':'+r.id)).size,merged.length);
 const joy=merged.find(r=>r.id==='k9haTADKG3M');
 assert.equal(joy.owner,false);
 assert.equal(joy.metrics.views,5132272);
 assert.equal(joy.asOf,'2026-08-19');
 assert.equal(joy.publisher,'Nawan1');
 assert.ok(merged.filter(r=>r.platform==='YouTube'&&r.media?.poster&&r.media?.embed).length>=330);
 const selected=viralSelection(merged);
 assert.ok(selected.length>=10);
 assert.ok(selected.every(r=>r.metrics&&r.asOf&&r.source));
 for(const l of ['he','en','ru','ar']){
  const html=viralPanel(merged,l,Array(28).fill('source'),l==='he'?'/':'/'+l+'/');
  assert.ok(html.includes('id="viral-first"'));
  assert.match(html,/<header>[\s\S]*?<\/header><div class="yi-grid yi-highlight-stage" data-yi-highlight-stage>/);
  const ownVisual=selected.find(r=>r.owner&&r.media?.poster);
  assert.ok(ownVisual,'expected an owned post with original artwork');
  const firstCard=html.slice(html.indexOf('data-yi-highlight-stage')).match(/<article>[\s\S]*?<\/article>/)?.[0];
  assert.ok(firstCard?.includes(ownVisual.media.poster),'owned visual moment should lead without changing the selection');
  assert.ok(html.includes('influence/#impact-browser'));
  assert.ok(html.includes('data-yi-embed'));
  assert.ok(!html.includes('<iframe'));
  assert.ok(html.includes('https://i.ytimg.com/vi/k9haTADKG3M/hqdefault.jpg'));
 }
});

test('screening album exposes nine distinct recovered public videos with source metadata and same search index',async()=>{
 const {mergeVisualRows,screeningSelection,screeningPanel,collectEchoGroups,collectMetaStandouts}=await import('./impact-library-build.mjs');
 const {withoutAtlasOriginals}=await import('./publication-atlas-build.mjs');
 const master=await read('master-public-record-20260918.json');
 const merged=mergeVisualRows(rows,collectMetaStandouts(rows,master.records),collectEchoGroups(corpus.moments,master.records));
 const selected=screeningSelection(merged);
 assert.equal(selected.length,9);
 assert.equal(new Set(selected.map(r=>r.id)).size,9);
 assert.ok(selected.every(r=>r.owner&&r.date&&r.durationSeconds>0&&r.metrics&&r.asOf&&r.source));
 assert.equal(dump.records.filter(r=>r.metadataAsOf==='2026-12-06'&&r.metadataSource==='YouTube via vidIQ').length,30);
 for(const l of ['he','en','ru','ar']){
  const html=screeningPanel(merged,l,Array(28).fill('source'));
  assert.equal([...html.matchAll(/data-yi-embed=/g)].length,9);
  assert.equal([...html.matchAll(/<img /g)].length,9);
  assert.match(html,/data-impact-year/);assert.match(html,/data-impact-index="\/knowledge\/impact-archive-20261205.json"/);
  assert.doesNotMatch(html,/<iframe/);
  if(l!=='he')assert.doesNotMatch(withoutAtlasOriginals(html).replace(/<[^>]+>/g,' '),/[\u0590-\u05ff]/u);
 }
});

test('reviewed professional discussions and publisher interviews use the existing canonical index',async()=>{
 const {mergeVisualRows,readingPanel,collectEchoGroups,collectMetaStandouts}=await import('./impact-library-build.mjs');
 const {withoutAtlasOriginals}=await import('./publication-atlas-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const master=await read('master-public-record-20260918.json');
 const projection=projectRegistries(master,corpus);
 const selected=compileImpact(dump.records,projection.social.moments);
 const merged=mergeVisualRows(selected,collectMetaStandouts(selected,projection.master.records),collectEchoGroups(projection.social.moments,projection.master.records));
 assert.equal(new Set(merged.map(r=>r.platform+':'+r.id)).size,merged.length);
 const external=merged.find(r=>r.id==='6977884403410563072');
 assert.equal(external.owner,false);
 assert.equal(external.publisher,'Natan Zaretsky');
 assert.equal(external.metrics.comments,126);
 assert.equal(external.metrics.reactions,192);
 assert.equal(external.asOf,'2026-12-06');
 assert.equal(merged.find(r=>r.id==='6966619706682159104').metrics.views,undefined);
 assert.equal(merged.find(r=>r.id==='6966619706682159104').metrics.impressions,undefined);
 for(const l of ['he','en','ru','ar']){
  const html=readingPanel(merged,l,Array(28).fill('source'),l==='he'?'/':'/'+l+'/');
  assert.equal([...html.matchAll(/<article>/g)].length,9);
  assert.equal([...html.matchAll(/<img /g)].length,2);
  assert.match(html,/id="professional-voices"/);
  assert.doesNotMatch(html,/<iframe/);
  if(l!=='he')assert.doesNotMatch(withoutAtlasOriginals(html).replace(/<[^>]+>/g,' '),/[\u0590-\u05ff]/u);
 }
});

test('expanded homepage exposes distinct dated public media, separating external publishers',async()=>{
 const {additionalViralGroups,additionalExternalVideos,mergeVisualRows,viralSelection,viralPanel,collectEchoGroups,collectMetaStandouts}=await import('./impact-library-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const master=await read('master-public-record-20260918.json');
 const projection=projectRegistries(master,corpus);
 const ledger=projection.master.records, source=projection.social.moments;
 const selected=compileImpact(refreshPublishedTikTok(dump.records),source);
 const external=additionalExternalVideos(ledger);
 assert.ok(external.some(r=>r.url.endsWith('1kanO9dQCvU')));
 assert.ok(external.every(r=>r.owner===false&&r.asOf&&r.source));
 assert.deepEqual(additionalExternalVideos(ledger.map(r=>({...r,archive_only:true}))),[]);
 const merged=mergeVisualRows(selected,collectMetaStandouts(selected,ledger),[...collectEchoGroups(source,ledger),external]);
 const groups=additionalViralGroups(merged);
 const all=[...viralSelection(merged),...groups.flat()];
 assert.equal(new Set(all.map(r=>r.platform+':'+r.id)).size,all.length);
 assert.ok(groups.flat().length>=18);
 assert.ok(groups.slice(0,4).flat().every(r=>r.owner===true));
 assert.ok(groups[4].every(r=>r.owner===false));
 assert.ok(all.every(r=>r.asOf&&r.source&&r.metrics&&r.media.embed));
 for(const l of ['he','en','ru','ar']){
  const html=viralPanel(merged,l,Array(28).fill('source'),l==='he'?'/':'/'+l+'/');
  assert.match(html,/id="viral-more"/);
  assert.equal([...html.matchAll(/data-yi-embed=/g)].length,all.length);
  assert.doesNotMatch(html,/<iframe/);
 }
});

test('recovered December 7 public media retains provenance and reaches the homepage selection',async()=>{
 const {mergeVisualRows,viralSelection,viralPanel,collectMetaStandouts,collectEchoGroups}=await import('./impact-library-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const master=await read('master-public-record-20260918.json');
 const projected=projectRegistries(master,corpus);
 const compiled=compileImpact(dump.records,projected.social.moments);
 const ids=['uHDVdXr2zPQ','aujS3Zi37Os','u17wnYVB96o','TwU-ZUez9tQ','zGlti-jlGc0','Ar9G5kirHCA','0O3tpLwJg4Y','vgIdB58f8QA','OlRQXxjvTfA'];
 for(const id of ids){
  const matches=compiled.filter(r=>r.platform==='YouTube'&&r.id===id);
  assert.equal(matches.length,1,id);
  const [r]=matches;
  assert.equal(r.url,'https://www.youtube.com/watch?v='+id);
  assert.equal(r.owner,true);
  assert.ok(Number.isSafeInteger(r.metrics?.views)&&r.metrics.views>0&&r.asOf&&r.source,id);
 }
 const reel=compiled.find(r=>r.platform==='Instagram'&&r.id==='C-Is_PmMEZB');
 assert.ok(reel?.owner&&reel.asOf&&reel.source);
 assert.ok(reel.metrics.plays>0);
 assert.equal(reel.metrics.views,undefined);
 if(reel.asOf==='2026-12-07'){
  assert.equal(reel.metrics.plays,1200000);
  assert.match(reel.source,/rounded counts/i);
 }
 for(const id of ['7016706339124965377','7296848193462394880']){
  const r=compiled.find(r=>r.platform==='LinkedIn'&&r.id===id);
  assert.ok(r?.owner&&r.summary,id);
  assert.equal(r.url,'https://www.linkedin.com/feed/update/urn:li:activity:'+id+'/');
  if(!r.asOf)assert.equal(r.metrics,undefined);
 }
 const merged=mergeVisualRows(compiled,collectMetaStandouts(compiled,projected.master.records),collectEchoGroups(projected.social.moments,projected.master.records));
 assert.equal(new Set(merged.map(r=>r.platform+':'+r.id)).size,merged.length);
 const selected=viralSelection(merged);
 // If future dated public reels overtake this one, don't pin the ranking forever.
 const higher=merged.filter(r=>r.platform==='Instagram'&&r.media?.embed&&r.metrics?.plays>reel.metrics.plays&&r.asOf&&r.source);
 if(higher.length<3){
  assert.ok(selected.some(r=>r.id===reel.id),'recovered reel absent from homepage selection');
  for(const l of ['he','en','ru','ar']){
   const html=viralPanel(merged,l,Array(28).fill('source'),l==='he'?'/':'/'+l+'/');
   assert.ok(html.includes(reel.url),l);
   assert.match(html,/data-yi-embed/);
   assert.doesNotMatch(html,/<iframe/);
  }
 }
});


test('dated interview observations enrich the searchable archive without changing history or ownership',async()=>{
 const {mergeInterviewObservations,withVisualMedia}=await import('./impact-library-build.mjs');
 const evidence=(await read('youtube-interview-observations-20261207.json')).records;
 const before=JSON.stringify(rows);
 const projected=mergeInterviewObservations(rows,evidence);
 assert.equal(JSON.stringify(rows),before);
 assert.equal(new Set(projected.map(r=>r.platform+':'+r.id)).size,projected.length);
 for(const x of evidence){
  const r=projected.find(r=>r.platform==='YouTube'&&r.id===x.id);
  assert.equal(r.owner,x.owned);assert.equal(r.publisher,x.publisher);
  assert.equal(r.date,x.published_at.slice(0,10));
  assert.equal(r.asOf,'2026-12-07');assert.deepEqual(r.metrics,x.metrics);
  assert.ok(r.durationSeconds>3600);
  assert.equal(withVisualMedia(r).media.embed,'https://www.youtube-nocookie.com/embed/'+r.id);
  assert.equal(r.verification,undefined);
 }
 const x=evidence[0];
 assert.deepEqual(mergeInterviewObservations(rows,[{...x,owned:true}]),rows);
 assert.deepEqual(mergeInterviewObservations(rows,[{...x,url:'https://example.com/watch?v='+x.id}]),rows);
 assert.deepEqual(mergeInterviewObservations(rows,[{...x,metric_as_of:'2026-12-08'}]),rows);
 const newer={...projected.find(r=>r.id===x.id),asOf:'2026-12-08',source:'newer observation',metrics:{views:600}};
 const again=mergeInterviewObservations([newer], [x])[0];
 assert.deepEqual(again.metrics,{views:600});assert.equal(again.asOf,'2026-12-08');
});


test('homepage gallery uses the existing full archive, all platform choices and dated filters',async()=>{
 const {homeArchivePanel,withVisualMedia}=await import('./impact-library-build.mjs');
 const {compactHomepage}=await import('./compact-personal-experience.mjs');
 const sample=rows.map(withVisualMedia);
 for(const l of ['he','en','ru','ar']){
  const html=homeArchivePanel(sample,l);
  assert.match(html,/id="home-media-archive"/);
  assert.match(html,/data-impact-index="\/knowledge\/impact-archive-20261205.json"/);
  assert.match(html,/data-impact-details>/);
  assert.doesNotMatch(html,/data-impact-details open/);
  for(const name of ['query','platform','owner','sort','year','results','status','more'])assert.ok(html.includes('data-impact-'+name),name);
  assert.match(html,/<option value="visual">/);
  assert.match(html,/<option value="YouTube">/);
  assert.match(html,/<option value="LinkedIn">/);
  assert.match(html,/pageSize&quot;:18/);
  assert.doesNotMatch(html,/<iframe/);
  const full=compactHomepage('<html><head></head><body><main><section id="home"></section>'+html+'<section id="editorial-opening"></section><section id="media"></section><section id="work"></section><section id="listen"></section></main></body></html>',l);
  const top=full.match(/<main>([\s\S]*?)<\/main>/)[1];
  assert.match(top,/<\/section><section id="home-media-archive"/);
 }
});

test('Metricool date-only freshness is conservative and localized',async()=>{
  const {metricoolStaleAfter,metricoolFreshnessMarkup}=await import('./impact-library-build.mjs');
  const after=Date.parse('2026-12-09T00:00:00Z');
  assert.equal(metricoolStaleAfter('2026-12-06'),after);
  for(const locale of ['he','en','ru','ar']){
    assert.match(metricoolFreshnessMarkup('2026-12-06',locale,after),/ hidden>/);
    assert.doesNotMatch(metricoolFreshnessMarkup('2026-12-06',locale,after+1),/ hidden>/);
  }
  assert.throws(()=>metricoolStaleAfter('2026-02-30'));
  assert.throws(()=>metricoolStaleAfter('unknown'));
});
test('Metricool totals fail closed for missing, invalid or duplicate observations',async()=>{
  const {metricoolSummaryTotals}=await import('./impact-library-build.mjs');
  const sample=Array.from({length:118},(_,i)=>({id:String(i),metrics:{views:1,likes:0,comments:0,shares:0}}));
  assert.deepEqual(metricoolSummaryTotals(sample),{views:118,likes:0,comments:0,shares:0});
  assert.throws(()=>metricoolSummaryTotals(sample.slice(1)));
  assert.throws(()=>metricoolSummaryTotals([sample[1],...sample.slice(1)]));
  for(const bad of [null,undefined,-1,1.5,'0']){
    const broken=[{...sample[0],metrics:{...sample[0].metrics,views:bad}},...sample.slice(1)];
    assert.throws(()=>metricoolSummaryTotals(broken));
  }
});

test('shared conversation projection is Facebook first, sourced, deduplicated and privacy-conscious',async()=>{
 const {conversationLeaders,conversationPanel,mergeVisualRows,collectMetaStandouts,collectEchoGroups}=await import('./impact-library-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const master=await read('master-public-record-20260918.json');
 const p=projectRegistries(master,corpus),source=p.social.moments;
 const base=compileImpact(dump.records,source);
 const merged=mergeVisualRows(base,collectMetaStandouts(base,p.master.records),collectEchoGroups(source,p.master.records));
 const groups=conversationLeaders(merged,source);
 assert.deepEqual(groups.map(g=>g.platform),['Facebook','Instagram','TikTok','YouTube','LinkedIn']);
 const all=groups.flatMap(g=>g.records);
 assert.equal(new Set(all.map(r=>r.platform+':'+r.id)).size,all.length);
 assert.ok(all.every(r=>r.asOf&&r.source&&r.metrics));
 const father=groups[0].records.find(r=>r.publisher==='סטטוסים מצייצים');
 assert.ok(father&&father.owner===false&&father.sourceOnly);
 assert.ok(father.quotes.includes('פוסט מעולה. חזק'));
 for(const r of all)for(const q of r.quotes)assert.ok(source.some(s=>directPost(s.url)?.[1]===r.id&&directPost(s.url)?.[0]===r.platform&&s.audience_reactions?.includes(q)));
 for(const l of ['he','en','ru','ar']){
  const html=conversationPanel(merged,source,l,Array(28).fill('source'),l==='he'?'/':'/'+l+'/');
  assert.ok(html.indexOf('data-conversation-platform="Facebook"')<html.indexOf('data-conversation-platform="Instagram"'));
  assert.doesNotMatch(html,/<iframe/);
  assert.ok(html.includes(father.url));
 }
});

test('conversation ranking ignores undated counts and rejects altered reviewed quotations',async()=>{
 const {conversationLeaders}=await import('./impact-library-build.mjs');
 const base={platform:'Facebook',id:'12345',url:'https://www.facebook.com/example/posts/12345/',owner:true,metrics:{reactions:9000}};
 assert.deepEqual(conversationLeaders([base],[]),[]);
 const bad=corpus.moments.find(r=>r.id==='facebook-fatherhood-statusim');
 assert.throws(()=>conversationLeaders([],[{...bad,audience_reactions:['invented']}]),/Missing reviewed public response/);
});

test('reviewed source recovery joins the existing index without new counters or duplicate identities',async()=>{
 const {mergeRecoveredPublicMedia,recoveredMediaPanel}=await import('./impact-library-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const master=await read('master-public-record-20260918.json');
 const review=await read('reviewed-public-media-expansion-20261208.json');
 const p=projectRegistries(master,corpus);
 const base=compileImpact(dump.records,p.social.moments);
 const result=mergeRecoveredPublicMedia(base,review.records,p.master.records);
 assert.equal(new Set(result.map(r=>r.platform+':'+r.id)).size,result.length);
 assert.equal(result.filter(r=>r.platform==='Facebook'&&r.recovery==='reviewed-media').length,4);
 assert.ok(result.filter(r=>r.recovery==='indexed-source').length>=12);
 for(const r of result){const old=base.find(x=>x.platform===r.platform&&x.id===r.id);assert.deepEqual(r.metrics,old?.metrics);}
 assert.ok(result.find(r=>r.id==='894091596665017').sourceOnly);
 assert.equal(result.find(r=>r.id==='894091596665017').media,undefined);
 const fb=review.records.find(r=>r.platform==='Facebook');
 assert.equal(mergeRecoveredPublicMedia([],[{...fb,player:'https://evil.example/'}],[]).length,0);
 for(const l of ['he','en','ru','ar']){
  const html=recoveredMediaPanel(result,l,Array(28).fill('source'));
  assert.ok(html.indexOf('data-recovery-platform="Facebook"')<html.indexOf('data-recovery-platform="Instagram"'));
  assert.ok(html.includes('data-yi-embed'));
  assert.doesNotMatch(html,/<iframe/);
  assert.ok(html.includes(fb.url));
 }
});


test('discussion archive includes every eligible dated positive comment count once, excluding highlights',async()=>{
 const {discussionArchive,discussionArchivePanel,conversationLeaders,mergeVisualRows,collectMetaStandouts,collectEchoGroups}=await import('./impact-library-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const p=projectRegistries(await read('master-public-record-20260918.json'),corpus);
 const base=compileImpact(dump.records,p.social.moments);
 const rows=mergeVisualRows(base,collectMetaStandouts(base,p.master.records),collectEchoGroups(p.social.moments,p.master.records));
 const leaders=conversationLeaders(rows,p.social.moments).flatMap(g=>g.records);
 const key=r=>r.platform+':'+r.id;
 const excluded=new Set(leaders.map(key));
 const expected=rows.filter(r=>['Facebook','Instagram','TikTok','YouTube','LinkedIn'].includes(r.platform)&&directPost(r.url)?.[0]===r.platform&&directPost(r.url)?.[1]===r.id&&r.asOf&&r.source&&Number.isSafeInteger(r.metrics?.comments)&&r.metrics.comments>0&&!excluded.has(key(r)));
 const groups=discussionArchive([...rows,...rows],leaders),actual=groups.flatMap(g=>g.records);
 assert.ok(actual.length>0);
 assert.deepEqual(actual.map(key).sort(),[...new Set(expected.map(key))].sort());
 for(const l of ['he','en','ru','ar']){
  const html=discussionArchivePanel(rows,p.social.moments,l,Array(28).fill('source'));
  assert.ok(html.includes('id="discussion-archive"'));
  const separatelyShown=new Set(['7016706339124965377','7077193146585014272','7095095389808148480']);
  const remaining=actual.filter(r=>r.platform!=='LinkedIn'||!separatelyShown.has(r.id));
  assert.equal((html.match(/<article>/g)||[]).length,remaining.length);
  for(const id of separatelyShown)assert.ok(!html.includes('urn:li:activity:'+id+'/'),'Do not duplicate the career conversation');
  assert.doesNotMatch(html,/<iframe/);
 }
});

test('external publisher gallery uses exact source embeds and preserves unavailable players',async()=>{
 const {externalPublisherPanel}=await import('./impact-library-build.mjs');
 const ledger=(await read('master-public-record-20260918.json')).records;
 for(const l of ['he','en','ru','ar']){
  const html=externalPublisherPanel(corpus.moments,ledger,l,Array(28).fill('source'));
  assert.equal((html.match(/data-yi-embed=/g)||[]).length,14);
  for(const id of ['1001988224363397','731638290351809','751802867623766','DNh3rQfsVMJ'])assert.ok(html.includes(id),id);
  for(const id of ['O3v309CA4ao','FyWSwDXX47A','mXAGZawQUPM','DHxxrglp1Gk','Q768zYsm7Cg','ASlpxqylMSg','fZklLCu7jKc']){assert.ok(html.includes('data-host-interview="'+id+'"'));assert.ok(html.includes('https://www.youtube-nocookie.com/embed/'+id));assert.ok(html.includes('https://www.youtube.com/watch?v='+id));} assert.ok(!html.includes('data-host-interview="U2d_hulZAC0"'));
  assert.ok(html.includes('1236100457341531'));
  assert.ok(html.includes('CsnfS5WoSw8'));
  assert.ok(html.includes('10153274636619662'));
  assert.ok(!html.includes('pfbid02FW4Q9ZWvN8K1Q6vpSy9ndnDiXPYgRbEs59JC2XANo2dSnhufQJbxRVWoXzdkcfa9l'));
  assert.ok(!html.includes('plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fhazinor'));
 }
});

test('catalog recovery publishes only reviewed public native IDs with no invented dates or counters',async()=>{const {mergeRecoveredPublicMedia,recoveredMediaPanel}=await import('./impact-library-build.mjs');const {records}=await read('reviewed-public-catalog-recovery-20261214.json');assert.equal(records.length,8);const rows=mergeRecoveredPublicMedia([],records,[]);assert.equal(rows.length,8);assert.equal(new Set(rows.map(x=>x.id)).size,8);for(const row of rows){assert.equal(row.reviewedAt,'2026-12-14');assert.equal(row.date,null);assert.equal(row.metrics,undefined);assert.equal(row.media.embed,row.url+'embed/');assert.equal(row.owner,true);}for(const l of ['he','en','ru','ar']){const html=recoveredMediaPanel(rows,l,Array(28).fill('source'));for(const row of rows)assert.ok(html.includes(row.url));assert.doesNotMatch(html,/drive\.google\.com/);}});

test('bulk TikTok source index deduplicates, preserves reviewed rows and never attaches media or invented counters',async()=>{const {mergeTikTokPublicIndex}=await import('./impact-library-build.mjs');const {records}=await read('tiktok-public-index-20261214.json');assert.ok(records.length>500);const original={platform:'TikTok',id:records[0].id,url:records[0].url,title:'existing',metrics:{views:42}};const rows=mergeTikTokPublicIndex([original],[...records,records[0],{...records[1],id:'invalid'}]);assert.equal(rows.length,records.length);assert.deepEqual(rows[0],original);for(const r of rows.slice(1)){assert.equal(r.sourceOnly,true);assert.equal(r.discovery,'public-profile-index');assert.equal(r.media,undefined);assert.equal(r.metrics,undefined);assert.equal(r.owner,true);assert.match(r.url,/^https:\/\/www\.tiktok\.com\/@igor\.vepretski\/video\/\d+$/);}});


test('Facebook source-only recovery preserves exact reviewed URLs and existing rows without invented media or metrics',async()=>{const {mergeFacebookPublicIndex,facebookPublicSources}=await import('./impact-library-build.mjs');const {records}=await read('facebook-public-index-20261215.json');assert.equal(records.length,9);const old={platform:'Facebook',id:records[0].id,url:records[0].url,title:'existing',owner:true,metrics:{views:42}};const rows=mergeFacebookPublicIndex([old],[...records,records[1],{...records[1],id:'999999999'},{...records[2],sourceOnly:false}]);assert.equal(rows.length,9);assert.deepEqual(rows[0],old);for(const row of rows.slice(1)){assert.equal(row.sourceOnly,true);assert.equal(row.owner,true);assert.equal(row.media,undefined);assert.equal(row.metrics,undefined);assert.equal(row.indexedAt,'2026-12-15');assert.ok(records.some(r=>r.id===row.id&&r.url===row.url));}assert.equal(facebookPublicSources(rows,[]).length,9);assert.equal(mergeFacebookPublicIndex([],[{...records[0],url:'https://evil.example/reel/'+records[0].id+'/'}]).length,0);});


test('approved Meta poster join is exact, hash checked, non-destructive and excludes source-only records',async()=>{
 const {joinApprovedMetaPosters}=await import('./impact-library-build.mjs');
 const {createHash}=await import('node:crypto');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const out=await fs.mkdtemp(join(tmpdir(),'7ya-meta-artwork-'));
 try{
  const dir=join(out,'assets','meta-original-20261211');
  await fs.mkdir(dir,{recursive:true});
  const bytes=Buffer.from('reviewed fixture');
  await fs.writeFile(join(dir,'meta-vis-00001.webp'),bytes);
  const url='https://www.instagram.com/reel/Fixture123/';
  const entry={source:url,src:'/assets/meta-original-20261211/meta-vis-00001.webp',rights:'external-citation',representation:'original-publication-poster',sha256:createHash('sha256').update(bytes).digest('hex')};
  const row={id:'Fixture123',platform:'Instagram',url,owner:true,metrics:{views:123},asOf:'2026-12-15',media:{embed:url+'embed/'}};
  const [merged]=await joinApprovedMetaPosters([row],{records:[entry]},out);
  assert.equal(merged.media.poster,entry.src);
  assert.equal(merged.media.posterSource,url);
  assert.equal(merged.media.posterRepresentation,'original-publication-poster');
  assert.deepEqual(merged.metrics,row.metrics);
  assert.equal(merged.media.embed,row.media.embed);
  assert.deepEqual(await joinApprovedMetaPosters([merged],{records:[entry]},out),[merged]);
  for(const excluded of [{...row,sourceOnly:true},{...row,private:true},{...row,archive_only:true},{...row,id:'wrong'},{...row,url:url.replace('/reel/','/p/')}])
    assert.deepEqual(await joinApprovedMetaPosters([excluded],{records:[entry]},out),[excluded]);
  for(const bad of [{...entry,rights:'private'},{...entry,sha256:'0'.repeat(64)},{...entry,representation:'video'},{...entry,src:'/assets/../private.webp'}])
    assert.deepEqual(await joinApprovedMetaPosters([row],{records:[bad]},out),[row]);
 }finally{await fs.rm(out,{recursive:true,force:true});}
});

test('professional conversation preserves three canonical original discussions and honest dated counts in four locales',async()=>{
 const {careerConversationPanel}=await import('./impact-library-build.mjs');
 const {projectRegistries}=await import('./public-registry-output.mjs');
 const source=projectRegistries(await read('master-public-record-20260918.json'),corpus).social.moments;
 const ids=['7016706339124965377','7077193146585014272','7095095389808148480'];
 for(const l of ['he','en','ru','ar']){
  const h=careerConversationPanel(source,l);
  assert.equal((h.match(/data-career-conversation=/g)||[]).length,3);
  assert.equal((h.match(/<blockquote lang="he" dir="rtl">/g)||[]).length,8);
  assert.equal((h.match(/<time datetime="2027-01-02">/g)||[]).length,2);
  for(const id of ids)assert.equal(h.split('https://www.linkedin.com/feed/update/urn:li:activity:'+id+'/').length-1,1);
  assert.doesNotMatch(h,/Sharon Melzer|Lior Bash|Racheli Shtraicher|@gmail|drive\.google/i);
  const stale=h.match(/data-career-conversation="7077193146585014272"[\s\S]*?<\/article>/)[0];
  assert.doesNotMatch(stale,/<time datetime=|<strong>22<\/strong>/);
 }
 assert.throws(()=>careerConversationPanel(source.filter(r=>r.id!=='li-public-7095095389808148480'),'he'),/source identity/);
});
