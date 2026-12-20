import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {test} from 'node:test';

test('life album visitor navigation is present and usable in all four built locales', async () => {
  for (const locale of ['he','en','ru','ar']) {
    const prefix = locale === 'he' ? '' : locale + '/';
    const html = await fs.readFile(path.join('dist',prefix,'index.html'),'utf8');
    const nav = html.match(/<nav class="life-visitor-routes"[\s\S]*?<\/nav>/)?.[0];
    assert.ok(nav, locale + ': visitor navigation missing');
    assert.equal([...html.matchAll(/<nav class="life-visitor-routes"/g)].length, 1, locale + ': duplicate portal');
    assert.ok(html.indexOf(nav) < html.indexOf('id="life-media-route"'), locale + ': portal is not before the archive');
    const frames = [...nav.matchAll(/<img class="life-visitor-frame" src="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(frames).size, 4, locale + ': missing distinct portal frames');
    for (const frame of frames) assert.ok((await fs.stat(path.join('dist',frame.slice(1)))).isFile(),frame);
    const links = [...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(links, ['#life-media-origin', ...['media','research','create'].map(route=>'/'+prefix+route+'/')]);
    assert.ok(html.includes('id="life-media-origin"'),locale+': missing origin anchor');
    for (const href of links.slice(1)) {
      assert.ok((await fs.stat(path.join('dist',href.slice(1),'index.html'))).isFile(),href);
    }
    assert.ok(html.includes('life-media-route-20261213.css?v=12'),locale+': stale style URL');
  }
});

test('the portrait, visitor links and seven chapters and eight original sections stay outside the closed archive', async () => {
  const {topLevelChildren} = await import('./compact-personal-experience.mjs');
  for (const locale of ['he','en','ru','ar']) {
    const html = await fs.readFile(path.join('dist',locale === 'he' ? '' : locale,'index.html'),'utf8');
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
    assert.ok(main, locale + ': no main');
    const children = topLevelChildren(main);
    const hero = children.findIndex(x => /\sid=["']home["']/.test(x.opening));
    const portal = children.findIndex(x => x.opening.includes('class="life-visitor-routes"'));
    const route = children.findIndex(x => x.opening.includes('id="life-media-route"'));
    const archive = children.findIndex(x => x.opening.includes('data-home-deep-archive'));
    assert.ok(hero >= 0 && portal === hero + 1, locale + ': portal must follow the entire hero');
    assert.ok(route > portal && route < archive, locale + ': album must precede the archive');
    assert.equal((main.match(/\sid="life-media-route"/g)||[]).length, 1, locale + ': album count');
    const opening = main.slice(children[hero].start, children[hero].end);
    assert.ok(opening.includes('href="#life-media-route"'), locale + ': no direct album link');
    for (const id of ['service-archive','mixed-life-mosaic','life-publications']) {
      assert.ok(children.some(x => x.opening.includes('id="' + id + '"')), locale + ': hidden ' + id);
    }
    const body = main.slice(children[route].start, children[route].end);
    if (locale !== 'he') assert.ok(!/\b(?:alt|title|aria-label|placeholder)="[^"]*[\u0590-\u05ff]/u.test(body),
      locale + ': untranslated Hebrew accessibility attribute');
    const chapters = body.replace(/<details class="life-media-source-details">[\s\S]*?<\/details>/g, "").split("<details")[0];
    assert.deepEqual([...chapters.matchAll(/data-life-chapter="(\d+)"/g)].map(match => match[1]),
      ['1','2','3','4','5','6','7'], locale + ': chapter sequence');
    const order = ['origin','service','impact','voice','starton','music','research','now'];
    assert.deepEqual([...chapters.matchAll(/class="life-media-lane" id="life-media-(\w+)"/g)].map(match => match[1]), order);
    assert.ok(chapters.split('data-life-chapter="6"')[1].split('data-life-chapter="7"')[0].includes('id="life-media-research"'));
    for (const key of order) {
      const fragment = chapters.split('id="life-media-' + key + '"')[1]?.split('</section>')[0];
      assert.ok(fragment?.includes('class="life-media-card"') && fragment?.includes('<img '),
        locale + ': no visible card markup in ' + key);
    }
    assert.equal((body.match(/<details [^>]*data-life-more\b/g)||[]).length,2,locale + ': collections');
    assert.ok(main.slice(children[archive].start, children[archive].end).includes('id="story"'),locale + ': legacy story missing');
  }
});

test('story cards retain original media and separate closed source details in all locales', async () => {
  const labels={he:'\u05de\u05e7\u05d5\u05e8 \u05d5\u05e4\u05e8\u05d8\u05d9\u05dd',en:'Source and details',ru:'\u0418\u0441\u0442\u043e\u0447\u043d\u0438\u043a \u0438 \u043f\u043e\u0434\u0440\u043e\u0431\u043d\u043e\u0441\u0442\u0438',ar:'\u0627\u0644\u0645\u0635\u062f\u0631 \u0648\u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644'};
  let reference;
  for (const locale of Object.keys(labels)) {
    const html=await fs.readFile(path.join('dist',locale==='he'?'':locale,'index.html'),'utf8');
    const cards=[...html.matchAll(/<article class="life-media-scene">([\s\S]*?)<\/article>/g)];
    assert.ok(cards.length>=16,locale+' missing documentary cards');
    const signature=cards.map(([,card])=>{
      const m=card.match(/^(<a class="life-media-card"[\s\S]*?<\/a>)<details class="life-media-source-details"><summary>([^<]+)<\/summary>([\s\S]*?)<\/details>$/);
      assert.ok(m,locale+' invalid or open disclosure');assert.equal(m[2],labels[locale]);
      assert.doesNotMatch(m[1],/life-media-card-meta|life-media-metric/);
      assert.match(m[3],/life-media-card-meta/);
      const src=m[1].match(/<img src="([^"]+)" alt="[^"]+"/)?.[1];assert.ok(src);
      return [src,m[3].match(/class="life-media-metric">([^<]+)/)?.[1]||''];
    });
    reference??=signature;assert.deepEqual(signature,reference,locale+' source image or metric mismatch');
  }
});

test('three illustrated threads link every life lane to original media and related chapters',async()=>{
 const order=['origin','service','starton','voice','impact','music','research','now'];
 for(const locale of ['he','en','ru','ar']){
  const h=await fs.readFile(path.join('dist',locale==='he'?'':locale,'index.html'),'utf8');
  const nav=h.match(/<nav class="life-media-chapters life-thread-map"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav);assert.equal((nav.match(/data-life-thread=/g)||[]).length,3);
  assert.deepEqual([...nav.matchAll(/href="#life-media-(origin|service|starton|voice|impact|music|research|now)"/g)].map(x=>x[1]),order);
  for(const m of nav.matchAll(/<img src="([^"]+)"/g))assert.ok((await fs.stat(path.join('dist',m[1].slice(1)))).isFile());
  assert.equal((h.match(/<nav class="life-related"/g)||[]).length,8);
  assert.ok(nav.includes('href="#life-media-stream"')&&nav.includes('href="#life-media-archive"'));
 }
});

test('recovered chapter moments are directly visible, unique and localized across all four homepages',async()=>{
 let baseline;
 for(const locale of ['he','en','ru','ar']){
  const html=await fs.readFile(path.join('dist',locale==='he'?'':locale,'index.html'),'utf8');
  const sections=[...html.matchAll(/data-chapter-moments="([^"]+)" data-moment-count="(\d+)"/g)];
  const images=[...html.matchAll(/data-moment-image="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(images.length>0,locale+' no recovered chapter moments');
  assert.equal(new Set(images).size,images.length,locale+' duplicate recovered asset');
  assert.equal(sections.reduce((n,m)=>n+Number(m[2]),0),images.length);
  assert.ok(sections.length>=2,locale+' no thematic spread');
  for(const m of sections){
   const lane=html.indexOf('id="life-media-'+m[1]+'"');
   const pos=html.indexOf(m[0]);
   assert.ok(lane>=0&&pos>lane&&pos<html.indexOf('</section>',lane));
  }
  for(const img of images){assert.ok((await fs.stat(path.join('dist',img.slice(1)))).isFile(),img);const route=html.split('id="life-media-route"')[1]?.split('<footer class="life-media-footer"')[0];assert.equal(route.split('src="'+img+'"').length-1,1,locale+' duplicate image in life route: '+img);}
  baseline??=images;assert.deepEqual(images,baseline,locale+' image parity');
  console.log('VISIBLE_CHAPTER_MOMENTS '+locale+' '+images.length+' '+sections.map(m=>m[1]+':'+m[2]).join(' '));
 }
});

test('reviewed original recordings join their thematic lanes with opt-in players',async()=>{
 const {selectRecoveredRecordings}=await import('./life-media-route-20261213.mjs');
 const ids=['4t8MQ2ol7NE','ab9IjB__3rA','UfvyxFbILHc'];
 const rows=ids.map(id=>({id,platform:'YouTube',title:'Public source',url:'https://www.youtube.com/watch?v='+id}));
 assert.equal(selectRecoveredRecordings(rows,new Set(['https://youtu.be/'+ids[0]])).length,2);
 assert.equal(selectRecoveredRecordings(rows.map(r=>({...r,archive_only:true})),new Set()).length,0);
 for(const locale of ['he','en','ru','ar']){
  const h=await fs.readFile(path.join('dist',locale==='he'?'':locale,'index.html'),'utf8');
  for(const [id,lane] of ids.map((id,i)=>[id,['music','voice','starton'][i]])){
   const block=h.split('id="life-media-'+lane+'"')[1]?.split('</section>')[0];
   assert.ok(block?.includes('data-life-publication="'+id+'"'),locale+' '+id);
   assert.ok(block.includes('data-life-publication-player="https://www.youtube-nocookie.com/embed/'+id+'"'));
   assert.equal((h.split('data-life-publication="'+id+'"').length-1),1);
  }
 }
});


test('cinematic visual index preserves hero and visitor portal adjacency across all four languages', async () => {
  const routes=['','media','journey','influence','starton','research','library','create'];
  const worlds=['journey','media','music','research','starton','influence','create'];
  for (const locale of ['he','en','ru','ar']) {
    const prefix=locale==='he'?'':locale+'/';
    for(const route of routes){
      const html=await fs.readFile(path.join('dist',prefix,route,'index.html'),'utf8');
      const navs=[...html.matchAll(/<nav class="seven-worlds"[^>]*>[\s\S]*?<\/nav>/g)];
      assert.equal(navs.length,1,locale+' '+route+' cinematic nav count');
      const nav=navs[0][0];
      assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),worlds.map(r=>'/'+prefix+(r.includes('#')?r:r+'/')));
      assert.equal((nav.match(/aria-current="page"/g)||[]).length,worlds.includes(route)?1:0);
      if(route==='media')assert.match(html,/id="gemini-music-catalog"/,locale+' music catalog anchor');
      if(!route)assert.equal((nav.match(/<img src="/g)||[]).length,7,locale+' seven original covers');
      for(const [,src] of nav.matchAll(/<img src="([^"]+)"/g)){
        assert.match(src,/^\/assets\//);
        assert.ok((await fs.stat(path.join('dist',src.slice(1)))).isFile(),src);
      }
      if(!route){
        const portal=html.match(/<nav class="life-visitor-routes"[^>]*>[\s\S]*?<\/nav>/)?.[0];
        assert.ok(portal);
        assert.ok(html.includes(portal+'\n'+nav),locale+' cinematic nav must follow original portal');
        assert.ok(nav.includes('data-worlds-visual'));
      }else{
        assert.doesNotMatch(nav,/<img\b/);
      }
      assert.match(html,/7ya-cinematic-seven-worlds-20261215\.css\?v=3/);
    }
  }
});


test('music is a distinct canonical four-locale destination with reviewed recordings', async()=>{for(const locale of ['he','en','ru','ar']){const prefix=locale==='he'?'':locale+'/';const html=await fs.readFile(path.join('dist',prefix,'music','index.html'),'utf8');assert.ok(html.includes('<link rel="canonical" href="https://7ya.io/'+prefix+'music/"'));assert.match(html,/class="mw-hero"/);assert.match(html,/id="music-archive"/);assert.match(html,/open\.spotify\.com\/artist\/7jbbLh0bQ6P7eSZ6v3JQ4Y/);assert.doesNotMatch(html,/http-equiv="refresh"|rQbAXagOZBU|B0CRMFDMPC/);}});

test('historical press lead is visible and source-linked across the localized documentary routes', async()=>{
  const routes=['','journey','history','igor-vepretski','media','articles','starton','evidence','museum'];
  const articleKeys=['nrg','holon','tv','father','maakav','optimist','education','screens','blog'];
  for(const locale of ['he','en','ru','ar']){
    const prefix=locale==='he'?'':locale;
    for(const route of routes){
      const html=await fs.readFile(path.join('dist',prefix,route,'index.html'),'utf8');
      const feature=html.match(/<aside id="editorial-source-feature"[\s\S]*?<\/aside>/)?.[0];
      assert.ok(feature,locale+' '+route+' missing editorial feature');
      const nrg=feature.match(/<article data-editorial-source="nrg">[\s\S]*?<\/article>/)?.[0];
      assert.ok(nrg,locale+' '+route+' missing historical profile');
      assert.match(nrg,/2011-04-26/);
      assert.match(nrg,/https:\/\/www\.makorrishon\.co\.il\/nrg\/online\/54\/ART2\/235\/169\.html/);
      assert.doesNotMatch(nrg,/<img\b|<blockquote\b/,'unrecovered photograph or unverified quotation');
      if(locale==='he')assert.ok(nrg.includes('סיפורו של הילד המוכה שהפך לחייל מצטיין'));
      if(route==='articles')for(const key of articleKeys)assert.ok(feature.includes('data-editorial-source="'+key+'"'),locale+' missing '+key);
    }
  }
});
