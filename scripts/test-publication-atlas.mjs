
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildAtlas,publicUrl,playerFor,withoutAtlasOriginals} from './publication-atlas-build.mjs';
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
    assert.deepEqual(ids.slice(3,6),expected.map(r=>playerFor(r.url).url));
    assert.equal(new Set(ids).size,ids.length);
    assert.match(featured,/2026-12-04/);
  }
});

test('the three leading original films have locally served source-matched posters',()=>{
  for(const id of ['fxFAUrb1h0M','SOx8DUXFIEw','jRjZjpqAgEw']){
    const player=playerFor('https://www.youtube.com/watch?v='+id);
    assert.equal(player.image,'/assets/recordings/'+id+'.webp');
    assert.ok(fs.statSync(player.image.slice(1)).size>0);
    assert.equal(player.url,'https://www.youtube-nocookie.com/embed/'+id);
  }
});
