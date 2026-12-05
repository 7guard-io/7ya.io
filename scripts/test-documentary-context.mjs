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
