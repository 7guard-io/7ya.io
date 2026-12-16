import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {eligible,missingRecords,render,installContextMedia,routes} from './context-media-20261216.mjs';
const sample={id:'roots',rights:'owned',representation:'original-photo',src:'/assets/a.webp',source:'https://7ya.io/assets/a.webp',sha256:createHash('sha256').update('test').digest('hex'),width:10,height:20,caption_he:'מקור',caption_en:'Source',caption_ru:'Источник',caption_ar:'مصدر'};
test('all mapped routes use explicit catalog IDs',()=>{assert.equal(Object.keys(routes).length,13);assert.ok(routes.starton.includes('yt-cRdXv2txHwA'))});
test('valid source-bound record',()=>assert.equal(eligible(sample),true));
test('unsafe path or unapproved rights or absent language withheld',()=>{
 for(const r of [{...sample,src:'/assets/../private.webp'},{...sample,rights:'private'},{...sample,caption_ar:''},{...sample,source:'https://example.com/a'},{...sample,sha256:null}])assert.equal(eligible(r),false);
});
test('already displayed or duplicate asset is not repeated',()=>{
 assert.deepEqual(missingRecords('<img src="/assets/a.webp">',['roots'],[sample]),[]);
 assert.equal(missingRecords('', ['roots','roots'],[sample]).length,1);
});
test('four localized renderings contain original source, alt and no invented metrics',()=>{
 for(const l of ['he','en','ru','ar']){
 const html=render(l,[sample]);assert.ok(html.includes(sample.source));assert.ok(html.includes(sample['caption_'+l]));assert.ok(!html.includes('views'));
 }assert.equal(render('he',[]),'');
});
test('installer hashes assets, does not duplicate on second run, excludes wrong hash',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'7ya-context-media-'));
 try{
  const out=path.join(root,'out');await fs.mkdir(path.join(root,'data'));await fs.mkdir(path.join(out,'assets'),{recursive:true});
  await fs.writeFile(path.join(root,'data','public-media.json'),JSON.stringify({records:[sample,{...sample,id:'channel13-interview',src:'/assets/b.webp'}]}));
  await fs.writeFile(path.join(out,'assets','a.webp'),'test');await fs.writeFile(path.join(out,'assets','b.webp'),'mismatch');
  const p=path.join(out,'index.html');await fs.writeFile(p,'<html><head></head><body><main>Story</main></body></html>');
  await installContextMedia(out,root);const first=await fs.readFile(p,'utf8');
  assert.ok(first.includes('data-context-media-id="roots"'));assert.ok(!first.includes('data-context-media-id="channel13-interview"'));
  await installContextMedia(out,root);assert.equal(await fs.readFile(p,'utf8'),first);
 }finally{await fs.rm(root,{recursive:true,force:true})}
});
