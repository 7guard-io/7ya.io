import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {test} from 'node:test';
import {archiveExhibit,archiveTeaser} from './us-archive-exhibit-20261209.mjs';
const ids=['visual-us-archive-18032304761301023','visual-us-archive-17907797633972264','visual-us-archive-18052090372710357'];
for(const locale of ['he','en','ru','ar'])test('Archive '+locale,async()=>{
 const markup=archiveExhibit(locale);
 assert.deepEqual([...markup.matchAll(/data-archive-id="([^"]+)"/g)].map(m=>m[1]),ids);
 assert.doesNotMatch(markup,/18050992384734683|<iframe|<img[^>]+src="https?:/);
 for(const [,file] of markup.matchAll(/(?:src="|, |srcset=")(\/assets\/us-archive-20261209\/[^" ,]+\.webp)/g)){
  const b=await fs.readFile('dist'+file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 }
 const page=await fs.readFile('dist/'+(locale==='he'?'':locale+'/')+'journey/index.html','utf8');
 assert.equal((page.match(/id="us-archive"/g)||[]).length,1);
 assert.ok(page.includes(markup));
 assert.ok(page.indexOf('id="chapter-miami"')<page.indexOf('id="us-archive"'));
 assert.ok(page.indexOf('id="us-archive"')<page.indexOf('id="chapter-police"'));
 const miami=page.slice(page.indexOf('id="chapter-miami"'),page.indexOf('id="chapter-police"'));
 assert.doesNotMatch(miami,/<p class="chapter-gap">/);
 assert.equal((miami.match(/class="chapter-location-note"/g)||[]).length,1);
 const home=await fs.readFile('dist/'+(locale==='he'?'':locale+'/')+'index.html','utf8');
 const teaser=archiveTeaser(locale);
 assert.ok(home.includes(teaser));
 assert.equal((teaser.match(/<img /g)||[]).length,3);
 assert.ok(teaser.includes((locale==='he'?'/':'/'+locale+'/')+'journey/#us-archive'));
 assert.equal((home.match(/data-us-archive-teaser>/g)||[]).length,1);
 for(const route of ['igor-vepretski','museum','history','library']){
  const html=await fs.readFile('dist/'+(locale==='he'?'':locale+'/')+route+'/index.html','utf8');
  assert.ok(html.includes(teaser),route+' missing archive preview');
  assert.equal((html.match(/data-us-archive-teaser>/g)||[]).length,1,route);
  assert.ok(html.includes('data-us-archive-teaser-css'),route+' missing responsive styles');
 }

});
