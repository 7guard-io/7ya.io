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

test('Meta coverage distinguishes exact edition matches from pending rows and invalid links',async()=>{
 const {auditMetaCoverage}=await import('./audit-meta-coverage.mjs');
 const edition={items:[{type:'igReel',id:'Dg2Iab3AIhK',metrics:{views:811,likes:8,comments:2,shares:0,saves:1}}]};
 const row=['20261212105427','18032623964877917','https://www.instagram.com/reel/Dg2Iab3AIhK/','2','8','470','1','0','812'];
 const pending=[...row];pending[2]='https://www.instagram.com/reel/abcdefghijk/';
 const invalid=[...row];invalid[2]='https://instagram.com.evil.example/reel/Dg2Iab3AIhK/';
 const result=auditMetaCoverage(edition,[{connector:'IGRE',rows:[row,row,pending,invalid]}]);
 assert.deepEqual(result.counts.IGRE,{returned:2,matched:1,unmatched:1,duplicates:1,invalid:1});
 assert.deepEqual(result.approvedMetricDrift,[{type:'igReel',id:'Dg2Iab3AIhK',metric:'views',previous:811,observed:812}]);
 assert.equal(result.coverageComplete,false);
 assert.doesNotMatch(JSON.stringify(result),/abcdefghijk/);
});
test('Meta edition shows all present metrics, including zero, without relabeling views as impressions',async()=>{
 const {renderMetaEdition}=await import('./meta-edition.mjs');
 for(const locale of ['he','en','ru','ar']){
  const html=renderMetaEdition(locale,'media');
  const card=html.match(/<article data-social-item="Dg2Iab3AIhK">[\s\S]*?<\/article>/)?.[0];
  assert.ok(card,locale);
  for(const key of ['views','likes','comments','shares','saves'])assert.ok(card.includes('data-meta-metric="'+key+'"'),locale+key);
  assert.ok(!card.includes('data-meta-metric="impressions"'));
 }
});

test('all 41 approved records expose observed reach independently of views and impressions',async()=>{
 const {metaEdition,renderMetaEdition}=await import('./meta-edition.mjs');
 const records=metaEdition();
 assert.equal(records.filter(r=>Number.isSafeInteger(r.reach)&&r.reach>=0).length,41);
 const reel=records.find(r=>r.id==='Dg2Iab3AIhK');
 assert.equal(reel.reach,470);assert.equal(reel.metrics.views,811);
 for(const locale of ['he','en','ru','ar']){
  const html=renderMetaEdition(locale,'media');
  assert.equal((html.match(/data-meta-metric="reach"/g)||[]).length,41);
 }
});
