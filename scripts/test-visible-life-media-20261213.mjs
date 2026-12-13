import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { installLifeMediaRoute } from './life-media-route-20261213.mjs';

test('documentary media is outside the collapsed archive in all four languages', async () => {
  const cwd = process.cwd();
  const root = await fs.mkdtemp(path.join(os.tmpdir(), '7ya-visible-media-'));
  const output = path.join(root, 'dist');
  try {
    for (const dir of ['styles','scripts','data','dist/styles','dist/assets','dist/assets/recordings','dist/knowledge','dist/en','dist/ru','dist/ar']) await fs.mkdir(path.join(root,dir), {recursive:true});
    await fs.copyFile(path.join(cwd,'styles/life-media-route-20261213.css'),path.join(root,'styles/life-media-route-20261213.css'));
    await fs.copyFile(path.join(cwd,'scripts/life-media-archive-20261213.js'),path.join(root,'scripts/life-media-archive-20261213.js'));
    const item = {id:'fixture-public',src:'/assets/public.webp',rights:'owned',kind:'photo',caption_en:'Public fixture',sha256:'fixture-hash'};
    await fs.writeFile(path.join(root,'data/public-media.json'),JSON.stringify({records:[
      item,
      {...item,id:'fixture-duplicate',src:'/assets/duplicate.webp'},
      {...item,id:'fixture-private',src:'/assets/private.webp',rights:'private',sha256:'private'},
      {...item,id:'fixture-missing',src:'/assets/missing.webp',sha256:'missing'}
    ]}));
    for (const name of ['public','duplicate','private']) await fs.writeFile(path.join(output,'assets',name+'.webp'),'fixture');
    for (const locale of ['','en','ru','ar']) {
      await fs.writeFile(path.join(output,locale,'index.html'),'<html><head></head><body><main><details class="home-deep-archive"><summary>Archive</summary><section class="story" id="story"></section></details></main></body></html>');
    }
    await fs.writeFile(path.join(output,'assets/recordings/Fixture001A.webp'),'fixture');
    await fs.writeFile(path.join(output,'assets/recordings/Fixture001B.webp'),'fixture');
    await fs.writeFile(path.join(output,'knowledge/master-public-record-20260918.json'),JSON.stringify({records:[
      {title:'Original recording fixture',url:'https://www.youtube.com/watch?v=Fixture001A',political:false},
      {title:'Duplicate recording fixture',url:'https://youtu.be/Fixture001A',political:false},
      {title:'Excluded recording fixture',url:'https://www.youtube.com/watch?v=Fixture001B',political:true},
      {title:'Missing poster fixture',url:'https://www.youtube.com/watch?v=Fixture001C',political:false}
    ]}));
    process.chdir(root);
    await installLifeMediaRoute(output);
    await installLifeMediaRoute(output);
    for (const locale of ['','en','ru','ar']) {
      const html = await fs.readFile(path.join(output,locale,'index.html'),'utf8');
      const route = html.indexOf('data-life-media-route id=');
      const archive = html.indexOf('<details class="home-deep-archive"');
      assert.ok(route >= 0 && route < archive, 'visible route must precede details: '+locale);
      assert.equal((html.match(/data-life-media-route id=/g)||[]).length,1);
      assert.match(html,/data-archive-id="fixture-public"/);
      assert.doesNotMatch(html,/data-archive-id="fixture-(duplicate|private|missing)"/);
      assert.match(html,/Original recording fixture/);
      assert.doesNotMatch(html,/Duplicate recording fixture|Excluded recording fixture|Missing poster fixture/);
      assert.match(html,/life-media-archive-20261213\.js\?v=3/);
    }
  } finally {
    process.chdir(cwd);
    await fs.rm(root,{recursive:true,force:true});
  }
});
