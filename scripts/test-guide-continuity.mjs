import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, onRequestGet } from '../functions/api/guide.js';
const messages = [
  { role: 'user', content: 'את העסק שלי לסוכנויות' },
  { role: 'assistant', content: 'מה תרצה לשפר בעסק מול הסוכנויות?' },
  { role: 'user', content: 'מכירות' },
];
let testClient = 0;
const request = body => new Request('https://7ya.io/api/guide', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': 'test-' + (++testClient) }, body: JSON.stringify(body) });
const body = { message: 'מכירות', messages, locale: 'he', mode: 'guide' };
test('short sales follow-up reaches AI with prior question and business context', async () => {
  let received;
  const env = { AI: { run: async (model, input) => {
    received = input;
    return { response: JSON.stringify({ reply: 'במכירות לסוכנויות, התחילו מהצעה אחת ברורה ומפיילוט עם סוכנות אחת. איזה שירות העסק מוכר?', actions: [] }) };
  } } };
  const response = await onRequestPost({ request: request(body), env });
  assert.equal(response.status, 200);
  assert.deepEqual(received.messages.slice(1), messages);
  const data = await response.json();
  assert.equal(data.provider, 'cloudflare-ai');
  assert.match(data.answer, /סוכנויות/);
  assert.equal(data.release, '7ya-chat-20261207-v8');
  assert.deepEqual(data.links, [], 'unrelated sales advice must not link to Igor sources');
});

test('transient Workers AI failure retries once without losing context', async () => {
  let calls = 0;
  const env = { AI: { run: async (_, input) => {
    calls++;
    assert.deepEqual(input.messages.slice(1), messages);
    if (calls === 1) throw new Error('temporarily unavailable');
    return { response: 'המערכת התאוששה והשיחה נמשכת.' };
  } } };
  const response = await onRequestPost({ request: request(body), env });
  assert.equal(response.status, 200);
  assert.equal(calls, 2);
  assert.match((await response.json()).answer, /התאוששה/);
});

test('permanent Workers AI errors are not retried', async () => {
  let calls = 0;
  const response = await onRequestPost({
    request: request(body),
    env: { AI: { run: async () => { calls++; throw new Error('invalid binding configuration'); } } },
  });
  assert.equal(response.status, 503);
  assert.equal(calls, 1);
});

test('journey answers include clickable source routes with localized labels', async () => {
  const env={AI:{run:async()=>({response:'Igor grew up in Jessie Cohen. Start with one conversation.'})}};
  const response=await onRequestPost({request:request({message:'What can I learn from Igor journey?',locale:'en'}),env});
  const data=await response.json();
  assert.equal(response.status,200);
  assert.ok(data.links.some(link=>link.href==='/igor-vepretski/' && link.label==='Igor’s story'));
  assert.ok(data.links.every(link=>!/[\u0590-\u05ff]/.test(link.label)));
});
test('missing provider is an explicit 503, never a fake AI template', async () => {
  const response = await onRequestPost({ request: request(body), env: {} });
  assert.equal(response.status, 503);
  const data = await response.json();
  assert.equal(data.error, 'chat_unavailable');
  assert.equal(data.answer, undefined);
});
test('NVIDIA authorization failure falls back to Workers AI with same conversation', async () => {
  const originalFetch = globalThis.fetch;
  let received;
  globalThis.fetch = async () => new Response('{}', { status: 401 });
  try {
    const env = { NVIDIA_API_KEY: 'test-only', AI: { run: async (_, input) => { received = input; return { response: '{"reply":"תוכנית מכירות לסוכנויות"}' }; } } };
    const response = await onRequestPost({ request: request(body), env });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).provider, 'cloudflare-ai');
    assert.deepEqual(received.messages.slice(1), messages);
  } finally { globalThis.fetch = originalFetch; }
});
test('health canary cannot pass by returning deterministic creator fields', async () => {
  const request = new Request('https://7ya.io/api/guide?probe=1');
  const response = await onRequestGet({ request, env: {} });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).visitor_path_ready, false);
});
test('provider failure and malformed/oversized requests remain truthful', async () => {
  const env = { AI: { run: async () => { throw new Error('quota'); } } };
  assert.equal((await onRequestPost({ request: request(body), env })).status, 503);
  for (const value of [null, [], { message: 'a'.repeat(1601) }]) {
    assert.equal((await onRequestPost({ request: request(value), env })).status, 422);
  }
});

test('Workers AI structured response is parsed without object coercion', async () => {
  const env = { AI: { run: async () => ({ response: { reply: 'מכירות לסוכנויות: נבנה הצעה ממוקדת.', actions: [] } }) } };
  const response = await onRequestPost({ request: request(body), env });
  assert.equal(response.status, 200);
  assert.match((await response.json()).answer, /מכירות לסוכנויות/);
});
test('malformed provider reply cannot pass chat readiness', async () => {
  const env = { AI: { run: async () => ({ response: { reply: { text: 'wrong shape' } } }) } };
  assert.equal((await onRequestPost({ request: request(body), env })).status, 503);
});

test('burst limit returns 429 before another model invocation', async () => {
  // Isolate this test's minute budget from the other chat scenarios.
  const originalNow = Date.now;
  const shiftedNow = originalNow() + 120000;
  Date.now = () => shiftedNow;
  try {
  let calls = 0;
  const env = { AI: { run: async () => { calls++; return { response: { reply: 'תשובה' } }; } } };
  for (let i = 0; i < 7; i++) {
    const req = request(body); req.headers.set('cf-connecting-ip', 'burst-regression-client');
    const response = await onRequestPost({ request: req, env });
    if (i < 6) assert.equal(response.status, 200);
    else { assert.equal(response.status, 429); assert.equal(response.headers.get('retry-after'), '60'); }
  }
  assert.equal(calls, 6);
  } finally {
    Date.now = originalNow;
  }
});
