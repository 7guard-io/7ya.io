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
   const section='<section data-public-feed-subscription aria-label="'+esc(l[0])+'" style="max-width:70rem;margin:1.5rem auto;padding:1rem;box-sizing:border-box;line-height:1.5"><h2 style="font-size:1.15rem">'+esc(l[0])+'</h2><p>'+esc(l[3])+'</p><div style="display:flex;gap:.7rem;flex-wrap:wrap"><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="/feed.xml">'+esc(l[1])+'</a><a style="display:inline-flex;align-items:center;min-height:44px;text-decoration:underline" href="/api/feed.json">'+esc(l[2])+'</a>'+renderTelegramJoin(locale)+'</div></section>';
   const footer=/<footer\b/i;
   if(!footer.test(html))throw Error('Missing footer '+file);
   html=html.replace(footer,m=>section+m);
   await fs.writeFile(file,html);
  }
 }
 console.log('PUBLIC_FEED_SUBSCRIPTION: '+feed.items.length+' existing items; '+feed._7ya.metric_refreshed_items+' refreshed observations; 12 localized surfaces');
}
