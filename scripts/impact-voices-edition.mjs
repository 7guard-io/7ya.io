import fs from 'node:fs/promises';
import path from 'node:path';

const locales=['he','en','ru','ar'];
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=[
 ['לפני המספרים: הקול שלי','ארבעה קטעים מהערוץ שלי על הגירה, קרימינולוגיה, הופעה מול קהל והומור. בחרו מה לפתוח.','הצג נגן','סגור נגן','לסרטון המקורי','להמשך הסיפור'],
 ['Before the numbers: in my own voice','Four clips from my channel. Choose a story about migration, criminology, speaking to an audience or comedy.','Show player','Close player','Open original video','More on this story'],
 ['Прежде цифр: мой голос','Четыре записи с моего канала: иммиграция, криминология, выступление перед аудиторией и юмор. Выберите сюжет.','Показать плеер','Закрыть плеер','Открыть оригинал','Продолжение истории'],
 ['قبل الأرقام: بصوتي','أربعة مقاطع من قناتي عن الهجرة وعلم الجريمة والتحدّث أمام الجمهور والفكاهة. اختر ما تودّ مشاهدته.','إظهار المشغّل','إغلاق المشغّل','فتح الفيديو الأصلي','تابع القصة']
];
// YouTube oEmbed verified the channel and exact still for each ID. No dates or audience counts inferred.
const works=[
 {id:'zB-Q1QawmZo',next:'/journey/#journey-public-echo',
  t:['איך מרגישה הגירה','What it feels like to immigrate','Как ощущается иммиграция','كيف تبدو تجربة الهجرة'],
  d:['קטע אישי קצר מהערוץ שלי.','A short personal clip from my channel.','Короткий личный фрагмент с моего канала.','مقطع شخصي قصير من قناتي.']},
 {id:'qOt4MSs7aOg',next:'/research/',
  t:['מנער בסיכון לקרימינולוג ויזם חברתי','From a young person at risk to a criminologist and social entrepreneur','От подростка из группы риска к криминологии и социальному предпринимательству','من شابّ في ظروف صعبة إلى متخصّص في علم الجريمة ورائد اجتماعي'],
  d:['שיחה מתוך ״מוחות בתנועה״, כפי שהעליתי לערוץ שלי.','A conversation from Minds in Motion, as uploaded to my channel.','Беседа из «Умов в движении», опубликованная на моём канале.','حوار من «عقول في حركة» كما نشرته على قناتي.']},
 {id:'ByBQX5K9z6U',
  t:['איך כוכב טיקטוק משנה את העולם?','How can a TikTok creator change the world?','Как автор TikTok меняет мир?','كيف يمكن لصانع محتوى على تيك توك أن يغيّر العالم؟'],
  d:['ההרצאה שלי במסגרת ניצוצות בלוד. התמונה היא עטיפת הסרטון.','My talk for Nitzotzot in Lod. The image is the video’s original cover.','Моё выступление для «Ницоцот» в Лоде. На изображении — обложка видео.','محاضرتي ضمن برنامج نيتسوتسوت في اللد. الصورة هي غلاف الفيديو الأصلي.']},
 {id:'0O3tpLwJg4Y',
  t:['הפוזה לא משתלמת','Putting on airs doesn’t pay','Понты не окупаются','التظاهر لا ينفع'],
  d:['מערכון מהערוץ שלי. גם להומור יש מקום בארכיון.','A sketch from my channel. Humor belongs in the archive too.','Скетч с моего канала. Юмору тоже есть место в архиве.','مشهد فكاهي من قناتي. للفكاهة مكان في الأرشيف أيضاً.']}
];
export async function installImpactVoices(out){
 const items=new Set();
 for(const {id,t,d} of works){
  if(!/^[\w-]{11}$/.test(id)||items.has(id)||t.length!==4||d.length!==4)throw new Error('Invalid impact film '+id);
  items.add(id);await fs.access(path.join(out,'assets','recordings',id+'.jpg'));
 }
 for(const [i,l] of locales.entries()){
  const prefix=l==='he'?'':'/'+l;
  const file=path.join(out,l==='he'?'':l,'influence','index.html');
  let h=await fs.readFile(file,'utf8');
  const [heading,lead,play,close,source,more]=copy[i];
  const archive=['לארכיון הפרסומים','See the post archive','К архиву публикаций','إلى أرشيف المنشورات'][i];
  const cards=works.map(({id,t,d,next})=>
    `<article class="old-film-card" data-impact-voice="${id}" data-seven-embed="https://www.youtube-nocookie.com/embed/${id}" data-seven-player-title="${e(t[i])}"><div class="old-film-picture"><img src="/assets/recordings/${id}.jpg" alt="" width="320" height="180" loading="lazy" decoding="async"><div id="impact-film-${id}" class="seven-media-slot" hidden></div></div><div class="old-film-copy"><h3>${e(t[i])}</h3><p>${e(d[i])}</p><div class="old-film-actions"><button type="button" data-seven-play data-seven-close="${e(close)}" aria-controls="impact-film-${id}" aria-expanded="false" hidden>${e(play)}</button><a href="https://www.youtube.com/watch?v=${id}" rel="noopener noreferrer">${e(source)} ↗</a>${next?`<a href="${prefix+next}">${e(more)} ↗</a>`:''}</div></div></article>`).join('');
  const block=`<section id="impact-voices" class="original-screening-room" lang="${l}" dir="${l==='he'||l==='ar'?'rtl':'ltr'}" aria-labelledby="impact-voices-title"><header><h2 id="impact-voices-title">${e(heading)}</h2><p>${e(lead)}</p></header><div class="old-film-grid">${cards}</div><nav aria-label="${e(archive)}"><a href="#public-impact">${e(archive)} ↓</a></nav></section>`;
  const mount=/<section\b[^>]*\bid="public-impact"/i;
  if(!mount.test(h)||!h.includes('media-facades-20261204.js')||h.includes('id="impact-voices"'))throw new Error('Missing impact voices mount '+l);
  h=h.replace(mount,start=>block+'\n'+start).replace(/(<h2 id="yi-title">[\s\S]*?<\/p>)(<\/header>)/,(all,head,end)=>head+`<a href="#impact-voices">${e(heading)} ↑</a>`+end).replace('</head>','<link rel="stylesheet" href="/styles/original-screening-room-20261205.css">\n</head>');
  await fs.writeFile(file,h);
 }
}
