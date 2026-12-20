import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { shouldCopyPublicSource } from './public-registry-output.mjs';

const root = process.cwd();
const ledger = JSON.parse(await fs.readFile(path.join(root,'media/wall/ledger.json'),'utf8'));
const approved = ledger.items.filter(item => item.publication_status === 'APPROVED' &&
  ['CLEAR_SELF_ONLY','CLEAR_NO_PERSON'].includes(item.privacy_review) && item.rights_status === 'OWNER_CHANNEL');
const allow = new Set(approved.map(item => path.basename(item.thumbnail_local)));

test('canonical recursive copy excludes review pages, private ledger and held images', async () => {
  const output = await fs.mkdtemp(path.join(os.tmpdir(),'7ya-wall-gate-'));
  try {
    for (const relative of ['media/wall','assets/media-wall']) {
      await fs.mkdir(path.dirname(path.join(output,relative)),{recursive:true});
      await fs.cp(path.join(root,relative),path.join(output,relative),{
        recursive:true, filter:source=>shouldCopyPublicSource(root,source),dereference:false
      });
    }
    assert.deepEqual((await fs.readdir(path.join(output,'media/wall'))).sort(),['ar.html','en.html','index.html','ru.html']);
    assert.deepEqual((await fs.readdir(path.join(output,'assets/media-wall'))).sort(),[...allow].sort());
    for(const item of approved) {
      const bytes = await fs.readFile(path.join(output,'assets/media-wall',path.basename(item.thumbnail_local)));
      assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256_served);
    }
    for(const [file,locale] of [['index.html','he'],['en.html','en'],['ru.html','ru'],['ar.html','ar']]) {
      const html = await fs.readFile(path.join(output,'media/wall',file),'utf8');
      assert.ok(html.includes('<html lang="'+locale+'"'));
      assert.ok(html.includes('<div class="grid">'));
      assert.ok(!html.includes('/styles/a11y-20261218.css'));
      assert.equal([...html.matchAll(/data-publication="APPROVED"/g)].length,approved.length);
      for(const item of ledger.items.filter(item=>!approved.includes(item))) assert.ok(!html.includes(item.video_id));
    }
    console.log('PUBLIC WALL: '+approved.length+' approved images, four locales, no review files or held images');
  } finally { await fs.rm(output,{recursive:true,force:true}); }
});

test('held assets and non-public wall files are denied', () => {
  for(const item of ledger.items.filter(item=>!approved.includes(item))) {
    assert.equal(shouldCopyPublicSource(root,path.join(root,'assets/media-wall',path.basename(item.thumbnail_local))),false);
  }
  for(const file of ['review.html','review-en.html','review-ru.html','review-ar.html','ledger.json','build.py']) {
    assert.equal(shouldCopyPublicSource(root,path.join(root,'media/wall',file)),false);
  }
});
