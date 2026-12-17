import test from 'node:test';
import assert from 'node:assert/strict';
import { collectRecords, lexicalRank, orderFromModel, onRequestPost, onRequestGet } from '../functions/api/semantic.js';

const rows = [
  { id: 'yt-starton', platform: 'YouTube', title: 'StartOn בבית הנשיא', url: 'https://www.youtube.com/watch?v=ZbJOUaNPmD8', date: '2026-09-24' },
  { id: 'fb-axcel', platform: 'Facebook', title: 'רון נשר & Igor Vepretski · מת על אקסל', url: 'https://www.facebook.com/igor.vepretski/videos/221123750227575/', date: '2024-01-02', sourceOnly: true },
  { id: 'secret', platform: 'Facebook', title: 'private digest note', url: 'https://www.facebook.com/vepretski/posts/1', relationship: 'private Meta digest', date: '2024-01-01' },
  { id: 'bad-host', platform: 'Facebook', title: 'מת על אקסל mirror', url: 'https://facebook.com.evil.example/reel/1', date: '2024-01-01' },
  { id: 'civic', platform: 'Facebook', title: 'A civic note', url: 'https://www.facebook.com/igor7vepretski/videos/1/', political: true, date: '2024-01-01' },
];

test('public catalog keeps real links and drops private, political, and foreign hosts', () => {
  const catalog = collectRecords([['fixture', rows]]);
  assert.deepEqual(catalog.map(row => row.id), ['yt-starton', 'fb-axcel']);
  assert.equal(catalog[1].provenance, 'source-link');
});

test('hebrew music wording reaches the documented song without inventing a row', () => {
  const catalog = collectRecords([['fixture', rows]]);
  const hits = lexicalRank(catalog, 'מוזיקה אקסל');
  assert.equal(hits[0].id, 'fb-axcel');
  assert.equal(hits.some(row => row.id === 'secret'), false);
});

test('model order is accepted only for supplied ids', () => {
  const catalog = collectRecords([['fixture', rows]]);
  const ordered = orderFromModel('thinking {"order":["missing","fb-axcel","yt-starton"]}', catalog);
  assert.deepEqual(ordered.map(row => row.id), ['fb-axcel', 'yt-starton']);
  assert.equal(orderFromModel('no json', catalog), null);
});

test('search answers from the asset catalog and does not expose secrets when NVIDIA is absent', async () => {
  const env = { ASSETS: { fetch: async () => Response.json({ records: rows }) } };
  const request = new Request('https://7ya.io/api/semantic', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: 'אקסל' }) });
  const response = await onRequestPost({ request, env });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.provider, 'catalog');
  assert.equal(payload.results[0].url, 'https://www.facebook.com/igor.vepretski/videos/221123750227575/');
  assert.equal(JSON.stringify(payload).includes('nvapi'), false);
  assert.equal(payload.secrets_exposed, false);
  const status = await (await onRequestGet({ env })).json();
  assert.equal(status.status, 'catalog-only');
});
