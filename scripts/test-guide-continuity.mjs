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
  assert.equal(data.release, '7ya-chat-20261208-v9');
  assert.deepEqual(data.links, [], 'unrelated sales advice must not link to Igor sources');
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
  let calls = 0;
  const env = { AI: { run: async () => { calls++; return { response: { reply: 'תשובה' } }; } } };
  for (let i = 0; i < 7; i++) {
    const req = request(body); req.headers.set('cf-connecting-ip', 'burst-regression-client');
    const response = await onRequestPost({ request: req, env });
    if (i < 6) assert.equal(response.status, 200);
    else { assert.equal(response.status, 429); assert.equal(response.headers.get('retry-after'), '60'); }
  }
  assert.equal(calls, 6);
});

// Separate runtime isolate: creator regressions must not consume the burst test budget.
const {onRequestPost: creatorPost}=await import('../functions/api/guide.js?creator-regressions');
test('creator strips pseudo metadata and invented routes, supplies a template and curated tool', async () => {
  const env={AI:{run:async()=>({response:'Start by writing an article. See /create/article-template.\nSpotlight: invented\nActions: []'})}};
  const response=await creatorPost({request:request({message:'Draft an article about creative learning',locale:'en',mode:'creator',creator_mode:'create'}),env});
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.provider,'cloudflare-ai');
  assert.doesNotMatch(data.reply,/article-template|Spotlight:|Actions:/);
  assert.match(data.reply,/Editable template/);
  assert.ok(data.links.some(link=>link.href==='/create/#creator-workshop'));
  assert.ok(data.tools.some(tool=>tool.href==='https://docs.google.com/'));
});
test('creator preserves structured draft and only offers curated navigation', async () => {
  const draft='Title: Learning through practice\nOpening: [your real example]\nConclusion: try one small experiment.';
  const env={AI:{run:async()=>({response:{reply:draft,actions:[{label:'Unknown',href:'/not-a-real-route/'},{label:'Workshop',href:'/create/#creator-workshop'}]}})}};
  const response=await creatorPost({request:request({message:'Draft an article',locale:'en',mode:'creator'}),env});
  const data=await response.json();
  assert.equal(data.reply,draft);
  assert.ok(data.links.some(link=>link.href==='/create/#creator-workshop'));
  assert.ok(data.links.every(link=>link.href!=='/not-a-real-route/'));
});
test('creator without AI is a clearly labeled editable local template with thematic links', async () => {
  const response=await creatorPost({request:request({message:'Make a carousel',locale:'en',mode:'creator'}),env:{}});
  const data=await response.json();
  assert.equal(data.degraded,true);
  assert.match(data.reply,/Editable template/);
  assert.match(data.reply,/Slide 7/);
  assert.ok(data.tools.some(tool=>tool.href==='https://www.canva.com/'));
});

const {onRequestPost: growthPost}=await import('../functions/api/guide.js?recovered-growth');
test('Growth OS next action is optional and validated without storing memories', async()=>{
  for(const growth of [{stage:'act',nextAction:'Draft one paragraph.'},{stage:'invented',nextAction:'Invalid'},{stage:'plan',nextAction:'x'.repeat(301)},null]){
    const env={AI:{run:async()=>({response:{reply:'Here is one suggestion.',growth,memoryCandidate:{content:'Never persist this'}}})}};
    const response=await growthPost({request:request({message:'Help me plan a small project',locale:'en'}),env});
    assert.equal(response.status,200);
    const data=await response.json();
    assert.deepEqual(data.growth,growth?.stage==='act'?growth:null);
    assert.equal(data.memoryCandidate,undefined);
  }
});


const {onRequestGet: diagnosticGet}=await import('../functions/api/guide.js?nvidia-diagnostics');
test('health retains sanitized NVIDIA failure when Workers AI succeeds',async()=>{
  const original=globalThis.fetch;
  try {
    for(const status of [401,403,404,429,503]) {
      globalThis.fetch=async()=>new Response(JSON.stringify({error:'private-provider-message'}),{status});
      const response=await diagnosticGet({request:new Request('https://7ya.io/api/guide?probe=1',{headers:{'cf-connecting-ip':'diag-'+status}}),env:{NVIDIA_NIM_API_KEY:'test-secret',AI:{run:async()=>({response:{reply:'Verified fallback'}})}}});
      const data=await response.json();
      assert.equal(response.status,200);assert.equal(data.engine_path,'cloudflare-ai');assert.equal(data.nvidia_failure,'nvidia_http_'+status);assert.ok(Number.isFinite(data.nvidia_attempt_latency_ms));assert.doesNotMatch(JSON.stringify(data),/private-provider-message|test-secret/);
    }
  } finally {globalThis.fetch=original;}
});
test('NVIDIA failure remains visible when both providers fail',async()=>{
  const original=globalThis.fetch;globalThis.fetch=async()=>new Response('{}',{status:429});
  try {const response=await diagnosticGet({request:new Request('https://7ya.io/api/guide?probe=1',{headers:{'cf-connecting-ip':'diag-both'}}),env:{NVIDIA_NIM_API_KEY:'test-only',AI:{run:async()=>{throw Error('private-error')}}}});const data=await response.json();assert.equal(response.status,503);assert.equal(data.nvidia_failure,'nvidia_http_429');assert.equal(data.engine_detail,'workers_ai_unavailable');}finally{globalThis.fetch=original;}
});

test('NVIDIA defaults to current hosted Omni model with bounded inference', async()=>{const original=globalThis.fetch;let sent;globalThis.fetch=async(url,init)=>{sent=JSON.parse(init.body);return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({reply:'A useful first step.'})}}]}),{status:200,headers:{'content-type':'application/json'}})};try{const response=await diagnosticGet({request:new Request('https://7ya.io/api/guide?probe=1',{headers:{'cf-connecting-ip':'diag-omni-model'}}),env:{NVIDIA_NIM_API_KEY:'test-only'}});const data=await response.json();assert.equal(data.engine_path,'nvidia');assert.equal(sent.model,'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning');assert.equal(sent.reasoning_budget,256);assert.equal(sent.max_tokens,2048);assert.equal(sent.stream,false);}finally{globalThis.fetch=original;}});
