
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildAtlas,publicUrl,playerFor} from './publication-atlas-build.mjs';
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
