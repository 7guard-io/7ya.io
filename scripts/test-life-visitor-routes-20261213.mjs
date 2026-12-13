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
    const links = [...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(links, ['#life-media-origin', ...['media','research','create'].map(route=>'/'+prefix+route+'/')]);
    assert.ok(html.includes('id="life-media-origin"'),locale+': missing origin anchor');
    for (const href of links.slice(1)) {
      assert.ok((await fs.stat(path.join('dist',href.slice(1),'index.html'))).isFile(),href);
    }
    assert.ok(html.includes('life-media-route-20261213.css?v=4'),locale+': stale style URL');
  }
});
