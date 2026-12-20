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
  assert.equal(selected.length,59);
  assert.equal(selected.filter(r=>r.platform==='Instagram'&&r.owner).length,52);
  assert.equal(selected.filter(r=>r.publisher==='StartOn · Facebook'&&!r.owner).length,7);
  assert.equal(new Set(selected.map(r=>r.url)).size,59);
  const added=selected.find(r=>r.id==='Dg2Iab3AIhK');
  assert.equal(added.topic,'day');
  assert.deepEqual(added.metrics,{views:811,likes:8,comments:2,shares:0,saves:1});
  assert.ok(!selected.some(r=>r.id==='Dg0Fm5YgQN5'));
  const previous={...selected[0],title:'Existing entry',url:selected[0].url+'/'};
  const merged=mergeMetaEdition([previous]);
  assert.equal(merged.length,59);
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
    for(const [route,count] of Object.entries({'':6,media:62,articles:2,starton:4})){
      const html=renderMetaEdition(l,route);
      assert.doesNotMatch(html,/<iframe|https?:\/\/[^" ]*cdn/);
      assert.equal([...html.matchAll(/hidden data-yi-embed=/g)].length,count);
      assert.equal(new Set([...html.matchAll(/data-social-item="([^"]+)"/g)].map(m=>m[1])).size,count);
      if(route==='media'){assert.match(html,/data-me-finder/);assert.match(html,/data-me-query/);assert.match(html,/data-me-platform-filter/);const {canonicalMetaRecords}=await import('./meta-edition.mjs');for(const row of canonicalMetaRecords())assert.ok(html.includes('href="'+row.url+'"'),row.url);}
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
 assert.deepEqual(catalog.counts,{records:62,instagram:55,facebook_starton:7,owned:55});
 assert.deepEqual(catalog.records,canonicalMetaRecords());
 assert.equal(new Set(catalog.records.map(r=>r.url)).size,62);
 assert.ok(catalog.records.every(r=>r.metric_as_of&&r.metric_source&&r.archive_only===false));
 assert.ok(catalog.records.filter(r=>r.platform==='Facebook').every(r=>r.owned===false&&r.publisher==='StartOn · Facebook'));
 assert.doesNotMatch(JSON.stringify(catalog),/Dflv_QUgLkL|access_token|private_note|cdn/);
 for(const l of ['he','en','ru','ar']){const html=renderMetaEdition(l,'media');assert.ok(!html.includes('href="/api/meta-public.json"'),'Raw API must not be a visitor-facing link');assert.ok(html.includes('data-social-item="Dgf3j3dgFRp"'));assert.ok(html.includes('legacy-dfine-studio-conversation.webp'),'Approved contextual archive cover must be available outside hero cards');}
});
test('six additional public dance reel previews retain exact source dates and dated Metricool observations',async()=>{const {canonicalMetaRecords,renderMetaEdition}=await import('./meta-edition.mjs');const rows=canonicalMetaRecords();for(const expected of [{"id":"DgCSkaOA4Mq","type":"igReel","topic":"dance","date":"2026-11-22","titles":["ריל תנועה עם מוזיקה רוסית","Dance reel with Russian music","Танцевальный ролик под русскую музыку","مقطع رقص مع موسيقى روسية"],"metrics":{"views":325,"likes":2,"comments":0,"shares":0,"saves":0}},{"id":"DfiZVbHgrEZ","type":"igReel","topic":"dance","date":"2026-11-09","titles":["ריקוד לילי עם She Lit","Night dance to She Lit","Ночной танец под She Lit","رقص ليلي على She Lit"],"metrics":{"views":486,"likes":3,"comments":2,"shares":1,"saves":0}},{"id":"Dff2BdZALUe","type":"igReel","topic":"dance","date":"2026-11-08","titles":["ריקוד עם 1942 Flows","Dance to 1942 Flows","Танец под 1942 Flows","رقص على 1942 Flows"],"metrics":{"views":430,"likes":3,"comments":0,"shares":0,"saves":0}},{"id":"DfcuF9ZgRUp","type":"igReel","topic":"dance","date":"2026-11-07","titles":["ריל מוזיקה בלילה","Nighttime music reel","Музыкальный ролик ночью","مقطع موسيقي ليلي"],"metrics":{"views":510,"likes":2,"comments":0,"shares":1,"saves":0}},{"id":"DfO0CF6gvqj","type":"igReel","topic":"dance","date":"2026-11-02","titles":["ריקוד עם STREET","Dance to STREET","Танец под STREET","رقص على STREET"],"metrics":{"views":448,"likes":1,"comments":0,"shares":0,"saves":0}},{"id":"DfZteNqAR1n","type":"igReel","topic":"dance","date":"2026-11-06","titles":["ריל תנועה עם Worship","Dance reel to Worship","Танцевальный ролик под Worship","مقطع رقص على Worship"],"metrics":{"views":816,"likes":2,"comments":0,"shares":5,"saves":0}}]){const row=rows.find(r=>r.url==='https://www.instagram.com/reel/'+expected.id+'/');assert.ok(row,expected.id);assert.deepEqual(row.metrics,expected.metrics);assert.equal(row.date,expected.date);for(const locale of ['he','en','ru','ar'])assert.ok(renderMetaEdition(locale,'media').includes(row.url));}});

test('ten further reviewed public previews retain dates, metrics and four-language catalog presence',async()=>{const {canonicalMetaRecords,renderMetaEdition}=await import('./meta-edition.mjs');const rows=canonicalMetaRecords();for(const expected of [{"id":"De30RRWgssv","type":"igReel","topic":"civic","date":"2026-10-24","titles":["קטע דיבור על אידיאולוגיה","Spoken clip on ideology","Высказывание об идеологии","مقطع حديث عن الأيديولوجيا"],"metrics":{"views":1863,"likes":27,"comments":20,"shares":15,"saves":2}},{"id":"DfmpPK_AJCW","type":"igReel","topic":"dance","date":"2026-11-11","titles":["ריל עם Yaad","Reel to Yaad","Ролик под Yaad","مقطع على Yaad"],"metrics":{"views":690,"likes":2,"comments":0,"shares":4,"saves":0}},{"id":"DfQMcHYAMH-","type":"igReel","topic":"day","date":"2026-11-02","titles":["קטע דיבור ברכב","Spoken clip in a vehicle","Разговорный ролик в автомобиле","مقطع حديث في السيارة"],"metrics":{"views":562,"likes":3,"comments":3,"shares":2,"saves":0}},{"id":"DeqqNuYgLsQ","type":"igReel","topic":"dance","date":"2026-10-19","titles":["ריל עם OOOUUU","Reel to OOOUUU","Ролик под OOOUUU","مقطع على OOOUUU"],"metrics":{"views":321,"likes":2,"comments":0,"shares":0,"saves":0}},{"id":"De6-167AwKk","type":"igReel","topic":"dance","date":"2026-10-25","titles":["ריל עם Stay Put","Reel to Stay Put","Ролик под Stay Put","مقطع على Stay Put"],"metrics":{"views":313,"likes":2,"comments":0,"shares":0,"saves":0}},{"id":"DezUjM5gGs0","type":"igReel","topic":"dance","date":"2026-10-22","titles":["ריל עם Servin","Reel to Servin","Ролик под Servin","مقطع على Servin"],"metrics":{"views":313,"likes":2,"comments":0,"shares":0,"saves":0}},{"id":"De83iAzAcj4","type":"igReel","topic":"dance","date":"2026-10-26","titles":["ריקוד בחוץ","Outdoor dance reel","Танец на улице","رقص في الهواء الطلق"],"metrics":{"views":307,"likes":2,"comments":0,"shares":1,"saves":0}},{"id":"DecAld4A56Q","type":"igReel","topic":"dance","date":"2026-10-13","titles":["ריקוד עם Turn Me On","Dance to Turn Me On","Танец под Turn Me On","رقص على Turn Me On"],"metrics":{"views":305,"likes":2,"comments":0,"shares":0,"saves":0}},{"id":"Df9PyhwgTAu","type":"igReel","topic":"dance","date":"2026-11-20","titles":["ריל עם Highway","Reel to Highway","Ролик под Highway","مقطع على Highway"],"metrics":{"views":290,"likes":1,"comments":0,"shares":0,"saves":0}},{"id":"De3hEU7gHXn","type":"igReel","topic":"dance","date":"2026-10-24","titles":["ריל עם BLACK POOL","Reel to BLACK POOL","Ролик под BLACK POOL","مقطع على BLACK POOL"],"metrics":{"views":431,"likes":0,"comments":0,"shares":1,"saves":1}}]){const row=rows.find(r=>r.url==='https://www.instagram.com/reel/'+expected.id+'/');assert.ok(row,expected.id);assert.deepEqual(row.metrics,expected.metrics);assert.equal(row.date,expected.date);for(const l of ['he','en','ru','ar'])assert.ok(renderMetaEdition(l,'media').includes(row.url));}});


test('2026-12-15 observations preserve the previous snapshot and exclude unknown or unowned URLs',async()=>{
 const {canonicalMetaRecords,latestMetaObservation,renderMetaEdition}=await import('./meta-edition.mjs');
 const records=canonicalMetaRecords(), refreshed=records.filter(r=>r.latest_observation);
 assert.equal(refreshed.length,55);
 assert.ok(refreshed.every(r=>r.platform==='Instagram'&&r.owned===true&&r.latest_observation.as_of==='2026-12-15'&&r.metric_as_of==='2026-12-14'));
 const url='https://www.instagram.com/reel/Dg2Iab3AIhK/';
 const row=records.find(r=>r.url===url);
 assert.equal(row.metrics.views,811);assert.equal(row.latest_observation.metrics.views,846);assert.equal(row.latest_observation.reach,493);
 assert.equal(latestMetaObservation(url,'Instagram',false),null);
 assert.equal(latestMetaObservation(url,'Facebook',true),null);
 assert.equal(latestMetaObservation('https://www.instagram.com/reel/Dflv_QUgLkL/','Instagram',true),null);
 for(const l of ['he','en','ru','ar']){const html=renderMetaEdition(l,'media');assert.match(html,/2026-12-15/);assert.ok(html.includes(url));assert.ok(html.includes(new Intl.NumberFormat(l).format(846)));}
});


test('Meta homepage highlights are distinct approved owned Instagram posts and use separately selected counters',async()=>{
 const {visitorMetaEdition,selectMetaResponseHighlights,renderMetaEdition}=await import('./meta-edition.mjs');
 const items=visitorMetaEdition(),picks=selectMetaResponseHighlights(items,['1154023744094032','Dgf3j3dgFRp','1150659071097166']);
 assert.equal(picks.length,3);
 assert.equal(new Set(picks.map(p=>p.row.id)).size,3);
 assert.deepEqual(picks.map(p=>p.key),['shares','likes','views']);
 assert.ok(picks.every(p=>p.row.platform==='Instagram'&&p.row.owner===true));
 for(const l of ['he','en','ru','ar']){
  const html=renderMetaEdition(l,'');
  assert.equal((html.match(/data-me-highlight=/g)||[]).length,3);
  assert.equal((html.match(/data-me-engagement/g)||[]).length,6);
  for(const {row} of picks)assert.ok(html.includes(row.url));
  assert.equal((renderMetaEdition(l,'media').match(/data-me-engagement/g)||[]).length,62);
 }
});
