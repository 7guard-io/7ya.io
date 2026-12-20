// Disabled-by-default private-chat command responder for the existing 7YA bot.
// Telegram sends updates only after the owner configures an authenticated webhook.
// No free-text ingestion, no unsolicited DMs, no automatic moderation.
const SITE='https://7ya.io';
const CHANNEL='https://t.me/igor7vepretski';
const ROUTES=Object.freeze({
 updates:CHANNEL,join:CHANNEL,media:SITE+'/media/',world:SITE+'/articles/',
 intelligence:SITE+'/research/',starton:SITE+'/starton/',builders:SITE+'/create/',
 dialogue:SITE+'/contact/',culture:SITE+'/music/',hub:SITE+'/go/',ask:SITE+'/chat/',
 search:SITE+'/library/',create:SITE+'/create/',website:SITE+'/',feedback:SITE+'/contact/'
});
const COPY={
 he:{welcome:'🥷 7YA | ברוכים הבאים. אני בוט ניווט אוטומטי, לא איגור עצמו. מדיה מקורית, ידע ויצירה. /menu לתפריט. /join לערוץ.',help:'בחרו פקודה: /join /updates /media /world /intelligence /starton /builders /dialogue /culture /hub /ask /search /create /website /language /rules /feedback /help',language:'עברית | English | Русский | العربية — שפת המענה נקבעת לפי שפת Telegram. באתר ניתן לבחור שפה.',rules:'השתתפות מרצון. שיח מכבד. ללא ספאם, מידע רגיש או הטרדה. הבוט מנתב לתוכן ציבורי; אינו שומר כאן תוכן הודעות. /feedback לפנייה.',link:'🥷 הנה הקישור הרלוונטי:'},
 en:{welcome:'🥷 Welcome to 7YA. I am an automated navigation bot, not Igor. Original media, knowledge and creation. /menu for commands; /join for the channel.',help:'Choose: /join /updates /media /world /intelligence /starton /builders /dialogue /culture /hub /ask /search /create /website /language /rules /feedback /help',language:'Hebrew | English | Russian | Arabic. Replies follow your Telegram language; choose your language on the website.',rules:'Opt-in participation. Respect others. No spam, harassment or sensitive information. This bot directs you to public content and does not store message text here. /feedback for contact.',link:'🥷 Here is the relevant link:'},
 ru:{welcome:'🥷 Добро пожаловать в 7YA. Я автоматический бот-навигация, не Игорь. Оригинальные медиа, знания и творчество. /menu — меню, /join — канал.',help:'Команды: /join /updates /media /world /intelligence /starton /builders /dialogue /culture /hub /ask /search /create /website /language /rules /feedback /help',language:'Иврит | English | Русский | العربية. Язык ответа определяется языком Telegram; на сайте можно выбрать язык.',rules:'Участие добровольное. Уважайте других. Без спама, преследования и конфиденциальных данных. Бот направляет к публичным материалам и не сохраняет здесь текст сообщений. /feedback — связь.',link:'🥷 Ссылка:'},
 ar:{welcome:'🥷 أهلاً بكم في 7YA. أنا بوت آلي للتصفح ولست إيغور. محتوى أصلي ومعرفة وإبداع. /menu للقائمة و /join للقناة.',help:'الأوامر: /join /updates /media /world /intelligence /starton /builders /dialogue /culture /hub /ask /search /create /website /language /rules /feedback /help',language:'עברית | English | Русский | العربية. لغة الرد تتبع لغة تيليغرام ويمكن اختيار اللغة في الموقع.',rules:'المشاركة طوعية. احترم الآخرين. لا رسائل مزعجة أو مضايقات أو معلومات حساسة. البوت يوجه إلى محتوى عام ولا يخزن نص الرسائل هنا. /feedback للتواصل.',link:'🥷 الرابط:'}
};
export function commandReply(update){
 const m=update?.message;
 if(m?.chat?.type!=='private'||m.from?.is_bot||!Number.isSafeInteger(m.chat.id)||m.chat.id<=0||!Number.isSafeInteger(update.update_id)||update.update_id<0||typeof m.text!=='string'||m.text.length>512)return null;
 const match=/^\/([a-z_]+)(?:@([a-z0-9_]+))?(?:\s|$)/i.exec(m.text);
 if(!match||(match[2]&&match[2].toLowerCase()!=='vepretski_bot'))return null;
 const cmd=match[1].toLowerCase(),locale=String(m.from?.language_code||'he').slice(0,2).toLowerCase(),c=COPY[locale]||COPY.en;
 const text=cmd==='start'?c.welcome:cmd==='help'||cmd==='menu'?c.help:cmd==='language'?c.language:cmd==='rules'?c.rules:Object.hasOwn(ROUTES,cmd)?c.link+'\n'+ROUTES[cmd]:null;
 return text?{method:'sendMessage',chat_id:m.chat.id,text,link_preview_options:{is_disabled:true}}:null;
}
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
async function authentic(actual,expected){
 if(typeof actual!=='string'||typeof expected!=='string'||!/^[-_A-Za-z0-9]{32,256}$/.test(expected)||actual.length!==expected.length)return false;
 const encoder=new TextEncoder();
 const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',encoder.encode(actual)),crypto.subtle.digest('SHA-256',encoder.encode(expected))]);
 const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;
}
export async function onRequestPost({request,env}){
 if(env.TELEGRAM_COMMUNITY_ENABLED!=='true'||!env.TELEGRAM_COMMUNITY_DB)return json({ok:false},503);
 if(!await authentic(request.headers.get('X-Telegram-Bot-Api-Secret-Token'),env.TELEGRAM_WEBHOOK_SECRET))return json({ok:false},403);
 const declared=request.headers.get('content-length');if(declared&&Number(declared)>16384)return json({ok:false},413);
 let update;
 try{
  const reader=request.body?.getReader();if(!reader)return json({ok:false},400);
  const chunks=[];let length=0;
  for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>16384){await reader.cancel();return json({ok:false},413);}chunks.push(value);}
  const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}update=JSON.parse(new TextDecoder().decode(bytes));
 }catch{return json({ok:false},400);}
 const reply=commandReply(update);if(!reply)return json({ok:true});
 // Atomic unique insert prevents replay replies. Store only update ID + timestamp, not user or message.
 // Mark-before-send: delivery cannot be confirmed from the webhook response; do not retry blindly.
 try{
  const db=env.TELEGRAM_COMMUNITY_DB;
  await db.prepare('DELETE FROM telegram_update_receipts WHERE received_at < ?').bind(Math.floor(Date.now()/1000)-172800).run();
  const result=await db.prepare('INSERT OR IGNORE INTO telegram_update_receipts (update_id,received_at) VALUES (?,?)').bind(update.update_id,Math.floor(Date.now()/1000)).run();
  if(result?.meta?.changes!==1)return json({ok:true});
 }catch{return json({ok:false},503);}
 return json(reply);
}
export const onRequestGet=()=>json({ok:false},405);
