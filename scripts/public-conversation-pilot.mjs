import fs from 'node:fs/promises';
import path from 'node:path';
import {isPubliclyExposable} from './public-projection-policy.mjs';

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

// Extend the existing conversation exhibit with original source-linked story groups.
// Context films are not the post itself; related publications do not establish a sharing path.
const storyGroups=[
 {
  "id": "identity",
  "media": "roots",
  "sources": [
   "facebook-russian-identity-statusim-2023",
   "instagram-russian-identity-statusim"
  ],
  "title": [
   "זהות ושייכות",
   "Identity and belonging",
   "Идентичность и принадлежность",
   "الهوية والانتماء"
  ],
  "text": [
   "הפוסט על תוויות ומוצא, לצד השיחה המצולמת על ילדות והגירה.",
   "A post about labels and origins, alongside a recorded conversation about growing up as an immigrant.",
   "Публикация о ярлыках и происхождении рядом с разговором о детстве после переезда.",
   "منشور عن التصنيفات والأصول إلى جانب حوار مصور عن الطفولة والهجرة."
  ]
 },
 {
  "id": "service",
  "media": "police-voice",
  "sources": [
   "facebook-left-police-20230701",
   "facebook-channel13-starton-2022"
  ],
  "title": [
   "מהשירות לדרך חדשה",
   "From service to a new path",
   "От службы к новому пути",
   "من الخدمة إلى مسار جديد"
  ],
  "text": [
   "סיפור העזיבה בגוף ראשון, והסיקור על המעבר ליוזמה חברתית.",
   "A first-person account of leaving the police and coverage of the transition into social entrepreneurship.",
   "Рассказ от первого лица об уходе из полиции и публикация о переходе к социальному предпринимательству.",
   "رواية شخصية عن مغادرة الشرطة وتغطية الانتقال إلى ريادة الأعمال الاجتماعية."
  ]
 },
 {
  "id": "consumer",
  "media": "channel13-interview",
  "sources": [
   "facebook-grandmother-scam-statusim-20230207",
   "instagram-grandmother-scam-statusim",
   "DMG-089"
  ],
  "title": [
   "חוויה אישית שהגיעה לחדשות",
   "A personal experience that reached the news",
   "Личный опыт, ставший темой СМИ",
   "تجربة شخصية وصلت إلى الأخبار"
  ],
  "text": [
   "הפוסט על הונאת קשישים והראיונות שעסקו בנושא. אלו מקורות קשורים, לא אומדן דעת הקהל.",
   "A post about fraud against older people and related interviews. These are related sources, not a measure of public opinion.",
   "Пост о мошенничестве против пожилых людей и интервью на эту тему. Это связанные источники, а не оценка общественного мнения.",
   "منشور عن الاحتيال على كبار السن ومقابلات حول الموضوع. هذه مصادر مرتبطة وليست قياسًا للرأي العام."
  ]
 },
 {
  "id": "starton",
  "media": "return-interview",
  "sources": [
   "DMG-290",
   "DMG-310",
   "DMG-099"
  ],
  "title": [
   "חזרה לשכונה ועשייה לנוער",
   "Returning to the neighborhood and youth work",
   "Возвращение в район и работа с молодёжью",
   "العودة إلى الحي والعمل مع الشباب"
  ],
  "text": [
   "הראיון על החזרה לשכונה, פרסומי StartOn והסיקור החיצוני.",
   "The interview about returning to the neighborhood, StartOn publications and independent coverage.",
   "Интервью о возвращении в район, публикации StartOn и независимое освещение.",
   "مقابلة العودة إلى الحي ومنشورات StartOn والتغطية المستقلة."
  ]
 },
 {
  "id": "music",
  "media": "music-excel",
  "sources": [
   "DMG-068",
   "DMG-178",
   "DMG-179"
  ],
  "title": [
   "מת על אקסל — מהיצירה להפצה",
   "Met Al Excel — from creation to distribution",
   "Met Al Excel — от творчества к распространению",
   "Met Al Excel — من الإبداع إلى النشر"
  ],
  "text": [
   "הקליפ המקורי לצד הפצות של המותג וחברת התקליטים.",
   "The original music video alongside brand and record-label publications.",
   "Оригинальный клип и публикации бренда и лейбла.",
   "الفيديو الموسيقي الأصلي إلى جانب منشورات العلامة وشركة التسجيل."
  ]
 },
 {
  "id": "collaboration",
  "media": "music-bizzi",
  "sources": [
   "DMG-170",
   "instagram-bizzi-cmt-20250819",
   "youtube-bizzi-2025"
  ],
  "title": [
   "BIZZI — יצירה עם NAWAN",
   "BIZZI — a collaboration with NAWAN",
   "BIZZI — сотрудничество с NAWAN",
   "BIZZI — تعاون مع NAWAN"
  ],
  "text": [
   "הקליפ בערוץ NAWAN והפרסומים אצל יוצרים ועמודים נוספים.",
   "The video on NAWAN’s channel and related publications by other creators and pages.",
   "Клип на канале NAWAN и связанные публикации других авторов и страниц.",
   "الفيديو على قناة NAWAN والمنشورات المرتبطة لدى صناع محتوى وصفحات أخرى."
  ]
 }
];
const storyLabels={
 he:['מהפוסט לסיפור החיים','סיפורים קשורים, עם הסרטון המקורי ומקורות נוספים. ההקשר אינו הוכחה למסלול הפצה.','לסרטון המקורי','לפרסום','פרסום שלי','פרסום חיצוני','מקור קשור'],
 en:['From the post to the life story','Related stories, original films and additional publications. Context does not prove a distribution path.','Watch the original film','Open publication','My publication','External publication','Related source'],
 ru:['От публикации к истории жизни','Связанные истории, оригинальные видео и дополнительные публикации. Контекст не доказывает путь распространения.','Смотреть оригинал','Открыть публикацию','Моя публикация','Внешняя публикация','Связанный источник'],
 ar:['من المنشور إلى قصة الحياة','قصص مرتبطة وفيديوهات أصلية ومنشورات إضافية. السياق لا يثبت مسار الانتشار.','شاهد الفيديو الأصلي','افتح المنشور','منشوري','منشور خارجي','مصدر مرتبط']
};
export function renderStoryConnections(social,ledger,media,lang){
 if(!languages.includes(lang))throw Error('Invalid story locale');
 const i=languages.indexOf(lang),t=storyLabels[lang];
 const map=new Map([...ledger.map(r=>[r.id,{r,layer:'ledger'}]),...social.map(r=>[r.id,{r,layer:'social'}])]);
 const assets=new Map(media.map(r=>[r.id,r]));
 const blocks=storyGroups.map(group=>{
  const image=assets.get(group.media);
  if(!image||image.kind!=='video'||!image.src.startsWith('/assets/')||!/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(image.source))throw Error('Missing contextual film '+group.media);
  const seen=new Set([image.source]);
  const links=group.sources.flatMap(id=>{
   const item=map.get(id);if(!item||!isPubliclyExposable(item.r,item.layer))throw Error('Missing public story source '+id);
   const r=item.r;if(seen.has(r.url))return [];seen.add(r.url);
   const rel=item.layer==='social'?(r.owned===true?t[4]:r.owned===false?t[5]:t[6]):(/^owned\b/.test(r.relationship)?t[4]:/^external\b/.test(r.relationship)?t[5]:t[6]);
   const label=r.publisher||r.platform;
   return ['<li><a href="'+escape(r.url)+'" target="_blank" rel="noopener noreferrer"><bdi>'+escape(label)+'</bdi> · '+escape(t[3])+' ↗</a><small>'+escape(rel)+'</small></li>'];
  }).join('');
  return '<article data-story-connection="'+escape(group.id)+'"><figure><a href="'+escape(image.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+escape(image.src)+'" width="'+image.width+'" height="'+image.height+'" loading="lazy" decoding="async" alt="'+escape(image['caption_'+lang])+'"></a><figcaption>'+escape(t[2])+' ↗</figcaption></figure><div><h3>'+escape(group.title[i])+'</h3><p>'+escape(group.text[i])+'</p><ul>'+links+'</ul></div></article>';
 }).join('');
 return '<section id="public-story-connections" class="public-story-connections" aria-labelledby="public-story-title"><header><h2 id="public-story-title">'+escape(t[0])+'</h2><p>'+escape(t[1])+'</p></header>'+blocks+'</section>';
}
const storyCSS='.public-story-connections{width:min(calc(100% - 2rem),76rem);margin:2rem auto 4rem;padding:clamp(.75rem,2.5vw,2rem);box-sizing:border-box;background:#141b19;color:#f5efe2}.public-story-connections h2,.public-story-connections h3,.public-story-connections a{color:#f5efe2!important}.public-story-connections p,.public-story-connections small,.public-story-connections figcaption{color:#c8cfc6!important;line-height:1.5}.public-story-connections article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:clamp(.8rem,3vw,2rem);padding:1.2rem 0;border-top:1px solid #56635c}.public-story-connections article:nth-of-type(even) figure{order:2}.public-story-connections figure{margin:0;min-width:0}.public-story-connections img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#090d0c;display:block}.public-story-connections ul{list-style:none;padding:0;margin:0}.public-story-connections li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.2rem .65rem;border-top:1px solid #3e4943}.public-story-connections a{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:.2em;overflow-wrap:anywhere}.public-story-connections figure a{display:block}.public-story-connections a:focus-visible{outline:3px solid #e2ba75;outline-offset:3px}@media(max-width:650px){.public-story-connections article{grid-template-columns:1fr}.public-story-connections article:nth-of-type(even) figure{order:0}}';

export async function installPublicConversation(output){
 const map=JSON.parse(await fs.readFile(new URL('../knowledge/igor-public-content-map-20260714.json',import.meta.url),'utf8'));
 const media=JSON.parse(await fs.readFile(new URL('../data/public-media.json',import.meta.url),'utf8'));
 const social=JSON.parse(await fs.readFile(new URL('../knowledge/social-corpus-20260918.json',import.meta.url),'utf8')).moments;
 const ledger=JSON.parse(await fs.readFile(new URL('../knowledge/master-public-record-20260918.json',import.meta.url),'utf8')).records;
 for(const group of storyGroups){const image=media.records.find(r=>r.id===group.media);if(!image)throw Error('Missing story image');await fs.access(path.join(output,image.src.slice(1)));}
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
  const updated=html.replace(anchor,m=>renderConversation(records[0],photo,lang)+renderStoryConnections(social,ledger,media.records,lang)+m).replace('</head>',`<style data-public-conversation-css>${css}${storyCSS}</style></head>`);
  await fs.writeFile(file,updated);
  for(const [route,id] of [['','audience-pulse'],['influence','archive'],['library','library-data-shelves']]){
   const target=path.join(root,route,'index.html');
   const page=await fs.readFile(target,'utf8');
   const marker=new RegExp('<section\\b[^>]*id="'+id+'"[^>]*>');
   if(!marker.test(page))throw Error('Missing conversation discovery anchor '+lang+'/'+route);
   const link=`<p class="conversation-discovery"><a class="conversation-entry" href="${prefix}/journey/#public-conversation-iv-2024-002">${escape(copy[lang][6])} ↗</a> · <a class="conversation-entry" href="${prefix}/journey/#public-story-connections">${escape(storyLabels[lang][0])} ↗</a></p>`;
   await fs.writeFile(target,page.replace(marker,m=>m+link).replace('</head>','<style data-conversation-entry-css>.conversation-discovery{margin:1rem auto;max-width:76rem;padding-inline:1rem}.conversation-entry{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:.2em;overflow-wrap:anywhere}</style></head>'));
  }
 }
}
