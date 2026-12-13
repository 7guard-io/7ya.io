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
    assert.ok(html.includes('life-media-route-20261213.css?v=6'),locale+': stale style URL');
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
    const chapters = body.split('<details')[0];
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
