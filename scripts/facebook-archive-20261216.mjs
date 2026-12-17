import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const locales=['he','en','ru','ar'];
const copy=[
 ['מתוך ארכיון הפייסבוק שלי','מסמכים ורגעים ששוחזרו מהפרסומים המקוריים.','למקור החיצוני','תיעוד ארכיוני','הדים ברשת','הפרסום המקורי שלי וההפצה החיצונית הם שני מקורות נפרדים.','תגובות־רגש','תגובות'],
 ['From my Facebook archive','Documents and moments recovered from original posts.','External source','Archive document','Echoes across the web','My original post and its external distribution are separate sources.','Reactions','Comments'],
 ['Из моего архива Facebook','Документы и моменты, восстановленные из исходных публикаций.','Внешний источник','Архивный документ','Отклик в сети','Моя публикация и её распространение — разные источники.','Реакции','Комментарии'],
 ['من أرشيفي في فيسبوك','وثائق ولحظات مستعادة من المنشورات الأصلية.','المصدر الخارجي','وثيقة أرشيفية','صدى على الشبكة','منشوري الأصلي وإعادة نشره مصدران منفصلان.','تفاعلات','تعليقات']
];
const assets=[
 {date:'2022-11-03',file:'facebook-2022-11-03-changemakers.jpg',sha:'fa355ea5bed8c17905739587d3893a4f1145a8fe8aa79c8e7ee3fdf4fe164cf7',title:['Global Change Makers — הכרה ציבורית','Global Change Makers — public recognition','Global Change Makers — общественное признание','Global Change Makers — تقدير عام'],note:['צילום מסך שצורף לפוסט שלי: הרשימה של Startups and Funds אינה דירוג.','Screenshot attached to my post: the Startups and Funds list explicitly states that it is not a ranking.','Снимок из моей публикации: список Startups and Funds не является рейтингом.','لقطة مرفقة بمنشوري: قائمة Startups and Funds ليست ترتيباً تنافسياً.']},
 {date:'2023-03-12',file:'facebook-2023-03-12-nitzotzot.jpg',sha:'635678186b70d236343696e66fa487277efab7ad9471feca245c9dec61c60d5e',url:'https://www.nitzotzot.org.il/spark/איך-כוכב-טיקטוק-משנה-את-העולם/',title:['ניצוצות — איך כוכב טיקטוק משנה את העולם','Nitzotzot — How a TikTok creator changes the world','Ницоцот — Как автор TikTok меняет мир','نيتسوتسوت — كيف يغيّر صانع محتوى على تيك توك العالم'],note:['הצגת ההרצאה מתוך הפוסט על ההצטרפות לנבחרת המנחים.','Archived workshop description from my post about joining the mentors.','Архивное описание занятия из публикации о присоединении к наставникам.','وصف مؤرشف للقاء من منشوري عن الانضمام إلى المرشدين.']},
 {date:'2023-10-14',file:'facebook-2023-10-14-starton.jpg',sha:'7b934e0645644a854f627b1f456a185a5bad36158a09d94aacffd929656b5d66',url:'https://starton.org.il/',title:['StartOn — רעיון למרחב מציאות מדומה','StartOn — a virtual-reality space proposal','StartOn — проект пространства виртуальной реальности','StartOn — مقترح مساحة للواقع الافتراضي'],note:['כרזה היסטורית מהקריאה לסיוע באוקטובר 2023; אינה הוכחת הקמה או יעילות טיפולית.','Historical campaign artwork from October 2023; not evidence of implementation or clinical efficacy.','Исторический плакат октября 2023 года; не доказательство реализации или лечебной эффективности.','ملصق تاريخي من أكتوبر 2023؛ ليس دليلاً على التنفيذ أو الفعالية العلاجية.']}
];
const announcement={
 date:'2023-02-20',file:'facebook-2023-02-20-starton.jpg',
 sha:'d4dc70a9bb8e2c780d4e65061cca47a783a68728651f736097dfeadffed02c1a',
 title:['StartOn וארץעיר','StartOn and Eretz Ir','StartOn и «Эрец Ир»','StartOn وإيرتس عير'],
 note:['״תכירו את השותפים החדשים שלנו״. בפוסט הזה הצגתי את ארץעיר כשותפה לרעיון של הקמת חללים אינטראקטיביים לבני נוער בשכונות מצוקה.','In this post I introduced Eretz Ir as a partner in the plan for interactive spaces for young people in underserved neighborhoods.','В этой публикации я представил «Эрец Ир» как партнёра проекта интерактивных пространств для подростков из неблагополучных районов.','في هذا المنشور قدّمت إيرتس عير شريكًا في مشروع مساحات تفاعلية للشباب في الأحياء المحرومة.']
};
assets.splice(1,0,announcement);
const echoes=[
 {id:'DMG-002',date:'2023-02-18',title:['אבא מושלם — אבא שנוכח','A perfect father — being present','Идеальный отец — быть рядом','الأب المثالي — أن يكون حاضراً']},
 {id:'DMG-037',date:'2023-07-20',title:['הגננת מתקשרת','The kindergarten calls','Звонок из детского сада','اتصال من الروضة']}
];
const publisherLabels=new Map([['סטטוסים מצייצים / lan2lan.sta2sim',['סטטוסים מצייצים / lan2lan.sta2sim','Statousim Mezatztzim / lan2lan.sta2sim','Статусим Мецаццим / lan2lan.sta2sim','ستاتوسيم متساتسيم / lan2lan.sta2sim']]]);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const css='.fb-history{max-width:72rem;margin:2rem auto;padding:clamp(1rem,3vw,2rem);background:#181c25;color:#f4f1eb;border-radius:18px;border:1px solid #414957}.fb-history h2{font-size:clamp(1.6rem,4vw,2.6rem);margin:0;color:inherit}.fb-history p{line-height:1.6;color:#d5dbe5}.fb-history-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.fb-history article{overflow:hidden;min-width:0;background:#252b37;border:1px solid #424b5b;border-radius:12px;padding:1rem}.fb-history article img{display:block;width:100%;height:auto;max-height:390px;object-fit:contain;background:#11151d;border-radius:8px}.fb-history h3{font-size:1.15rem;color:inherit;line-height:1.4;overflow-wrap:anywhere}.fb-history small{color:#e4c6a0}.fb-history a{color:#f3d19e;overflow-wrap:anywhere;display:inline-flex;align-items:center;min-height:44px}.fb-history a:focus-visible{outline:2px solid #f3d19e}.fb-history summary{cursor:pointer;font-weight:700;min-height:44px}.fb-history details{margin-top:1rem}.fb-history-echoes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}@media(max-width:720px){.fb-history-grid,.fb-history-echoes{grid-template-columns:1fr}.fb-history article img{max-height:360px}}';

const editions=[
 ['מהפוסט לשידור','אבהות בעיניים שלי','בפוסט מ־20 ביולי 2023 סיפרתי על שיחה מהגן. במקום לכעוס, דיברתי על מה שאפשר לעשות עם כוח.','מוזיקה ושיחות','נתונים מתועדים בזמן הארכוב','שיתופים','הכרזה המקורית'],
 ['From post to broadcast','Fatherhood through my eyes','In my post of 20 July 2023 I wrote about a call from kindergarten. Instead of getting angry, I talked about using strength to help others.','Music and conversations','Counts at the time of archiving','Shares','Original artwork'],
 ['От публикации до эфира','Отцовство моими глазами','20 июля 2023 года я написал о звонке из детского сада. Вместо того чтобы сердиться, я заговорил о том, как направить силу на помощь другим.','Музыка и беседы','Данные на момент архивации','Поделились','Оригинал плаката'],
 ['من المنشور إلى البثّ','الأبوّة بعينيّ','في منشور 20 يوليو 2023 كتبت عن اتصال من الروضة. بدلًا من الغضب تحدّثت عن استخدام القوة لمساعدة الآخرين.','موسيقى وحوارات','الأرقام وقت الأرشفة','مشاركات','الملصق الأصلي']
];
const stories=[
 [
  [284,'הסרטון שלי · אבא מושלם','My video · A perfect father','Моё видео · Идеальный отец','الفيديو الخاص بي · الأب المثالي'],
  [2,'סטטוסים מצייצים · אבא מושלם','Statousim · A perfect father','Статусим · Идеальный отец','ستاتوسيم · الأب المثالي'],
  [101,'הכתבה בהידברות','Hidabroot article','Статья в «Хидабрут»','مقال هيدابروت'],
  [37,'סטטוסים מצייצים · הגננת מתקשרת','Statousim · The kindergarten calls','Статусим · Звонок из детского сада','ستاتوسيم · اتصال من الروضة'],
  [35,'הצינור · אבהות בגיל צעיר','HaTzinor · Becoming a young father','«Ха-Цинор» · Молодой отец','هاتسينور · الأبوّة في سنّ مبكرة']
 ],[
  [93,'פרדי מוסקוביץ׳ · מה עובר על נוער בסיכון?','Fredi Moskovich · What are young people at risk going through?','Фреди Москович · Что переживают подростки из группы риска?','فريدي موسكوفيتش · ماذا يمرّ به الشباب المعرّضون للخطر؟'],
  [69,'מיינדסט · שיחה עם שלומי חסטר','Mindset · With Shlomi Haster','Mindset · Беседа со Шломи Хастером','Mindset · حوار مع شلومي هاستر'],
  [68,'רון נשר ואיגור ופרצקי · מת על אקסל','Ron Nesher & Igor Vepretski · Met Al XL','Рон Нешер и Игорь Вепрецкий · Met Al XL','رون نيشر وإيغور فيبريتسكي · Met Al XL'],
  [120,'פרח במדבר · הפקה מוזיקלית צביקה ברנד','Flower in the Desert · Produced by Zvika Brand','Цветок в пустыне · Продюсер Цвика Бранд','زهرة في الصحراء · إنتاج تسفيكا براند'],
  [106,'חדשות 13 · המעבר מהמשטרה לעשייה עם נוער, בשיתוף שלי בפייסבוק','Channel 13 · From policing to youth work, shared on my Facebook','13-й канал · От полиции к работе с подростками, репост на моей странице','القناة 13 · من الشرطة إلى العمل مع الشباب، كما شاركته على فيسبوك']
 ]
];

const visualWorks=[
 [81,'2HGMUN2jDwQ','jpg',['רון נשר · מת על אקסל','Ron Nesher · Met Al XL','Рон Нешер · Met Al XL','رون نيشر · Met Al XL']],
 [22,'jRjZjpqAgEw','webp',['BIZZI · קליפ רשמי','BIZZI · Official video','BIZZI · Официальный клип','BIZZI · الفيديو الرسمي']],
 [79,'5qxA4hgUhV8','jpg',['חינוך רוסי · הומור','Russian upbringing · Comedy','Русское воспитание · Юмор','التربية الروسية · فكاهة']],
 [1,'k9haTADKG3M','jpg',['Joy stick · שיתוף פעולה','Joy stick · Creator feature','Joy stick · Участие в видео','Joy stick · مشاركة في فيديو']],
 [26,'ASlpxqylMSg','jpg',['מנפצי תקרות הזכוכית · פרק 18','Breaking glass ceilings · Episode 18','Разрушая стеклянные потолки · Эпизод 18','تحطيم السقوف الزجاجية · الحلقة 18']],
 [292,'qOt4MSs7aOg','jpg',['מנער בסיכון לקרימינולוג ויזם חברתי','From at-risk youth to criminologist and social entrepreneur','От подростка группы риска к криминологу и социальному предпринимателю','من شاب معرّض للخطر إلى عالم جريمة ورائد أعمال اجتماعي']],
 [349,'ByBQX5K9z6U','jpg',['איך כוכב TikTok משנה את העולם?','How can a TikTok creator change the world?','Как автор TikTok меняет мир?','كيف يغيّر صانع محتوى على تيك توك العالم؟']]
];
const visualCopy=[
 ['מוזיקה, הומור ושיחות','שבעה רגעים מתוך ארכיון הווידאו. כל תמונה מקדימה מובילה למקור המתאים.','לצפייה במקור','הערוץ שלי','פרסום חיצוני'],
 ['Music, humor and conversations','Seven moments from the video archive. Each preview links to its own source.','Watch original','My channel','External publication'],
 ['Музыка, юмор и беседы','Семь моментов из видеоархива. Каждая обложка ведёт к своему источнику.','Смотреть оригинал','Мой канал','Внешняя публикация'],
 ['موسيقى وفكاهة وحوارات','سبع لحظات من أرشيف الفيديو. كل صورة مصغّرة تؤدي إلى مصدرها.','شاهد الأصل','قناتي','نشر خارجي']
];
function visualCollection(i,records){
 const [heading,intro,watch,owned,external]=visualCopy[i];
 const cards=visualWorks.map(([number,video,ext,titles])=>{
  const id='DMG-'+String(number).padStart(3,'0');
  const r=records.find(x=>x.id===id);
  const url='https://www.youtube.com/watch?v='+video;
  if(!r||r.archive_only||r.political||r.source_class!=='public-url'||r.url!==url||!/^owned |^external /.test(r.relationship))throw Error('Invalid visual source '+id);
  const label=r.relationship.startsWith('owned ')?owned:external;
  return '<a class="fb-visual-card" data-visual-source="'+id+'" href="'+url+'" rel="noopener noreferrer"><div class="fb-visual-image"><img src="/assets/recordings/'+video+'.'+ext+'" alt="" loading="lazy" decoding="async"><span aria-hidden="true">▶</span></div><div class="fb-visual-copy"><small>'+esc(label)+' · YouTube</small><h4>'+esc(titles[i])+'</h4><small>'+esc(watch)+' ↗</small></div></a>';
 }).join('');
 return '<section class="fb-visual" aria-labelledby="fb-visual-title"><h3 id="fb-visual-title">'+esc(heading)+'</h3><p>'+esc(intro)+'</p><div class="fb-visual-grid">'+cards+'</div></section>';
}

const featureStyle=`
.fb-feature{box-sizing:border-box;max-width:72rem;margin:1.5rem auto;padding:clamp(16px,3vw,36px);color:#fff6eb;background:#201b23;border-radius:20px;scroll-margin-top:90px}
.fb-feature .fb-lead{display:grid;grid-template-columns:1.25fr 1fr;align-items:center;gap:clamp(16px,3vw,38px)}
.fb-feature img{width:100%;height:auto;display:block;border-radius:12px}
.fb-feature h2{font:700 clamp(24px,3vw,42px)/1.15 system-ui;margin:.4em 0;color:inherit}
.fb-feature p,.fb-feature small{color:#f7e8db;line-height:1.6;margin:.5em 0}
.fb-feature summary,.fb-feature a{display:block;padding:14px 0;color:#ffbf84;cursor:pointer;line-height:1.5;overflow-wrap:anywhere}
.fb-feature details{border-top:1px solid #65565f;margin-top:10px}
.fb-feature summary{display:list-item;font-size:1.12rem;font-weight:bold}
.fb-feature a:focus-visible,.fb-feature summary:focus-visible{outline:3px solid white}
.fb-feature .fb-rows{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}
.fb-feature .fb-rows a{border-bottom:1px solid #584650}
.fb-feature .fb-rows img{max-width:300px;margin-bottom:8px}
.fb-visual{margin-top:24px;border-top:1px solid #65565f;padding-top:20px}.fb-visual h3{color:inherit;font-size:clamp(22px,3vw,32px);margin:0}.fb-visual-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:14px}.fb-feature .fb-visual-card{padding:0;background:#352935;border:1px solid #65565f;border-radius:12px;overflow:hidden;color:#fff6eb;text-decoration:none;display:flex;flex-direction:column;min-width:0}.fb-visual-image{position:relative;aspect-ratio:16/9;background:#17121b;overflow:hidden}.fb-feature .fb-visual-image img{width:100%;height:100%;object-fit:cover;border-radius:0}.fb-visual-image span{position:absolute;inset-inline-end:10px;bottom:10px;border-radius:50%;background:#201b23;color:#ffbf84;width:44px;height:44px;display:grid;place-items:center}.fb-visual-copy{padding:12px}.fb-visual-copy h4{color:inherit;font-size:1.06rem;line-height:1.4;margin:6px 0}.fb-visual-copy small:last-child{color:#ffbf84}
@media(max-width:720px){.fb-feature .fb-lead,.fb-feature .fb-rows{grid-template-columns:1fr}.fb-visual-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fb-visual-copy{padding:9px}.fb-visual-copy h4{font-size:.95rem}}
`;
function feature(i,records){
 const [heading,family,story,music,asOf,shares,poster]=editions[i];
 const seen=new Set();
 const groups=stories.map((rows,k)=>{
  const links=rows.map(([number,...titles])=>{
   const id='DMG-'+String(number).padStart(3,'0');
   const r=records.find(item=>item.id===id);
   if(!r||r.archive_only||r.political||r.source_class!=='public-url'||!/^https:\/\/www\.(facebook\.com|youtube\.com|hidabroot\.org)\//.test(r.url)||seen.has(r.url)) throw Error('Invalid story source '+id);
   seen.add(r.url);
   const counts=[['likes_reactions',copy[i][6]],['comments',copy[i][7]],['shares',shares]]
    .filter(([key])=>Number.isInteger(r.metrics?.[key]))
    .map(([key,label])=>label+' '+r.metrics[key].toLocaleString(locales[i]));
   const photo=number===93?'<img src="/assets/recordings/U2d_hulZAC0.webp" loading="lazy" alt="">':'';
   return '<a data-story-source="'+id+'" href="'+esc(r.url)+'" rel="noreferrer">'+photo+esc(titles[i])+' ↗'+(counts.length?'<br><small>'+asOf+' · '+counts.join(' · ')+'</small>':'')+'</a>';
  }).join('');
  return '<details><summary>'+(k?music:family)+'</summary>'+(k?'':'<p>'+story+'</p><blockquote lang="he" dir="rtl">״האינסטינקט זה לכעוס…״</blockquote>')+'<div class="fb-rows">'+links+'</div></details>';
 }).join('');
 const a=announcement;
 return '<aside id="facebook-stories" class="fb-feature" aria-labelledby="fb-stories-title"><div class="fb-lead"><a href="/assets/recordings/'+a.file+'"><img width="1440" height="810" loading="lazy" src="/assets/recordings/'+a.file+'" alt="'+poster+' · '+a.title[i]+'"></a><div><small>Facebook · <bdi>'+a.date+'</bdi> / '+heading+'</small><h2 id="fb-stories-title">'+a.title[i]+'</h2><p>'+a.note[i]+'</p></div></div>'+visualCollection(i,records)+groups+'</aside>';
}

export async function installFacebookArchive(out,records){
 for(const [,video,ext] of visualWorks)await fs.access(path.join(out,'assets','recordings',video+'.'+ext));
 for(const a of assets){const bytes=await fs.readFile(path.join(out,'assets','recordings',a.file));if(createHash('sha256').update(bytes).digest('hex')!==a.sha)throw Error('Archive media hash mismatch: '+a.file);}

 for(const [i,l] of locales.entries()){
  const [heading,desc,external,archive,echoHeading,echoDesc,reactions,comments]=copy[i];
  const cards=assets.map(a=>'<article data-fb-archive-date="'+a.date+'" data-fb-source-sha="'+a.sha+'"><img src="/assets/recordings/'+a.file+'" alt="'+esc(a.title[i])+'" loading="lazy" decoding="async"><p><small>'+a.date+' · '+archive+'</small></p><h3>'+esc(a.title[i])+'</h3><p>'+esc(a.note[i])+'</p>'+(a.url?'<a href="'+esc(a.url)+'" rel="noopener noreferrer">'+external+' ↗</a>':'')+'</article>').join('');
  const externalCards=echoes.map(e=>{const r=records.find(x=>x.id===e.id);if(!r||r.archive_only||r.source_class!=='public-url'||!r.url)throw Error('Missing public source '+e.id);return '<article data-fb-source-record="'+e.id+'"><small>'+e.date+' · '+archive+'</small><h3>'+esc(e.title[i])+'</h3><p dir="auto">'+esc(publisherLabels.get(r.publisher)?.[i]??r.publisher)+'</p>'+'<a href="'+esc(r.url)+'" rel="noopener noreferrer">'+external+' ↗</a></article>'}).join('');
  const full='<section class="fb-history" id="facebook-history" aria-labelledby="fb-history-title"><h2 id="fb-history-title">'+heading+'</h2><p>'+desc+'</p><div class="fb-history-grid">'+cards+'</div><details><summary>'+echoHeading+'</summary><p>'+echoDesc+'</p><div class="fb-history-echoes">'+externalCards+'</div></details></section>';
  const social='<section class="fb-history" id="facebook-history" aria-labelledby="fb-history-title"><h2 id="fb-history-title">'+echoHeading+'</h2><p>'+echoDesc+'</p><div class="fb-history-echoes">'+externalCards+'</div><details><summary>'+heading+'</summary><p>'+desc+'</p><div class="fb-history-grid">'+cards+'</div></details></section>';
  const media=path.join(out,l==='he'?'':l,'media','index.html');
  const html=await fs.readFile(media,'utf8');
  const room=/<section\b[^>]*\sid=["']original-screening-room["']/i.exec(html);
  const at=room?.index??html.indexOf('</main>');
  if(at<0||!html.includes('</head>')||html.includes('id="facebook-stories"'))throw Error('Invalid media layout '+l);
  const page=html.slice(0,at)+feature(i,records)+html.slice(at);
  await fs.writeFile(media,page.replace('</head>','<style>'+featureStyle+'</style></head>'));
  for(const route of ['starton','influence']){
   const f=path.join(out,l==='he'?'':l,route,'index.html');let h=await fs.readFile(f,'utf8');
   if(!h.includes('</main>')||!h.includes('</head>'))throw Error('Missing route anchors '+l+'/'+route);
   h=h.replace('</head>','<style>'+css+'</style></head>').replace('</main>',(route==='starton'?full:social)+'</main>');
   await fs.writeFile(f,h,'utf8');
  }
 }
}
