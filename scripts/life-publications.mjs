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
 {kind:'press',own:false,source:'The Optimist News',year:'2026',url:'https://theoptimist.news/the-door-is-digital-the-change-is-human/',image:'https://theoptimist.news/wp-content/uploads/2026/09/TON-4.jpg',titles:['הדלת דיגיטלית, השינוי אנושי','The Door Is Digital, The Change Is Human','Дверь цифровая, перемены человеческие','الباب رقمي والتغيير إنساني']},
 {kind:'video',own:false,source:'NDI podcast',year:'2024',id:'xyNS6o07uEo',image:'/assets/recordings/xyNS6o07uEo.webp',titles:spreads[3][3]},
 {kind:'post',own:false,source:'Instagram · סטטוסים מצייצים',year:'2023',url:urls.family,titles:['אבא מושלם — זה אבא ששם','A perfect father is a father who is there','Хороший отец — тот, кто рядом','الأب المثالي هو الأب الحاضر']},
 {kind:'video',own:false,source:'NAWAN · YouTube',year:'2025',id:'jRjZjpqAgEw',image:'/assets/recordings/jRjZjpqAgEw.webp',titles:spreads[5][3]},
 {kind:'podcast',own:false,source:'Podomatic',year:'2024',url:'https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00',image:'https://assets.podomatic.net/ts/4a/3e/51/learningc2023/240x240_16748531.jpg',titles:['מוחות בתנועה — מנוער בסיכון למנהיגות בחינוך','Minds in Motion — from youth at risk to educational leadership','От подростков группы риска к лидерству в образовании','من الشباب المعرضين للخطر إلى القيادة التعليمية']},
 {kind:'post',own:true,source:'LinkedIn',year:'2026',url:'https://www.linkedin.com/feed/update/urn:li:share:7504811986866794496',titles:['StartOn: מטכנולוגיה לתשתית של שייכות','StartOn: from technology to belonging','StartOn: от технологий к сопричастности','StartOn: من التكنولوجيا إلى الانتماء']},
 {kind:'video',own:true,source:'YouTube',year:'2023',id:'v7158BaZkiQ',image:'/assets/recordings/v7158BaZkiQ.webp',titles:spreads[1][3]},
 {kind:'press',own:false,source:'NRG / Makor Rishon',year:'2011',url:'https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html',titles:['כתבת פרופיל — מהילדות לשירות','Profile — from childhood to service','Статья-портрет — от детства к службе','مقال تعريفي — من الطفولة إلى الخدمة']}
];
const mEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mixedLifeMosaic(locale){
 const lang=locales.indexOf(locale),t=mosaicLabels.map(x=>mEsc(x[lang])),prefix=locale==='he'?'/':'/'+locale+'/';
 const cards=mosaicEntries.map((e,i)=>{
  const title=mEsc(e.titles[lang]),href=mEsc(e.url||'https://www.youtube.com/watch?v='+e.id),slot='mixed-life-player-'+i;
  const visual=e.image?'<img src="'+mEsc(e.image)+'" alt="'+title+'" width="480" height="270" '+(i<2?'loading="eager"':'loading="lazy"')+' decoding="async" referrerpolicy="no-referrer">':'';
  const embed=e.id?' data-seven-embed="https://www.youtube-nocookie.com/embed/'+e.id+'" data-seven-player-title="'+title+'"':'';
  const button=e.id?'<button type="button" data-seven-play data-seven-close="'+t[5]+'" aria-controls="'+slot+'" aria-expanded="false" hidden>'+t[4]+' ▶</button>':'';
  return '<article class="mixed-life-card mixed-life-'+e.kind+(e.image?' has-photo':'')+'"'+embed+'><a class="mixed-life-cover" href="'+href+'" target="_blank" rel="noopener noreferrer">'+visual+'<div class="mixed-life-caption"><small><bdi>'+mEsc(e.source)+' · '+e.year+'</bdi> · '+t[e.own?2:3]+'</small><h3>'+title+'</h3></div></a><div class="mixed-life-actions">'+button+'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+t[6]+' ↗</a></div>'+(e.id?'<div class="seven-media-slot" id="'+slot+'" hidden></div>':'')+'</article>';
 }).join('');
 return '<section id="mixed-life-mosaic" class="mixed-life-mosaic" aria-labelledby="mixed-life-title"><header><h2 id="mixed-life-title">'+t[0]+'</h2><p>'+t[1]+'</p></header><div class="mixed-life-grid">'+cards+'</div><a class="mixed-life-more" href="'+prefix+'media/">'+t[7]+' ↗</a></section>';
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
</style>`;
