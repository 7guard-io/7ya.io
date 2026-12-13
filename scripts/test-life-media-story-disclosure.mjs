import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLifeMediaRoute } from './life-media-route-20261213.mjs';

const labels = {he:'מקור ופרטים',en:'Source and details',ru:'Источник и подробности',ar:'المصدر والتفاصيل'};
for (const locale of Object.keys(labels)) {
  test('life story keeps source details collapsed: '+locale, () => {
    const html = renderLifeMediaRoute(locale);
    const cards = [...html.matchAll(/<article class="life-media-scene">([\s\S]*?)<\/article>/g)];
    assert.equal(cards.length, 16);
    let metrics = 0;
    for (const [,card] of cards) {
      const match = card.match(/^<a class="life-media-card"[\s\S]*?<\/a><details class="life-media-source-details"><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>$/);
      assert.ok(match, 'media link and disclosure must be separate siblings, closed by default');
      assert.equal(match[1], labels[locale]);
      assert.match(card, /<img src="[^"]+" alt="[^"]+"/);
      assert.match(match[2], /class="life-media-card-meta"/);
      const main = card.slice(0, card.indexOf('</a>'));
      assert.doesNotMatch(main, /life-media-card-meta|life-media-metric|SOURCE-LINKED|VERIFIED SCENES|EXTERNAL DISTRIBUTION/);
      if (match[2].includes('life-media-metric')) metrics++;
    }
    assert.equal(metrics, 2);
    assert.doesNotMatch(html, /VISITOR PROCESS|VERIFIED SCENES|والвстречи/);
  });
}
