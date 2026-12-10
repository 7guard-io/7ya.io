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

const visitorGifts={
 he:{name:'מתנה קטנה ממני: 7 דקות מרעיון ליצירה',intro:'קחו רעיון אחד והפכו אותו לטיוטה שאפשר לשתף. בלי הרשמה ובלי להשאיר פרטים.',download:'הורידו את דף העבודה בחינם',next:'להמשיך לכלי היצירה',steps:['מה הרעיון שלי במשפט אחד?','למי הוא יכול לעזור?','מה הרגע או המקור האמיתי שממחיש אותו?','מה אני רוצה שאנשים יבינו?','כתבו פתיחה בת משפט אחד.','בחרו תמונה מקורית או מקור מורשה ותנו קרדיט.','כתבו פעולה אחת שהקורא יכול לבחור לעשות.']},
 en:{name:'A small gift: 7 minutes from idea to creation',intro:'Turn one idea into a shareable draft. No sign-up or personal details required.',download:'Download the free worksheet',next:'Explore the creation tools',steps:['What is my idea in one sentence?','Who could benefit?','Which real moment or source illustrates it?','What should readers understand?','Write a one-sentence opening.','Choose original or licensed media and credit it.','Write one optional next step for the reader.']},
 ru:{name:'Небольшой подарок: 7 минут от идеи до творчества',intro:'Превратите идею в черновик, которым можно поделиться. Без регистрации и личных данных.',download:'Скачать бесплатный рабочий лист',next:'Перейти к инструментам творчества',steps:['В чём моя идея одним предложением?','Кому она может помочь?','Какой реальный момент или источник её иллюстрирует?','Что должен понять читатель?','Напишите вступление одним предложением.','Выберите собственное или разрешённое медиа и укажите источник.','Предложите читателю один необязательный следующий шаг.']},
 ar:{name:'هدية صغيرة: ٧ دقائق من الفكرة إلى الإبداع',intro:'حوّل فكرة واحدة إلى مسودة قابلة للمشاركة. لا تسجيل ولا بيانات شخصية.',download:'نزّل ورقة العمل المجانية',next:'استكشف أدوات الإبداع',steps:['ما فكرتي في جملة واحدة؟','من يمكن أن يستفيد منها؟','ما اللحظة الحقيقية أو المصدر الذي يوضحها؟','ماذا أريد أن يفهم القارئ؟','اكتب مقدمة من جملة واحدة.','اختر وسائط أصلية أو مرخصة واذكر المصدر.','اقترح خطوة تالية اختيارية للقارئ.']}
};
export function visitorGiftText(locale){
 const g=visitorGifts[locale];
 if(!g)throw Error('Unknown gift locale');
 return '7YA — '+g.name+'\nhttps://7ya.io/\n\n'+g.steps.map((step,i)=>(i+1)+'. '+step+'\n________________________________________\n').join('\n')+'\n';
}
export function renderVisitorGift(locale){
 const g=visitorGifts[locale];
 if(!g)throw Error('Unknown gift locale');
 return '<section data-visitor-gift lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'" style="max-width:70rem;margin:1.5rem auto;padding:1rem;box-sizing:border-box;line-height:1.6;border-block:1px solid currentColor"><h2 style="font-size:1.25rem">'+esc(g.name)+'</h2><p>'+esc(g.intro)+'</p><div style="display:flex;flex-wrap:wrap;gap:1rem"><a style="display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-decoration:underline" href="/assets/7ya-creative-worksheet-'+locale+'.txt" download>'+esc(g.download)+'</a><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="'+(locale==='he'?'/':'/'+locale+'/')+'create/">'+esc(g.next)+'</a></div></section>';
}

export async function installPublicFeedSubscription(out){
 const feedPath=path.join(out,'api/feed.json');
 const read=async p=>JSON.parse(await fs.readFile(path.join(out,p),'utf8'));
 const feed=refreshCuratedFeed(await read('api/feed.json'),await read('knowledge/social-corpus-20260918.json'));
 await fs.writeFile(feedPath,JSON.stringify(feed,null,2)+'\n');
 await fs.writeFile(path.join(out,'feed.xml'),renderRss(feed));
 await fs.mkdir(path.join(out,'assets'),{recursive:true});
 for(const [locale,l] of Object.entries(labels)){
  await fs.writeFile(path.join(out,'assets','7ya-creative-worksheet-'+locale+'.txt'),visitorGiftText(locale),'utf8');
  for(const route of ['','influence','media']){
   const file=path.join(out,locale==='he'?'':locale,route,'index.html');
   let html=await fs.readFile(file,'utf8');
   if(!html.includes('</head>')||!html.includes('</body>'))throw Error('Missing feed subscription mount '+file);
   html=html.replace('</head>','<link rel="alternate" type="application/rss+xml" title="7YA RSS" href="https://7ya.io/feed.xml"><link rel="alternate" type="application/feed+json" title="7YA JSON Feed" href="https://7ya.io/api/feed.json"></head>');
   const section='<section data-public-feed-subscription aria-label="'+esc(l[0])+'" style="max-width:70rem;margin:1.5rem auto;padding:1rem;box-sizing:border-box;line-height:1.5"><h2 style="font-size:1.15rem">'+esc(l[0])+'</h2><p>'+esc(l[3])+'</p><div style="display:flex;gap:.7rem;flex-wrap:wrap"><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="/feed.xml">'+esc(l[1])+'</a><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="/api/feed.json">'+esc(l[2])+'</a></div></section>';
   const footer=/<footer\b/i;
   if(!footer.test(html))throw Error('Missing footer '+file);
   html=html.replace(footer,m=>(html.includes('data-visitor-gift')?'':renderVisitorGift(locale))+section+m);
   await fs.writeFile(file,html);
  }
 }
 console.log('PUBLIC_FEED_SUBSCRIPTION: '+feed.items.length+' existing items; '+feed._7ya.metric_refreshed_items+' refreshed observations; 12 localized surfaces');
}
