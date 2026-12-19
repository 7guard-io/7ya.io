// Original public publisher/creator links. Headings are editorial summaries.
const coverage = [
 ['2011-04-26','NRG / Makor Rishon','https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html',['כתבת פרופיל מוקדמת: מהילדות לשירות','An early profile: from childhood to military service','Ранний профиль: от детства к службе','ملف مبكر: من الطفولة إلى الخدمة']],
 ['2022-05-12','mynet · Bat Yam / Kobi Koankes','https://batyam.mynet.co.il/local_news/article/hkqlyb5lc',['תמונות השבוע: התצלום על החזרה לשכונה','Photos of the week: the return-to-the-neighborhood portrait','Фото недели: возвращение в район','صور الأسبوع: العودة إلى الحي']],
 ['2022-05-13','mynet Holon','https://holon.mynet.co.il/local_news/article/hjxqegkiq',['בחזרה לג׳סי כהן: הסיפור מאחורי StartOn','Back to Jesse Cohen: the story behind StartOn','Возвращение в Джесси Коэн: история StartOn','العودة إلى جيسي كوهين: قصة StartOn']],
 ['2022-05-22','13TV · HaOlam HaBoker','https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/',['מהמשטרה ליוזמת נוער בשכונה','From police service to a youth initiative','От службы в полиции к молодёжной инициативе','من الشرطة إلى مبادرة للشباب']],
 ['2026-09-22','The Optimist News · Tanusha Narula','https://theoptimist.news/the-door-is-digital-the-change-is-human/',['ראיון כתוב: מה באמת יוצר שינוי בעבודה עם נוער','Written interview: what makes a difference in youth work','Интервью: что меняет жизнь молодёжи','حوار مكتوب: ما الذي يصنع فرقاً في العمل مع الشباب؟']]
];
// The service portrait is a related archive photo, separate from the newspaper article.
const illustrations = {
  '2011-04-26': ['/assets/legacy-original-20261211/legacy-service-portrait.webp',
    ['תמונת ארכיון מהשירות','Service archive photo','Фото из архива службы','صورة من أرشيف الخدمة']],
  '2022-05-13': ['/assets/legacy-public-events-20261211/legacy-holon-newspaper-cover.webp',
    ['שער העיתון','Newspaper cover','Обложка газеты','غلاف الصحيفة']],
  '2022-05-22': ['/assets/recordings/AE5hDzLM5XU.webp',
    ['מתוך הראיון בערוץ 13','Channel 13 interview','Интервью на 13-м канале','من مقابلة القناة ١٣']],
  '2026-09-22': ['/assets/legacy-original-20261211/igor-fullbody-portrait-20261219.webp',
    ['דיוקן מארכיון האישי','Personal archive portrait','Портрет из личного архива','صورة من الأرشيف الشخصي']]
};
const media = [
 ['2020-09-19','Spotify · Igor Vepretski × Ron Nesher','https://open.spotify.com/track/6Lay9tA6tw7YeCAuighg9L',['מת על אקסל: הסינגל עם רון נשר','Met Al Excel: the single with Ron Nesher','Met Al Excel: сингл с Роном Нешером','Met Al Excel: أغنية مع رون نيشر']],
 ['2022','YouTube · StartOn','https://www.youtube.com/watch?v=SOpAglwkJ8I',['StartOn בתחילת הדרך: החזון לחלל אינטראקטיבי','Early StartOn footage: an interactive youth space','Раннее видео StartOn: интерактивная площадка для молодёжи','فيديو مبكر لـStartOn: مساحة تفاعلية للشباب'],'/assets/recordings/SOpAglwkJ8I.jpg'],
 ['2022','Shahar Kaikov · YouTube','https://www.youtube.com/watch?v=ASlpxqylMSg',['מנפצי תקרות הזכוכית: פרק 18 עם שחר קאיקוב','Breaking Glass Ceilings: episode 18 with Shahar Kaikov','«Разбивая стеклянные потолки»: выпуск 18 с Шахаром Кайковым','تحطيم السقوف الزجاجية: الحلقة 18 مع شاحار كايكوف'],'/assets/recordings/ASlpxqylMSg.jpg'],
 ['2022-09-20','Mindset · Shlomi Haster','https://mindsetisreal.podbean.com/e/igor-vepretzki-102/',['מיינדסט: מהדרך האישית ליזמות חברתית','Mindset: a personal path into social entrepreneurship','Mindset: личный путь к социальному предпринимательству','Mindset: رحلة شخصية إلى ريادة الأعمال الاجتماعية']],
 ['2023-07-30','Xoox · TikTok mirror','https://viralvideos.xoox.co.il/Video%2C4830',['הפצה חיצונית של סרטון TikTok — עותק ארכיוני','External TikTok distribution — archive mirror','Внешнее распространение TikTok — архивная копия','إعادة نشر خارجية لفيديو تيك توك — نسخة أرشيفية']],
 ['2024-01-23','Mochot Betnua · Podomatic','https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00',['מוחות בתנועה: מנהיגות בחינוך ועבודה עם נוער','Minds in Motion: leadership in education and youth work','«Умы в движении»: лидерство в образовании и работа с молодёжью','عقول في حركة: القيادة في التعليم والعمل مع الشباب']]
];
const copy = {
 he:['כתבות וראיונות עליי','איך הסיפור סוקר לאורך השנים, מהפרופיל ב־2011 ועד לראיון על StartOn ב־2026. הטורים שכתבתי מופיעים בנפרד.','לארכיון הכתבות והמדיה','מהארכיון: וידאו, פודקאסטים ומוזיקה','למקור'],
 en:['In the press','Independent coverage, from a 2011 profile to a 2026 interview on StartOn. My own columns are listed separately.','Browse the press and media archive','From the archive: video, podcasts and music','Open source'],
 ru:['Обо мне в прессе','Публикации со стороны: от профиля 2011 года до интервью о StartOn в 2026-м. Мои авторские колонки — отдельно.','Открыть архив прессы и медиа','Из архива: видео, подкасты и музыка','Открыть источник'],
 ar:['عنّي في الصحافة','تغطية من جهات ناشرة أخرى، من ملف عام 2011 إلى حوار عن StartOn في 2026. مقالاتي في قسم منفصل.','تصفّح أرشيف الصحافة والميديا','من الأرشيف: فيديو وبودكاست وموسيقى','افتح المصدر']
};
const wayfinding = {
 he:['מה תרצו לפתוח?','כתבות וראיונות','מדיה מהעבר','טורים ופוסטים'],
 en:['Where would you like to go?','Press & interviews','Historical media','My columns & posts'],
 ru:['Что открыть?','Пресса и интервью','Архив медиа','Мои статьи и посты'],
 ar:['ماذا تريدون أن تفتحوا؟','صحافة ومقابلات','ميديا من الأرشيف','مقالاتي ومنشوراتي']
};
const headlines = {
 he:['הארכיון הציבורי','איגור ופרצקי בתקשורת','כתבות עליי, ראיונות שבהם השתתפתי וטורים שכתבתי, מהפרופיל המוקדם ועד ל־StartOn.'],
 en:['Public archive','Igor Vepretski in the media','Profiles, interviews I took part in and columns I wrote, from the early coverage to StartOn.'],
 ru:['Публичный архив','Игорь Вепрецкий в СМИ','Статьи обо мне, интервью с моим участием и мои авторские колонки: от первых публикаций до StartOn.'],
 ar:['الأرشيف العام','إيغور فيبرتسكي في الإعلام','مقالات عنّي، ومقابلات شاركت فيها، ومقالات كتبتها، من التغطية الأولى إلى StartOn.'],
};
const rediscovered={
 he:['עוד מקורות מהחיפוש הציבורי','עטיפת הספר המקורית','כנגד כל הסיכויים','הספר הדיגיטלי שלי על המסע מג׳סי כהן.','דף הספר המקורי · Gumroad','הרצאת יזם · StartOn','תיאור ההרצאה לנוער במדריך כל שירות, לא כתבת עיתונות.','לרישום במדריך כל שירות'],
 en:['More from the public record','Original book cover','Against All Odds','My digital book about the journey from Jesse Cohen.','Original book page · Gumroad','StartOn · an entrepreneur’s talk','A youth-talk listing in the Kol Sherut directory, not a press article.','Open the Kol Sherut listing'],
 ru:['Ещё из публичного архива','Оригинальная обложка книги','Вопреки всему','Моя электронная книга о пути из Джесси Коэн.','Страница книги · Gumroad','StartOn · выступление предпринимателя','Описание выступления для молодёжи в справочнике «Коль Шерут», не статья в СМИ.','Открыть запись в «Коль Шерут»'],
 ar:['المزيد من السجل العام','غلاف الكتاب الأصلي','رغم كل الصعاب','كتابي الرقمي عن الرحلة التي بدأت في حي جيسي كوهين.','صفحة الكتاب الأصلية · Gumroad','StartOn · محاضرة لرائد أعمال','وصف محاضرة للشباب في دليل «كول شيروت»، وليس مقالاً صحفياً.','افتح السجل في دليل «كول شيروت»']
};
const bookUrl='https://vepretski.gumroad.com/l/rdawc';
const talkListing='https://www.kolsherut.org.il/p/card/c/486017b6';
const mynetMirror='https://kfarsaba.mynet.co.il/local_news/article/dukyqtsl6';
const mynetMirrorLabels={he:'אותה גלריה במהדורת כפר סבא (הפצה נוספת, לא כתבה נפרדת)',en:'Same gallery in the Kfar Saba edition (syndication, not a separate story)',ru:'Та же галерея в издании Кфар-Сабы (перепубликация, не отдельная статья)',ar:'المعرض نفسه في إصدار كفار سابا (إعادة نشر، وليس مقالاً منفصلاً)'};
const locales=['he','en','ru','ar'];
const hosts=new Set(['www.makorrishon.co.il','holon.mynet.co.il','batyam.mynet.co.il','viralvideos.xoox.co.il','13tv.co.il','theoptimist.news','open.spotify.com','www.youtube.com','mindsetisreal.podbean.com','www.podomatic.com']);
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(date,locale)=>date.length===4?date:new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const seen=new Set();
for (const [date,,url,titles] of [...coverage,...media]) {
 const u=new URL(url);
 if(u.protocol!=='https:'||!hosts.has(u.hostname)||u.username||u.password||u.port||seen.has(url)||
 !/^\d{4}(-\d{2}-\d{2})?$/.test(date)||titles.length!==4)throw new Error('Invalid archive item');
 seen.add(url);
}
export function addPressArchive(html,locale,route) {
 if(!['','articles','media'].includes(route))return html;
 const [title,intro,more,archive,source]=copy[locale], i=locales.indexOf(locale), base=locale==='he'?'/':'/'+locale+'/';
 const mount=/<section class="recording-edition[^"]*" id="recordings">/i;
 if(!mount.test(html))throw new Error('Missing press archive mount: '+locale+'/'+route);
 const stylesheet='<link rel="stylesheet" href="/styles/press-archive-20261204.css?v=2"></head>';
 const link=`<a class="press-archive-more" href="${base}articles/#press-archive">${e(more)} ↗</a>`;
 if(route==='media')return html.replace(mount,m=>m+link).replace('</head>',stylesheet);
 const picture = (date,poster) => {
   if (poster) return `<img src="${e(poster)}" width="320" height="180" alt="" loading="lazy" decoding="async">`;
   if (!illustrations[date]) return '';
   const [src,labels]=illustrations[date];
   return `<span class="press-illustration"><img src="${e(src)}" alt="" width="180" height="135" loading="lazy" decoding="async" referrerpolicy="no-referrer"><small>${e(labels[i])}</small></span>`;
 };
 const list=rows=>'<ul class="press-archive-list">'+rows.map(([date,outlet,url,titles,poster])=>`<li><a href="${e(url)}">${picture(date,poster)}<span class="press-archive-detail"><small><span dir="auto">${e(outlet)}</span> · <time datetime="${e(date)}">${e(fmt(date,locale))}</time></small><strong>${e(titles[i])}</strong><span class="press-archive-source">${e(source)} ↗</span></span></a></li>`).join('')+'</ul>';
 const home=route==='';
 const [question,pressLabel,mediaLabel,writingLabel]=wayfinding[locale];
 const archiveBase=home?base+'articles/':'';
 const chip=(href,label,count)=>`<a href="${href}">${count?`<bdi class="press-chip-count">${count}</bdi>`:''}<span>${e(label)}</span><span class="press-chip-arrow" aria-hidden="true">${href.startsWith('#')?'↓':'↗'}</span></a>`;
 const guide=`<nav class="press-chip-guide" aria-label="${e(question)}"><span class="press-chip-question">${e(question)}</span><div>${chip(home?'#press-preview':'#press-archive',pressLabel,home?coverage.length-1:coverage.length)}${chip(archiveBase+'#press-history',mediaLabel,media.length)}${chip('#editorial-writing',writingLabel)}</div></nav>`;
 const section=`<div role="region" aria-label="${e(title)}" class="press-archive-edition" data-press-archive><h2 id="${home?'press-preview':'press-archive'}">${e(title)}</h2><p>${e(intro)}</p>${list(home?coverage.filter(row=>row[2]!=='https://batyam.mynet.co.il/local_news/article/hkqlyb5lc'):coverage)}${home?'':`<p><a href="${mynetMirror}">${e(mynetMirrorLabels[locale])} ↗</a></p>`}${home?link:`<h2 id="press-history">${e(archive)}</h2>${list(media)}`}</div>`;
 const writing=/(<h2)(>[^<]+<\/h2><div class="recording-links">)/i;
 if(!writing.test(html))throw new Error('Missing existing writing section: '+locale+'/'+route);
 const withWriting=html.replace(writing,'$1 id="editorial-writing"$2');
 let next=home?withWriting.replace(/(<h2 id="editorial-writing">)/i,m=>guide+section+m):
   withWriting.replace(mount,m=>m+guide+section);
 if(route==='articles'){
   const [label,heading,lead]=headlines[locale];
   const oldNav=/<nav class="nav"><div class="shell nav-inner">[^]*?<\/nav>/i;
   const oldHero=/<section class="hero">[^]*?<\/section>/i;
   if(!oldNav.test(next)||!oldHero.test(next))throw new Error('Missing articles frame: '+locale);
   const localeNote=next.match(/<aside\b[^>]*data-locale-context[^>]*>[\s\S]*?<\/aside>/i)?.[0];
   if(localeNote)next=next.replace(localeNote,'').replace('</main>',()=>localeNote+'</main>');
   const [discovered,cover,book,bookDetail,bookLink,talk,talkDetail,talkLink]=rediscovered[locale];
   const recovered=`<section id="rediscovered-sources" class="press-archive-edition found-public-sources" aria-labelledby="rediscovered-title"><h2 id="rediscovered-title">${e(discovered)}</h2><div class="found-sources-grid"><article><img src="/assets/recordings/against-all-odds-book-cover.webp" width="320" height="510" alt="${e(cover)}" loading="lazy" decoding="async"><div><h3>${e(book)}</h3><p>${e(bookDetail)}</p><a href="${bookUrl}">${e(bookLink)} ↗</a></div></article><article><div><h3>${e(talk)}</h3><p>${e(talkDetail)}</p><a href="${talkListing}">${e(talkLink)} ↗</a></div></article></div></section>`;
   const foundCss='<style>.found-public-sources{margin-block:1.25rem}.found-sources-grid{display:grid;grid-template-columns:1fr 1fr;gap:.75rem}.found-sources-grid article{padding:.85rem;background:#ede6d8;border:1px solid #b2a48c;border-radius:6px;color:#24251f;display:flex;align-items:flex-start;gap:.75rem}.found-sources-grid img{width:clamp(68px,13vw,110px);height:auto;border-radius:3px}.found-sources-grid h3{margin:0 0 .4rem;font-size:1.15rem}.found-sources-grid a{display:inline-flex;align-items:center;min-height:44px;color:#31452d;text-decoration:underline}.found-sources-grid p{margin:0;color:#423e32}@media(max-width:700px){.found-sources-grid{grid-template-columns:1fr}}</style>';
   next=next.replace(oldNav,'').replace(oldHero,
     `<section class="hero press-intro" aria-labelledby="press-heading"><div class="kicker">${e(label)}</div><h1 id="press-heading">${e(heading)}</h1><p class="lead">${e(lead)}</p></section>`+recovered).replace('</head>',foundCss+'</head>');
 }
 if(!next.includes('data-press-archive'))throw new Error('Missing press content: '+locale+'/'+route);
 return next.replace('</head>',stylesheet);
}
