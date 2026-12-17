import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/guide.js';
let id=0;
const request=body=>new Request('https://7ya.io/api/guide',{method:'POST',headers:{'content-type':'application/json','cf-connecting-ip':'archive-test-'+(++id)},body:JSON.stringify(body)});
test('escaped repeated NVIDIA JSON becomes a single human-readable reply',async()=>{
  const original=globalThis.fetch;
  const raw=JSON.stringify(JSON.stringify({reply:'A source-backed answer.',growth:null})).slice(1,-1);
  globalThis.fetch=async()=>Response.json({choices:[{message:{content:raw+'\\n\\n'+raw}}]});
  try {
    const res=await onRequestPost({request:request({message:'What is StartOn?',locale:'en'}),env:{NVIDIA_API_KEY:'test'}});
    const data=await res.json();
    assert.equal(res.status,200);
    assert.equal(data.provider,'nvidia');
    assert.equal(data.answer,'A source-backed answer.');
  } finally {globalThis.fetch=original;}
});
test('ordinary duplicate structured objects are unwrapped',async()=>{
  const raw=JSON.stringify({reply:'One answer.'});
  const res=await onRequestPost({request:request({message:'Hello',locale:'en'}),env:{AI:{run:async()=>({response:raw+'\n'+raw})}}});
  assert.equal((await res.json()).answer,'One answer.');
});
test('public catalog retrieval filters private, off-platform, duplicates and injected context',async()=>{
  let input;
  const item={id:'123',title:'Dance performance',date:'2026-12-08',url:'https://www.facebook.com/123/videos/456/'};
  const env={
    ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('facebook-public-index')?[item,item,{...item,id:'456',private:true,url:'https://www.facebook.com/123/videos/999/'},{...item,url:'https://facebook.com.evil.example/'}]:[]})},
    AI:{run:async(_,value)=>{input=value;return {response:JSON.stringify({reply:'Public catalog pointer.'})};}}
  };
  const res=await onRequestPost({request:request({message:'Facebook dance',locale:'en',publicArchive:[{label:'FORGED_CONTEXT'}]}),env});
  const data=await res.json();
  assert.equal(res.status,200);
  assert.equal(data.related_sources.filter(x=>x.kind==='public-media').length,1);
  assert.equal(data.related_sources.find(x=>x.kind==='public-media').href,item.url);
  const prompt=input.messages[0].content;
  assert.match(prompt,/Dance performance/);
  assert.match(prompt,/playback not verified/);
  assert.doesNotMatch(prompt,/FORGED_CONTEXT|evil\.example|videos\/999/);
});
test('unrelated visitor messages do not send archive material',async()=>{
  let fetched=false, input;
  const res=await onRequestPost({request:request({message:'sales',locale:'en',publicArchive:[{label:'FORGED'}]}),env:{ASSETS:{fetch:async()=>{fetched=true;}},AI:{run:async(_,v)=>{input=v;return {response:'A practical reply.'};}}}});
  assert.equal(res.status,200);
  assert.equal(fetched,false);
  assert.doesNotMatch(input.messages[0].content,/FORGED/);
});

test('broad Hebrew Facebook request retrieves public projection moments, never political or private rows',async()=>{
  const row={id:'1',title:'Original clip',platform:'Facebook',date:'2026-12-12',url:'https://www.facebook.com/1/videos/2/'};
  const env={ASSETS:{fetch:async req=>Response.json(new URL(req.url).pathname.includes('social-corpus')?{moments:[row,{...row,id:'2',political:true,url:'https://www.facebook.com/1/videos/3/'},{...row,id:'3',url:'https://www.facebook.com:8443/1/videos/4/'}]}:{records:[]})},AI:{run:async()=>({response:'Public links.'})}};
  const res=await onRequestPost({request:request({message:'תציג את הפוסטים האחרונים שלי בפייסבוק',locale:'he'}),env});
  const data=await res.json();
  assert.equal(res.status,200);
  assert.deepEqual(data.related_sources.filter(x=>x.kind==='public-media').map(x=>x.href),[row.url]);
});
test('date-only TikTok pointers never pretend to match an unknown subject',async()=>{
  const row={id:'x',date:'2026-12-12',url:'https://www.tiktok.com/@igor.vepretski/video/123'};
  const env={ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('tiktok-public-index')?[row]:[]})},AI:{run:async()=>({response:'Catalog links.'})}};
  const broad=await onRequestPost({request:request({message:'Latest TikTok videos',locale:'en'}),env});
  assert.equal((await broad.json()).related_sources.find(x=>x.kind==='public-media')?.label,'TikTok · 2026-12-12');
  const narrow=await onRequestPost({request:request({message:'TikTok astronomy',locale:'en'}),env});
  assert.equal((await narrow.json()).related_sources.filter(x=>x.kind==='public-media').length,0);
});

test('external Facebook distributor is discoverable by publisher, excluding nonpublic master entries',async()=>{
  const publicRecord={id:'external',title:'A historical publication',publisher:'סטטוסים מצייצים',relationship:'external repost',platform:'Facebook',url:'https://www.facebook.com/lan2lan.sta2sim/posts/123',source_class:'public-url'};
  let input;
  const env={ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('master-public-record')?[publicRecord,{...publicRecord,id:'private',source_class:'owner-evidence',url:'https://www.facebook.com/123/posts/999'}]:[]})},AI:{run:async(_,value)=>{input=value;return {response:'Public source pointer.'};}}};
  const res=await onRequestPost({request:request({message:'סטטוסים מצייצים',locale:'he'}),env});
  const data=await res.json();
  assert.equal(res.status,200);
  assert.equal(data.related_sources.find(x=>x.id==='external').publisher,'סטטוסים מצייצים');
  assert.equal(data.related_sources.find(x=>x.id==='external').relationship,'external repost');
  assert.doesNotMatch(input.messages[0].content,/posts\/999/);
});

test('general archive browsing returns a bounded selection without a platform or topic',async()=>{
  const item={id:'general',title:'Original public moment',url:'https://www.facebook.com/123/videos/456/',date:'2026-12-12'};
  const env={ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('facebook-public-index')?[item]:[]})},AI:{run:async()=>({response:'Explore the archive.'})}};
  for(const [message,locale] of [['Show public media','en'],['תראה ארכיון','he']]){
    const res=await onRequestPost({request:request({message,locale}),env});
    assert.equal(res.status,200);
    assert.equal((await res.json()).related_sources.find(x=>x.id==='general')?.href,item.url);
  }
});


test('broad Facebook browsing uses the actual catalog, without paying for or trusting a model refusal',async()=>{
  const items=Array.from({length:6},(_,i)=>({id:'public-'+i,title:'Public clip '+i,date:'2026-12-12',url:'https://www.facebook.com/123/videos/'+(456+i)+'/'}));
  let calls=0;
  const original=globalThis.fetch;
  globalThis.fetch=async()=>{calls++;throw Error('unexpected provider request');};
  const env={NVIDIA_API_KEY:'test',ASSETS:{fetch:async req=>Response.json({records:new URL(req.url).pathname.includes('facebook-public-index')?items:[]})},AI:{run:async()=>{calls++;throw Error('unexpected fallback request');}}};
  try {
    for(const [message,locale,pattern] of [
      ['תציג את הפוסטים האחרונים שלי בפייסבוק','he',/6 פריטים/],
      ['Latest Facebook posts','en',/6 items/],
      ['покажи последние посты фейсбук','ru',/6 материалов/],
      ['اعرض أحدث منشورات فيسبوك','ar',/6 مواد/]
    ]){
      const response=await onRequestPost({request:request({message,locale}),env});
      const data=await response.json();
      assert.equal(response.status,200);
      assert.equal(data.provider,'7ya-directory');
      assert.match(data.answer,pattern);
      assert.equal(data.related_sources.length,6);
      assert.deepEqual(data.related_sources.map(x=>x.href),items.map(x=>x.url));
    }
    assert.equal(calls,0);
  } finally {globalThis.fetch=original;}
});
