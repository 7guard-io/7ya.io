import fs from 'node:fs/promises';
import path from 'node:path';
import { journeyTranslations } from './journey-translations.mjs';

const langs=['he','en','ru','ar'];
const intro=[
 ['המסע דרך המקורות','כאן אפשר לראות ולשמוע אותי, ולקרוא גם איך אחרים תיעדו את הדרך. התמונות הן מהסרטונים שאליהם הן מקשרות.','לסיפורים ולווידאו','לסרטון','לכתבה','לפוסט'],
 ['The story in its own words','Watch and hear me tell the story, then see how others covered it. Video images are from the original releases.','Stories and video','Watch video','Read coverage','Open post'],
 ['История в первоисточниках','Посмотрите и послушайте мой рассказ, а затем узнайте, как эту историю рассказывали другие. Изображения взяты из оригинальных видео.','Истории и видео','Смотреть видео','Читать статью','Открыть публикацию'],
 ['المسار في مصادره الأصلية','شاهدني وأنت تستمع إلى روايتي، ثم اقرأ كيف وثّقها آخرون. صور الفيديو مأخوذة من المقاطع الأصلية.','القصص والفيديو','شاهد الفيديو','اقرأ التغطية','افتح المنشور']
];
const stories=[
 ['interview','https://www.youtube.com/watch?v=hDcKJ46PBJ4','/assets/recordings/hDcKJ46PBJ4.jpg',320,180,'YouTube','2022-09-09',0,
  ['איך סיפור החיים שלי הפך ל־StartOn','How my story became StartOn','Как мой путь привёл к StartOn','كيف قادني مساري إلى StartOn'],
  ['ראיון אישי מהערוץ שלי על הדרך שהובילה אותי לעבוד עם נוער בסיכון.','An interview from my channel on what led me to work with young people at risk.','Интервью на моём канале о том, почему я начал работать с подростками в трудной ситуации.','مقابلة على قناتي عن الطريق الذي دفعني للعمل مع الشباب في ظروف صعبة.']],
 ['service','https://www.youtube.com/watch?v=kS2CRiqRaXo','/assets/personal-moments-20261204/kS2CRiqRaXo.webp',480,360,'YouTube','',0,
  ['למה עזבתי את המשטרה','Why I left the police','Почему я ушёл из полиции','لماذا غادرت الشرطة'],
  ['אני מספר על ההחלטה במילים שלי.','I explain the decision in my own words.','Рассказываю об этом решении своими словами.','أروي أسباب قراري بكلماتي.']],
 ['life','https://www.youtube.com/watch?v=fxFAUrb1h0M','/assets/recordings/fxFAUrb1h0M.webp',480,360,'YouTube','',0,
  ['הדרך בקול שלי','My journey in my own voice','Мой путь: личный рассказ','رحلتي بصوتي'],
  ['עדות אישית בווידאו.','A personal account on video.','Личный рассказ на видео.','شهادة شخصية مصوّرة.']],
 ['press','https://holon.mynet.co.il/local_news/article/hjxqegkiq',null,0,0,'mynet','',1,
  ['חזרה לשכונה עם כלים אחרים','Back to the neighborhood with new tools','Возвращение в район с новыми возможностями','العودة إلى الحي بأدوات جديدة'],
  ['סיקור חיצוני על החזרה לג׳סי כהן והרעיון שמאחורי StartOn.','Independent coverage of the return to Jesse Cohen and the idea behind StartOn.','Независимый материал о возвращении в Джесси Коэн и идее StartOn.','تغطية مستقلة عن العودة إلى جيسي كوهين وفكرة StartOn.']],
 ['identity','https://www.instagram.com/p/CsnfS5WoSw8/',null,0,0,'Instagram','',2,
  ['זהות ושייכות','Identity and belonging','Идентичность и принадлежность','الهوية والانتماء'],
  ['פרסום בעמוד חיצוני של הסיפור שלי על מה קורה כשמוצא הופך לתווית.','An external publication of my story about what happens when your origins become a label.','Внешняя публикация моей истории о том, что происходит, когда происхождение превращают в ярлык.','نشرٌ خارجي لقصتي عمّا يحدث حين يتحوّل الأصل إلى وصمة.']],
 ['fraud','https://www.instagram.com/p/CoXykBwq3Zr/',null,0,0,'Instagram','',2,
  ['ההונאה שסבתא שלי נתקלה בה','The scam that targeted my grandmother','Как моя бабушка столкнулась с мошенничеством','الاحتيال الذي استهدف جدّتي'],
  ['פוסט על מקרה משפחתי ועל הגנה על קשישים.','A post about what happened to my family and protecting older people.','Публикация о случае в моей семье и защите пожилых людей.','منشور عن تجربة عائلية وحماية كبار السن.']],
 ['fatherhood','https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl',null,0,0,'Facebook','',2,
  ['אבהות היא להיות שם','Fatherhood means showing up','Быть отцом — значит быть рядом','الأبوّة تعني أن تكون حاضرًا'],
  ['הפרסום החיצוני שבו הסיפור על אבהות פגש קהל חדש.','The external post that brought the fatherhood story to a new audience.','Внешняя публикация, благодаря которой история об отцовстве нашла новую аудиторию.','المنشور الخارجي الذي نقل قصة الأبوّة إلى جمهور جديد.']]
];
const sourceLabels=[
 ['הערוץ שלי','סיקור חיצוני','פרסום בעמוד חיצוני','יצירה משותפת','להמשך במסלול','ראיונות והקלטות','מוזיקה מקורית','כתבות וסיקור','פורסם'],
 ['My channel','Independent coverage','Post on another page','Collaboration','Continue exploring','Interviews and recordings','Original music','Articles and coverage','Published'],
 ['Мой канал','Независимое освещение','Публикация на другой странице','Совместная работа','Продолжить знакомство','Интервью и записи','Авторская музыка','Статьи и освещение','Опубликовано'],
 ['قناتي','تغطية مستقلة','منشور في صفحة أخرى','عمل مشترك','تابع الاستكشاف','مقابلات وتسجيلات','موسيقى أصلية','مقالات وتغطية','تاريخ النشر']
];
const addedStories=[
 ['roots','https://www.youtube.com/watch?v=xyNS6o07uEo','/assets/recordings/xyNS6o07uEo.webp',480,360,'NDI podcast · YouTube','2024-09-07',0,
  ['איך זה לגדול כילד עולה','Growing up as an immigrant','Каково расти ребёнком-репатриантом','كيف يعيش الطفل تجربة الهجرة'],
  ['שיחה ברוסית על ילדות, הגירה ושייכות, מתוך פודקאסט שהעליתי לערוץ שלי.','A conversation in Russian about childhood, migration and belonging, from a podcast I uploaded to my channel.','Разговор на русском о детстве, переезде и принадлежности из подкаста, который я выложил на своём канале.','حوار بالروسية عن الطفولة والهجرة والانتماء، من بودكاست نشرته على قناتي.']],
 ['radio','https://www.youtube.com/watch?v=KFbjQv243x8','/assets/recordings/KFbjQv243x8.webp',480,360,'103FM · YouTube','2025-08-14',0,
  ['בקול שלי ברדיו: שיחה עם ברק סרי','My voice on the radio: with Barak Seri','Мой голос в эфире: разговор с Бараком Сери','صوتي على الإذاعة: حوار مع باراك سيري'],
  ['הקלטה משידור 103FM, כפי שהעליתי לערוץ שלי.','A recording from 103FM, as published on my channel.','Запись эфира 103FM в публикации на моём канале.','تسجيل من إذاعة 103FM كما نشرته على قناتي.']],
 ['music','https://www.youtube.com/watch?v=jRjZjpqAgEw','/assets/recordings/jRjZjpqAgEw.webp',480,360,'NAWAN feat. VEPRETSKI · YouTube','2025-08-15',0,
  ['BIZZI עם NAWAN','BIZZI with NAWAN','BIZZI с NAWAN','BIZZI مع NAWAN'],
  ['קליפ מקורי שיצרנו יחד; המקור כאן הוא הפרסום בערוץ של NAWAN.','An original collaboration; this is the release on NAWAN’s channel.','Совместный оригинальный клип в публикации на канале NAWAN.','مقطع أصلي مشترك، والرابط يقود إلى الإصدار على قناة NAWAN.']]
];
const sequence=['roots','life','service','interview','press','identity','fraud','fatherhood','radio','music'];
const edition=sequence.map(id=>[...stories,...addedStories].find(r=>r[0]===id));
const playerLabels=[
 ['נגן באתר','סגור נגן'],['Play here','Close player'],
 ['Смотреть здесь','Закрыть плеер'],['شغّل هنا','أغلق المشغّل'],
];
const sourceKind={roots:0,life:0,service:0,interview:0,press:1,identity:2,fraud:2,fatherhood:2,radio:0,music:3};
const css=`
.journey-sources{margin:1rem auto;padding:1rem clamp(1rem,4vw,2rem);max-width:72rem;color:#f5edde;background:#181b17;border:1px solid #666455;border-radius:1rem}
.journey-sources h2,.journey-sources h3{color:#f5edde;line-height:1.22;margin:.3rem 0;overflow-wrap:anywhere}
.journey-sources p{color:#e3ddcf;margin:.35rem 0;line-height:1.5}.journey-sources small{color:#ffdb9b}
.journey-sources-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem;margin-top:1rem}
.journey-sources article{min-inline-size:0;display:flex;flex-direction:column;padding:.75rem;border:1px solid #57594d;border-radius:.6rem;background:#222620;overflow-wrap:anywhere}
.journey-sources img{display:block;width:100%;height:auto;max-height:16rem;object-fit:contain;background:#111310;border-radius:.35rem;margin-bottom:.5rem}
.journey-sources a,.journey-sources-jump{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;max-width:100%;overflow-wrap:anywhere}
.journey-sources a{margin-top:auto;color:#ffdb9b}.journey-sources a:focus-visible,.journey-sources-jump:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.journey-source-path{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .85rem;border-block-start:1px solid #57594d;margin-block-start:1rem;padding-block-start:.45rem}.journey-source-path a{color:#ffdb9b}.journey-source-path strong{width:100%;color:#f5edde}
 .journey-video-frame{position:relative;margin-block-end:.5rem}
.journey-video-frame img{margin:0}
.journey-video-frame [hidden]{display:none!important}
.journey-video-frame .seven-media-slot:not([hidden]){aspect-ratio:16/9;background:#090b09}
.journey-video-frame iframe{display:block;aspect-ratio:16/9;width:100%;height:100%;border:0}
.journey-video-frame button{font:inherit;font-weight:750;min-height:44px;color:#fff;border:1px solid #d6ba82;border-radius:5px;cursor:pointer}
.journey-video-frame button:focus-visible{outline:3px solid #ffdb9b;outline-offset:3px}
.journey-video-frame:has(.seven-media-slot[hidden]) button{position:absolute;inset:0;width:100%;text-align:start;display:flex;align-items:flex-end;padding:.65rem;background:linear-gradient(transparent 55%,rgba(0,0,0,.86));border-color:transparent;border-radius:.35rem;text-shadow:0 1px 4px #000}
.journey-video-frame:has(.seven-media-slot[hidden]) button::before{content:"▶";margin-inline-end:.45rem}
.journey-video-frame:has(.seven-media-slot:not([hidden])) img{display:none}
.journey-video-frame:has(.seven-media-slot:not([hidden])) button{position:static;background:#252820;padding:.3rem .65rem;margin-block-end:.35rem}
#journey-public-echo{scroll-margin-block-start:4rem}
@media(max-width:800px){.journey-sources-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.journey-sources-grid{grid-template-columns:minmax(0,1fr)}}
`;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

export async function installJourneyPublicStories(output){
 for(const row of edition)if(row[2])await fs.access(path.join(output,row[2].slice(1)));
 for(const [i,lang] of langs.entries()){
  const [title,desc,jump,...actions]=intro[i];
  const [own,press,external,shared,continueLabel,recordingLabel,musicLabel,pressLabel,pubLabel]=sourceLabels[i];
  const types=[own,press,external,shared];
  const prefix=lang==='he'?'':'/'+lang;
  const links=[[prefix+'/media/#recordings',recordingLabel],[prefix+'/influence/#music-archive',musicLabel],[prefix+'/articles/#press-archive',pressLabel]].map(([url,title])=>`<a href="${url}">${esc(title)} <span aria-hidden="true">↗</span></a>`).join('');
  const [play,close]=playerLabels[i];
  const cards=edition.map(([id,url,img,w,h,source,date,action,t,d])=>{
    const title=esc(t[i]);
    const playable=img&&url.match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/)?.[1];
    const photo=img?`<img src="${img}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`:'';
    const box=playable?`<div class="journey-video-frame">${photo}<button type="button" data-seven-play data-seven-close="${esc(close)}" aria-expanded="false" aria-controls="journey-video-${id}" hidden>${esc(play)}</button><div id="journey-video-${id}" class="seven-media-slot" hidden></div></div>`:photo;
    const hook=playable?` data-seven-embed="https://www.youtube-nocookie.com/embed/${playable}" data-seven-player-title="${title}"`:'';
    return `<article data-journey-story="${id}"${hook}>${box}<small><bdi dir="ltr">${source}</bdi> · ${esc(types[sourceKind[id]])}${date?` · ${esc(pubLabel)} <time datetime="${date}"><bdi>${date}</bdi></time>`:''}</small><h3>${title}</h3><p>${esc(d[i])}</p><a href="${esc(url)}" aria-label="${esc(actions[action]+': '+t[i])}">${actions[action]} <span aria-hidden="true">↗</span></a></article>`;
  }).join('');
  const block=`<section class="journey-sources" id="journey-public-echo" tabindex="-1" aria-labelledby="journey-sources-title"><header><h2 id="journey-sources-title">${title}</h2><p>${desc}</p></header><div class="journey-sources-grid">${cards}</div><nav class="journey-source-path" aria-label="${esc(continueLabel)}"><strong>${esc(continueLabel)}</strong>${links}</nav></section>`;
  const file=path.join(output,lang==='he'?'':lang,'journey','index.html');
  const s=await fs.readFile(file,'utf8');
  const old=/<section\b[^>]+id="journey-public-echo"[^>]*>[\s\S]*?<\/section>/i;
  const hero=/<section\b[^>]+aria-labelledby="hero-title"[^>]*>[\s\S]*?<\/section>/i;
  if(!old.test(s)||!hero.test(s))throw Error('Missing journey placement: '+lang);
  const actionGroup=/<div class="actions">[\s\S]*?<\/div>/i;
  if(!actionGroup.test(s.match(hero)[0]))throw Error('Missing journey navigation: '+lang);
  const words=journeyTranslations[lang];
  const translate=fragment=>fragment.replace(/>([^<]+)</g,(whole,value)=>words.has(value.trim())?'> '+esc(words.get(value.trim()))+' <':whole)
     .replace(/aria-label="שבעת פרקי המסע"/g,()=>`aria-label="${esc(words.get('שבעת פרקי המסע'))}"`);
  const local=words?s.replace(/<section\b[^>]*id="(?:seven|work)"[^>]*>[\s\S]*?<\/section>/gi,translate):s;
  const next=local.replace(old,'').replace(hero,m=>m.replace(actionGroup,group=>group.replace('</div>',`<a class="btn journey-sources-jump" href="#journey-public-echo">${jump} ↓</a></div>`))+block).replace('</head>',`<style data-journey-public-stories>${css}</style></head>`).replace('</body>','<script defer src="/scripts/media-facades-20261204.js"></script></body>');
  await fs.writeFile(file,next);
 }
}
