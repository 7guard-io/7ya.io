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
  return '<section id="life-publications" aria-labelledby="album-title"><h2 id="album-title">'+heading[lang]+'</h2>'+film+'<div class="album-grid">'+cards+'</div></section>';
}
export const albumStyle = `<style>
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
