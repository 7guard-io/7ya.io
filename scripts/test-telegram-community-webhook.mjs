import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {commandReply,onRequestPost,onRequestGet} from '../functions/api/telegram-community.js';
globalThis.crypto??=webcrypto;
const secret='A'.repeat(40);
const make=(text='/join',locale='he',id=1)=>({update_id:id,message:{chat:{type:'private',id:123},from:{language_code:locale},text}});
test('all 20 registered commands reply and never request paid broadcasting',()=>{
 for(const cmd of 'start menu join updates media world intelligence starton builders dialogue culture hub ask search create website language rules feedback help'.split(' ')){
  for(const locale of ['he','en','ru','ar']){
   const reply=commandReply(make('/'+cmd,locale));
   assert.equal(reply.method,'sendMessage');assert.equal(reply.chat_id,123);assert.ok(reply.text.length>0);assert.ok(!reply.allow_paid_broadcast);
  }
 }
 assert.match(commandReply(make('/join')).text,/https:\/\/t\.me\/igor7vepretski/);
});
test('does not respond to groups, unsolicited free text, other bots or unknown commands',()=>{
 for(const u of [make('hello'),make('/unknown'),make('/join@otherbot'),{...make(),message:{chat:{type:'group',id:-1},text:'/join'}},{...make(),message:{...make().message,from:{is_bot:true}}}])assert.equal(commandReply(u),null);
});
test('authenticated webhook is disabled by default and handles replay only once',async()=>{
 const receipts=new Set();
 const db={prepare:sql=>({bind:(...args)=>({run:async()=>{if(sql.startsWith('DELETE'))return {meta:{changes:0}};const id=args[0];if(receipts.has(id))return {meta:{changes:0}};receipts.add(id);return {meta:{changes:1}};}})})};
 const env={TELEGRAM_COMMUNITY_ENABLED:'true',TELEGRAM_COMMUNITY_DB:db,TELEGRAM_WEBHOOK_SECRET:secret};
 const req=(s=secret,body=JSON.stringify(make()))=>new Request('https://example.invalid/api/telegram-community',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':s},body});
 assert.equal((await onRequestPost({request:req(),env:{}})).status,503);
 assert.equal((await onRequestPost({request:req('wrong'),env})).status,403);
 assert.equal((await onRequestPost({request:req(secret,'{'),env})).status,400);
 assert.equal((await onRequestPost({request:req(secret,'x'.repeat(16385)),env})).status,413);
 assert.equal((await (await onRequestPost({request:req(),env})).json()).method,'sendMessage');
 assert.deepEqual(await (await onRequestPost({request:req(),env})).json(),{ok:true});
 assert.equal(receipts.size,1);assert.equal(onRequestGet().status,405);
});
