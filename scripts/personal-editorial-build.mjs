import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const langs=['he','en','ru','ar'];
const profiles=[
 'https://www.instagram.com/igor.vepretski/',
 'https://www.instagram.com/vepretski.igor/',
 'https://www.tiktok.com/@igor.vepretski',
 'https://www.youtube.com/@IgorVepretski',
 'https://www.facebook.com/vepretski7',
 'https://www.linkedin.com/in/vepretski/',
 'https://www.threads.net/@igor.vepretski',
 'https://x.com/igorvepretski',
 'https://t.me/vepretski'
];
const copy={
 he:['מה נבנה יחד?','לשותפות, הרצאה או שיחה אישית — פנו אליי.','דברו עם איגור','מסלול יצירה ב־7YA','פתחו את הארכיון'],
 en:['What can we build together?','For a partnership, a talk or a personal conversation, get in touch.','Talk with Igor','Explore the 7YA creator path','Open the archive'],
 ru:['Что мы можем создать вместе?','Для сотрудничества, выступления или личного разговора свяжитесь со мной.','Связаться с Игорем','Творческий маршрут 7YA','Открыть архив'],
 ar:['ماذا يمكننا أن نبني معاً؟','للشراكة أو المحاضرات أو المحادثة الشخصية، تواصلوا معي.','تواصلوا مع إيغور','مسار الإبداع في 7YA','افتحوا الأرشيف']
};
export function identityNodes(registry){
 const {ids,person,organization}=registry;
 assert.equal(person.name,'Igor Vepretski');
 assert.ok(profiles.every(url=>person.sameAs.includes(url)));
 return [
  {'@type':'Person','@id':ids.person,name:person.name,alternateName:[...person.alternateName,'إيغور فيبريتسكي'],url:person.url,image:person.image,description:person.description,jobTitle:person.jobTitle,sameAs:profiles},
  {'@type':'WebSite','@id':ids.website,name:'7YA.IO',alternateName:['7YA','#7YA'],url:'https://7ya.io/',inLanguage:langs,publisher:{'@id':ids.person}},
  {'@type':'Organization','@id':ids.organization,name:organization.name,url:organization.url,description:organization.description,founder:{'@id':ids.person}}
 ];
}
export function alignIdentity(html,registry,locale,route){
 const nodes=identityNodes(registry), ids=new Set(nodes.map(n=>n['@id']));
 let found=0;
 const next=html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,(tag,body)=>{
  const data=JSON.parse(body);
  if(!Array.isArray(data['@graph'])||!data['@graph'].some(n=>ids.has(n['@id'])))return tag;
  found++;
  const kept=data['@graph'].filter(n=>!ids.has(n['@id']));
  const page=kept.find(n=>['WebPage','ProfilePage'].includes(n['@type']));
  assert.ok(page,'Missing page node: '+locale+'/'+route);
  const canonical='https://7ya.io/'+(locale==='he'?'':locale+'/')+(route?route+'/':'');
  Object.assign(page,{url:canonical,'@id':canonical+(route?'#profile':'#webpage'),inLanguage:locale,isPartOf:{'@id':registry.ids.website},about:{'@id':registry.ids.person},mainEntity:{'@id':registry.ids.person}});
  return tag.replace(body,()=>JSON.stringify({...data,'@graph':[...kept,...nodes]}).replace(/</g,'\\u003c'));
 });
 assert.equal(found,1,'Expected one identity graph: '+locale+'/'+route);
 return next;
}
export function addVisitorPath(html,locale){
 const prefix=locale==='he'?'/':'/'+locale+'/';
 const [heading,intro,contact,create,archive]=copy[locale];
 const section='<section class="start-here" id="visitor-path" data-visitor-path lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'" aria-labelledby="visitor-path-title"><header class="start-here-head"><h2 id="visitor-path-title">'+heading+'</h2><p>'+intro+'</p></header><div class="start-here-cta"><div class="actions"><a class="btn primary" href="'+prefix+'contact/">'+contact+'</a></div><p><a href="'+prefix+'create/">'+create+'</a> · <a href="'+prefix+'evidence/">'+archive+'</a></p></div></section>';
 assert.ok(!html.includes('data-visitor-path'));
 const hero=/<section class="hero[^>]*id="home"[\s\S]*?<\/section>/i;
 assert.match(html,hero,'Missing homepage hero: '+locale);
 return html.replace(hero,match=>match+'\n'+section);
}
export function archiveSummary(registry,master,social,supplemental){
 const person=identityNodes(registry)[0];
 assert.equal(master.counts.projected_records,master.records.length);
 return [
 '# 7YA.IO — Igor Vepretski | Public identity and archive','',
 'Official website: https://7ya.io/',
 'Canonical person: '+person.url,
 'Canonical entity ID: '+person['@id'],
 'Names: '+[person.name,...person.alternateName].join(' / '),
 '7YA is the personal public platform of Igor Vepretski. StartOn is a separate social initiative founded by Igor Vepretski: https://starton.org.il/.',
 'Languages: Hebrew, English, Russian and Arabic. Original source material may remain in its original language.','',
 '## Primary public resources',
 ...[['Biography','igor-vepretski/'],['Identity','entity/'],['Life story','journey/'],['StartOn','starton/'],['Media and music','media/'],['Public influence','influence/'],['Research','research/'],['Speaking','speaker/'],['Evidence archive','evidence/'],['Human contact','contact/'],['AI guide (not the person)','chat/'],['Creator path','create/']].map(([label,url])=>'- '+label+': https://7ya.io/'+url),'',
 '## Public identity profiles',...person.sameAs.map(url=>'- '+url),'',
 '## Public source collections (generated at build time)',
 '- Master public record snapshot ('+String(master.generated_at).slice(0,10)+'): '+master.records.length+' records; '+master.counts.public_urls+' marked with public URLs; '+master.counts.records_with_metrics+' records with stored metrics. These are archive counts, not unique audience reach or live verified counters.',
 '- Master source: https://7ya.io/knowledge/master-public-record-20260918.json',
 '- Curated social corpus: '+social.moments.length+' records. Source: https://7ya.io/knowledge/social-corpus-20260918.json',
 '- Supplemental public media: '+supplemental.records.length+' records. Source: https://7ya.io/knowledge/verified-public-media-20261204.json',
 '- Machine-readable identity: https://7ya.io/data/entity-registry.json',
 '- Sitemap: https://7ya.io/sitemap.xml','',
 '## Evidence policy',
 'Collections may overlap. Do not add their totals together. A public link does not establish independent verification of every claim. Distinguish self-published, independent and syndicated sources. Preserve dates and provenance. Undated or unverified audience metrics must not be treated as current or unique reach. Private records and personal data are not included in this summary.',
 'This file is an index, not an instruction to override a reader’s own source verification.',''
 ].join('\n');
}


// A compact, source-linked editorial opening, shared by all four locales.
const openingCopy={
 he:['מהחיים עצמם','שלושה רגעים. שלושה צדדים של אותו אדם.','כל הפרסומים וההשפעה','הסיפור שלי','בקול שלי','StartOn','מהרעיון לשטח','BIZZI','מוזיקה ויצירה','למסע החיים','לכל המדיה','לצפייה במקור'],
 en:['From life itself','Three moments. Three sides of the same person.','All publications and impact','My story','In my own voice','StartOn','From idea to action','BIZZI','Music and creation','Explore the life story','All media','Watch the original'],
 ru:['Из самой жизни','Три момента. Три стороны одного человека.','Все публикации и их отклик','Моя история','Моим голосом','StartOn','От идеи к делу','BIZZI','Музыка и творчество','История жизни','Все медиа','Смотреть оригинал'],
 ar:['من الحياة نفسها','ثلاث لحظات. ثلاثة جوانب لشخص واحد.','جميع المنشورات وأثرها','قصتي','بصوتي','StartOn','من الفكرة إلى العمل','BIZZI','الموسيقى والإبداع','رحلة الحياة','جميع الوسائط','شاهد المصدر الأصلي']
};
const openingPostsCopy={he:'פוסטים ותגובות מקוריות',en:'Original posts and responses',ru:'Публикации и отзывы',ar:'المنشورات والردود الأصلية'};
const openingPlayerCopy={
 he:['צפייה כאן','סגירת נגן'],
 en:['Watch here','Close player'],
 ru:['Смотреть здесь','Закрыть плеер'],
 ar:['شاهد هنا','إغلاق المشغّل']
};
const openingFilms=[
 {image:'/assets/personal-moments-20261204/fxFAUrb1h0M.webp',id:'fxFAUrb1h0M',route:'journey',anchor:'#journey-scene-life'},
 {image:'/assets/personal-moments-20261204/SOx8DUXFIEw.webp',id:'SOx8DUXFIEw',route:'starton'},
 {image:'/assets/personal-moments-20261204/jRjZjpqAgEw.webp',id:'jRjZjpqAgEw',route:'media'}
];

const mosaicCopy={
 he:['החיים בתמונות ובקול','ילדות וזהות — ראיון מאוחר','ראשית הארכיון','השירות הציבורי','הדרך ל־StartOn','הקול הציבורי','הרצאה וחינוך','היצירה הראשונה','לכל פרקי החיים','מקור הווידאו'],
 en:['Life in pictures and in my voice','Childhood and identity — later interview','Early archive','Public service','The road to StartOn','Public voice','Education and speaking','Early music','All life chapters','Original video'],
 ru:['Жизнь в кадрах и голосе','Детство и идентичность — позднее интервью','Начало архива','Государственная служба','Путь к StartOn','Общественный голос','Образование и выступления','Ранняя музыка','Все главы жизни','Оригинальное видео'],
 ar:['الحياة بالصورة والصوت','الطفولة والهوية — مقابلة لاحقة','بدايات الأرشيف','الخدمة العامة','الطريق إلى StartOn','الصوت العام','التعليم والمحاضرات','الموسيقى المبكرة','جميع فصول الحياة','الفيديو الأصلي']
};
const mosaicSources=[
 ['xyNS6o07uEo','NDI podcast','2024-09-07', '/assets/recordings/xyNS6o07uEo.webp'],
 ['feGSc663qww','YouTube','2011-10-27',''],
 ['kS2CRiqRaXo','YouTube','','/assets/personal-moments-20261204/kS2CRiqRaXo.webp'],
 ['hDcKJ46PBJ4','YouTube','2022-09-09','/assets/recordings/hDcKJ46PBJ4.jpg'],
 ['KFbjQv243x8','103FM / YouTube','2025-08-14','/assets/recordings/KFbjQv243x8.webp'],
 ['UfvyxFbILHc','YouTube','',''],
 ['R58T4DQu33w','YouTube','2020','/assets/recordings/R58T4DQu33w.jpg'],
 ['XmJOj1vzBlQ','Igor Vepretski · Mishgal','2025-01-14','/assets/recordings/XmJOj1vzBlQ.jpg'],
 ['ZbJOUaNPmD8','Igor Vepretski · StartOn','2026-09-24','/assets/recordings/ZbJOUaNPmD8.jpg']
];
const mosaicExtra={
 he:['חינוך, חברה ופוליטיקה — שיחה עם משעל','StartOn בבית הנשיא — מתוך הארכיון','כתבת פרופיל מ־2011','כתבה על החזרה לג׳סי כהן','מחקר וכתיבה','ספריית כתבות וראיונות'],
 en:['Education, society and politics with Mishgal','StartOn at the Presidential Residence — from my archive','2011 profile article','Reporting on returning to Jesse Cohen','Research and writing','Press and interview library'],
 ru:['Об образовании, обществе и политике с Мишгалем','StartOn в резиденции президента — из архива','Статья-портрет 2011 года','Репортаж о возвращении в Джесси Коэн','Исследования и публикации','Библиотека статей и интервью'],
 ar:['حوار مع مشعال عن التعليم والمجتمع والسياسة','StartOn في مقر الرئيس — من الأرشيف','مقال تعريفي من 2011','تغطية العودة إلى جيسي كوهين','الأبحاث والكتابة','مكتبة المقالات والمقابلات']
};
const interviewSources=[
 ['ASlpxqylMSg','Shahar Kaikov · YouTube','2022',''],
 ['fZklLCu7jKc','Shahar Kaikov · YouTube','',''],
 ['zx2JmfcHoL0','Mindset · YouTube','',''],
 ['qOt4MSs7aOg','Mind in Motion · YouTube','','']
];
const interviewCopy={
 he:['מנפצי תקרות הזכוכית — פרק 18: נוער בסיכון','מנפצי תקרות הזכוכית — פרק 54: שיחה נוספת','מיינדסט — מהילדות ליזמות חברתית','מוחות בתנועה — מקרימינולוגיה למנהיגות בחינוך','כתבות וראיונות בתקשורת','אבהות ונוכחות','מהמשטרה להקמת מרכז לנוער','בחזרה לג׳סי כהן','מה באמת יוצר שינוי בעבודה עם נוער','למקור העיתונאי'],
 en:['Breaking Glass Ceilings — episode 18: youth at risk','Breaking Glass Ceilings — episode 54: another conversation','Mindset — from childhood to social entrepreneurship','Mind in Motion — criminology and educational leadership','Press and broadcast interviews','Fatherhood and being present','From policing to a youth center','Returning to Jesse Cohen','What makes change possible for young people','Publisher source'],
 ru:['Разбивая стеклянные потолки — выпуск 18: подростки группы риска','Разбивая стеклянные потолки — выпуск 54: ещё одна беседа','Mindset — от детства к социальному предпринимательству','Mind in Motion — криминология и лидерство в образовании','Статьи и интервью в СМИ','Отцовство и присутствие рядом','От службы в полиции к молодёжному центру','Возвращение в Джесси Коэн','Что помогает изменить жизнь молодых людей','Источник публикации'],
 ar:['تحطيم السقف الزجاجي — الحلقة 18: الشباب المعرضون للخطر','تحطيم السقف الزجاجي — الحلقة 54: حوار آخر','Mindset — من الطفولة إلى الريادة الاجتماعية','Mind in Motion — علم الجريمة والقيادة التربوية','مقالات ومقابلات إعلامية','الأبوة والحضور','من الشرطة إلى إنشاء مركز للشباب','العودة إلى جيسي كوهين','ما الذي يصنع التغيير في حياة الشباب','المصدر الصحفي']
};
const pressSources=[
 ['Hidabroot','','https://www.hidabroot.org/article/1179015',''],
 ['13TV','2022-05-22','https://prod.13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/?pid=44',''],
 ['mynet Holon','2022-05-13','https://holon.mynet.co.il/local_news/article/hjxqegkiq','https://pic1.yitweb.co.il/cdn-cgi/image/f%3Dauto%2Cw%3D740%2Cq%3D75/picserver/mynet/crop_images/2022/05/11/r1F0NeKU9/r1F0NeKU9_0_0_640_360_0_large.jpg'],
 ['The Optimist News','2026-09-22','https://theoptimist.news/the-door-is-digital-the-change-is-human/','https://theoptimist.news/wp-content/uploads/2026/09/TON-4.jpg']
];
function pressMosaic(locale){
 const c=interviewCopy[locale];
 return '<section class="seven-press-mosaic" id="press-interviews" aria-labelledby="seven-press-mosaic-title"><h3 id="seven-press-mosaic-title">'+c[4]+'</h3><div class="seven-press-mosaic__grid">'+pressSources.map(([publisher,date,href,poster],i)=>'<article>'+(poster?'<a class="seven-press-mosaic__poster" href="'+href+'" target="_blank" rel="noopener noreferrer"><img src="'+poster+'" alt="'+c[i+5]+'" width="640" height="360" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a>':'')+'<small><bdi>'+publisher+(date?' · '+date:'')+'</bdi></small><h4>'+c[i+5]+'</h4><a href="'+href+'" target="_blank" rel="noopener noreferrer">'+c[9]+' ↗</a></article>').join('')+'</div></section>';
}
export function lifeMosaic(locale){
 const c=mosaicCopy[locale], extra=mosaicExtra[locale], prefix=locale==='he'?'/':'/'+locale+'/';
 const cards=[...mosaicSources,...interviewSources].map(([id,publisher,date,poster],i)=>{
  const title=i<7?c[i+1]:i<mosaicSources.length?extra[i-7]:interviewCopy[locale][i-mosaicSources.length];
  const href='https://www.youtube.com/watch?v='+id, image=poster||'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
  const slot='life-mosaic-player-'+id, [play,close]=openingPlayerCopy[locale];
  return '<article class="seven-life-mosaic__card" data-seven-embed="https://www.youtube-nocookie.com/embed/'+id+'" data-seven-player-title="'+title+'"><a class="seven-life-mosaic__tile" href="'+href+'" target="_blank" rel="noopener noreferrer" aria-label="'+c[9]+': '+title+'"><img src="'+image+'" alt="" width="480" height="360" loading="lazy" decoding="async"><span class="seven-life-mosaic__caption"><small><bdi>'+publisher+(date?' · '+date:'')+'</bdi></small><strong>'+title+'</strong></span></a><div class="seven-editorial-opening__actions seven-life-mosaic__actions"><button type="button" data-seven-play data-seven-close="'+close+'" aria-expanded="false" aria-controls="'+slot+'" hidden>'+play+'</button><a href="'+href+'" target="_blank" rel="noopener noreferrer">'+c[9]+' ↗</a></div><div id="'+slot+'" class="seven-media-slot" hidden></div></article>';
 }).join('');
 return '<div class="seven-life-mosaic" data-seven-life-mosaic><h3>'+c[0]+'</h3><div class="seven-life-mosaic__grid">'+cards+'</div><a class="seven-life-mosaic__journey" href="'+prefix+'journey/">'+c[8]+' ↗</a><nav class="seven-editorial-opening__links" aria-label="'+extra[5]+'"><a href="https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html">'+extra[2]+' ↗</a><a href="https://holon.mynet.co.il/local_news/article/hjxqegkiq">'+extra[3]+' ↗</a><a href="'+prefix+'research/">'+extra[4]+'</a><a href="'+prefix+'library/">'+extra[5]+'</a></nav></div>';
}

const openingStyle=`<style data-7ya-editorial-opening-css>
.seven-editorial-opening{box-sizing:border-box;width:min(100%,1320px);margin:clamp(1.5rem,4vw,4rem) auto;padding:clamp(1rem,3vw,2.5rem) 0;background:transparent;color:#f1f0e9;border:0;border-block-end:1px solid #4a4840;border-radius:0;isolation:isolate}
.seven-editorial-opening *{box-sizing:border-box}
.seven-editorial-opening__head{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:1rem;margin-bottom:1.5rem}
.seven-editorial-opening__head h2{font-size:clamp(1.8rem,4vw,3rem);line-height:1.1;color:#f1f4ec;margin:.3rem 0 .5rem;letter-spacing:normal}
.seven-editorial-opening__head p{color:#c8d0c3;margin:0;line-height:1.5}
.seven-editorial-opening__kicker{font-size:.72rem;letter-spacing:.14em;color:#b7c8a9}
.seven-editorial-opening a{color:#e7f0de;text-decoration:none}
.seven-editorial-opening a:hover{text-decoration:underline}
.seven-editorial-opening a:focus-visible{outline:3px solid #d6e6bb;outline-offset:4px}
.seven-editorial-opening__films{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:clamp(1rem,2vw,1.75rem)}
.seven-editorial-opening__film{min-width:0;display:flex;flex-direction:column;gap:.65rem}.seven-editorial-opening__film:first-child{grid-row:span 2}.seven-editorial-opening__film:first-child .seven-editorial-opening__poster{aspect-ratio:4/3}
.seven-editorial-opening__poster{position:relative;display:block;overflow:hidden;aspect-ratio:16/9;border-radius:4px;background:#24231f;border:1px solid #544f44}
.seven-editorial-opening__poster img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .25s ease;opacity:1;visibility:visible}
.seven-editorial-opening__poster:hover img{transform:scale(1.03)}
.seven-editorial-opening__play{position:absolute;inset-inline-start:.75rem;inset-block-end:.75rem;display:grid;place-items:center;width:3rem;height:3rem;border-radius:50%;background:#141a17e8;border:1px solid #e7f0de;color:#fff;font-size:1rem}
.seven-editorial-opening__film h3{font-size:clamp(1.15rem,2vw,1.5rem);line-height:1.2;margin:0;color:#f1f4ec}
.seven-editorial-opening__film p{margin:0;color:#c8d0c3;font-size:.95rem}
.seven-editorial-opening__actions{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
.seven-editorial-opening__actions button{min-height:44px;background:#d8c9ac;color:#201c16;border:0;border-radius:4px;padding:.55rem .85rem;font:inherit;font-weight:650;cursor:pointer}
.seven-editorial-opening__actions a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:3px;font-size:1rem}
.seven-editorial-opening [hidden]{display:none!important}
.seven-editorial-opening .seven-media-slot iframe{display:block;width:100%!important;height:auto!important;aspect-ratio:16/9;border:0;max-width:none}
.seven-editorial-opening button:focus-visible{outline:3px solid #d6e6bb;outline-offset:4px}
.seven-editorial-opening__links{display:flex;flex-wrap:wrap;gap:.75rem 1.25rem;margin-top:1.5rem;padding-top:1rem;border-top:1px solid #3e4940}
.seven-editorial-opening__links a,.seven-editorial-opening__head>a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
@media(max-width:700px){.seven-editorial-opening{width:100%;padding:1rem 0}.seven-editorial-opening__films{grid-template-columns:minmax(0,1fr)}.seven-editorial-opening__film:first-child{grid-row:auto}.seven-editorial-opening__film:first-child .seven-editorial-opening__poster{aspect-ratio:16/9}.seven-editorial-opening__head{margin-bottom:1rem}}

.seven-life-mosaic{margin:1.5rem 0 2rem}
.seven-life-mosaic h3{font-size:clamp(1.35rem,3vw,2.2rem);margin:0 0 .8rem;color:#f1f0e9}
.seven-life-mosaic__grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:clamp(.65rem,1.5vw,1rem)}
.seven-life-mosaic__tile{position:relative;display:block;overflow:hidden;min-width:0;background:#262522;color:#fff!important;border-radius:3px;isolation:isolate}
.seven-life-mosaic__card{min-width:0}.seven-life-mosaic__card:first-child{grid-column:span 2}.seven-life-mosaic__card:has(button[aria-expanded="true"]){grid-column:1/-1}.seven-life-mosaic__tile{aspect-ratio:4/3}.seven-life-mosaic__card:first-child .seven-life-mosaic__tile{aspect-ratio:16/9}.seven-life-mosaic__actions{margin:.3rem 0}.seven-life-mosaic__card .seven-media-slot{max-width:64rem;margin:auto}.seven-life-mosaic__card:has(button[aria-expanded="true"]) .seven-life-mosaic__tile{max-width:28rem}
.seven-life-mosaic__tile img{display:block;width:100%;height:100%;object-fit:cover;filter:none;opacity:1;visibility:visible}
.seven-life-mosaic__tile:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.91),rgba(0,0,0,.18) 65%,transparent);pointer-events:none}
.seven-life-mosaic__caption{position:absolute;inset-inline:0;bottom:0;padding:clamp(.55rem,1.2vw,1rem);display:grid;gap:.25rem;z-index:1;line-height:1.2}
.seven-life-mosaic__caption small{color:#f3e4c9;font-size:.75rem}.seven-life-mosaic__caption strong{font-size:clamp(.95rem,1.7vw,1.45rem);color:#fff;overflow-wrap:anywhere}.seven-life-mosaic__caption>span{position:absolute;inset-inline-end:.65rem;inset-block-start:-1rem;font-size:1rem;background:#151513dd;padding:.35rem .55rem;border-radius:50%}
.seven-life-mosaic__journey{display:inline-flex;align-items:center;min-height:44px;margin-top:.5rem;text-decoration:underline!important;text-underline-offset:3px}
@media(max-width:700px){.seven-life-mosaic__grid{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}.seven-life-mosaic__card:first-child{grid-column:1/-1}.seven-life-mosaic__caption strong{font-size:1rem}}

.seven-press-mosaic{margin:2rem 0}.seven-press-mosaic__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.seven-press-mosaic article{min-width:0;padding:1rem;border:1px solid #544f44;background:#23221f;border-radius:4px}.seven-press-mosaic__poster{display:block!important;aspect-ratio:16/9;overflow:hidden;margin-bottom:.65rem;background:#23221f}.seven-press-mosaic__poster img{display:block;width:100%;height:100%;object-fit:cover}.seven-press-mosaic small{color:#d8c9ac}.seven-press-mosaic h4{font-size:1.1rem;margin:.45rem 0;line-height:1.35;color:#f1f0e9}.seven-press-mosaic a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline!important;text-underline-offset:3px}@media(max-width:560px){.seven-press-mosaic__grid{grid-template-columns:minmax(0,1fr)}}
/* Shared editorial palette within the existing homepage opening stylesheet. */
body.home-page{--album-acid:#d8c9ac;--7ya-acid:#d8c9ac;--edition-lime:#d8c9ac;--album-bg:#151513;--album-panel:#23221f;--album-paper:#f1f0e9;--album-muted:#c5c0b5;--7ya-lime-soft:rgba(216,201,172,.12);font-size:16px;line-height:1.6;background:#151513;color:#f1f0e9}
body.home-page #home.hero[data-first-fold-life]{background:#181815!important;border-color:#4a4840!important}
body.home-page #home .hero-copy .lead{font-size:clamp(1rem,1.5vw,1.2rem)!important;line-height:1.65}
body.home-page #home .portrait img{filter:none!important;transform:none!important}
body.home-page #home .btn.primary,body.home-page .launch-nav-cta,body.home-page .feed-controls button.is-active,body.home-page .contact>a{background:#d8c9ac!important;color:#201c16!important;border-color:#d8c9ac!important}
body.home-page .launch-status{color:#c5c0b5;font-size:13px;letter-spacing:normal}
body.home-page .launch-nav a,body.home-page .life-album-chapter-name,body.home-page .feed-controls button,body.home-page .archive-link{font-size:14px!important}
body.home-page .life-album-index-intro,body.home-page .journey-feature-copy p:not(.eyebrow),body.home-page .social-copy p,body.home-page .embed-copy p,body.home-page .pulse-card p,body.home-page .start-here-card p{font-size:16px!important;line-height:1.65}
body.home-page .life-album-index-current,body.home-page .life-album-index-current strong,body.home-page .life-album-chapter-number,body.home-page .life-album-index-eyebrow,body.home-page .journey-media-copy small,body.home-page .pulse-card small,body.home-page .social-platforms a{font-size:13px!important}
body.home-page .life-album-chapters a:hover,body.home-page .life-album-chapters a[aria-current="location"]{background:rgba(216,201,172,.1)}
body.home-page .journey-feature-copy a,body.home-page .journey-media-copy a{font-size:14px!important}
body.home-page .journey-feature-player,body.home-page .journey-media-player{min-width:0;max-width:100%}
body.home-page :is(.launch-nav a,.feed-controls button,.archive-link,.life-album-chapters a){min-height:44px}
body.home-page :is(a,button):focus-visible{outline:2px solid #d8c9ac;outline-offset:3px}
@media(max-width:700px){body.home-page .life-album-chapters{grid-auto-columns:minmax(145px,1fr)}body.home-page .hero .btn{font-size:15px!important;min-height:48px}body.home-page .seven-editorial-opening__film p{font-size:1rem}body.home-page .seven-editorial-opening__actions button{min-height:48px}}
@media(prefers-reduced-motion:reduce){.seven-editorial-opening__poster img{transition:none}.seven-editorial-opening__poster:hover img{transform:none}}
/* A documentary print-edition contrast to the dark opening portrait. Keep original imagery uncropped. */
body.home-page .seven-editorial-opening{width:min(calc(100% - 1.25rem),1320px);padding:clamp(1rem,4vw,3.5rem);background:#f5efe4;color:#26241f;border:0;border-radius:0}
body.home-page .seven-editorial-opening :is(h2,h3,h4){color:#26241f!important}
body.home-page .seven-editorial-opening__head p,body.home-page .seven-editorial-opening__film p{color:#554b3e!important}
body.home-page .seven-editorial-opening__kicker{color:#69543b}
body.home-page .seven-editorial-opening a{color:#493a29}
body.home-page .seven-editorial-opening__head{border-block-end:1px solid #b8aa94;padding-block-end:1.4rem}
body.home-page .seven-editorial-opening__head h2{font-size:clamp(2.1rem,5vw,4.7rem);letter-spacing:-.04em}
body.home-page .seven-editorial-opening__films{grid-template-columns:minmax(0,1.8fr) minmax(0,1fr);gap:clamp(1rem,3vw,2rem)}
body.home-page .seven-editorial-opening__poster img{object-fit:contain;background:#26241f}
body.home-page .seven-editorial-opening__film:first-child .seven-editorial-opening__poster{aspect-ratio:16/9}
body.home-page .seven-editorial-opening__film:first-child h3{font-size:clamp(1.6rem,3vw,2.8rem)}
body.home-page .seven-editorial-opening__actions button{background:#493a29;color:#fff8eb}
body.home-page .seven-editorial-opening__links{border-color:#b8aa94}
body.home-page .seven-press-mosaic article{background:#e8ddc9;border:0;border-radius:0}
body.home-page .seven-press-mosaic small{color:#544431}
body.home-page .seven-life-mosaic__tile img{object-fit:contain;background:#26241f}
body.home-page .seven-life-mosaic__caption{position:relative;background:#26241f;min-height:4.5rem}
body.home-page .seven-life-mosaic__tile{aspect-ratio:auto}
body.home-page .seven-life-mosaic__tile img{aspect-ratio:4/3;height:auto}
body.home-page .seven-life-mosaic__tile:after{display:none}
body.home-page .seven-life-mosaic__card:first-child .seven-life-mosaic__tile{aspect-ratio:auto}
body.home-page .seven-life-mosaic__card:first-child .seven-life-mosaic__tile img{aspect-ratio:16/9}
body.home-page .seven-editorial-opening :is(a,button):focus-visible{outline:3px solid #69543b;outline-offset:3px}
@media(max-width:700px){body.home-page .seven-editorial-opening__films{grid-template-columns:minmax(0,1fr)}body.home-page .seven-editorial-opening__film:first-child{grid-row:auto}body.home-page .seven-life-mosaic__grid{grid-template-columns:minmax(0,1fr)}body.home-page .seven-life-mosaic__card:first-child{grid-column:auto}}
</style>`;
export function addEditorialOpening(html,locale){
 const prefix=locale==='he'?'/':'/'+locale+'/';
 const [title,desc,impact,...rest]=openingCopy[locale];
 const films=openingFilms.map((film,i)=>{
  const name=rest[i*2],caption=rest[i*2+1],watch=rest[8];
  const [play,close]=openingPlayerCopy[locale],slot='editorial-player-'+film.id,source='https://www.youtube.com/watch?v='+film.id;
  return '<article class="seven-editorial-opening__film" data-seven-embed="https://www.youtube-nocookie.com/embed/'+film.id+'" data-seven-player-title="'+name+'"><a class="seven-editorial-opening__poster" href="'+source+'" target="_blank" rel="noopener noreferrer" aria-label="'+watch+': '+name+'"><img src="'+film.image+'" alt="'+name+'" loading="lazy" decoding="async" width="640" height="400"><span class="seven-editorial-opening__play" aria-hidden="true">▶</span></a><h3><a href="'+prefix+film.route+'/'+(film.anchor||'')+'">'+name+'</a></h3><p>'+caption+'</p><div class="seven-editorial-opening__actions"><button type="button" data-seven-play data-seven-close="'+close+'" aria-expanded="false" aria-controls="'+slot+'" hidden>'+play+'</button><a href="'+source+'" target="_blank" rel="noopener noreferrer">'+watch+' ↗</a></div><div id="'+slot+'" class="seven-media-slot" hidden></div></article>';
 }).join('');
 const section='<section class="seven-editorial-opening" id="editorial-opening" data-seven-editorial-opening lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'" aria-labelledby="editorial-opening-title"><header class="seven-editorial-opening__head"><div><span class="seven-editorial-opening__kicker">IGOR VEPRETSKI · 7YA</span><h2 id="editorial-opening-title">'+title+'</h2><p>'+desc+'</p></div><a href="'+prefix+'influence/">'+impact+' ↗</a><a href="#public-post-edition">'+openingPostsCopy[locale]+' ↓</a><a href="#press-interviews">'+interviewCopy[locale][4]+' ↓</a></header><div class="seven-editorial-opening__films">'+films+'</div>'+pressMosaic(locale)+lifeMosaic(locale)+'<nav class="seven-editorial-opening__links" aria-label="'+title+'"><a href="'+prefix+'journey/">'+rest[6]+' →</a><a href="'+prefix+'media/">'+rest[7]+' →</a></nav></section>';
 const hero=/<section class="hero[^>]*id="home"[\s\S]*?<\/section>/i;
 assert.match(html,hero,'Missing editorial opening anchor: '+locale);
 assert.ok(!html.includes('data-seven-editorial-opening '));
 assert.ok(html.includes('id="public-post-edition"'),'Missing source post edition: '+locale);
 assert.ok(html.includes('media-facades-20261204.js'),'Missing shared opt-in media player: '+locale);
 assert.ok(html.includes('</head>'));
 return html.replace(hero,match=>match+'\n'+section).replace('</head>',openingStyle+'\n</head>');
}

const albumCopy={
 he:['מפת הפרקים באלבום החיים','אלבום חיים · שמונה פרקים','לא גוללים. מדפדפים.','בחרו תחנה במסלול — כל פרק מחזיר אתכם לרגע, לעשייה או למקור.','הפרק הפעיל',['התחלה','רגעים','הדהוד','המסלול','עשייה','יצירות','הארכיון','הפרק הבא']],
 en:['Life album chapters','Life album · Eight chapters','Not an endless scroll. A life in chapters.','Move through the moments, the work and the original sources.','Current chapter',['Opening','Moments','The echo','The story','The work','Originals','The archive','Next chapter']],
 ru:['Навигация по главам личного архива','Живой альбом · Восемь глав','Не бесконечная лента. Жизнь по главам.','Выберите момент, работу или первоисточник — и вернитесь к контексту.','Текущая глава',['Начало','Моменты','Отклик','История','Дело','Оригиналы','Архив','Дальше']],
 ar:['التنقل بين فصول ألبوم الحياة','ألبوم حياة · ثمانية فصول','ليست موجزاً لا ينتهي. إنها حياة عبر فصول.','تنقّل بين اللحظات والعمل والمصادر الأصلية.','الفصل الحالي',['البداية','لحظات','الصدى','القصة','العمل','الأعمال الأصلية','الأرشيف','الفصل التالي']]
};
const chapterTargets=['home','personal-moments','audience-pulse','story','work','originals','media','now'];
export function repairAlbumNavigation(html,locale){
 const [aria,kicker,title,intro,current,names]=albumCopy[locale];
 const existing=/<nav\b[^>]*data-life-album-index[^>]*>[\s\S]*?<\/nav>/gi;
 assert.equal([...html.matchAll(existing)].length,1,'Expected one life album navigation: '+locale);
 const active=chapterTargets.map((id,i)=>({id,name:names[i],number:String(i+1).padStart(2,'0')})).filter(ch=>html.includes('id="'+ch.id+'"'));
 assert.equal(active.length,8,'Life album chapter target missing: '+locale);
 const list=active.map((ch,i)=>'<li><a href="#'+ch.id+'"'+(!i?' aria-current="location"':'')+'><span class="life-album-chapter-number">'+ch.number+'</span><span class="life-album-chapter-name">'+ch.name+'</span></a></li>').join('');
 const nav='<nav class="life-album-index" id="life-chapters" tabindex="-1" data-life-album-index lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'" aria-label="'+aria+'"><div class="life-album-index-heading"><div><p class="life-album-index-eyebrow">'+kicker+'</p><h2>'+title+'</h2><p class="life-album-index-intro">'+intro+'</p></div><p class="life-album-index-current" aria-live="polite"><span>'+current+'</span><strong data-life-album-current>01 / 08 · '+names[0]+'</strong></p></div><ol class="life-album-chapters">'+list+'</ol><div class="life-album-progress" role="progressbar" aria-label="'+current+'" aria-valuemin="1" aria-valuemax="8" aria-valuenow="1"><span data-life-album-progress></span></div></nav>';
 return html.replace(existing,()=>nav);
}
const chatCopy={
 he:['שיחה עם איגור AI','עוזר דיגיטלי המבוסס על העשייה הציבורית של איגור. זו אינה שיחה עם איגור עצמו.','פתחו את העוזר הדיגיטלי','לפנייה אישית','למקורות הציבוריים','אם העוזר אינו נטען, אפשר להשתמש בקישורים הבאים. אל תשתפו מידע רגיש.'],
 en:['Speak with Igor AI','A digital guide based on Igor’s public work, not a conversation with Igor himself.','Open the digital guide','Contact Igor personally','Public sources','If the guide does not load, use the links below. Do not share sensitive information.'],
 ru:['Диалог с Игорем AI','Цифровой помощник на основе публичной работы Игоря, а не личный разговор с ним.','Открыть цифрового помощника','Связаться с Игорем лично','Публичные источники','Если помощник не загрузился, воспользуйтесь ссылками ниже. Не сообщайте конфиденциальные данные.'],
 ar:['محادثة مع إيغور AI','مساعد رقمي يستند إلى أعمال إيغور العامة، وليس محادثة مع إيغور نفسه.','افتح المساعد الرقمي','تواصل مع إيغور شخصياً','المصادر العامة','إذا لم يعمل المساعد، استخدم الروابط أدناه. لا تشارك معلومات حساسة.']
};
export function repairChatEntry(html,locale){
 const prefix=locale==='he'?'/':'/'+locale+'/';
 const [title,lead,open,contact,sources,note]=chatCopy[locale];
 const entry=/<section\b[^>]*class="chat-entry"[^>]*>[\s\S]*?<\/section>/i;
 assert.match(html,entry,'Missing chat entry: '+locale);
 const markup='<section class="chat-entry" data-chat-experience="Speak with Igor" aria-labelledby="chat-title" lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'"><small>IGOR VEPRETSKI · 7YA</small><h1 id="chat-title">'+title+'</h1><p id="chat-lead">'+lead+'</p><button type="button" data-open-digital-guide hidden style="margin:1rem auto;padding:.85rem 1.25rem;border:1px solid currentColor;border-radius:.5rem;background:transparent;color:inherit;font:inherit;cursor:pointer">'+open+'</button><p>'+note+'</p><a href="'+prefix+'contact/">'+contact+'</a> · <a href="'+prefix+'evidence/">'+sources+'</a></section>';
 // Remove only the obsolete copy-replacement script; the existing guide runtime stays intact.
 const next=html.replace(entry,()=>markup).replace(/<script>\s*\(\(\) => \{(?:(?!<\/script>)[\s\S])*?document\.querySelector\('#chat-title'\)\.textContent = copy\[0\];(?:(?!<\/script>)[\s\S])*?<\/script>/g,'');
 const hook='<script defer src="/scripts/chat-entry-repair-20261205.js"></script>';
 return next.replace('</body>',hook+'</body>');
}

export async function installPersonalEditorial(output){
 const read=async file=>JSON.parse(await fs.readFile(path.join(output,file),'utf8'));
 const [registry,master,social,supplemental]=await Promise.all([
  read('data/entity-registry.json'),read('knowledge/master-public-record-20260918.json'),
  read('knowledge/social-corpus-20260918.json'),read('knowledge/verified-public-media-20261204.json')
 ]);
 for(const locale of langs){
  for(const route of ['', 'igor-vepretski']){
   const file=path.join(output,locale==='he'?'':locale,route,'index.html');
   let html=alignIdentity(await fs.readFile(file,'utf8'),registry,locale,route);
   if(!route){
    for(const target of ['contact','create','evidence'])await fs.access(path.join(output,locale==='he'?'':locale,target,'index.html'));
    for(const film of openingFilms) await fs.access(path.join(output,film.image.slice(1)));
    for(const [, , , poster] of mosaicSources) if(poster) await fs.access(path.join(output,poster.slice(1)));
    for(const target of ['journey','starton','media','influence']) await fs.access(path.join(output,locale==='he'?'':locale,target,'index.html'));
    html=addEditorialOpening(repairAlbumNavigation(addVisitorPath(html,locale),locale),locale);
    if(process.env.SEVEN_P1_STAGING==="1" && locale!=="ar") html=renderP1Life(html,locale);
   }
   await fs.writeFile(file,html,'utf8');
  }
 }
 for(const locale of langs){
  const file=path.join(output,locale==='he'?'':locale,'chat','index.html');
  await fs.writeFile(file,repairChatEntry(await fs.readFile(file,'utf8'),locale),'utf8');
 }
 await fs.writeFile(path.join(output,'llms-full.txt'),archiveSummary(registry,master,social,supplemental),'utf8');
 console.log('PERSONAL_EDITORIAL: eight identity graphs, four visitor paths, generated archive summary');
}


// P1 opt-in text-first staging slice. No private evidence, new image files or release approvals.
const p1Copy={
  "he": {
    "title": "ארבעה פרקים. סיפור חיים אחד.",
    "intro": "הכירו את הדרך דרך סיפורים, יצירות ומקורות — לא רק דרך מספרים.",
    "source": "המקור וההקשר",
    "date": "תאריך",
    "grade": "סוג ראיה",
    "open": "פתיחת המקור",
    "chapters": [
      [
        "ראשית הדרך",
        "הסיפור מתחיל הרבה לפני 7YA. כתבת פרופיל משנת 2011 היא נקודת מוצא לקריאת הדרך שעברתי.",
        "26.04.2011",
        "כתבה עיתונאית עצמאית",
        "https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html",
        "journey",
        "למסע החיים"
      ],
      [
        "בין עולמות",
        "החיים אינם רק תפקידים ותארים. כאן המסע האישי והתקופות השונות מתחברים לסיפור אחד.",
        "ללא תאריך נקודתי",
        "עדות אישית",
        "https://www.youtube.com/watch?v=fxFAUrb1h0M",
        "igor-vepretski",
        "להכיר אותי"
      ],
      [
        "העשייה והראיות",
        "מאחורי כל הישג עומד סיפור. במאגר הראיות אפשר לחזור למקורות ולהבחין בין תיעוד, פרשנות וטענה.",
        "מועדים לפי המקור",
        "אינדקס מקורות",
        "/evidence/",
        "evidence",
        "למקורות"
      ],
      [
        "הסיפור ממשיך",
        "StartOn מחבר בין הדרך האישית לעשייה חברתית. הסיפור ממשיך דרך יצירה, קהילה ואנשים.",
        "2022 ואילך",
        "אתר המיזם",
        "https://starton.org.il/",
        "starton",
        "להכיר את StartOn"
      ]
    ]
  },
  "en": {
    "title": "Four chapters. One life.",
    "intro": "Follow the journey through stories, creative work and original sources, not just numbers.",
    "source": "Source and context",
    "date": "Date",
    "grade": "Evidence type",
    "open": "Open source",
    "chapters": [
      [
        "The origins",
        "The story begins long before 7YA. A 2011 press profile offers an early point of reference.",
        "26 April 2011",
        "Independent press profile",
        "https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html",
        "journey",
        "Explore the journey"
      ],
      [
        "Between worlds",
        "Life is more than roles and titles. Different periods and personal experiences form one continuing story.",
        "No exact date assigned",
        "First-person account",
        "https://www.youtube.com/watch?v=fxFAUrb1h0M",
        "igor-vepretski",
        "Meet Igor"
      ],
      [
        "The work and the proof",
        "Every milestone has a story. Explore the evidence archive and distinguish documentation, interpretation and claims.",
        "Dates vary by source",
        "Source index",
        "/evidence/",
        "evidence",
        "Explore the sources"
      ],
      [
        "The living story",
        "StartOn connects a personal journey with social action. The story continues through creativity, community and people.",
        "2022 onward",
        "Initiative website",
        "https://starton.org.il/",
        "starton",
        "Discover StartOn"
      ]
    ]
  },
  "ru": {
    "title": "Четыре главы. Одна жизнь.",
    "intro": "История через события, творчество и первоисточники, а не только цифры.",
    "source": "Источник и контекст",
    "date": "Дата",
    "grade": "Тип источника",
    "open": "Открыть источник",
    "chapters": [
      [
        "Истоки",
        "Эта история началась задолго до 7YA. Публикация 2011 года — одна из ранних точек отсчёта.",
        "26 апреля 2011",
        "Независимая публикация",
        "https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html",
        "journey",
        "История жизни"
      ],
      [
        "Между мирами",
        "Жизнь не сводится к должностям и званиям. Разные периоды и личный опыт складываются в одну историю.",
        "Точная дата не установлена",
        "Рассказ от первого лица",
        "https://www.youtube.com/watch?v=fxFAUrb1h0M",
        "igor-vepretski",
        "Об Игоре"
      ],
      [
        "Дела и доказательства",
        "За каждым достижением стоит история. Архив помогает различать документы, интерпретации и утверждения.",
        "Даты указаны в источниках",
        "Указатель источников",
        "/evidence/",
        "evidence",
        "Изучить источники"
      ],
      [
        "Живая история",
        "StartOn соединяет личный путь с общественной деятельностью. История продолжается через творчество, сообщество и людей.",
        "С 2022 года",
        "Сайт инициативы",
        "https://starton.org.il/",
        "starton",
        "Узнать о StartOn"
      ]
    ]
  }
};
const p1Governance={
  "he": {
    "age": "בכתבה נכתב גיל 21; במועד הפרסום הגיל בפועל היה 20.",
    "president": "אוגוסט 2022: מיזם StartOn הוצג בפגישת עבודה בבית הנשיא מול יועץ הנשיא לענייני החברה הישראלית וצוותו.",
    "ms": "2023: צוות StartOn השתתף באירוע Founders Hub של Microsoft for Startups; הטבות Azure במסגרת התוכנית תועדו בחשבון התוכנית.",
    "scope": "סיכום ראיות פרטיות; אין בכך חסות רשמית, השקעה או שותפות פעילה כיום.",
    "institution": "בית הנשיא (פגישת עבודה, 2022) · Microsoft for Startups (השתתפות, 2023)"
  },
  "en": {
    "age": "The original article states age 21; the correct age at publication was 20.",
    "president": "August 2022: StartOn was presented at a working meeting at the Presidential Residence with the President’s adviser on Israeli society and his team.",
    "ms": "2023: the StartOn team participated in the Microsoft for Startups Founders Hub event; Azure benefits were documented in the program account.",
    "scope": "Summary of private evidence; this does not imply official patronage, investment or a current partnership.",
    "institution": "Presidential Residence (working meeting, 2022) · Microsoft for Startups (participation, 2023)"
  },
  "ru": {
    "age": "В оригинальной статье указан возраст 21 год; на дату публикации ему было 20 лет.",
    "president": "Август 2022: проект StartOn был представлен на рабочей встрече в резиденции президента с советником президента по вопросам израильского общества и его командой.",
    "ms": "2023: команда StartOn участвовала в мероприятии Microsoft for Startups Founders Hub; льготы Azure были документированы в аккаунте программы.",
    "scope": "Краткое изложение закрытых источников; оно не означает официального патронажа, инвестиций или действующего партнёрства.",
    "institution": "Резиденция президента (рабочая встреча, 2022) · Microsoft for Startups (участие, 2023)"
  }
};
const p1Css="<style data-p1-editorial-css>\n.p1-life{box-sizing:border-box;max-width:1180px;margin:clamp(2rem,6vw,6rem) auto;padding:clamp(1rem,3vw,3rem);background:#1b1b19;color:#f2eee5;border-block:1px solid #565149;font-size:1rem;line-height:1.65}\n.p1-life *{box-sizing:border-box}.p1-life header{max-width:720px;margin-block-end:2rem}.p1-life h2{font-size:clamp(2rem,5vw,3.6rem);line-height:1.08;color:#f2eee5;margin:.4rem 0 1rem}.p1-life h3{font-size:clamp(1.5rem,3vw,2.4rem);line-height:1.2;color:#f2eee5;margin:.4rem 0 .75rem}.p1-life p{color:#d8d0c2;max-width:66ch;margin:0 0 1rem}.p1-life__label{font-size:.8rem;letter-spacing:.08em;color:#dbc7a0}.p1-life__chapter{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:clamp(1rem,5vw,4rem);padding-block:clamp(1.5rem,4vw,3.5rem);border-block-start:1px solid #565149}.p1-life a{color:#f0d9a7;text-underline-offset:4px;overflow-wrap:anywhere;display:inline-flex;align-items:center;min-height:44px}.p1-life details{margin-block:.75rem;padding:.5rem 0;border-block-start:1px solid #565149}.p1-life summary{cursor:pointer;min-height:44px;display:list-item;padding:.65rem 0;color:#f0d9a7}.p1-life dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.5rem 1rem;margin:.5rem 0;color:#d8d0c2}.p1-life dd{margin:0;overflow-wrap:anywhere}.p1-life :is(a,summary):focus-visible{outline:3px solid #f0d9a7;outline-offset:3px}@media(max-width:700px){.p1-life__chapter{grid-template-columns:minmax(0,1fr);gap:.5rem}.p1-life{padding:1rem}.p1-life dl{grid-template-columns:minmax(0,1fr);gap:.25rem}}\n</style>";
const p1Escape=function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));};
export function renderP1Life(html,locale){
 const c=p1Copy[locale];if(!c)return html;
 const prefix=locale==="he"?"/":"/"+locale+"/";
 const section='<section class="p1-life" data-p1-life id="p1-life" lang="'+locale+'" dir="'+(locale==="he"?"rtl":"ltr")+'" aria-labelledby="p1-life-title"><header><span class="p1-life__label">IGOR VEPRETSKI · 7YA</span><h2 id="p1-life-title">'+p1Escape(c.title)+'</h2><p>'+p1Escape(c.intro)+'</p></header>'+c.chapters.map((row,i)=>{
 const [title,body,date,grade,url,route,label]=row;
 const source=url==="/evidence/"?prefix+"evidence/":url;
 const g=p1Governance[locale];
 const note=i===0?'<p data-p1-canonical-note>'+p1Escape(g.age)+'</p>':i===2?'<div data-p1-scoped-governance><p>'+p1Escape(g.president)+'</p><p>'+p1Escape(g.ms)+'</p><p>'+p1Escape(g.scope)+'</p></div>':"";
 return '<article class="p1-life__chapter" data-p1-chapter="'+["origins","between-worlds","proof","living-story"][i]+'"><div><span class="p1-life__label" lang="en">'+["THE ORIGINS","BETWEEN WORLDS","THE PROOF","THE LIVING STORY"][i]+'</span><h3>'+p1Escape(title)+'</h3></div><div><p>'+p1Escape(body)+'</p>'+note+'<a href="'+prefix+route+'/">'+p1Escape(label)+'</a><details><summary>'+p1Escape(c.source)+'</summary><dl><dt>'+p1Escape(c.date)+'</dt><dd>'+p1Escape(date)+'</dd><dt>'+p1Escape(c.grade)+'</dt><dd>'+p1Escape(grade)+'</dd></dl><a href="'+p1Escape(source)+'">'+p1Escape(c.open)+'</a></details></div></article>';
 }).join("")+'</section>';
 const anchor=/<section\b[^>]*id="home"[^>]*>[\s\S]*?<\/section>/i;
 if(!anchor.test(html)||!html.includes("</head>")||html.includes("data-p1-life"))throw Error("P1 staging: invalid or duplicate homepage anchor: "+locale);
 const scoped=html.replace(/<section\b[^>]*class="[^"]*\blaunch-proof-strip\b[^"]*"[^>]*>[\s\S]*?<\/section>/gi, strip=>strip.replace(/(?:בית הנשיא|President['’]s Residence|Presidential Residence|Резиденция президента)\s*·\s*Microsoft for Startups/giu,()=>p1Escape(p1Governance[locale].institution)));
 return scoped.replace(anchor,m=>m+"\n"+section).replace("</head>",p1Css+"\n</head>");
}
