import test from 'node:test';
import assert from 'node:assert/strict';
import {audit,makeApi} from './telegram-community-audit.mjs';
const mock=async(method,body)=>{
 switch(method){
 case 'getMe':return {is_bot:true,username:'Vepretski_bot',id:1};
 case 'getChat':return body.chat_id==='@igor7vepretski'?{id:-1001,type:'channel',username:'Igor7Vepretski',linked_chat_id:-1002}:{id:-1002,type:'supergroup',is_forum:true};
 case 'getChatMember':return {status:'administrator',can_post_messages:body.chat_id===-1001,can_manage_topics:body.chat_id===-1002};
 case 'getChatMemberCount':return 42;
 case 'getWebhookInfo':return {url:'https://example.invalid/private-path',pending_update_count:0};
 case 'getMyCommands':return [{command:'start'}];
 default:throw Error('unexpected method');
 }
};
test('audit returns aggregate counts, exact rights and group forum state without secrets',async()=>{
 const report=await audit(mock);
 assert.equal(report.member_count,42);assert.equal(report.rights.can_post_messages,true);
 assert.equal(report.rights.can_delete_messages,false);
 assert.equal(report.discussion.forum,true);assert.equal(report.discussion.rights.can_manage_topics,true);
 assert.equal(report.webhook.configured,true);assert.deepEqual(report.registered_commands,['start']);
 assert.ok(!JSON.stringify(report).includes('private-path'));
});
test('wrong bot identity fails before inspecting any chat',async()=>{
 let calls=0;
 await assert.rejects(audit(async()=>{calls++;return {is_bot:true,username:'wrong'};}),/UNEXPECTED_BOT_IDENTITY/);
 assert.equal(calls,1);
});
test('wrong channel fails closed',async()=>{
 await assert.rejects(audit(async(m,b)=>m==='getChat'?{type:'private',username:'other'}:mock(m,b)),/UNEXPECTED_CHANNEL/);
});
test('read only allowlist blocks mutating methods and missing token',async()=>{
 assert.throws(()=>makeApi(''),/TOKEN_NOT_CONFIGURED/);
 let calls=0;const call=makeApi('123:dummy',async()=>{calls++;throw Error('secret');});
 await assert.rejects(call('sendMessage'),/READ_ONLY_METHOD_REQUIRED/);assert.equal(calls,0);
 await assert.rejects(call('getMe'),/details suppressed/);
});
