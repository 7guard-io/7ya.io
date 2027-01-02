import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

for (const locale of ['he', 'en', 'ru', 'ar']) {
  test(`${locale} album keeps the public archive, primary actions and source links accessible`, async () => {
    const base = locale === 'he' ? '/' : '/' + locale + '/';
    const html = await readFile('dist' + base + 'index.html', 'utf8');
    const opening = html.match(/<div class="album-cover">[\s\S]*?<aside class="visual-credentials"/)?.[0];
    assert.ok(opening);
    assert.ok(html.includes('data-original-name="מיינדסט עם שלומי חסטר"'));
    assert.equal((html.match(/data-csh-card="1"/g) || []).length, 12);
    assert.equal((html.match(/<img src="\/assets\/verified-source-posters-20270102\//g) || []).length, 7);
    assert.ok(html.includes('data-csh-filter="source-poster"'));
    assert.ok(opening.includes('href="' + base + 'igor-vepretski/"'));
    assert.ok(opening.includes('href="' + base + 'contact/"'));
    for (const id of ['watch-my-story','life-media-route','service-visual-gallery']) {
      assert.ok(opening.includes('href="#' + id + '"'));
      assert.ok(html.includes('id="' + id + '"'));
    }
    assert.ok(html.indexOf('id="work"') < html.indexOf('id="culture-social-showcase"'));
    assert.equal((opening.match(/class="album-frame-link"/g) || []).length, 15);
    assert.equal((opening.match(/data-photo\s/g) || []).length, 9);
    const frames = [...opening.matchAll(/data-visual-record="([^"]+)" data-photo\s+href="([^"]+)" data-source="[^"]+" data-published="[^"]+" data-date="(\d{4}-\d{2}-\d{2})"/g)];
    assert.equal(new Set(frames.map(m=>m[1])).size, 9);
    assert.equal(new Set(frames.map(m=>m[2])).size, 9);
    for (const [,id,url] of frames) {
      assert.ok(url.startsWith('/assets/'), id);
      assert.ok((await readFile('dist'+url)).length > 0, id);
    }
    const bio = await readFile('dist' + base + 'igor-vepretski/index.html', 'utf8');
    for (const doc of [html,bio]) {
      assert.ok(doc.includes('https://www.youtube.com/@Igor.vepretski'));
      assert.ok(!doc.includes('youtube.com/@IgorVepretski'));
    }
    assert.ok(opening.includes('href="' + base + 'starton/"'));
    assert.equal((opening.match(/aria-controls="album-strip"/g) || []).length, 2);
    assert.equal((html.match(/class="album-search" href="#culture-social-showcase"/g) || []).length, 2);
    assert.equal((html.match(/<dialog id="album-finder"/g) || []).length, 1);
    assert.ok(opening.includes('https://www.youtube.com/watch?v=O3v309CA4ao'));
    assert.ok(opening.includes('https://www.instagram.com/p/Dd89AvxDCD2/'));
    assert.doesNotMatch(opening, /<iframe|autoplay/);
    for (const file of ['scripts/home-album.js', 'styles/home-album.css']) {
      assert.ok(html.includes('/' + file));
      assert.ok((await readFile('dist/' + file)).length > 0);
    }
  });
}

test('the finder reads only the projected public catalog without persisting searches', async () => {
  const js = await readFile('dist/scripts/home-album.js', 'utf8');
  const catalog = js.match(/fetch\('(\/knowledge\/culture-social-catalog-[0-9]+\.json)'\)/)?.[1];
  assert.ok(catalog);
  const {items, counts} = JSON.parse(await readFile('dist' + catalog, 'utf8'));
  assert.equal(items.length, counts.all);
  assert.ok(items.length > 0);
  assert.doesNotMatch(js, /innerHTML|localStorage|sessionStorage|gtag\(/);
});

test('verified publication posters match one exact YouTube identity and preserve dated snapshot metrics', async () => {
 const {items}=JSON.parse(await readFile('dist/knowledge/culture-social-catalog-20261223.json','utf8'));
 const manifest=JSON.parse(await readFile('data/source-posters-20270102.json','utf8')).items;
 const verified=items.filter(x=>x.image_kind==='source-poster');
 assert.equal(verified.length,manifest.length);
 assert.equal(new Set(verified.map(x=>x.url)).size,manifest.length);
 for(const r of manifest){const row=verified.find(x=>x.url===r.source_url);assert.ok(row);assert.equal(row.image,r.local);assert.equal(row.image_source,r.poster_url);assert.deepEqual(row.titles,r.titles);assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(row.asOf));}
 assert.equal(verified.find(x=>x.url.endsWith('vgIdB58f8QA')).metrics.views,14175);
});
