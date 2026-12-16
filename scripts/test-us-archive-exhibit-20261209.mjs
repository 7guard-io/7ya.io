import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {test} from 'node:test';
import {archiveExhibit,archiveTeaser} from './us-archive-exhibit-20261209.mjs';
const ids=['visual-us-archive-18032304761301023','visual-us-archive-17907797633972264','visual-us-archive-18052090372710357','visual-us-archive-18050992384734683','visual-us-archive-17891983421964311'];
for(const locale of ['he','en','ru','ar'])test('Archive '+locale,async()=>{
 const markup=archiveExhibit(locale);
 assert.deepEqual([...markup.matchAll(/data-archive-id="([^"]+)"/g)].map(m=>m[1]),ids);
 assert.doesNotMatch(markup,/<iframe|<img[^>]+src="https?:/);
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
 const service=home.match(/<aside class="service-source-rail" id="service-visual-gallery" data-service-source-rail="home">[\s\S]*?<\/aside>/)?.[0];
 assert.ok(service,'Homepage service gallery missing '+locale);
 assert.equal((home.match(/id="service-visual-gallery"/g)||[]).length,1);
 assert.match(home,/<a class="human-service-preview" href="#service-visual-gallery"><img src="\/assets\/service-archive-20261208\/police-archive\.webp"/);
 assert.equal((service.match(/<img /g)||[]).length,3);
 for(const file of ['police-archive.webp','officer-course-excerpt.webp','kS2CRiqRaXo.webp'])assert.ok(service.includes(file),file);
 assert.ok(service.includes('ART2/235/169.html'));
 assert.ok(service.includes('holon.mynet.co.il/local_news/article/hjxqegkiq'));
 const military=page.match(/id="chapter-service">[\s\S]*?(?=<div class="chapter-row")/)?.[0];
 assert.ok(military?.includes('data-service-source-rail="chapter"'));
 assert.doesNotMatch(military,/<img /);
 assert.match(home,/class="film-metric-date"[^>]*>[^<]*2026-08-19/);
 assert.match(home,/class="film-metric-date"[^>]*>[^<]*2026-12-05/);

 assert.equal((teaser.match(/<img /g)||[]).length,3);
 assert.ok(teaser.includes('mural-900.webp')&&teaser.includes('boardwalk-960.webp'));
 assert.doesNotMatch(teaser,/drive\.google\.com\/file/);
 assert.deepEqual((await fs.readdir('dist/assets/us-archive-20261209')).sort(),['beach-1194.webp','beach-480.webp','beach-960.webp','boardwalk-960.webp','mural-900.webp','times-square-480.webp','times-square-761.webp','welcome-1200.webp','welcome-480.webp','welcome-960.webp']);
 assert.ok(teaser.includes((locale==='he'?'/':'/'+locale+'/')+'journey/#us-archive'));
 assert.equal((home.match(/data-us-archive-teaser>/g)||[]).length,1);
 for(const route of ['igor-vepretski','museum','history','library']){
  const html=await fs.readFile('dist/'+(locale==='he'?'':locale+'/')+route+'/index.html','utf8');
  assert.ok(html.includes(teaser),route+' missing archive preview');
  assert.equal((html.match(/data-us-archive-teaser>/g)||[]).length,1,route);
  assert.ok(html.includes('data-us-archive-teaser-css'),route+' missing responsive styles');
 }

});
