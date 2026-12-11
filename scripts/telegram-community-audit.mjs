// Private operator diagnostic for the existing 7YA Telegram bot.
// Read-only Telegram API calls. Never print a token, webhook URL or member identity.
import {pathToFileURL} from 'node:url';
const CHANNEL='@igor7vepretski';
const BOT='vepretski_bot';
const allowed=new Set(['getMe','getChat','getChatMember','getChatMemberCount','getWebhookInfo','getMyCommands']);
function makeApi(token,fetcher=fetch){
 if(!/^\d+:[A-Za-z0-9_-]+$/.test(token||''))throw Error('TOKEN_NOT_CONFIGURED');
 return async(method,body={})=>{
  if(!allowed.has(method))throw Error('READ_ONLY_METHOD_REQUIRED');
  try{
   const res=await fetcher('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(12000)});
   const data=await res.json();
   if(!res.ok||data.ok!==true)throw Error('API_ERROR');
   return data.result;
  }catch{throw Error(method+': request unsuccessful (details suppressed)');}
 };
}
export async function audit(call){
 const me=await call('getMe');
 if(me.is_bot!==true||String(me.username).toLowerCase()!==BOT)throw Error('UNEXPECTED_BOT_IDENTITY');
 const chat=await call('getChat',{chat_id:CHANNEL});
 if(chat.type!=='channel'||'@'+String(chat.username).toLowerCase()!==CHANNEL)throw Error('UNEXPECTED_CHANNEL');
 const [member,count,hook,commands]=await Promise.all([
  call('getChatMember',{chat_id:chat.id,user_id:me.id}),
  call('getChatMemberCount',{chat_id:chat.id}),
  call('getWebhookInfo'),
  call('getMyCommands')
 ]);
 if(!Number.isSafeInteger(count)||count<0)throw Error('INVALID_MEMBER_COUNT');
 const rights=['can_post_messages','can_edit_messages','can_delete_messages','can_invite_users','can_manage_chat','can_restrict_members','can_manage_topics'];
 let discussion={linked:Boolean(chat.linked_chat_id),verified:false};
 if(chat.linked_chat_id){
  try{
   const group=await call('getChat',{chat_id:chat.linked_chat_id});
   const access=await call('getChatMember',{chat_id:group.id,user_id:me.id});
   discussion={linked:true,verified:true,type:group.type,forum:group.is_forum===true,status:access.status,rights:Object.fromEntries(rights.map(k=>[k,access[k]===true]))};
  }catch{discussion={linked:true,verified:false};}
 }
 return {captured_at:new Date().toISOString(),bot:me.username,channel:CHANNEL,chat_type:chat.type,member_count:count,bot_status:member.status,rights:Object.fromEntries(rights.map(k=>[k,member[k]===true])),discussion,webhook:{configured:Boolean(hook.url),pending_updates:hook.pending_update_count,has_last_error:Boolean(hook.last_error_date)},registered_commands:Array.isArray(commands)?commands.map(x=>x.command):[],note:'Registered commands do not establish working replies. No mutations performed.'};
}
export {makeApi};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(await audit(makeApi(process.env.TELEGRAM_BOT_TOKEN)),null,2));}
 catch(e){console.error('Telegram audit failed: '+e.message);process.exitCode=1;}
}
