import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compileImpact} from './impact-library-build.mjs';
import {refreshReviewedInstagram,refreshInstagramEditorial,metaSnapshotDate} from './metricool-meta-refresh-20261214.mjs';
import {viralFront} from './viral-front-20261213.mjs';
const corpus=JSON.parse(fs.readFileSync(new URL('../knowledge/social-corpus-20260918.json',import.meta.url),'utf8'));
const rows=compileImpact([],corpus.moments);
test('three already published owned records receive a dated observation without relabeling plays',()=>{
 const refreshed=rows.map(refreshReviewedInstagram),changed=refreshed.filter(r=>r.asOf===metaSnapshotDate);
 assert.equal(changed.length,3);
 const row=changed.find(r=>r.id==='DgHYVMmgbuz');
 assert.equal(row.metrics.views,16791);assert.equal(row.metrics.shares,1509);assert.equal(row.metrics.plays,undefined);
 assert.equal(row.previousMetricObservation.metrics.plays,16375);
 assert.equal(row.source,'Instagram via Metricool');
 assert.equal(refreshed.length,rows.length);
});
test('unowned, unmatched and newer rows remain untouched',()=>{
 const row=rows.find(r=>r.id==='DgHYVMmgbuz');
 for(const r of [{...row,owner:false},{...row,url:'https://www.instagram.com/reel/unknown/'},{...row,asOf:'2026-12-15'}])assert.equal(refreshReviewedInstagram(r),r);
});
test('all four homepage editions show the same new snapshot and original link',()=>{
 for(const l of ['he','en','ru','ar']){
 const html=viralFront(l),card=html.match(/<a[^>]*data-viral-id="ig-public-DgHYVMmgbuz"[\s\S]*?<\/a>/)?.[0];
 assert.ok(card,l);assert.ok(card.includes(new Intl.NumberFormat(l).format(16791)),l);
 assert.ok(card.includes('2026-12-14')&&card.includes('Instagram via Metricool')&&card.includes('https://www.instagram.com/reel/DgHYVMmgbuz/'),l);
 }
});

test('three new visually reviewed public previews join the existing archive once; family candidate stays out',async()=>{
 const {mergeReviewedMetaMedia}=await import('./metricool-meta-refresh-20261214.mjs');
 const {recoveredMediaPanel}=await import('./impact-library-build.mjs');
 const merged=mergeReviewedMetaMedia(rows),fresh=merged.filter(r=>r.reviewedAt===metaSnapshotDate);
 assert.equal(fresh.length,3);assert.equal(merged.length,rows.length+3);
 assert.equal(mergeReviewedMetaMedia(merged).length,merged.length);
 assert.ok(!merged.some(r=>r.id==='Dflv_QUgLkL'));
 for(const r of fresh){assert.equal(r.media.embed,r.url+'embed/');assert.equal(r.owner,true);assert.match(r.reviewScope,/full playback unverified/)}
 for(const l of ['he','en','ru','ar']){const h=recoveredMediaPanel(fresh,l,Array(28).fill('source'));for(const r of fresh)assert.ok(h.includes(r.url),l);assert.match(h,/data-yi-embed/);assert.doesNotMatch(h,/<iframe/);assert.doesNotMatch(h,/2026-12-08|08\.12\.2026/)}
});

test('public Meta selection keeps StartOn separate and deduplicates by native ID', async () => {
  const {metaEdition,mergeMetaEdition}=await import('./meta-edition.mjs');
  const selected=metaEdition();
  assert.equal(selected.length,41);
  assert.equal(selected.filter(r=>r.platform==='Instagram'&&r.owner).length,36);
  assert.equal(selected.filter(r=>r.publisher==='StartOn · Facebook'&&!r.owner).length,5);
  assert.equal(new Set(selected.map(r=>r.url)).size,41);
  const added=selected.find(r=>r.id==='Dg2Iab3AIhK');
  assert.equal(added.topic,'day');
  assert.deepEqual(added.metrics,{views:811,likes:8,comments:2,shares:0,saves:1});
  assert.ok(!selected.some(r=>r.id==='Dg0Fm5YgQN5'));
  const previous={...selected[0],title:'Existing entry',url:selected[0].url+'/'};
  const merged=mergeMetaEdition([previous]);
  assert.equal(merged.length,41);
  assert.ok(merged.includes(previous));
  assert.deepEqual(mergeMetaEdition(merged),merged);
  for(const r of selected){
    const source=new URL(r.media.embed);
    assert.equal(r.asOf,'2026-12-14');
    if(r.platform==='Facebook')assert.equal(source.searchParams.get('href'),r.url);
    else assert.equal(source.href,r.url+'embed/');
    assert.equal(new URL(r.url).search,'');
    if(r.url.includes('/posts/'))assert.equal(r.metrics.views,undefined);
  }
});

test('all four locales keep the full collection on media and opt-in previews on themed pages',async()=>{
  const {renderMetaEdition,metaEdition}=await import('./meta-edition.mjs');
  for(const l of ['he','en','ru','ar']){
    for(const [route,count] of Object.entries({'':3,media:41,articles:2,starton:2})){
      const html=renderMetaEdition(l,route);
      assert.doesNotMatch(html,/<iframe|https?:\/\/[^" ]*cdn/);
      assert.equal([...html.matchAll(/hidden data-yi-embed=/g)].length,count);
      assert.equal(new Set([...html.matchAll(/data-social-item="([^"]+)"/g)].map(m=>m[1])).size,count);
      if(route==='media')for(const row of metaEdition())assert.ok(html.includes('href="'+row.url+'"'));
      if(route==='')assert.ok(html.includes((l==='he'?'':'/'+l)+'/media/#meta-edition'));
    }
  }
});

test('shared Meta adapter updates exact owned Instagram records without changing publication dates or privacy',async()=>{
 const {refreshMetaSocialMetric,reviewedMetaSocialRecords}=await import('./metricool-meta-refresh-20261214.mjs');
 const rows=corpus.moments.map(refreshMetaSocialMetric);
 const changed=rows.filter((r,i)=>r!==corpus.moments[i]);
 assert.equal(changed.length,3);
 for(const r of changed){const old=corpus.moments.find(x=>x.id===r.id);assert.equal(r.date,old.date);assert.equal(r.metric_as_of,'2026-12-14');assert.equal(r.metrics.plays,undefined);assert.equal(r.owned,true);assert.equal(refreshMetaSocialMetric(r),r);}
 const row=corpus.moments.find(r=>r.id==='ig-public-DgHYVMmgbuz');
 for(const r of [{...row,archive_only:true},{...row,owned:false},{...row,metric_as_of:'2026-12-15'}])assert.equal(refreshMetaSocialMetric(r),r);
 const recovered=reviewedMetaSocialRecords();assert.equal(recovered.length,3);assert.ok(recovered.every(r=>r.archive_only===false&&r.owned===true&&r.metric_as_of==='2026-12-14'));assert.ok(!recovered.some(r=>r.url.includes('Dflv_QUgLkL')));
});

test('canonical Meta JSON catalog is unique, explicit, and shared by all locale views',async()=>{
 const {canonicalMetaRecords,buildMetaPublicCatalog,renderMetaEdition}=await import('./meta-edition.mjs');
 const catalog=buildMetaPublicCatalog();assert.equal(catalog.complete_history,false);assert.equal(catalog.live,false);
 assert.deepEqual(catalog.counts,{records:44,instagram:39,facebook_starton:5,owned:39});
 assert.deepEqual(catalog.records,canonicalMetaRecords());
 assert.equal(new Set(catalog.records.map(r=>r.url)).size,44);
 assert.ok(catalog.records.every(r=>r.metric_as_of&&r.metric_source&&r.archive_only===false));
 assert.ok(catalog.records.filter(r=>r.platform==='Facebook').every(r=>r.owned===false&&r.publisher==='StartOn · Facebook'));
 assert.doesNotMatch(JSON.stringify(catalog),/Dflv_QUgLkL|access_token|private_note|cdn/);
 for(const l of ['he','en','ru','ar'])assert.ok(renderMetaEdition(l,'media').includes('href="/api/meta-public.json"'));
});

test('historical Meta catalog includes 26 separately reviewed records, without invented counters or ownership',async()=>{
 const {canonicalMetaHistoryRecords,canonicalMetaRecords,loadMetaHistoryRecords,buildMetaPublicCatalog}=await import('./meta-edition.mjs');
 const review=JSON.parse(fs.readFileSync(new URL('../knowledge/reviewed-public-media-expansion-20261208.json',import.meta.url),'utf8'));
 const historical=canonicalMetaHistoryRecords(review,corpus);
 assert.equal(historical.length,26);assert.deepEqual(historical,loadMetaHistoryRecords());
 const catalog=buildMetaPublicCatalog(historical);
 assert.deepEqual(catalog.historical_counts,{records:26,instagram:20,facebook_personal:6});
 assert.equal(new Set([...catalog.records,...catalog.historical_records].map(r=>r.url)).size,70);
 assert.equal(catalog.complete_history,false);assert.equal(catalog.live,false);
 assert.ok(historical.every(r=>r.owned===true&&r.evidence_source&&r.archive_only===false));
 assert.equal(historical.filter(r=>r.publisher==='@vepretski.igor').length,3);
 assert.ok(historical.some(r=>r.id==='ig-public-C-Is_PmMEZB'&&r.metrics.plays===1200000&&r.metrics.views===undefined));
 for(const r of historical.filter(r=>r.id.startsWith('meta-history-'))){assert.deepEqual(r.metrics,{});assert.equal(r.metric_as_of,null);}
 const fixture=review.records.find(r=>r.id==='DTCDBnmjCwg');
 for(const bad of [{...fixture,url:'invalid'},{...fixture,archive_only:true},{...fixture,archive_only:'false'},{...fixture,account:'@other'},{...fixture,player:'https://evil.example/'}])assert.equal(canonicalMetaHistoryRecords({records:[bad]},{moments:[]}).length,0);
 const excluded=canonicalMetaHistoryRecords({records:[]},{moments:corpus.moments.map(r=>({...r,archive_only:true}))});
 assert.deepEqual(excluded,[]);
 assert.equal(canonicalMetaRecords().length,44);
});
