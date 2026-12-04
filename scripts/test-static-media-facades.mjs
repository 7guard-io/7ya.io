import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { installStaticMediaFacades } from './static-media-facades.mjs';

test('localized media facades use matching local poster and retain direct source', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), '7ya-facades-'));
  try {
    for (const dir of ['recordings','personal-moments-20261204']) {
      await fs.mkdir(path.join(root,'assets',dir),{recursive:true});
    }
    for (const asset of ['personal-moments-20261204/fxFAUrb1h0M.webp','personal-moments-20261204/jRjZjpqAgEw.webp','recordings/jRjZjpqAgEw.jpg','recordings/jRjZjpqAgEw.webp']) {
      await fs.writeFile(path.join(root,'assets',asset),'fixture');
    }
    const pages=[];
    for (const locale of ['','en','ru','ar']) {
      for (const route of ['','media','library','influence']) {
        const dir=path.join(root,locale,route);
        await fs.mkdir(dir,{recursive:true});
        const file=path.join(dir,'index.html');
        await fs.writeFile(file,'<html><head></head><body>'+['fxFAUrb1h0M','jRjZjpqAgEw','kS2CRiqRaXo'].map(id=>'<iframe src="https://www.youtube-nocookie.com/embed/'+id+'" title="Video"></iframe>').join('')+'</body></html>');
        pages.push(file);
      }
    }
    await installStaticMediaFacades(root);
    for (const file of pages) {
      const html=await fs.readFile(file,'utf8');
      assert.ok(html.includes('src="/assets/personal-moments-20261204/fxFAUrb1h0M.webp"'));
      assert.ok(html.includes('src="/assets/recordings/jRjZjpqAgEw.webp"'));
      assert.ok(!html.includes('src="/assets/recordings/jRjZjpqAgEw.jpg"'));
      assert.ok(html.includes('https://www.youtube.com/watch?v=kS2CRiqRaXo'));
      assert.equal((html.match(/<img /g)||[]).length,2);
      assert.ok(!html.includes('<iframe'));
      assert.equal((html.match(/data-seven-play /g)||[]).length,3);
    }
  } finally { await fs.rm(root,{recursive:true,force:true}); }
});
