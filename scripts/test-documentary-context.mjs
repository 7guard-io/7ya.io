import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { test } from 'node:test';
import { contexts } from './igor-context-build.mjs';

for (const [route, [scene]] of Object.entries(contexts)) {
  test(`context and source survive localization on /${route}/`, async () => {
    let original;
    for (const language of ['', 'en/', 'ru/', 'ar/']) {
      const html = await fs.readFile(`dist/${language}${route}/index.html`, 'utf8');
      const context = html.match(/<aside id="igor-in-context"[\s\S]*?<\/aside>/g);
      assert.equal(context?.length, 1);
      const source = context[0].match(/<a href="([^"]+)"/)[1];
      original ??= source;
      assert.equal(source, original);
      if (scene === 'portrait') {
        assert.doesNotMatch(context[0], /data-seven-play/);
      } else {
        const id = new URL(source).searchParams.get('v');
        assert.match(id, /^[\w-]{11}$/);
        assert.ok(context[0].includes('youtube-nocookie.com/embed/'+id));
        assert.ok(context[0].includes('/'+id+'.'));
        assert.ok(context[0].includes('aria-controls="context-player"'));
        assert.equal(html.match(/<script[^>]*src="\/scripts\/media-facades-20261204.js"/g)?.length, 1);
      }
    }
  });
}


test('Journey is a source-led documentary in all four public editions', async () => {
  const ids=['life','roots','identity','service','interview','press','starton','music','supaporp','pmv1','pmv2','fraud','tv','fatherhood','radio'];
  const videos={life:'fxFAUrb1h0M',roots:'xyNS6o07uEo',service:'kS2CRiqRaXo',interview:'hDcKJ46PBJ4',radio:'KFbjQv243x8',music:'jRjZjpqAgEw',starton:'SOx8DUXFIEw',tv:'AE5hDzLM5XU',supaporp:'aFGLZHqwAXw',pmv1:'tL8ofb9d2dY',pmv2:'qj6HcVSw8_Q'};
  let reference;
  for(const language of ['', 'en/', 'ru/', 'ar/']){
    const html=await fs.readFile('dist/'+language+'journey/index.html','utf8');
    const matches=html.match(/<section\b[^>]*id="journey-public-echo"[^>]*>[\s\S]*?<\/section>/g)||[];
    assert.equal(matches.length,1,language+' single documentary section');
    const section=matches[0];
    const chapters=['roots','growing','service','change','creation','influence','future'];
    assert.deepEqual([...section.matchAll(/data-documentary-chapter="([^"]+)"/g)].map(m=>m[1]),chapters);
    for(const key of chapters)assert.ok(section.includes('href="#film-'+key+'"')&&section.includes('id="film-'+key+'"'));
    assert.ok(section.includes('class="journey-future"'));
    assert.equal((section.match(/class="journey-chapter-intro"/g)||[]).length,7);
    const serviceChapter=section.slice(section.indexOf('id="film-service"'),section.indexOf('id="film-change"'));
    assert.ok(serviceChapter.includes('id="service-archive"'));
    assert.equal((html.match(/id="service-archive"/g)||[]).length,1);
    assert.equal((serviceChapter.match(/class="service-exhibit"/g)||[]).length,2);
    for(const asset of ['police-archive.webp','officer-course-excerpt.webp','ART2/235/169.html'])assert.ok(serviceChapter.includes(asset));
    assert.ok(!serviceChapter.includes('class="service-film"'),'avoid repeating the documentary player');
    assert.doesNotMatch(serviceChapter,/drive\.google\.com|\.pdf/);
    assert.deepEqual([...section.matchAll(/data-journey-story="([^"]+)"/g)].map(m=>m[1]),ids);
    assert.ok(html.includes('href="/styles/7ya-tokens.css?v=1"'));
    assert.ok(html.indexOf('id="journey-public-echo"')<html.indexOf('id="seven"'));
    assert.doesNotMatch(section,/<iframe\b/i, 'media must remain opt-in');
    const cards=[...section.matchAll(/<article\b[^>]*data-journey-story="([^"]+)"[\s\S]*?<\/article>/g)];
    const sources=cards.map(([,id,])=>id);
    assert.deepEqual(sources,ids);
    const links=cards.map(m=>m[0].match(/<a href="([^"]+)"/)?.[1]);
    reference??=links;
    assert.deepEqual(links,reference,'original source URLs match across locales');
    for(const card of cards){
      const id=card[1], video=videos[id];
      if(video){
        assert.ok(card[0].includes('https://www.youtube.com/watch?v='+video));
        assert.ok(card[0].includes('youtube-nocookie.com/embed/'+video));
        assert.ok(card[0].includes('/'+video+'.'));
        assert.ok(card[0].includes('aria-controls="journey-video-'+id+'"'));
      } else {
        assert.doesNotMatch(card[0],/data-seven-play/);
      }
    }
  }
});
