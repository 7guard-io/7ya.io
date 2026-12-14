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
