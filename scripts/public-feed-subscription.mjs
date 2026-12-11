import fs from 'node:fs/promises';
import path from 'node:path';
import {refreshPublicSocialMetric,snapshotDate} from './metricool-public-refresh-20261206.mjs';

// Preserve the already published curated feed membership. Only refresh exact owned, eligible source matches.
export function refreshCuratedFeed(feed,social){
 const source=new Map(social.moments.map(r=>[r.id,r]));
 let changed=0;
 const items=feed.items.map(item=>{
  const row=source.get(item.id),meta=item._7ya;
  if(!row||!meta||row.url!==item.url||row.platform!==meta.platform||row.owned!==true||meta.owned===false)return item;
  const next=refreshPublicSocialMetric(row);
  if(next.metric_as_of!==snapshotDate||next.metric_source!=='TikTok via Metricool'||(meta.metric_as_of||'')>=snapshotDate)return item;
  changed++;
  // Do not mix old reach or a stale display string into the new observation.
  return {...item,_7ya:{...meta,metric_as_of:next.metric_as_of,metric_source:next.metric_source,metric_display:null,metrics:{...next.metrics}}};
 });
 return {...feed,_7ya:{...feed._7ya,metric_snapshot:snapshotDate,metric_refreshed_items:changed,item_count:items.length},items};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function renderRss(feed){
 return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+esc(feed.title)+'</title><link>https://7ya.io/</link><description>'+esc(feed.description)+'</description><language>he</language><atom:link href="https://7ya.io/feed.xml" rel="self" type="application/rss+xml"/>'+feed.items.map(i=>'<item><guid isPermaLink="false">'+esc('7ya:'+i.id)+'</guid><title>'+esc(i.title)+'</title><link>'+esc(i.url)+'</link><description>'+esc(i.content_text)+'</description></item>').join('')+'</channel></rss>\n';
}
const labels={
 he:['לעקוב אחרי הפרסומים שלי','פיד RSS לקריאה באפליקציה שלך','JSON Feed למערכות וכלי קריאה','הפיד מציג מבחר פרסומים מתועד, לא זרם בזמן אמת.'],
 en:['Follow my publications','RSS feed for your reader','JSON Feed for apps and readers','A curated record of publications, not a real-time stream.'],
 ru:['Следить за моими публикациями','RSS для вашего приложения','JSON Feed для приложений','Подборка публикаций, а не поток в реальном времени.'],
 ar:['تابع منشوراتي','خلاصة RSS لتطبيق القراءة','JSON Feed للتطبيقات','مجموعة منشورات موثقة، وليست بثاً مباشراً.']
};
// Verified public channel: outbound photo post https://t.me/igor7vepretski/31.
// Keep personal contact separate; never use private invitation links.
const communityLabels={
 he:'הצטרפו לערוץ 7YA בטלגרם — מדיה ועדכונים',
 en:'Join 7YA on Telegram — media and updates',
 ru:'7YA в Telegram — медиа и обновления',
 ar:'انضم إلى 7YA على تيليغرام — وسائط وتحديثات'
};
export function renderTelegramJoin(locale){
 const label=communityLabels[locale];
 if(!label)throw Error('Unsupported community locale');
 return '<a data-7ya-telegram-join style="display:inline-flex;align-items:center;min-height:44px;padding:.25rem .75rem;border:1px solid currentColor;border-radius:.6rem;font-weight:700;text-decoration:underline" href="https://t.me/igor7vepretski" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
}
const communityCopy={
 he:{title:'מהסיפור שלכם לצעד הבא',intro:'מדיה מקורית של איגור, תרגילי יצירה וכלים מעשיים. התחילו כאן והמשיכו לקבל עדכונים בערוץ 7YA.',tools:'פתחו את כלי הקהילה',source:'לסרטון המקורי',prompt:'פרומפט לשימוש בכלי AI לבחירתכם',steps:'תרגיל',join:'הצטרפו לערוץ 7YA',cards:[['STARTON · 15 דקות','בחרו בעיה בקהילה, שאלו אדם שמכיר אותה, תכננו פעולה קטנה ללא תקציב והגדירו מדד הצלחה.','עזור לי לתכנן ניסוי חברתי בטוח וחינמי. שאל 3 שאלות, הצע פעולה אחת ומדד הצלחה. הבעיה: …'],['INTELLIGENCE · מוחות בתנועה','בחרו קטע מראיון, רשמו טענה, שאלה פתוחה ופעולה אחת. בדקו מה עובדה ומה דעה.','הפרד את ההערות שלי לעובדות ודעות, סמן מה דורש אימות והצע צעד אחד. אל תמציא מידע. ההערות: …']]},
 en:{title:'From your story to your next step',intro:'Original media by Igor, creative exercises and practical tools. Start here and follow the 7YA channel for updates.',tools:'Open community tools',source:'Original video',prompt:'Prompt for an AI tool of your choice',steps:'Exercise',join:'Join the 7YA channel',cards:[['STARTON · 15 minutes','Choose a community problem, ask someone who knows it, plan a small no-cost action and define a success measure.','Help me design a safe, free social experiment. Ask 3 questions, suggest one action and a success measure. Problem: …'],['INTELLIGENCE · Minds in Motion','Choose an interview excerpt, note one claim, one open question and one action. Separate fact from opinion.','Separate facts from opinions in my notes, flag what needs verification and suggest one next step. Do not invent details. Notes: …']]},
 ru:{title:'От вашей истории к следующему шагу',intro:'Оригинальные материалы Игоря, творческие упражнения и практические инструменты. Начните здесь и следите за обновлениями в канале 7YA.',tools:'Инструменты сообщества',source:'Оригинальное видео',prompt:'Запрос для выбранного вами ИИ',steps:'Упражнение',join:'Вступить в канал 7YA',cards:[['STARTON · 15 минут','Выберите проблему сообщества, спросите человека, который её знает, запланируйте небольшой бесплатный шаг и критерий успеха.','Помоги спланировать безопасный бесплатный социальный эксперимент. Задай 3 вопроса, предложи одно действие и критерий успеха. Проблема: …'],['INTELLIGENCE · Мысли в движении','Выберите фрагмент интервью, запишите одно утверждение, открытый вопрос и действие. Отделите факты от мнений.','Раздели мои заметки на факты и мнения, отметь что требует проверки и предложи один шаг. Не выдумывай детали. Заметки: …']]},
 ar:{title:'من قصتك إلى خطوتك التالية',intro:'مواد أصلية من إيغور وتمارين إبداعية وأدوات عملية. ابدأ هنا وتابع قناة 7YA للحصول على التحديثات.',tools:'أدوات المجتمع',source:'الفيديو الأصلي',prompt:'طلب لأداة ذكاء اصطناعي تختارها',steps:'تمرين',join:'انضم إلى قناة 7YA',cards:[['STARTON · 15 دقيقة','اختر مشكلة مجتمعية واسأل شخصاً يعرفها، ثم خطط لخطوة صغيرة بلا تكلفة وحدد مقياس النجاح.','ساعدني في تصميم تجربة اجتماعية آمنة ومجانية. اطرح 3 أسئلة واقترح إجراءً واحداً ومقياس نجاح. المشكلة: …'],['INTELLIGENCE · عقول في حركة','اختر مقطعاً من مقابلة وسجل ادعاءً وسؤالاً مفتوحاً وخطوة عملية. افصل الحقيقة عن الرأي.','افصل الحقائق عن الآراء في ملاحظاتي وحدد ما يحتاج إلى تحقق واقترح خطوة واحدة. لا تخترع تفاصيل. الملاحظات: …']]}
};
const communityMedia=[
 {src:'/assets/recordings/cRdXv2txHwA-reviewed.jpg',url:'https://www.youtube.com/watch?v=cRdXv2txHwA'},
 {src:'/assets/recordings/D8E876SaWpI.webp',url:'https://www.youtube.com/watch?v=D8E876SaWpI'}
];
const localizedCreate=locale=>(locale==='he'?'':'/'+locale)+'/create/#community-tools';
export function renderCommunityTools(locale){
 const c=communityCopy[locale];if(!c)throw Error('Unsupported community locale');
 const cards=c.cards.map(([title,steps,prompt],i)=>{
 const m=communityMedia[i];
 return '<article style="min-width:0;overflow:hidden;border:1px solid #a8a8a84d;border-radius:14px"><a href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(m.src)+'" alt="'+esc(title)+'" loading="lazy" decoding="async" style="display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#151515"></a><div style="padding:1rem"><h3 style="margin-top:0">'+esc(title)+'</h3><p>'+esc(steps)+'</p><details><summary style="cursor:pointer;min-height:44px">'+esc(c.prompt)+'</summary><p style="white-space:pre-wrap;user-select:text;overflow-wrap:anywhere">'+esc(prompt)+'</p></details><a href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.source)+'</a></div></article>';
 }).join('');
 return '<section id="community-tools" data-seven-community-tools style="width:min(100% - 2rem,70rem);margin:2rem auto;scroll-margin-top:6rem;line-height:1.6"><h2>'+esc(c.title)+'</h2><p>'+esc(c.intro)+'</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:1rem">'+cards+'</div><p>'+renderTelegramJoin(locale)+'</p></section>';
}
export async function installPublicFeedSubscription(out){
 const feedPath=path.join(out,'api/feed.json');
 const read=async p=>JSON.parse(await fs.readFile(path.join(out,p),'utf8'));
 const feed=refreshCuratedFeed(await read('api/feed.json'),await read('knowledge/social-corpus-20260918.json'));
 await fs.writeFile(feedPath,JSON.stringify(feed,null,2)+'\n');
 await fs.writeFile(path.join(out,'feed.xml'),renderRss(feed));
 for(const [locale,l] of Object.entries(labels)){
  for(const route of ['','influence','media']){
   const file=path.join(out,locale==='he'?'':locale,route,'index.html');
   let html=await fs.readFile(file,'utf8');
   if(!html.includes('</head>')||!html.includes('</body>'))throw Error('Missing feed subscription mount '+file);
   html=html.replace('</head>','<link rel="alternate" type="application/rss+xml" title="7YA RSS" href="https://7ya.io/feed.xml"><link rel="alternate" type="application/feed+json" title="7YA JSON Feed" href="https://7ya.io/api/feed.json"></head>');
   const section='<section data-public-feed-subscription aria-label="'+esc(l[0])+'" style="max-width:70rem;margin:1.5rem auto;padding:1rem;box-sizing:border-box;line-height:1.5"><h2 style="font-size:1.15rem">'+esc(l[0])+'</h2><p>'+esc(l[3])+'</p><div style="display:flex;gap:.7rem;flex-wrap:wrap"><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="/feed.xml">'+esc(l[1])+'</a><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="/api/feed.json">'+esc(l[2])+'</a>'+renderTelegramJoin(locale)+'<a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="'+esc(localizedCreate(locale))+'">'+esc(communityCopy[locale].tools)+'</a></div></section>';
   const footer=/<footer\b/i;
   if(!footer.test(html))throw Error('Missing footer '+file);
   html=html.replace(footer,m=>section+m);
   await fs.writeFile(file,html);
  }
 }
 for(const locale of Object.keys(labels)){
  const file=path.join(out,locale==='he'?'':locale,'create','index.html');
  let html=await fs.readFile(file,'utf8');
  if(!/<footer\b/i.test(html))throw Error('Missing community tools mount '+file);
  for(const m of communityMedia)await fs.access(path.join(out,m.src.slice(1)));
  if(!html.includes('data-seven-community-tools'))html=html.replace(/<footer\b/i,m=>renderCommunityTools(locale)+m);
  await fs.writeFile(file,html);
 }
 console.log('PUBLIC_FEED_SUBSCRIPTION: '+feed.items.length+' existing items; '+feed._7ya.metric_refreshed_items+' refreshed observations; 12 localized surfaces');
}
