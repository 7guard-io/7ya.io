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
    assert.ok(opening.includes('href="' + base + 'igor-vepretski/"'));
    assert.ok(opening.includes('href="' + base + 'contact/"'));
    for (const id of ['watch-my-story','life-media-route','service-visual-gallery']) {
      assert.ok(opening.includes('href="#' + id + '"'));
      assert.ok(html.includes('id="' + id + '"'));
    }
    assert.ok(html.indexOf('id="work"') < html.indexOf('id="culture-social-showcase"'));
    assert.equal((opening.match(/class="album-frame-link"/g) || []).length, 9);
    assert.equal((opening.match(/data-photo\s/g) || []).length, 3);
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
