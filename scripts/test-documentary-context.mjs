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
  const ids=['life','roots','values','service','interview','press','technology','identity','fraud','fatherhood','radio','music'];
  const videos={life:'fxFAUrb1h0M',roots:'xyNS6o07uEo',values:'hisArYLNszw',service:'kS2CRiqRaXo',interview:'hDcKJ46PBJ4',technology:'3u9j0U6ugf0',radio:'KFbjQv243x8',music:'jRjZjpqAgEw'};
  let reference;
  for(const language of ['', 'en/', 'ru/', 'ar/']){
    const html=await fs.readFile('dist/'+language+'journey/index.html','utf8');
    const matches=html.match(/<section\b[^>]*id="journey-public-echo"[^>]*>[\s\S]*?<\/section>/g)||[];
    assert.equal(matches.length,1,language+' single documentary section');
    const section=matches[0];
    assert.deepEqual([...section.matchAll(/data-journey-story="([^"]+)"/g)].map(m=>m[1]),ids);
    assert.ok(html.includes('href="/styles/7ya-tokens.css?v=1"'));
    assert.ok(html.indexOf('id="journey-public-echo"')<html.indexOf('id="seven"'));
    assert.doesNotMatch(section,/<iframe\b/i, 'media must remain opt-in');
    const cards=[...section.matchAll(/<article\b[^>]*data-journey-story="([^"]+)"[\s\S]*?<\/article>/g)];
    const sources=cards.map(([,id,])=>id);
    assert.deepEqual(sources,ids);
    assert.deepEqual([...section.matchAll(/href="#journey-scene-([^"]+)"/g)].map(m=>m[1]),ids,'every scene has a working jump link');
    for(const id of ids) assert.equal([...html.matchAll(new RegExp('id="journey-scene-'+id+'"','g'))].length,1,'unique scene anchor '+id);
    const home=await fs.readFile('dist/'+language+'index.html','utf8');
    assert.ok(home.includes('href="/'+language+'journey/#journey-scene-life"'),'homepage links directly to the opening film');
    const links=cards.map(m=>m[0].match(/<a href="([^"]+)"/)?.[1]);
    reference??=links;
    assert.deepEqual(links,reference,'original source URLs match across locales');
    for(const card of cards){
      const id=card[1], video=videos[id];
      if(video){
        assert.ok(card[0].includes('https://www.youtube.com/watch?v='+video));
        assert.ok(card[0].includes('youtube-nocookie.com/embed/'+video));
        if (id === 'values' || id === 'technology') {
          assert.ok(card[0].includes('https://i.ytimg.com/vi/'+video+'/hqdefault.jpg'), 'exact public source thumbnail '+id);
        } else {
          assert.ok(card[0].includes('/'+video+'.'), 'original local poster '+id);
        }
        assert.ok(card[0].includes('aria-controls="journey-video-'+id+'"'));
      } else {
        assert.doesNotMatch(card[0],/data-seven-play/);
      }
    }
  }
});
