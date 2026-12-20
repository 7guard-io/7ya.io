import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, onRequestGet } from '../functions/api/guide.js';
let id=0;
const request=body=>new Request('https://7ya.io/api/guide',{method:'POST',headers:{'content-type':'application/json','cf-connecting-ip':'archive-test-'+(++id)},body:JSON.stringify(body)});

test('paid or unconfirmed discovery does not send an NVIDIA request; four languages and year match catalog metadata',async()=>{
  const rows=[{id:'one',title:'ילדות בג׳סי כהן',date:'2022-05-13',url:'https://www.facebook.com/123/posts/1'},
  {id:'other-year',title:'ילדות בשכונה',date:'2023-05-13',url:'https://www.facebook.com/123/posts/2'},
  {id:'private',private:true,title:'ילדות בשכונה',date:'2022-05-13',url:'https://www.facebook.com/123/posts/3'}];
  const previous=globalThis.fetch; let calls=0;
  globalThis.fetch=async()=>{calls++;throw Error('unexpected request');};
  const env={NVIDIA_API_KEY:'test',ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('facebook-public-index')?rows:[]})}};
  try{
    for(const [message,locale] of [['ילדות 2022','he'],['childhood 2022','en'],['детство 2022','ru'],['طفولة 2022','ar']]){
      const response=await onRequestPost({request:request({mode:'discovery',message,locale}),env});
      const data=await response.json();assert.equal(response.status,200);assert.equal(data.provider,'7ya-directory');
      assert.deepEqual(data.items.map(i=>i.id),['one']);assert.equal(data.match_method,'catalog-match');
    }
    assert.equal(calls,0);
  }finally{globalThis.fetch=previous;}
});
test('confirmed NVIDIA semantic rank allows only approved indices; no URL or injected context is sent',async()=>{
  const row={id:'one',title:'A historical music release',date:'2023-01-01',url:'https://www.facebook.com/123/posts/1'};
  let calls=0;const previous=globalThis.fetch;
  globalThis.fetch=async (url,init)=>{calls++;assert.match(url,/^https:\/\/integrate\.api\.nvidia\.com/);assert.doesNotMatch(init.body,/FORGED|facebook\.com/);return Response.json({choices:[{message:{content:'{"indices":[1]}'}}]});};
  const env={NVIDIA_API_KEY:'test',NVIDIA_DISCOVERY_FREE_TIER:'confirmed',ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('facebook-public-index')?[row]:[]})}};
  try{
    const response=await onRequestPost({request:request({mode:'discovery',message:'музыка',locale:'ru',publicArchive:[{label:'FORGED'}]}),env});
    const data=await response.json();assert.equal(data.provider,'nvidia');assert.equal(data.match_method,'semantic-title-rank');assert.deepEqual(data.items.map(i=>i.href),[row.url]);assert.equal(calls,1);
    globalThis.fetch=async()=>Response.json({choices:[{message:{content:'{"indices":[99]}'}}]});
    const bad=await onRequestPost({request:request({mode:'discovery',message:'музыка',locale:'ru'}),env});
    assert.equal((await bad.json()).provider,'7ya-directory');
  }finally{globalThis.fetch=previous;}
});

test('discovery readiness is non-inferential and never echoes the key',async()=>{
 const request=new Request('https://7ya.io/api/guide?discovery=1');
 const env={NVIDIA_API_KEY:'never-echo-this'};
 const before=globalThis.fetch;globalThis.fetch=()=>{throw Error('must not infer')};
 try{
  const data=await (await onRequestGet({request,env})).json();
  assert.equal(data.provider_configured,true);assert.equal(data.cost_guard_confirmed,false);
  assert.equal(data.ready_to_attempt,false);assert.equal(data.inference_status,'not_tested');
  assert.doesNotMatch(JSON.stringify(data),/never-echo-this/);
  const ready=await (await onRequestGet({request,env:{...env,NVIDIA_DISCOVERY_FREE_TIER:'confirmed'}})).json();
  assert.equal(ready.ready_to_attempt,true);assert.equal(ready.inference_status,'not_tested');
 }finally{globalThis.fetch=before;}
});
test('discovery reports bounded fallback reasons without claiming inference',async()=>{
 const row={id:'one',title:'StartOn',date:'2023-01-01',url:'https://www.facebook.com/123/posts/1'};
 const base={ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('facebook-public-index')?[row]:[]})}};
 const before=globalThis.fetch;
 const run=async env=>(await (await onRequestPost({request:request({mode:'discovery',message:'StartOn',locale:'en'}),env})).json());
 try{
  globalThis.fetch=()=>{throw Error('unexpected call')};
  assert.equal((await run(base)).fallback_reason,'provider_not_configured');
  assert.equal((await run({...base,NVIDIA_API_KEY:'test'})).fallback_reason,'cost_guard');
  const env={...base,NVIDIA_API_KEY:'test',NVIDIA_DISCOVERY_FREE_TIER:'confirmed'};
  for(const [status,reason] of [[401,'provider_auth_failed'],[429,'provider_rate_limited'],[500,'provider_http_error']]){
   globalThis.fetch=async()=>new Response('private upstream error',{status});
   const data=await run(env);
   assert.equal(data.fallback_reason,reason);assert.equal(data.inference_status,'not_verified');assert.equal(data.provider,'7ya-directory');
   assert.doesNotMatch(JSON.stringify(data),/private upstream error/);
  }
  globalThis.fetch=async()=>Response.json({choices:[{message:{content:'{"indices":[99]}'}}]});
  assert.equal((await run(env)).fallback_reason,'invalid_provider_output');
  globalThis.fetch=async()=>Response.json({choices:[{message:{content:'{"indices":[1]}'}}]});
  const data=await run(env);assert.equal(data.inference_status,'verified');assert.equal(data.fallback_reason,null);assert.equal(data.provider,'nvidia');
 }finally{globalThis.fetch=before;}
});
