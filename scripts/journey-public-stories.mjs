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
// Seven additional source-linked moments; original images, no inferred event dates.
const personalScenes=[
  [
    "humor",
    "https://www.youtube.com/watch?v=5qxA4hgUhV8",
    "/assets/recordings/5qxA4hgUhV8.jpg",
    480,
    360,
    "YouTube",
    "2020",
    0,
    [
      "חינוך רוסי — גם לצחוק על עצמנו",
      "Russian upbringing — a moment of humor",
      "Русское воспитание — немного юмора",
      "التربية الروسية — لحظة فكاهة"
    ],
    [
      "רגע הומור מהערוץ שלי.",
      "A humorous moment from my channel.",
      "Юмористический эпизод с моего канала.",
      "لحظة فكاهية من قناتي."
    ]
  ],
  [
    "oren",
    "https://www.youtube.com/watch?v=K2w_U45Q6ic",
    "/assets/recordings/K2w_U45Q6ic.webp",
    480,
    360,
    "Oren Agmon · YouTube",
    "2023",
    0,
    [
      "בשיחה עם אורן אגמון",
      "In conversation with Oren Agmon",
      "В беседе с Орэном Агмоном",
      "في حوار مع أورن أغامون"
    ],
    [
      "שיחה שפורסמה בערוץ של אורן אגמון.",
      "A conversation published on Oren Agmon’s channel.",
      "Беседа, опубликованная на канале Орэна Агмона.",
      "حوار نُشر على قناة أورن أغامون."
    ]
  ],
  [
    "president",
    "https://www.youtube.com/watch?v=ZbJOUaNPmD8",
    "/assets/recordings/ZbJOUaNPmD8.jpg",
    480,
    360,
    "Igor Vepretski · YouTube",
    "2026-09-24",
    0,
    [
      "StartOn בבית הנשיא",
      "StartOn at the President’s Residence",
      "StartOn в резиденции президента",
      "StartOn في مقر الرئيس"
    ],
    [
      "הפרסום שלי על StartOn בבית הנשיא; תאריך הפרסום, לא בהכרח תאריך האירוע.",
      "My publication about StartOn at the President’s Residence; the date is the publication date, not necessarily the event date.",
      "Моя публикация о StartOn в резиденции президента; указана дата публикации, не обязательно дата события.",
      "منشوري عن StartOn في مقر الرئيس؛ التاريخ هو تاريخ النشر وليس بالضرورة تاريخ الحدث."
    ]
  ],
  [
    "minds",
    "https://www.youtube.com/watch?v=D8E876SaWpI",
    "https://i.ytimg.com/vi/D8E876SaWpI/hqdefault.jpg",
    480,
    360,
    "Igor Vepretski · YouTube",
    "",
    0,
    [
      "פודקאסט ״מוחות בתנועה״",
      "Minds in Motion podcast",
      "Подкаст «Умы в движении»",
      "بودكاست عقول في حركة"
    ],
    [
      "הפרסום המקורי של הפודקאסט בערוץ שלי.",
      "The podcast upload on my channel.",
      "Публикация подкаста на моём канале.",
      "حلقة البودكاست المنشورة على قناتي."
    ]
  ],
  [
    "screens",
    "https://www.youtube.com/watch?v=hkz2hKD3RnE",
    "https://i.ytimg.com/vi/hkz2hKD3RnE/hqdefault.jpg",
    480,
    360,
    "Igor Vepretski · YouTube",
    "",
    0,
    [
      "ילדים ברחוב והמסכים: האם הטכנולוגיה עוזרת או פוגעת?",
      "Children, streets and screens: does technology help or harm?",
      "Дети, улица и экраны: технологии помогают или вредят?",
      "الأطفال والشارع والشاشات: هل تساعد التكنولوجيا أم تضر؟"
    ],
    [
      "סרטון מהערוץ שלי על השאלה שבכותרת.",
      "A video from my channel exploring the question in its title.",
      "Видео с моего канала о вопросе, вынесенном в заголовок.",
      "فيديو من قناتي حول السؤال الوارد في العنوان."
    ]
  ],
  [
    "joystick",
    "https://www.youtube.com/watch?v=sJhjAUaNF20",
    "https://i.ytimg.com/vi/sJhjAUaNF20/hqdefault.jpg",
    480,
    360,
    "Igor Vepretski · YouTube",
    "",
    0,
    [
      "Joy-Stick · רגע של הומור",
      "Joy-Stick · a moment of humor",
      "Joy-Stick · минутка юмора",
      "Joy-Stick · لحظة فكاهية"
    ],
    [
      "פרסום קצר מהערוץ שלי.",
      "A short publication from my channel.",
      "Короткая публикация с моего канала.",
      "منشور قصير من قناتي."
    ]
  ],
  [
    "pimp-vibe",
    "https://www.youtube.com/watch?v=tL8ofb9d2dY",
    "https://i.ytimg.com/vi/tL8ofb9d2dY/hqdefault.jpg",
    480,
    360,
    "Igor Vepretski · YouTube",
    "",
    0,
    [
      "Pimp My Vibe · פרק 1",
      "Pimp My Vibe · Episode 1",
      "Pimp My Vibe · выпуск 1",
      "Pimp My Vibe · الحلقة 1"
    ],
    [
      "הפרק הראשון כפי שפורסם בערוץ שלי.",
      "The first episode as uploaded to my channel.",
      "Первый выпуск в публикации на моём канале.",
      "الحلقة الأولى كما نُشرت على قناتي."
    ]
  ]
];
const sequence=['life','roots','humor','service','interview','press','oren','identity','fraud','fatherhood','minds','screens','radio','music','joystick','pimp-vibe','president'];
const edition=sequence.map(id=>[...stories,...addedStories,...personalScenes].find(r=>r[0]===id));
const playerLabels=[
 ['נגן באתר','סגור נגן'],['Play here','Close player'],
 ['Смотреть здесь','Закрыть плеер'],['شغّل هنا','أغلق المشغّل'],
];
const sourceKind={roots:0,life:0,service:0,interview:0,press:1,identity:2,fraud:2,fatherhood:2,radio:0,music:3,humor:0,oren:2,president:0,minds:0,screens:0,joystick:0,'pimp-vibe':0};
const css=`
/* Documentary reading and cinema; reuse the V3 primitives, not a new palette. */
main>.hero{min-block-size:0;align-items:center;padding-block-end:clamp(2rem,5vw,5rem);gap:clamp(1.25rem,5vw,4rem)}
main>.hero .hero-copy{min-inline-size:0}
main>.hero h1{max-inline-size:14ch;line-height:1.02;font-size:clamp(2.6rem,6vw,6rem);letter-spacing:-.035em}
main>.hero h1 em{color:var(--7ya-gold)}
main>.hero .hero-lead{color:var(--7ya-human);border-inline-start-color:var(--7ya-gold);line-height:1.65;font-weight:500}
main>.hero .eyebrow{color:var(--7ya-gold)}
main>.hero .btn.primary{color:var(--7ya-obsidian);background:var(--7ya-gold);border-color:var(--7ya-gold);box-shadow:none}
main>.hero .hero-portrait{margin:0;min-block-size:0;border-radius:.35rem;background:var(--7ya-obsidian);box-shadow:none}
main>.hero .hero-portrait::before{display:none}
main>.hero .hero-portrait picture{display:block}
main>.hero .hero-portrait img{width:100%;height:auto;min-height:0;aspect-ratio:1;object-fit:contain;filter:none}
main>.hero .portrait-caption{position:static;padding:1rem;border:0;border-radius:0;background:var(--7ya-obsidian);color:var(--7ya-human);backdrop-filter:none}
main>.hero .portrait-caption small{color:var(--7ya-gold)}
main>.hero .portrait-caption strong{font-size:clamp(1.6rem,3vw,2.5rem)}
.journey-sources{box-sizing:border-box;width:min(100% - 2rem,76rem);margin:0 auto clamp(2rem,6vw,5rem);padding:clamp(1rem,4vw,3rem);color:var(--7ya-obsidian);background:var(--7ya-human);border:1px solid var(--7ya-editorial-rule);border-radius:.35rem}
.journey-sources header{max-inline-size:65ch}
.journey-sources h2{font-size:clamp(2rem,4.8vw,4rem);line-height:1.08;margin:.3rem 0;overflow-wrap:anywhere;color:var(--7ya-obsidian)}
.journey-sources header p{font-size:clamp(1rem,1.4vw,1.125rem);line-height:1.65}
.journey-sources h3{color:inherit;line-height:1.25;font-size:clamp(1.2rem,2vw,1.55rem);margin:.5rem 0;overflow-wrap:anywhere}
.journey-sources p{color:inherit;margin:.35rem 0;line-height:1.6}
.journey-sources small{font-size:.82rem;color:var(--7ya-editorial-rust);overflow-wrap:anywhere}
.journey-sources-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.75rem,2vw,1.5rem);margin-block-start:1.5rem}
.journey-sources article{min-inline-size:0;display:flex;flex-direction:column;padding:clamp(.75rem,2vw,1.25rem);border:1px solid var(--7ya-editorial-rule);border-radius:.25rem;overflow-wrap:anywhere}
.journey-sources article[data-seven-embed]{background:var(--7ya-elevated);color:var(--7ya-human);border-color:var(--7ya-olive)}
.journey-sources article[data-seven-embed] small,.journey-sources article[data-seven-embed] a{color:var(--7ya-gold)}
.journey-sources article[data-journey-story="life"]{grid-column:span 2}
.journey-sources article[data-journey-story="life"] h3{font-size:clamp(1.45rem,3vw,2.4rem)}
.journey-sources img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;background:var(--7ya-obsidian);border-radius:.2rem}
.journey-sources article[data-journey-story="life"] img{aspect-ratio:16/9}
.journey-sources a,.journey-sources-jump{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:.2em;max-width:100%;overflow-wrap:anywhere}
.journey-sources a{margin-top:auto;color:var(--7ya-editorial-rust)}
.journey-sources a:focus-visible{outline:3px solid var(--7ya-editorial-rust);outline-offset:3px}
.journey-sources article[data-seven-embed] a:focus-visible,main>.hero a:focus-visible{outline:3px solid var(--7ya-signal);outline-offset:3px}
.journey-source-path{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .85rem;border-block-start:1px solid var(--7ya-editorial-rule);margin-block-start:1.5rem;padding-block-start:.75rem}
.journey-source-path strong{width:100%;color:var(--7ya-obsidian)}
.journey-video-frame{position:relative;margin-block-end:.75rem}
.journey-video-frame img{margin:0}
.journey-video-frame [hidden]{display:none!important}
.journey-video-frame .seven-media-slot:not([hidden]){aspect-ratio:16/9;background:var(--7ya-obsidian)}
.journey-video-frame iframe{display:block;aspect-ratio:16/9;width:100%;height:100%;border:0}
.journey-video-frame button{font:inherit;font-weight:750;min-height:44px;color:var(--7ya-human);border:1px solid var(--7ya-gold);border-radius:.2rem;cursor:pointer}
.journey-video-frame button:focus-visible{outline:3px solid var(--7ya-signal);outline-offset:-4px}
.journey-video-frame:has(.seven-media-slot[hidden]) button{position:absolute;inset:auto .5rem .5rem;width:calc(100% - 1rem);text-align:start;display:flex;align-items:center;padding:.65rem;background:var(--7ya-obsidian);border-color:var(--7ya-gold)}
.journey-video-frame:has(.seven-media-slot[hidden]) button::before{content:"▶";margin-inline-end:.45rem}
.journey-video-frame:has(.seven-media-slot:not([hidden])) img{display:none}
.journey-video-frame:has(.seven-media-slot:not([hidden])) button{position:static;background:var(--7ya-obsidian);padding:.3rem .65rem;margin-block-end:.35rem}
#journey-public-echo{scroll-margin-block-start:4rem}
@media(max-width:800px){.journey-sources-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.journey-sources-grid{grid-template-columns:minmax(0,1fr)}.journey-sources article[data-journey-story="life"]{grid-column:auto}.journey-sources{width:calc(100% - 1.5rem)}main>.hero .actions{display:grid;grid-template-columns:minmax(0,1fr)}main>.hero .btn{white-space:normal;text-align:center}}
`;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

export async function installJourneyPublicStories(output){
 for(const row of edition)if(row[2]){
  if(row[2].startsWith('/'))await fs.access(path.join(output,row[2].slice(1)));
  else {const id=new URL(row[1]).searchParams.get('v');if(row[2]!=='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'||!/^[\w-]{11}$/.test(id))throw Error('Unexpected journey poster: '+row[0]);}
 }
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
  const next=local.replace(old,'').replace(hero,m=>m.replace(actionGroup,group=>group.replace('</div>',`<a class="btn journey-sources-jump" href="#journey-public-echo">${jump} ↓</a></div>`))+block).replace('</head>',`<link rel="stylesheet" href="/styles/7ya-tokens.css?v=1"><style data-journey-public-stories>${css}</style></head>`).replace('</body>','<script defer src="/scripts/media-facades-20261204.js"></script></body>');
  await fs.writeFile(file,next);
 }
}
