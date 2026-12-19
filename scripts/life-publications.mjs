import {readFileSync} from 'node:fs';
import {publicUrl,isPubliclyExposable} from './public-projection-policy.mjs';
const locales = ['he','en','ru','ar'];
const heading = ['השנים שלי בפרסומים','My life in publications','Моя жизнь в публикациях','حياتي عبر منشوراتي'];
const labels = {
  press: ['החזרה לג׳סי כהן · mynet','Back to Jesse Cohen · mynet','Возвращение в Джесси Коэн · mynet','العودة إلى جيسي كوهين · mynet'],
  blog: ['הטור שלי על חינוך · זמן ישראל','My column on education · Zman Yisrael','Моя колонка об образовании · Zman Yisrael','مقالي عن التعليم · زمان يسرائيل'],
  study: ['על לימודי הקרימינולוגיה · StartOn','My criminology studies · StartOn','О моей учёбе на криминолога · StartOn','دراستي لعلم الجريمة · StartOn'],
  family: ['על אבהות · סטטוסים מצייצים','On fatherhood · Facebook','Об отцовстве · Facebook','عن الأبوّة · فيسبوك'],
  work: ['המסלול המקצועי · LinkedIn','My professional path · LinkedIn','Мой профессиональный путь · LinkedIn','مساري المهني · LinkedIn'],
  create: ['בנו מסלול יצירה משלכם','Build your own creative plan','Составьте свой творческий план','ضعوا خطّتكم الإبداعية'],
  early: ['שורשים ושירות · ארכיון העיתונות','Roots and service · press archive','Детство и служба · архив прессы','الجذور والخدمة · أرشيف الصحافة']
};
const urls = {
  press:'https://holon.mynet.co.il/local_news/article/hjxqegkiq', blog:'https://www.zman.co.il/352289/',
  study:'https://www.izi.co.il/site/starton', family:'https://www.instagram.com/p/Co4HKRLoack/',
  work:'https://www.linkedin.com/in/vepretski/', create:'create/', early:'articles/#press-archive'
};
const spreads = [
  ['2022','hDcKJ46PBJ4','jpg',['מהשכונה שבה גדלתי אל StartOn','From my neighborhood to StartOn','Из моего района к StartOn','من حيّ طفولتي إلى StartOn'],['early','press','study']],
  ['2023','v7158BaZkiQ','webp',['למה התמודדתי בחולון','Why I ran in Holon','Почему я пошёл на выборы в Холоне','لماذا ترشحت في حولون'],['work']],
  ['2023','K2w_U45Q6ic','webp',['בשיחה עם אורן אגמון','In conversation with Oren Agmon','Разговор с Ореном Агмоном','في حوار مع أورن أغمون'],['family','blog']],
  ['2024','xyNS6o07uEo','webp',['דור 1.5 · לגדול כילד עולה','Generation 1.5 · growing up as an immigrant','Поколение 1,5 · детство после переезда','الجيل 1.5 · طفولة بعد الهجرة'],[]],
  ['2024','3h-oEuW8GJI','webp',['בשיחה על הבריחה מפסטיבל נובה','A conversation about escaping the Nova festival','Разговор о побеге с фестиваля «Нова»','حوار عن النجاة من مهرجان نوفا'],[]],
  ['2025','jRjZjpqAgEw','webp',['BIZZI · עם NAWAN','BIZZI · with NAWAN','BIZZI · с NAWAN','BIZZI · مع NAWAN'],['create']]
];
// First-fold mixed editorial selection: own publications and independent coverage.
// Source-linked artwork only; no inferred dates, numbers or generated images.
const mosaicLabels=[
 ['החיים שלי, כפי שתועדו','My life, as documented','Моя жизнь в публикациях','حياتي كما وثّقتها المصادر'],
 ['פרסומים שלי, כתבות עליי, ראיונות ויצירה — באותו פסיפס.','My own posts, coverage about me, interviews and creative work — together.','Мои публикации, материалы обо мне, интервью и творчество — вместе.','منشوراتي والتغطية عني والمقابلات والإبداع — في فسيفساء واحدة.'],
 ['פרסום שלי','My publication','Моя публикация','منشوري'],
 ['פרסום חיצוני','External publication','Внешняя публикация','منشور خارجي'],
 ['לצפייה כאן','Watch here','Смотреть здесь','شاهد هنا'],
 ['סגירת נגן','Close player','Закрыть плеер','إغلاق المشغّل'],
 ['למקור','Original source','Первоисточник','المصدر'],
 ['לכל התוכן','Explore all content','Все материалы','كل المحتوى']
];
const mosaicEntries=[
 {kind:'video',own:true,source:'YouTube',year:'2022',id:'hDcKJ46PBJ4',image:'/assets/recordings/hDcKJ46PBJ4.jpg',titles:spreads[0][3]},
 {kind:'press',own:false,source:'mynet',year:'2022',url:urls.press,image:'https://pic1.yitweb.co.il/cdn-cgi/image/f%3Dauto%2Cw%3D740%2Cq%3D75/picserver/mynet/crop_images/2022/05/11/r1F0NeKU9/r1F0NeKU9_0_0_640_360_0_large.jpg',titles:labels.press},
 {kind:'post',own:true,source:'זמן ישראל',year:'2022',url:urls.blog,titles:['כללי המשחק השתנו — חינוך בעידן המודרני','The rules have changed — education in the modern era','Правила игры изменились — современное образование','تغيرت قواعد اللعبة — التعليم في العصر الحديث']},
 {kind:'video',own:false,source:'YouTube · Oren Agmon',year:'2023',id:'K2w_U45Q6ic',image:'/assets/recordings/K2w_U45Q6ic.webp',titles:spreads[2][3]},
 {kind:'press',own:false,source:'The Optimist News',year:'2026',url:'https://theoptimist.news/the-door-is-digital-the-change-is-human/',image:'/assets/legacy-original-20261211/igor-fullbody-portrait-20261219.webp',titles:['הדלת דיגיטלית, השינוי אנושי','The Door Is Digital, The Change Is Human','Дверь цифровая, перемены человеческие','الباب رقمي والتغيير إنساني']},
 {kind:'video',own:false,source:'NDI podcast',year:'2024',id:'xyNS6o07uEo',image:'/assets/recordings/xyNS6o07uEo.webp',titles:spreads[3][3]},
 {kind:'post',own:false,source:'Instagram · סטטוסים מצייצים',year:'2023',url:urls.family,titles:['אבא מושלם — זה אבא ששם','A perfect father is a father who is there','Хороший отец — тот, кто рядом','الأب المثالي هو الأب الحاضر']},
 {kind:'video',own:false,source:'NAWAN · YouTube',year:'2025',id:'jRjZjpqAgEw',image:'/assets/recordings/jRjZjpqAgEw.webp',titles:spreads[5][3]},
 {kind:'podcast',own:false,source:'Podomatic',year:'2024',url:'https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00',image:'https://assets.podomatic.net/ts/4a/3e/51/learningc2023/240x240_16748531.jpg',titles:['מוחות בתנועה — מנוער בסיכון למנהיגות בחינוך','Minds in Motion — from youth at risk to educational leadership','От подростков группы риска к лидерству в образовании','من الشباب المعرضين للخطر إلى القيادة التعليمية']},
 {kind:'post',own:true,source:'LinkedIn',year:'2026',url:'https://www.linkedin.com/feed/update/urn:li:share:7504811986866794496',titles:['StartOn: מטכנולוגיה לתשתית של שייכות','StartOn: from technology to belonging','StartOn: от технологий к сопричастности','StartOn: من التكنولوجيا إلى الانتماء']},
 {kind:'video',own:true,source:'YouTube',year:'2023',id:'v7158BaZkiQ',image:'/assets/recordings/v7158BaZkiQ.webp',titles:spreads[1][3]},
 {kind:'press',own:false,source:'NRG / Makor Rishon',year:'2011',url:'https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html',titles:['כתבת פרופיל — מהילדות לשירות','Profile — from childhood to service','Статья-портрет — от детства к службе','مقال تعريفي — من الطفولة إلى الخدمة']}
];
// The four interviews are reviewed public uploads in the December 7 evidence file.
// Publication ownership refers to the uploader, not the interview guest.
mosaicEntries.push(
 {kind:'video',tag:'interview',own:false,source:'Shahar Kaikov · YouTube',year:'2022',id:'ASlpxqylMSg',image:'https://i.ytimg.com/vi/ASlpxqylMSg/hqdefault.jpg',titles:['מנפצי תקרות הזכוכית · נוער בסיכון','Breaking Glass Ceilings · youth at risk','Разбивая стеклянные потолки · подростки группы риска','تحطيم السقف الزجاجي · الشباب المعرضون للخطر']},
 {kind:'video',tag:'interview',own:false,source:'Shahar Kaikov · YouTube',year:'2023',id:'fZklLCu7jKc',image:'https://i.ytimg.com/vi/fZklLCu7jKc/hqdefault.jpg',titles:['מנפצי תקרות הזכוכית · תלמדו להפגין נכון','Breaking Glass Ceilings · protesting effectively','Разбивая стеклянные потолки · как протестовать','تحطيم السقف الزجاجي · كيف نتظاهر بفاعلية']},
 {kind:'video',tag:'interview',own:true,source:'Igor Vepretski · YouTube',year:'2024',id:'zx2JmfcHoL0',image:'https://i.ytimg.com/vi/zx2JmfcHoL0/hqdefault.jpg',titles:['מיינדסט · שיחה עם שלומי חסטר','Mindset · conversation with Shlomi Haster','Mindset · беседа со Шломи Хастером','Mindset · حوار مع شلومي هاستر']},
 {kind:'video',tag:'interview',own:true,source:'Igor Vepretski · YouTube',year:'2024',id:'qOt4MSs7aOg',image:'https://i.ytimg.com/vi/qOt4MSs7aOg/hqdefault.jpg',titles:['מנער בסיכון לקרימינולוג ויזם חברתי','From youth at risk to criminologist and social entrepreneur','От подростка группы риска к криминологу и социальному предпринимателю','من شاب معرض للخطر إلى عالم جريمة ورائد اجتماعي']}
);
// Existing public impact archive, with source-matched local posters.
const additionalLifeEntries=[
  {
    "kind": "video",
    "own": true,
    "source": "YouTube",
    "year": "2026",
    "id": "fxFAUrb1h0M",
    "image": "/assets/recordings/fxFAUrb1h0M.webp",
    "titles": [
      "הסיפור שלי בקול שלי",
      "My story in my own words",
      "Моя история моими словами",
      "قصتي بكلماتي"
    ]
  },
  {
    "kind": "video",
    "own": true,
    "source": "YouTube",
    "year": "2026",
    "id": "ZbJOUaNPmD8",
    "image": "/assets/recordings/ZbJOUaNPmD8.jpg",
    "titles": [
      "StartOn בבית הנשיא",
      "StartOn at the President’s Residence",
      "StartOn в резиденции президента",
      "StartOn في مقر الرئيس"
    ]
  },
  {
    "kind": "video",
    "own": true,
    "source": "YouTube",
    "year": "2026",
    "id": "SOx8DUXFIEw",
    "image": "/assets/recordings/SOx8DUXFIEw.webp",
    "titles": [
      "חללים אינטראקטיביים לנוער בסיכון",
      "Interactive spaces for at-risk youth",
      "Интерактивные пространства для подростков группы риска",
      "مساحات تفاعلية للشباب المعرضين للخطر"
    ]
  },
  {
    "kind": "video",
    "tag": "interview",
    "own": true,
    "source": "YouTube · Channel 13 interview",
    "year": "",
    "id": "AE5hDzLM5XU",
    "image": "/assets/recordings/AE5hDzLM5XU.webp",
    "titles": [
      "בראיון לערוץ 13 על הונאת קשישים",
      "Channel 13 interview on fraud against older people",
      "Интервью 13-му каналу о мошенничестве против пожилых",
      "مقابلة مع القناة 13 حول الاحتيال على كبار السن"
    ]
  },
  {
    "kind": "video",
    "tag": "music",
    "own": true,
    "source": "YouTube",
    "year": "2020",
    "id": "R58T4DQu33w",
    "image": "/assets/recordings/R58T4DQu33w.jpg",
    "titles": [
      "אני עידו · יצירה מוזיקלית",
      "Ani Ido · original music",
      "Ани Идо · авторская музыка",
      "أنا عيدو · موسيقى أصلية"
    ]
  },
  {
    "kind": "video",
    "own": true,
    "source": "YouTube",
    "year": "2020",
    "id": "5qxA4hgUhV8",
    "image": "/assets/recordings/5qxA4hgUhV8.jpg",
    "titles": [
      "חינוך רוסי · גם לצחוק על עצמנו",
      "Russian upbringing · a moment of humor",
      "Русское воспитание · юмор",
      "التربية الروسية · لحظة فكاهة"
    ]
  }
];
mosaicEntries.splice(2,0,...additionalLifeEntries);
// Original public uploads documented in knowledge/verified-public-media-20261204.json.
// Use original titles, not inferred descriptions; no audience claims.
mosaicEntries.push(
 {kind:'video',own:true,source:'Igor Vepretski · YouTube',id:'UfvyxFbILHc',image:'https://i.ytimg.com/vi/UfvyxFbILHc/hqdefault.jpg',titles:["איך כוכב TikTok משנה את העולם? — הרצאה בבית ספר הראל בלוד", "How does a TikTok star change the world? — Talk at Harel School in Lod", "Как звезда TikTok меняет мир? — Лекция в школе Харель в Лоде", "كيف يغيّر نجم تيك توك العالم؟ — محاضرة في مدرسة هارئيل في اللد"]},
 {kind:'video',own:true,source:'Igor Vepretski · YouTube',id:'3mG7qVapcII',image:'https://i.ytimg.com/vi/3mG7qVapcII/hqdefault.jpg',titles:["אירועי 7/10 שינו את ה־DNA של עם ישראל", "October 7 changed the DNA of the people of Israel", "События 7 октября изменили ДНК народа Израиля", "أحداث 7 أكتوبر غيّرت الحمض النووي للشعب الإسرائيلي"]}
);

const mosaicSearchLabels={"he":["חיפוש ברגעים לפי שם, נושא או שנה","אין רגעים תואמים"],"en":["Search moments by title, topic or year","No matching moments"],"ru":["Поиск по названию, теме или году","Нет совпадений"],"ar":["ابحث بالعنوان أو الموضوع أو السنة","لا توجد نتائج مطابقة"]};
const yearCopy={he:['שנת הפרסום','כל השנים','ללא תאריך'],en:['Publication year','All years','Undated'],ru:['Год публикации','Все годы','Без даты'],ar:['سنة النشر','جميع السنوات','دون تاريخ']};
const publicationYear=e=>/^[0-9]{4}(?:-[0-9]{2}-[0-9]{2})?$/.test(e.year||'')?String(e.year).slice(0,4):'';
const mosaicFilters={
 he:['כל הרגעים','ראיונות ופודקאסטים','כתבות','פוסטים','מוזיקה','סרטונים נוספים','סינון הפסיפס','פריטים'],
 en:['All moments','Interviews and podcasts','Press','Posts','Music','More videos','Filter the mosaic','items'],
 ru:['Все моменты','Интервью и подкасты','Пресса','Публикации','Музыка','Другие видео','Фильтр мозаики','материалов'],
 ar:['كل اللحظات','مقابلات وبودكاست','الصحافة','المنشورات','الموسيقى','فيديوهات أخرى','تصفية الفسيفساء','مواد']
};
// Grow the first mosaic from the already governed public registry, not a manually fixed quota.
const readRegistry=name=>JSON.parse(readFileSync(new URL('../knowledge/'+name,import.meta.url),'utf8'));
const youtubeId=url=>{try{const u=new URL(url);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','music.youtube.com'].includes(u.hostname))return '';const id=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/shorts\/([\w-]{11})\/?$/)?.[1];return /^[\w-]{11}$/.test(id||'')?id:'';}catch{return ''}};
const sourceKey=url=>{const id=youtubeId(url);if(id)return 'youtube:'+id;const u=new URL(url);u.hash='';for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid|igsh|mibextid)/i.test(k))u.searchParams.delete(k);return u.hostname.replace(/^www\.|^m\./,'')+u.pathname.replace(/\/$/,'')+u.search;};
const already=new Set(mosaicEntries.map(e=>sourceKey(e.url||'https://www.youtube.com/watch?v='+e.id)));
const socialRows=[...readRegistry('social-corpus-20260918.json').moments,...readRegistry('verified-public-media-20261204.json').records];
const ledgerRows=readRegistry('master-public-record-20260918.json').records;
const exclusions=/snapshot|surface|catalog|distribution container|playlist|candidate|potential|unresolved identity|first-party email|native media child/i;
const privateTopics=/family|fatherhood|grandmother|mial|abba.rusi|minor|childhood.photo/i;
function appendPublicMoment(r,layer){
 if(!isPubliclyExposable(r,layer)||!r.title||exclusions.test([r.kind,r.relationship,r.object_type].join(' '))||privateTopics.test([r.id,r.theme,r.title,r.relationship].join(' ')))return;
 const url=publicUrl(r.url),yt=youtubeId(url);
 // Only concrete media from the wider ledger; never generic profile or distribution nodes.
 if(layer==='ledger'&&(!yt||! /^(owned |external )/i.test(r.relationship||'')))return;
 if(layer==='social'&&typeof r.owned!=='boolean')return;
 const key=sourceKey(url);if(already.has(key))return;already.add(key);
 const k=String(r.kind||r.relationship||'');
 const kind=/music|single/i.test(k)?'music':/podcast|interview/i.test(k)?'interview':r.platform==='Press'?'press':yt||/video|reel/i.test(k)?'video':'post';
 const image=yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':undefined;
 const date=/^\d{4}(?:-\d{2}-\d{2})?$/.test(r.date||'')?r.date:'';
 mosaicEntries.push({kind,own:layer==='social'?r.owned:/^owned /i.test(r.relationship),source:r.platform||'YouTube',year:date,url,image,originalTitle:r.title,titles:[r.title,r.title,r.title,r.title]});
}
for(const r of socialRows.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))))appendPublicMoment(r,'social');
for(const r of ledgerRows)appendPublicMoment(r,'ledger');
// Dated public owner-upload observations already used by the impact library.
// Exclude undated/unsourced records and titles with personal identifiers or family/private themes.
const observedUploads=readRegistry('impact-public-posts-20261205.json').records;
const privateUploadTitle=/family|father|mother|daughter|son\b|children|kid\b|minor|birthday|medical|diagnosis|address|phone|password|אבא|אמא|אבהות|משפחה|הילדים שלי|הבן שלי|הבת שלי|יום הולדת|כתובת|טלפון|אבחון|ליאון|מיאל|טאי|семь[яи]|отец|папа|мама|сын|дочь|дети|день рождения/i;
const reviewedUploads=observedUploads.filter(r=>['YouTube','TikTok'].includes(r.platform)&&
 ((['YouTube via vidIQ','YouTube public counters','YouTube public uploads via vidIQ','TikTok via Metricool'].includes(r.source)&&/^\d{4}-\d{2}-\d{2}$/.test(r.asOf||''))||(r.platform==='YouTube'&&r.metadataSource==='vidIQ exact public video ID'&&/^\d{4}-\d{2}-\d{2}$/.test(r.metadataAsOf||'')))&&
 /^\d{4}-\d{2}-\d{2}$/.test(r.date||'')&&
 typeof r.title==='string'&&r.title.trim()&&!privateUploadTitle.test(r.title)&&
 (r.platform==='YouTube'?youtubeId(r.url)===r.id:/^https:\/\/www\.tiktok\.com\/@igor\.vepretski\/video\/\d+\/?$/.test(r.url)&&r.url.includes('/'+r.id)));
for(const r of reviewedUploads.sort((a,b)=>b.date.localeCompare(a.date))){
 appendPublicMoment({...r,owned:true,kind:'owner_video'},'social');
}

// Reviewed source-cover recovery, 2026-12-08. Match exact public URLs, never a generic topic.
const reviewedLinkedIn=new Map([
 ['https://www.linkedin.com/feed/update/urn:li:share:7504811986866794496','linkedin-starton-20260913'],
 ['https://www.linkedin.com/feed/update/urn:li:share:7504087285517336576','linkedin-identity-20260911']
]);
const spotifyShowArt=new Set(['https://open.spotify.com/episode/42PO14etZLk1D1hvkTUP1h','https://open.spotify.com/episode/7pp988VKcWZDrpACnGxC4U','https://open.spotify.com/show/6NAWKyKNuPC0AvWzLfb1Dh']);
for(const e of mosaicEntries){
 if(e.image||!e.own||!e.url)continue;
 const record=socialRows.find(x=>x.owned===true&&reviewedLinkedIn.get(e.url)===x.id&&publicUrl(x.url)===e.url&&typeof x.image==='string'&&x.image.startsWith('https://media.licdn.com/dms/image/'));
 if(record)e.image=record.image;
 // Shared official podcast artwork, not an episode-specific still.
 if(spotifyShowArt.has(e.url))e.image='https://image-cdn-fa.spotifycdn.com/image/ab67656300005f1ffdcbc024002b66c1cb894735';
}

// Reviewed public Meta sources: consent-based native embeds, no copied provider media.
const metaCovers=readRegistry('meta-reviewed-covers-20261208.json').records;
const roots=readRegistry('meta-source-ledger-20260917.json').reconciled_records.find(r=>r.id==='meta-src-root-testimony-20260731'&&r.evidence_state==='FIRST_PARTY'&&r.account==='@vepretski.igor');
if(roots)appendPublicMoment({url:roots.url,owned:true,kind:'owner_reel',platform:'Instagram',date:roots.published_at.slice(0,10),title:'\u05de\u05d4\u05de\u05e2\u05e8\u05db\u05d5\u05ea, \u05de\u05d4\u05e9\u05d8\u05d7, \u05de\u05d4\u05db\u05d9\u05e9\u05dc\u05d5\u05df \u05d5\u05de\u05d4\u05d1\u05e0\u05d9\u05d9\u05d4 \u05de\u05d7\u05d3\u05e9'},'social');
for(const e of mosaicEntries){
 const r=metaCovers.find(r=>e.own&&e.url===r.url);
 if(r){e.source='Instagram '+r.account;e.kind='video';e.metaPortrait=true;e.metaEmbed=r.url+'embed/';}
 if(e.own&&['https://www.facebook.com/vepretski/videos/1000663621289108/','https://www.facebook.com/vepretski7/videos/715032976227492/'].includes(e.url)){e.metaEmbed='https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(e.url)+'&show_text=false';}
}

// Fresh exact-object public media, not already-present distribution cards.
for(const r of readRegistry('reviewed-public-media-expansion-20261208.json').records){
 const key=sourceKey(r.url);if(!publicUrl(r.url))continue;
 if(already.has(key)){
  if(r.reviewedAt==='2026-12-15'&&r.platform==='YouTube'&&r.account==='@igor.vepretski'&&r.evidence?.includes('original thumbnail decoded and reviewed')){
   const e=mosaicEntries.find(e=>sourceKey(e.url||'https://www.youtube.com/watch?v='+e.id)===key&&e.own);
   if(e&&r.url==='https://www.youtube.com/watch?v='+r.id&&r.image==='https://i.ytimg.com/vi/'+r.id+'/hqdefault.jpg'&&r.player==='https://www.youtube-nocookie.com/embed/'+r.id){e.image=r.image;e.metaEmbed=r.player;e.source=r.platform+' '+r.account;e.freshMedia=true;}
  }
  continue;
 }
 const before=mosaicEntries.length;
 appendPublicMoment({...r,owned:true,kind:r.kind==='music'?'music':r.kind==='post'?'owner_post':'owner_video'},'social');
 if(mosaicEntries.length===before)continue;
 const e=mosaicEntries.at(-1);e.source=r.platform+' '+r.account;e.metaEmbed=r.player;e.metaPortrait=r.platform==='Instagram';e.freshMedia=true;e.featuredOriginal=r.featured===true;
 if(r.platform==='YouTube')e.image=r.image;
}

// Source-checked public interviews, music releases and native short-video players.
const chapterMedia=readRegistry('reviewed-media-chapters-20261208.json');
for(const r of chapterMedia.records){
 const before=mosaicEntries.length;
 appendPublicMoment({...r,owned:true,kind:r.kind==='music'?'music':r.kind==='interview'?'interview':'owner_video'},'social');
 if(mosaicEntries.length===before)continue;
 const e=mosaicEntries.at(-1);e.source=r.platform+' '+r.account;e.image=r.image;e.metaEmbed=r.player;e.chapterMedia=true;
}
for(const r of chapterMedia.tiktok_players){
 const e=mosaicEntries.find(e=>e.own&&e.url===r.url);if(!e)continue;
 e.metaEmbed='https://www.tiktok.com/player/v1/'+r.id;e.metaPortrait=true;
}

const originalMarkup=(value)=>{const lang=/[\u0590-\u05ff]/u.test(value)?'he':/[\u0400-\u04ff]/u.test(value)?'ru':/[\u0600-\u06ff]/u.test(value)?'ar':'en';return '<span data-ya-original lang="'+lang+'" dir="auto">'+mEsc(value)+'</span>';};
const moreCopy={he:'עוד רגעים',en:'More moments',ru:'Ещё моменты',ar:'المزيد من اللحظات'};
const mosaicKeys=['all','interview','press','post','music','video'];
const mosaicTag=e=>e.tag||(['K2w_U45Q6ic','xyNS6o07uEo'].includes(e.id)||e.kind==='podcast'?'interview':e.id==='jRjZjpqAgEw'?'music':e.kind);
const mEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const meetText={
 he:['איך הסיפור שלי פגש אנשים','יצירות, תגובות אמיתיות וסיקור חיצוני — לא רק המספרים שלי.','יצירה חיצונית · NAWAN1','שיתוף פעולה שלי עם רון נשר','צפיות','קול מהקהל','לייקים לתגובה','צילום מצב 7.12.2026 · vidIQ','למקור','אבהות מעבר לפוסט','כתבה בהידברות על הסיפור האישי שלי.','כל הדרכים להכיר אותי','רשתות חברתיות','מוזיקה, כתיבה ומחקר','לכל הפרופילים'],
 en:['How my story reached people','Creative work, real reactions and independent coverage — not just my numbers.','External creator · NAWAN1','My collaboration with Ron Nesher','views','A voice from the audience','comment likes','Snapshot 7 Dec 2026 · vidIQ','Original source','Fatherhood beyond the post','Hidabroot covered my personal story.','Every way to get to know me','Social networks','Music, writing and research','All profiles'],
 ru:['Как моя история дошла до людей','Творчество, реальные отклики и независимые публикации.','Внешний автор · NAWAN1','Моя работа с Роном Нешером','просмотров','Голос зрителя','лайков комментария','Снимок 7 декабря 2026 · vidIQ','Первоисточник','Отцовство за пределами поста','Материал Hidabroot о моей личной истории.','Все способы познакомиться со мной','Социальные сети','Музыка, тексты и исследования','Все профили'],
 ar:['كيف وصلت قصتي إلى الناس','إبداع وتفاعلات حقيقية وتغطية مستقلة.','صانع محتوى خارجي · NAWAN1','عملي المشترك مع رون نيشر','مشاهدة','صوت من الجمهور','إعجابات بالتعليق','لقطة 7 ديسمبر 2026 · vidIQ','المصدر الأصلي','الأبوّة خارج المنشور','مقال في Hidabroot عن قصتي الشخصية.','كل الطرق للتعرّف إليّ','الشبكات الاجتماعية','الموسيقى والكتابة والبحث','جميع الحسابات']
};
const meetProfiles=[
 ['Instagram','https://www.instagram.com/igor.vepretski/'],['Instagram · Archive','https://www.instagram.com/vepretski.igor/'],['TikTok','https://www.tiktok.com/@igor.vepretski'],['YouTube','https://www.youtube.com/channel/UCyxk2AupRjm7KQ5EeWrV1Fw'],['Facebook','https://www.facebook.com/vepretski7'],['Facebook (legacy alias)','https://www.facebook.com/vepretski'],['Threads','https://www.threads.net/@igor.vepretski'],['Telegram','https://t.me/vepretski'],['X','https://x.com/igorvepretski'],['Snapchat','https://snapchat.com/t/XDJocOTw'],['Spotify','https://open.spotify.com/artist/0fgRoQ6PoCHlVCIr8a5d6u'],['Apple Music','https://music.apple.com/us/artist/ido-vepretski/1527248864'],['SoundCloud','https://soundcloud.com/igor-kanevski'],['Slaps','https://slaps.com/igor_vepretski'],['LinkedIn','https://www.linkedin.com/in/vepretski/'],['Medium','https://medium.com/@igor.vepretski'],['Academia','https://independentresearcher.academia.edu/vepretski'],['GitHub','https://github.com/vepretski'],['זמן ישראל','https://www.zman.co.il/writer/20815/'],['About.me','https://about.me/vepretski'],['Gravatar','https://he.gravatar.com/igorvepretski'],['Linktree','https://linktr.ee/igor.vepretski']
];
export function meetIgor(locale){
 const t=meetText[locale],p=locale==='he'?'/':'/'+locale+'/',e=mEsc;
 const link=(url,label)=>'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(label)+' ↗</a>';
 const v=(id,title,desc,count)=>'<article><a class="meet-frame" aria-label="'+e(locale==='he'?title:t[8]+' · '+desc)+'" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer"><img src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" decoding="async"><span aria-hidden="true">▶</span></a><div class="meet-copy"><small>'+e(desc)+'</small><h4 dir="auto">'+e(title)+'</h4><p><strong dir="ltr">'+count+'</strong> '+e(t[4])+'</p><small>'+e(t[7])+'</small>'+link('https://www.youtube.com/watch?v='+id,t[8])+'</div></article>';
 const links=items=>'<div class="meet-links">'+items.map(([label,url])=>link(url,label)).join('')+'</div>';
 return '<div class="meet-igor" id="recognition" data-meet-igor><h3>'+e(t[0])+'</h3><p>'+e(t[1])+'</p><div class="meet-grid">'+v('k9haTADKG3M','Joy stick 🕹️',t[2],'5,132,419')+v('2HGMUN2jDwQ','מת על אקסל',t[3],'129,731')+'<article class="meet-copy meet-voice"><small>'+e(t[5])+'</small><blockquote lang="he" dir="rtl">עידו יא מוכשרררררר אוהב מלא נשמה ובאהבה יא מגזיםםםם</blockquote><p>304 '+e(t[6])+'</p><small>'+e(t[7])+'</small>'+link('https://www.youtube.com/watch?v=2HGMUN2jDwQ&lc=Ugy3tte1OSYVqvpyD8V4AaABAg',t[8])+'<hr><h4>'+e(t[9])+'</h4><p>'+e(t[10])+'</p>'+link('https://www.hidabroot.org/article/1179015',t[8])+'</article></div><h3 class="meet-profiles-title">'+e(t[11])+'</h3><h4>'+e(t[12])+'</h4>'+links(meetProfiles.slice(0,10))+'<details><summary>'+e(t[13])+'</summary>'+links(meetProfiles.slice(10))+'</details><a href="'+p+'go/">'+e(t[14])+' ↗</a></div>';
}

const discoveryLabels={"he":["\u05d0\u05e8\u05db\u05d9\u05d5\u05df \u05db\u05dc \u05d4\u05e4\u05e8\u05e1\u05d5\u05de\u05d9\u05dd","\u05d7\u05d9\u05e4\u05d5\u05e9 \u05d1\u05ea\u05d5\u05db\u05df","\u05de\u05e1\u05e2 \u05d4\u05d7\u05d9\u05d9\u05dd","\u05db\u05dc\u05d9\u05dd \u05dc\u05d9\u05e6\u05d9\u05e8\u05d4"],"en":["Full publication archive","Search content","Life journey","Create tools"],"ru":["\u0410\u0440\u0445\u0438\u0432 \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0439","\u041f\u043e\u0438\u0441\u043a \u043f\u043e \u043c\u0430\u0442\u0435\u0440\u0438\u0430\u043b\u0430\u043c","\u0416\u0438\u0437\u043d\u0435\u043d\u043d\u044b\u0439 \u043f\u0443\u0442\u044c","\u0418\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u044b \u0442\u0432\u043e\u0440\u0447\u0435\u0441\u0442\u0432\u0430"],"ar":["\u0623\u0631\u0634\u064a\u0641 \u0627\u0644\u0645\u0646\u0634\u0648\u0631\u0627\u062a","\u0627\u0644\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0645\u062d\u062a\u0648\u0649","\u0645\u0633\u064a\u0631\u0629 \u0627\u0644\u062d\u064a\u0627\u0629","\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0625\u0628\u062f\u0627\u0639"]};
export function mixedLifeMosaic(locale){
 const lang=locales.indexOf(locale),t=mosaicLabels.map(x=>mEsc(x[lang])),prefix=locale==='he'?'/':'/'+locale+'/';
 const filters=mosaicFilters[locale],counts=Object.fromEntries(mosaicKeys.map(key=>[key,mosaicEntries.filter(e=>key==='all'||mosaicTag(e)===key).length]));
 const years=[...new Set(mosaicEntries.map(publicationYear).filter(Boolean))].sort().reverse(),yc=yearCopy[locale];
 const yearControl='<label class="mosaic-year"><span>'+mEsc(yc[0])+'</span><select data-mosaic-year><option value="all">'+mEsc(yc[1])+'</option>'+years.map(y=>'<option value="'+y+'">'+y+'</option>').join('')+'<option value="undated">'+mEsc(yc[2])+'</option></select></label>';
 const controls='<div class="mixed-life-search" hidden><input type="search" maxlength="120" aria-label="'+mEsc(mosaicSearchLabels[locale][0])+'" placeholder="'+mEsc(mosaicSearchLabels[locale][0])+'">'+yearControl+'</div><div class="mixed-life-filters" data-mosaic-filters hidden role="group" aria-label="'+mEsc(filters[6])+'">'+mosaicKeys.map((key,i)=>'<button type="button" data-mosaic-filter="'+key+'" aria-pressed="'+(i===0)+'">'+mEsc(filters[i])+' <span aria-hidden="true">'+counts[key]+'</span></button>').join('')+'</div><p class="mixed-life-count" data-mosaic-count role="status" hidden></p>';
 // The opening is an editorial sequence, not the order in which sources were ingested.
 const opening=['fxFAUrb1h0M','hDcKJ46PBJ4','jRjZjpqAgEw','xyNS6o07uEo','R58T4DQu33w','5qxA4hgUhV8','K2w_U45Q6ic','ZbJOUaNPmD8','SOx8DUXFIEw'];
 const priority=e=>e.url===urls.press?3:opening.includes(e.id)?[0,1,2,4,5,6,7,8,9][opening.indexOf(e.id)]:e.featuredOriginal?1.5:e.chapterMedia?9.5:e.freshMedia?10:e.metaPortrait?11:99;
 const ordered=[...mosaicEntries].sort((a,b)=>priority(a)-priority(b));
 const cards=ordered.map((e,i)=>{
  const title=mEsc(e.titles[lang]),href=mEsc(e.url||'https://www.youtube.com/watch?v='+e.id),slot='mixed-life-player-'+i;
  const displayedTitle=e.originalTitle?originalMarkup(e.originalTitle):title;
  const visual=e.image?'<img src="'+mEsc(e.image)+'" alt="'+(e.originalTitle?'':title)+'" width="480" height="270" '+(i<2?'loading="eager"':'loading="lazy"')+' decoding="async" referrerpolicy="no-referrer">':'';
  const player=e.metaEmbed||(e.id&&e.id!=='hDcKJ46PBJ4'?'https://www.youtube-nocookie.com/embed/'+e.id:'');
  const playerTitle=e.metaEmbed?mEsc(({he:'מדיה מקורית',en:'Original media',ru:'Оригинальное медиа',ar:'الوسائط الأصلية'})[locale]+' - '+e.source):title;
  const embed=player?' data-seven-embed="'+mEsc(player)+'" data-seven-player-title="'+playerTitle+'"':'';
  const button=player?'<button type="button" data-seven-play data-seven-close="'+t[5]+'" aria-controls="'+slot+'" aria-expanded="false" hidden>'+t[4]+' ▶</button>':'';
  return '<article class="mixed-life-card mixed-life-'+e.kind+(e.image?' has-photo':'')+(e.metaPortrait?' meta-portrait':'')+'" data-editorial-rank="'+(i+1)+'" data-mosaic-kind="'+mosaicTag(e)+'" data-mosaic-year-value="'+publicationYear(e)+'"'+(e.originalTitle?' data-registry-moment':'')+embed+'><a class="mixed-life-cover" href="'+href+'" target="_blank" rel="noopener noreferrer">'+visual+'<div class="mixed-life-caption"><small><bdi>'+mEsc(e.source)+(e.year?' · '+e.year:'')+'</bdi> · '+t[e.own?2:3]+'</small><h3>'+displayedTitle+'</h3></div></a><div class="mixed-life-actions">'+button+'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+t[6]+' ↗</a></div>'+(player?'<div class="seven-media-slot" id="'+slot+'" hidden></div>':'')+'</article>';
 }).join('');
 return '<section id="mixed-life-mosaic" class="mixed-life-mosaic" aria-labelledby="mixed-life-title"><header><h2 id="mixed-life-title">'+t[0]+'</h2><p>'+t[1]+'</p><details class="mosaic-destinations"><summary>'+mEsc(discoveryLabels[locale][0])+'</summary><nav class="mosaic-discovery" aria-label="'+mEsc(discoveryLabels[locale][0])+'">'+['#home-media-archive','#seven-compact-title',prefix+'journey/',prefix+'create/'].map((href,i)=>'<a href="'+href+'">'+mEsc(discoveryLabels[locale][i])+'</a>').join('')+'</nav></details></header>'+meetIgor(locale)+'<details class="mosaic-find-panel" open><summary>'+mEsc(filters[6])+' · '+counts.all+'</summary>'+controls+'</details><div class="mixed-life-grid">'+cards+'</div><button class="mosaic-load-more" type="button" data-mosaic-more hidden>'+moreCopy[locale]+'</button>'+'<a class="mixed-life-more" href="'+prefix+'media/">'+t[7]+' ↗</a><script data-mosaic-runtime>(()=>{const root=document.getElementById("mixed-life-mosaic");if(!root)return;const bar=root.querySelector("[data-mosaic-filters]"),status=root.querySelector("[data-mosaic-count]"),buttons=[...bar.querySelectorAll("button")],cards=[...root.querySelectorAll("[data-mosaic-kind]")];const suffix='+JSON.stringify(filters[7]).replace(/</g,'\\u003c')+';const search=root.querySelector(".mixed-life-search"),input=search.querySelector("input"),year=root.querySelector("[data-mosaic-year]");let active="all",limit=36;const more=root.querySelector("[data-mosaic-more]");const norm=s=>String(s||"").normalize("NFKC").toLocaleLowerCase().trim();const set=key=>{active=key;const q=norm(input.value);let n=0,matched=0;for(const card of cards){const match=(year.value==="all"||(year.value==="undated"?!card.dataset.mosaicYearValue:card.dataset.mosaicYearValue===year.value))&&(key==="all"||card.dataset.mosaicKind===key)&&(!q||norm(card.textContent+" "+card.dataset.mosaicKind).includes(q));if(match)matched++;const show=match&&n<limit;if(!show){const open=card.querySelector("button[aria-expanded=true]");if(open)open.click();}card.hidden=!show;if(show){n++;card.dataset.editorialRank=String(n);}else{delete card.dataset.editorialRank;}}for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.mosaicFilter===key));status.textContent=n+" / "+matched+" "+suffix;if(more)more.hidden=n>=matched;};search.hidden=false;year.addEventListener("change",()=>{limit=36;set(active)});input.addEventListener("input",()=>{limit=36;set(active)});bar.hidden=false;status.hidden=false;bar.addEventListener("click",e=>{const b=e.target.closest("button[data-mosaic-filter]");if(b){limit=36;set(b.dataset.mosaicFilter);}});if(more)more.addEventListener("click",()=>{limit+=36;set(active)});set("all");})();</script></section>';
}
export function lifePublications(locale) {
  const lang = locales.indexOf(locale);
  const prefix = locale === 'he' ? '/' : '/' + locale + '/';
  const cards = spreads.map(([year,id,ext,titles,links]) => {
    const related = links.map(key => {
      const url = urls[key];
      return '<a href="'+(url.startsWith('https:') ? url : prefix+url)+'">'+labels[key][lang]+' ↗</a>';
    }).join('');
    return '<article><a class="album-frame" href="https://www.youtube.com/watch?v='+id+'"><img width="480" height="270" loading="lazy" src="/assets/recordings/'+id+'.'+ext+'" alt=""><span><small>'+year+' · YouTube</small><strong>'+titles[lang]+'</strong></span></a><div class="album-related">'+related+'</div></article>';
  }).join('');
  const filmTitle = ['דפדוף מצולם · 12 שניות ללא קול','Photo sequence · 12 seconds, silent','Фотоальбом · 12 секунд без звука','ألبوم مصوّر · 12 ثانية بلا صوت'][lang];
  const film = '<details class="album-film"><summary>'+filmTitle+'</summary><video controls playsinline preload="none" width="640" height="360" poster="/assets/recordings/hDcKJ46PBJ4.jpg" aria-label="'+filmTitle+'" src="/assets/recordings/life-album-2022-2025.mp4"></video></details>';
  return mixedLifeMosaic(locale)+'<section id="life-publications" aria-labelledby="album-title"><h2 id="album-title">'+heading[lang]+'</h2>'+film+'<div class="album-grid">'+cards+'</div></section>';
}
export const albumStyle = `<style>
.mixed-life-mosaic .mixed-life-music img{object-fit:contain!important;background:#20271f;aspect-ratio:1/1!important}.mixed-life-mosaic .meta-portrait .seven-media-slot iframe{width:min(100%,420px)!important;aspect-ratio:auto!important;height:680px!important;display:block;margin:auto;}
.mosaic-discovery{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 1rem}.mosaic-discovery a{display:inline-flex;align-items:center;min-height:44px;padding:.35rem .65rem;border:1px solid #82765b;border-radius:5px;color:#f5ead2!important;text-decoration:none!important;font-size:.9rem}.mosaic-discovery a:first-child{background:#d8c9ac;color:#201c16!important;border-color:#d8c9ac}.mosaic-discovery a:focus-visible{outline:3px solid #ead5a3;outline-offset:2px}#home-media-archive,#seven-compact-title{scroll-margin-block-start:5rem}
.mixed-life-mosaic{box-sizing:border-box;width:min(calc(100% - 2rem),78rem);margin:1.5rem auto 3rem;color:#f1f0e9}.mixed-life-mosaic *{box-sizing:border-box}.mixed-life-mosaic header h2{font-size:clamp(1.65rem,4vw,3.2rem);line-height:1.15;margin:0 0 .45rem}.mixed-life-mosaic header p{font-size:1rem;color:#c5c0b5;margin:0 0 1rem}.mixed-life-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(.55rem,1.2vw,1rem);align-items:stretch}.mixed-life-card{grid-column:span 4;min-width:0;background:#25241f;border:1px solid #565247;display:flex;flex-direction:column;border-radius:6px;overflow:hidden}.mixed-life-card:first-child,.mixed-life-card:nth-child(2){grid-column:span 6}.mixed-life-cover{position:relative;display:flex;flex-direction:column;flex:1;color:#f5f3eb!important;text-decoration:none!important;min-height:9rem;overflow:hidden}.mixed-life-cover img{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;display:block;filter:none!important;opacity:1!important;visibility:visible!important}.mixed-life-caption{padding:.75rem;overflow-wrap:anywhere}.mixed-life-caption small{font-size:.76rem;line-height:1.45;color:#d8c9ac}.mixed-life-caption h3{font-size:clamp(1rem,1.6vw,1.35rem);line-height:1.3;margin:.35rem 0;color:inherit}.mixed-life-card:not(.has-photo) .mixed-life-caption{margin:auto 0}.mixed-life-card:not(.has-photo) .mixed-life-caption h3{font-size:clamp(1.2rem,2vw,1.8rem)}.mixed-life-actions{display:flex;flex-wrap:wrap;gap:.35rem .75rem;align-items:center;padding:.25rem .75rem .6rem}.mixed-life-actions a,.mixed-life-more{color:#e7dfcf!important;min-height:44px;display:inline-flex;align-items:center;text-decoration:underline!important;text-underline-offset:3px}.mixed-life-actions button{min-height:44px;border:0;border-radius:4px;background:#d8c9ac;color:#201c16;font:inherit;padding:.45rem .75rem;cursor:pointer}.mixed-life-card:has(button[aria-expanded="true"]){grid-column:1/-1}.mixed-life-card iframe{width:100%!important;aspect-ratio:16/9;height:auto!important;border:0}.mixed-life-mosaic [hidden]{display:none!important}.mixed-life-mosaic :focus-visible{outline:3px solid #d8c9ac;outline-offset:-3px}.mixed-life-more{margin-top:1rem}@media(max-width:700px){.mixed-life-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mixed-life-card:nth-child(n){grid-column:span 1}.mixed-life-card:first-child,.mixed-life-card:has(button[aria-expanded="true"]){grid-column:1/-1}.mixed-life-actions{padding:.15rem .5rem}.mixed-life-caption{padding:.5rem}.mixed-life-caption h3{font-size:1rem}.mixed-life-card:not(.has-photo) .mixed-life-caption h3{font-size:1.15rem}}

#life-publications{width:min(calc(100% - 2rem),78rem);margin:clamp(2rem,5vw,5rem) auto;color:inherit}
#album-title{font-size:clamp(1.8rem,4vw,3.8rem);line-height:1.12;margin:0 0 1.1rem}
.album-film{margin-bottom:1rem}.album-film summary{cursor:pointer;text-decoration:underline;text-underline-offset:.25em;padding:.5em 0}.album-film video{width:min(100%,44rem);height:auto;display:block;margin:.75rem 0}
.album-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:clamp(.7rem,1.5vw,1.5rem)}
.album-grid article{grid-column:span 2;min-width:0}.album-grid article:nth-child(1),.album-grid article:nth-child(2){grid-column:span 3}
.album-frame{display:grid;position:relative;isolation:isolate;aspect-ratio:16/10;overflow:hidden;background:#20251f;color:white;text-decoration:none}
.album-frame img,.album-frame span{grid-area:1/1;width:100%;height:100%;box-sizing:border-box}
.album-frame img{object-fit:cover}.album-frame span{position:relative;display:flex;flex-flow:column;justify-content:flex-end;gap:.3em;padding:clamp(.7rem,2vw,1.5rem);background:linear-gradient(transparent 36%,#000d);text-shadow:0 1px 3px #000;color:white}
.album-frame small{direction:ltr;align-self:start;font:600 .78rem/1.3 system-ui}.album-frame strong{font-size:clamp(1.1rem,2.4vw,2rem);line-height:1.12}
.album-related{display:flex;gap:.15rem 1rem;flex-wrap:wrap}.album-related a{color:inherit;font-size:.94rem;padding:.65rem 0;text-underline-offset:.22em}
.album-grid article:nth-child(n+3){grid-column:span 3}.album-grid a:focus-visible{outline:3px solid #bc9654;outline-offset:2px}
@media(max-width:650px){.album-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.album-grid article:nth-child(n){grid-column:span 1}.album-grid article:first-child,.album-grid article:last-child{grid-column:1/-1}.album-frame{aspect-ratio:1.1}.album-grid article:first-child .album-frame,.album-grid article:last-child .album-frame{aspect-ratio:16/9}.album-related a{line-height:1.35}.album-frame strong{font-size:1.15rem}}

.meet-igor{padding:clamp(.8rem,2vw,1.5rem);margin:1.5rem 0;border:1px solid #746b56;border-radius:12px;background:#191b18;color:#f5f2e9}.meet-igor h3{font-size:clamp(1.35rem,2.6vw,2.1rem);line-height:1.2;margin:0 0 .6rem}.meet-igor p{line-height:1.6;color:#e7e1d5}.meet-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem}.meet-grid article{min-width:0;background:#282820;border-radius:8px;overflow:hidden}.meet-frame{display:block;position:relative;aspect-ratio:16/10}.meet-frame img{width:100%;height:100%;object-fit:cover;display:block}.meet-frame span{position:absolute;bottom:1rem;right:1rem;border-radius:50%;background:#171814de;color:#fff;padding:.65rem .85rem}.meet-copy{padding:1rem}.meet-copy h4{font-size:1.25rem;margin:.45rem 0}.meet-copy strong{font-size:clamp(1.45rem,3vw,2.1rem)}.meet-igor small{display:block;color:#d9caab;font-size:.82rem}.meet-igor a:not(.meet-frame){display:inline-flex;align-items:center;min-height:44px;color:#f5ead2!important;text-decoration:underline}.meet-voice blockquote{font-size:1.3rem;line-height:1.5;margin:.7rem 0;color:#f9e8c1}.meet-profiles-title{margin-top:1.5rem!important}.meet-links{display:flex;flex-wrap:wrap;gap:.35rem}.meet-links a{padding:.35rem .7rem;border:1px solid #82765b;border-radius:5px;text-decoration:none!important}.meet-igor summary{cursor:pointer;min-height:44px;padding:.7rem 0}.meet-igor :focus-visible{outline:3px solid #ead5a3;outline-offset:2px}@media(max-width:720px){.meet-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.meet-voice{grid-column:1/-1}.meet-copy{padding:.75rem}}@media(max-width:360px){.meet-grid{grid-template-columns:1fr}}

.mixed-life-filters{display:flex;flex-wrap:wrap;gap:.45rem;margin:.4rem 0 .65rem}.mixed-life-filters button{min-height:44px;border:1px solid #777062;background:#22231e;color:#f1f0e9;border-radius:999px;padding:.45rem .85rem;font:inherit;font-size:.9rem;cursor:pointer}.mixed-life-filters button[aria-pressed="true"]{background:#d8c9ac;color:#201c16;border-color:#d8c9ac;font-weight:700}.mixed-life-filters span{font-size:.78em;opacity:.8}.mixed-life-count{font-size:.85rem;color:#c5c0b5;margin:.25rem 0 .75rem}.mixed-life-card[data-mosaic-kind="interview"] .mixed-life-cover img{object-position:center}.mixed-life-card[hidden]{display:none!important}@media(max-width:700px){.mixed-life-filters{gap:.35rem}.mixed-life-filters button{padding:.4rem .65rem;font-size:.85rem}}

/* Living documentary edition — source images first, editorial rhythm, responsive reading. */
html[data-7ya-locale] body.home-page #mixed-life-mosaic {
 --doc-paper:#f4f0e7;--doc-ink:#20251e;--doc-accent:#486039;
 width:min(calc(100% - 2rem),84rem);margin:clamp(1.2rem,4vw,4rem) auto;
 padding:clamp(1rem,3vw,2.5rem);background:var(--doc-paper);color:var(--doc-ink);
 border:1px solid #d8d4c9;border-radius:0;
}
html[data-7ya-locale] body.home-page #mixed-life-mosaic header h2{color:var(--doc-ink)!important;font-size:clamp(2rem,4.8vw,4.5rem);letter-spacing:-.035em;max-width:22ch}
html[data-7ya-locale] body.home-page #mixed-life-mosaic header p{color:#485043!important;max-width:65ch;line-height:1.65}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-grid{grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(.8rem,2vw,1.6rem);align-items:start}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card{grid-column:span 4;border:0;border-radius:0;background:transparent;color:var(--doc-ink);box-shadow:none;border-block-end:1px solid #cfcbbf;min-width:0}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="1"]{grid-column:span 7}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="2"]{grid-column:span 5}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="3"],html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="4"]{grid-column:span 6}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-cover img{aspect-ratio:16/10;object-fit:contain;object-position:center;max-height:none;border-radius:0;background:#e9e5da}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="1"] .mixed-life-cover img{aspect-ratio:16/10}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-caption{padding:.8rem 0 .2rem;color:var(--doc-ink)}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-caption small{color:var(--doc-accent)!important;font-weight:700}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-caption h3{color:var(--doc-ink)!important;font-size:clamp(1.15rem,2vw,1.6rem);line-height:1.35}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="1"] h3{font-size:clamp(1.65rem,3vw,2.8rem)}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card:not(.has-photo) .mixed-life-cover{min-height:8rem;justify-content:center;background:#e8e4d8;padding:1rem;border-inline-start:3px solid var(--doc-accent)}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-actions{padding:0 0 .55rem;gap:.5rem}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-actions a,html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-more{color:var(--doc-accent)!important}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-actions button{background:var(--doc-ink);color:white;border-radius:2px}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-filters button{background:transparent;color:var(--doc-ink);border-color:#87917f}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-filters button[aria-pressed="true"]{background:var(--doc-ink);color:white;border-color:var(--doc-ink)}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card:has(button[aria-expanded="true"]){grid-column:1/-1}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[hidden]{display:none!important}
@media(max-width:760px){
 html[data-7ya-locale] body.home-page #mixed-life-mosaic{width:calc(100% - 1rem);padding:.9rem}
 html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem .65rem}
 html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank]{grid-column:span 1}
 html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="1"],html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="2"],html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card:has(button[aria-expanded="true"]){grid-column:1/-1}
 html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card .mixed-life-caption h3{font-size:1.1rem}
 html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="1"] h3,html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank="2"] h3{font-size:1.55rem}
}
@media(max-width:350px){html[data-7ya-locale] body.home-page #mixed-life-mosaic .mixed-life-card[data-editorial-rank]{grid-column:1/-1}}


/* Human Cut — one first-fold composition for all four locales. */
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life]{
 --hc-ink:#151b17;--hc-paper:#f5f0e5;--hc-accent:#e1fb93;--hc-muted:#d0d6c9;
 display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)!important;grid-template-rows:auto auto!important;
 align-items:stretch!important;gap:clamp(10px,1.5vw,22px)!important;min-height:0!important;max-width:86rem!important;width:calc(100% - 2rem)!important;
 box-sizing:border-box!important;margin:12px auto 0!important;padding:clamp(12px,2vw,28px)!important;background:var(--hc-ink)!important;color:var(--hc-paper)!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy{grid-area:1/1!important;min-width:0!important;width:100%!important;box-sizing:border-box!important;padding:clamp(12px,2vw,30px)!important;display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:flex-start!important;text-align:start!important;gap:0!important;background:none!important;color:var(--hc-paper)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy h1{font-family:Arial,sans-serif!important;font-weight:900!important;font-size:clamp(44px,6.6vw,100px)!important;line-height:.99!important;letter-spacing:-.04em!important;margin:12px 0!important;color:var(--hc-paper)!important;text-shadow:none!important;text-align:start!important;overflow-wrap:anywhere}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .eyebrow{font:700 11px/1.5 Arial,sans-serif!important;letter-spacing:.13em!important;color:var(--hc-accent)!important;padding:0!important;margin:0!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-deck{font:700 clamp(20px,2.8vw,40px)/1.16 Arial,sans-serif;color:var(--hc-paper);margin:0 0 14px}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .mobile-home-intro,html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-bio,html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-bio summary,html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .lead{font-size:clamp(14px,1.25vw,18px)!important;line-height:1.5!important;color:var(--hc-muted)!important;text-align:start!important;margin:0!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait{grid-area:1/2!important;display:flex!important;flex-direction:column!important;min-width:0!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;align-self:stretch!important;justify-content:center!important;margin:0!important;background:#111612!important;overflow:hidden}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait img{width:100%!important;height:clamp(300px,38vw,520px)!important;min-height:0!important;max-height:none!important;object-fit:contain!important;object-position:center!important;filter:none!important;display:block}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait figcaption{position:static!important;background:#111612!important;color:var(--hc-muted)!important;padding:6px 10px!important;font-size:11px!important;text-align:start!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .actions{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;width:100%!important;margin-top:16px!important;height:auto!important;min-height:0!important;max-height:none!important;flex:0 0 auto!important;align-items:flex-start!important;justify-content:flex-start!important;gap:8px!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .actions>.btn{display:flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:center!important;height:auto!important;min-height:44px!important;max-height:none!important;aspect-ratio:auto!important;line-height:1.3!important;margin:0!important;width:auto!important;max-width:100%!important;min-width:0!important;font-size:14px!important;padding:10px 14px!important;color:var(--hc-paper)!important;background:transparent!important;border:1px solid #737e6e!important;border-radius:2px!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .actions>.btn.primary{background:var(--hc-accent)!important;color:var(--hc-ink)!important;border-color:var(--hc-accent)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .hero-bio summary{min-height:36px!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .source-note{display:none!important}
.human-reel{grid-area:2/1/3/3;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;min-width:0}
.human-scene{display:flex;flex-direction:column;min-width:0;background:#101410;color:#f5f0e5!important;text-decoration:none!important;border:0;overflow:hidden}
.human-scene img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;object-position:center;background:#101410}
.human-scene span{display:flex;justify-content:space-between;align-items:center;min-height:44px;padding:8px 10px;font:700 clamp(12px,1.5vw,19px)/1.3 Arial,sans-serif;color:#f5f0e5;overflow-wrap:anywhere}
.human-scene b{color:#e1fb93}
.human-paths{display:flex;flex-wrap:wrap;gap:5px 18px;margin-top:10px;min-width:0}
.human-paths a{display:inline-flex;flex-wrap:wrap;align-items:center;min-height:44px;color:#e1fb93!important;text-decoration:underline;text-underline-offset:4px;font-weight:700;gap:5px}
.human-paths small{color:#d0d6c9;font-weight:400;font-size:11px}
.human-scene:focus-visible,.human-paths a:focus-visible{outline:3px solid #e1fb93;outline-offset:2px}
html[data-7ya-locale] body.home-page #mixed-life-mosaic{margin:20px auto 2rem!important;padding:clamp(12px,3vw,38px)!important;border:0!important;background:#f5f0e5!important}
html[data-7ya-locale] body.home-page #mixed-life-mosaic header h2{font-size:clamp(2rem,4vw,4rem)!important;line-height:1.05!important;margin:0 0 .5rem!important}
html[data-7ya-locale] body.home-page #mixed-life-mosaic header p{margin:0 0 .35rem!important}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mosaic-destinations,html[data-7ya-locale] body.home-page #mixed-life-mosaic .mosaic-find-panel{margin:0 0 .35rem!important;min-width:0;color:var(--doc-ink)}
html[data-7ya-locale] body.home-page #mixed-life-mosaic details>summary{cursor:pointer;min-height:44px;padding:8px 0;font:600 .9rem/1.5 system-ui;color:var(--doc-accent)}
html[data-7ya-locale] body.home-page #mixed-life-mosaic .mosaic-find-panel[open]{border-block-end:1px solid #cfcbbf;padding-bottom:.5rem}
@media(max-width:760px){
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life]{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto!important;width:calc(100% - 1rem)!important;max-width:calc(100% - 1rem)!important;margin:8px auto 0!important;padding:10px!important;gap:10px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait{grid-area:1/1!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait img{height:clamp(170px,27svh,240px)!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy{grid-area:2/1!important;padding:8px 6px 14px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy h1{font-size:clamp(38px,11vw,56px)!important;margin:8px 0!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-deck{font-size:21px;line-height:1.2;margin:0 0 8px}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .mobile-home-intro{font-size:14px!important}
 .human-reel{grid-area:3/1;gap:5px;grid-template-columns:repeat(3,minmax(0,1fr))}
 .human-scene span{font-size:12px;padding:5px 6px;min-height:44px}
 html[data-7ya-locale] body.home-page #mixed-life-mosaic{width:calc(100% - 1rem)!important}
}
@media(prefers-reduced-motion:reduce){.human-reel *{animation:none!important;transition:none!important}}


.mixed-life-search{display:flex;align-items:end;flex-wrap:wrap;gap:.65rem}.mixed-life-search>input{flex:1 1 12rem;min-width:0}.mosaic-year{display:grid;gap:.25rem;min-width:9rem;flex:0 1 auto;font-size:.85rem;font-weight:600;color:#354b32}.mosaic-year select{min-height:44px;border:1px solid #87917f;border-radius:4px;padding:.4rem .6rem;background:#fff;color:#20271f;font:inherit;max-width:100%}
/* Visitor-first mobile edition: real portrait, readable editorial copy and no dead vertical space. */
@media(max-width:760px){
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life]{--hc-ink:#20271f;--hc-paper:#f6f1e6;--hc-accent:#dce9ca;--hc-muted:#495447;background:#f6f1e6!important;color:#20271f!important;width:calc(100% - 1rem)!important;padding:10px!important;gap:8px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait{background:#252d25!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait img{height:clamp(200px,29svh,265px)!important;object-fit:cover!important;object-position:50% 26%!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait figcaption{background:#252d25!important;color:#f6f1e6!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy{padding:6px 8px!important;color:#20271f!important;justify-content:flex-start!important;gap:0!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy h1{font:800 clamp(32px,9vw,50px)/1.12 Arial,sans-serif!important;letter-spacing:normal!important;color:#20271f!important;margin:4px 0 6px!important;text-shadow:none!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .eyebrow{color:#486039!important;text-decoration:none!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-deck{color:#20271f!important;font-size:19px!important;line-height:1.35!important;margin:0 0 5px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .mobile-home-intro,html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-bio,html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-bio summary{color:#495447!important;font-size:14px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .actions{margin-top:8px!important;gap:6px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .actions>.btn{color:#20271f!important;border-color:#62705e!important;background:transparent!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .actions>.btn.primary{color:#fff!important;background:#354b32!important;border-color:#354b32!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-paths{margin-top:0!important;gap:4px 12px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-paths a{color:#354b32!important;font-size:14px!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-paths small{color:#495447!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-reel .human-scene{background:#252d25!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-reel .human-scene img{aspect-ratio:4/3;object-fit:contain}
}

</style>`;
