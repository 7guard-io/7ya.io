import fs from 'node:fs/promises';
import path from 'node:path';

const recordId='IV-2024-002';
const languages=['he','en','ru','ar'];
const copy={
 he:['פרסום אחד. שיחה ציבורית.','שירות, מנהיגות ואחריות ציבורית','פרסום אישי ב־LinkedIn על שירות ומנהיגות, בהקשר של חוסן חברתי. זהו תיעוד היסטורי של קולו של הכותב, לא קביעה על עמדות הציבור.','לקריאת הפרסום והתגובות במקור','מספר התגובות והיקף הדיון טרם אומתו מחדש; אין כאן מדגם מייצג או אומדן חשיפה.','תצלום הקשר משנות השירות בארכיון האישי — אינו תמונת הפוסט.','לפרסום ולשיח הציבורי במסע החיים'],
 en:['One publication. A public conversation.','Service, leadership and public responsibility','A personal LinkedIn publication about service and leadership in the context of societal resilience. A historical record of the author’s voice, not a claim about public opinion.','Read the original publication and discussion','Comment count and discussion coverage have not been independently reverified; no representative sample or reach estimate is claimed.','Context photograph from the personal service archive — not the post image.','Explore the publication and public conversation in Journey'],
 ru:['Одна публикация. Общественный диалог.','Служба, лидерство и общественная ответственность','Личная публикация в LinkedIn о службе и лидерстве в контексте устойчивости общества. Это историческое свидетельство позиции автора, а не утверждение о мнении общества.','Читать оригинал и обсуждение','Число комментариев и полнота обсуждения пока не подтверждены повторно; репрезентативность и охват не заявлены.','Контекстная фотография из личного архива службы — не изображение публикации.','Публикация и обсуждение в истории жизни'],
 ar:['منشور واحد. حوار عام.','الخدمة والقيادة والمسؤولية العامة','منشور شخصي على LinkedIn حول الخدمة والقيادة في سياق صمود المجتمع. توثيق تاريخي لرأي الكاتب وليس ادعاءً حول رأي الجمهور.','اقرأ المنشور والنقاش الأصلي','لم يُعَد التحقق من عدد التعليقات ومدى تغطية النقاش؛ لا ندّعي وجود عينة ممثلة أو تقدير للوصول.','صورة سياقية من أرشيف الخدمة الشخصي — ليست صورة المنشور.','اكتشف المنشور والنقاش العام في مسار الحياة']
};
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const css=`
.public-conversation{box-sizing:border-box;width:min(calc(100% - 2rem),76rem);margin:1.5rem auto 3rem;padding:clamp(1rem,4vw,2.5rem);display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr);gap:clamp(1rem,4vw,3rem);align-items:center;background:var(--7ya-human,#f3eee6);color:var(--7ya-obsidian,#121212);border-radius:.35rem;scroll-margin-top:6rem}
.public-conversation figure{margin:0;min-width:0}.public-conversation img{width:100%;height:auto;max-height:28rem;object-fit:contain;background:#121212}.public-conversation figcaption{margin-top:.6rem;font-size:.85rem;line-height:1.5}.public-conversation h2{font-size:clamp(1.6rem,3vw,2.7rem);line-height:1.15;margin:.5rem 0;color:inherit}.public-conversation p{color:inherit;line-height:1.65;margin:.7rem 0}.public-conversation a{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:.18em;font-weight:700;overflow-wrap:anywhere}.public-conversation a:focus-visible,.conversation-entry:focus-visible{outline:3px solid currentColor;outline-offset:3px}.public-conversation small{font-size:.9rem;line-height:1.5}.conversation-entry{display:inline-flex;align-items:center;min-height:44px;margin:.5rem 0;text-decoration:underline;text-underline-offset:.2em;overflow-wrap:anywhere}
@media(max-width:650px){.public-conversation{grid-template-columns:minmax(0,1fr)}.public-conversation img{max-height:20rem}}
`;
export function renderConversation(record,photo,lang){
 if(!languages.includes(lang)||record.id!==recordId||record.platform!=='LinkedIn'||!/^https:\/\/www\.linkedin\.com\/posts\/[^/]*7240289437606150145/.test(record.url)||record.date!=='2024-09-13'||photo.id!=='police-photo'||photo.rights!=='owned'||!photo.src.startsWith('/assets/'))throw Error('Unverified conversation source or context');
 const [eyebrow,title,description,action,limit,caption]=copy[lang];
 return `<section id="public-conversation-iv-2024-002" class="public-conversation" data-public-record="${recordId}" aria-labelledby="public-conversation-title"><figure><img src="${escape(photo.src)}" width="${photo.width}" height="${photo.height}" alt="${escape(photo['caption_'+lang])}" loading="lazy" decoding="async"><figcaption>${escape(caption)}</figcaption></figure><div><small>${escape(eyebrow)} · <bdi>LinkedIn · <time datetime="${record.date}">${record.date}</time></bdi></small><h2 id="public-conversation-title">${escape(title)}</h2><p>${escape(description)}</p><p><small>${escape(limit)}</small></p><a href="${escape(record.url)}" rel="noreferrer">${escape(action)} ↗</a></div></section>`;
}
export async function installPublicConversation(output){
 const map=JSON.parse(await fs.readFile(new URL('../knowledge/igor-public-content-map-20260714.json',import.meta.url),'utf8'));
 const media=JSON.parse(await fs.readFile(new URL('../data/public-media.json',import.meta.url),'utf8'));
 const records=map.records.filter(r=>r.id===recordId);
 if(records.length!==1)throw Error('Conversation pilot must have exactly one canonical record');
 const photo=media.records.find(r=>r.id==='police-photo');
 if(!photo)throw Error('Missing cleared context photo');
 await fs.access(path.join(output,photo.src.slice(1)));
 for(const lang of languages){
  const prefix=lang==='he'?'':'/'+lang;
  const root=path.join(output,prefix.slice(1));
  const file=path.join(root,'journey','index.html');
  const html=await fs.readFile(file,'utf8');
  const anchor=/<section\b[^>]*id="seven"[^>]*>/;
  if(!anchor.test(html)||html.includes('id="public-conversation-iv-2024-002"'))throw Error('Unexpected Journey placement '+lang);
  const updated=html.replace(anchor,m=>renderConversation(records[0],photo,lang)+m).replace('</head>',`<style data-public-conversation-css>${css}</style></head>`);
  await fs.writeFile(file,updated);
  for(const [route,id] of [['','audience-pulse'],['influence','archive'],['library','library-data-shelves']]){
   const target=path.join(root,route,'index.html');
   const page=await fs.readFile(target,'utf8');
   const marker=new RegExp('<section\\b[^>]*id="'+id+'"[^>]*>');
   if(!marker.test(page))throw Error('Missing conversation discovery anchor '+lang+'/'+route);
   const link=`<p class="conversation-discovery"><a class="conversation-entry" href="${prefix}/journey/#public-conversation-iv-2024-002">${escape(copy[lang][6])} ↗</a></p>`;
   await fs.writeFile(target,page.replace(marker,m=>m+link).replace('</head>','<style data-conversation-entry-css>.conversation-discovery{margin:1rem auto;max-width:76rem;padding-inline:1rem}.conversation-entry{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:.2em;overflow-wrap:anywhere}</style></head>'));
  }
 }
}
