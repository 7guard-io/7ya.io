import fs from 'node:fs/promises';
import path from 'node:path';

const localeOrder=['he','en','ru','ar'];
const presentation=[
 ['תחנות מצולמות','ארבע תחנות דרך תצלומי המקור של הווידאו. כשאני מספר על ילדותי, רואים ראיון מאוחר, לא תיעוד מהילדות.','בחירת תחנה','לסרטון המקורי','ההיסטוריה המצולמת'],
 ['A life in four frames','Four milestones through images from the original videos. The childhood chapter uses a later interview, not childhood footage.','Choose a chapter','Watch the original','Visual history'],
 ['Четыре кадра из моей истории','Четыре этапа через кадры оригинальных видео. В главе о детстве показано позднее интервью, а не детская хроника.','Выбрать главу','Смотреть оригинал','Визуальная история'],
 ['أربع لقطات من حياتي','أربع محطات بصور المقاطع الأصلية. فصل الطفولة يعرض مقابلة لاحقة، لا تصويراً من الطفولة.','اختر فصلاً','شاهد الفيديو الأصلي','التاريخ المصوّر']
];
const moments=[
 {key:'roots',year:'1990s',id:'xyNS6o07uEo',poster:'xyNS6o07uEo.webp', credit:'Igor Vepretski · NDI podcast',
  title:['ילדות בין עולמות','A childhood between worlds','Детство между мирами','طفولة بين عالمين'],
  caption:['עדות מאוחרת על החיים כילד עולה. התמונה מתוך הראיון.','A later interview about growing up as an immigrant. Thumbnail from that interview.','Позднее интервью о детстве после переезда. Изображение из этого интервью.','مقابلة لاحقة عن النشأة بعد الهجرة. الصورة من المقابلة نفسها.']},
 {key:'first-release',year:'2020',id:'R58T4DQu33w',poster:'R58T4DQu33w.jpg',credit:'Igor (Ido) Vepretski · prod. Elad Pakado',
  title:['אני עידו','Ani Ido','Ани Идо','أنا إيدو'],
  caption:['תמונת המקור של הקליפ שעלה ביולי 2020, לפני יציאת הסינגל לשירותי הסטרימינג.','Original thumbnail of the July 2020 video, which preceded the streaming release.','Оригинальная миниатюра клипа, вышедшего в июле 2020 года до стримингового релиза.','الصورة الأصلية لفيديو يوليو 2020، قبل طرح الأغنية على منصات البث.']},
 {key:'bizzi',year:'2025',id:'jRjZjpqAgEw',poster:'jRjZjpqAgEw.webp',credit:'Nawan1 · NAWAN feat. Vepretski',
  title:['BIZZI עם NAWAN','BIZZI with NAWAN','BIZZI с NAWAN','BIZZI مع NAWAN'],
  caption:['תמונת הקליפ המקורי מהערוץ של NAWAN, עם קרדיט לשיתוף הפעולה.','Original video thumbnail from NAWAN’s channel, with the collaboration credited.','Оригинальная миниатюра клипа с канала NAWAN; сохранён кредит участников.','الصورة الأصلية للفيديو من قناة NAWAN مع ذكر التعاون.']},
 {key:'starton',year:'2026',id:'SOx8DUXFIEw',poster:'SOx8DUXFIEw.webp',credit:'Igor Vepretski · StartOn',
  title:['StartOn בשטח','StartOn in action','StartOn в действии','StartOn على أرض الواقع'],
  caption:['קטע מהערוץ שלי על חללים אינטראקטיביים לנוער. התמונה מציגה את הסרטון, לא את יום הקמת המיזם.','My channel’s video on interactive youth spaces. The image shows the video, not the project’s founding day.','Видео моего канала об интерактивных пространствах для подростков. Изображение из ролика, а не с открытия проекта.','فيديو من قناتي عن مساحات تفاعلية للشباب. الصورة من الفيديو، لا من يوم تأسيس المشروع.']}
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const css=`
.visual-history{padding:clamp(1rem,3vw,2rem);margin:1rem 0 2rem;background:#181a16;color:#fbf0de;border:1px solid #6c6a56;border-radius:.9rem}
.visual-history h3,.visual-history h4{color:#fbf0de;margin:.3rem 0;line-height:1.16}
.visual-history h3{font-size:clamp(1.45rem,3vw,2.4rem)}.visual-history p,.visual-history figcaption{color:#e3ddd1;line-height:1.5}.visual-history p{margin:.45rem 0}
.visual-history nav{display:flex;flex-wrap:wrap;gap:.45rem;margin:1rem 0}
.visual-history a{color:#ffe0a3;display:inline-flex;min-height:44px;align-items:center;max-inline-size:100%;text-decoration:underline;overflow-wrap:anywhere}
.visual-history nav a{background:#252923;border-radius:.4rem;padding:.35rem .65rem}
.visual-history a:focus-visible{outline:2px solid #ffe0a3;outline-offset:3px}
.visual-history-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.visual-history article{min-inline-size:0;overflow-wrap:anywhere;background:#20231e;border:1px solid #585b50;border-radius:.65rem;padding:.8rem;scroll-margin-block-start:5rem}
.visual-history article:target{border-color:#f1be69;outline:1px solid #f1be69}
.visual-history figure{margin:0}.visual-history img{display:block;height:auto;max-height:clamp(180px,28vw,360px);width:100%;object-fit:contain;background:#0c0e0c;border-radius:.35rem}
.visual-history small,.visual-history b{color:#ffe0a3}
@media(max-width:660px){.visual-history-grid{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:no-preference){.visual-history article{transition:border-color .24s ease,background-color .24s ease}.visual-history article:is(:target,:focus-within){background:#2b3026}}
@supports(animation-timeline:view()){@media(prefers-reduced-motion:no-preference){.visual-history article{animation:visual-history-arrive linear both;animation-timeline:view();animation-range:entry 0% entry 65%}@keyframes visual-history-arrive{from{transform:translateY(9px)}to{transform:translateY(0)}}}}
`;
export async function installVisualHistory(output){
 for(const m of moments)await fs.access(path.join(output,'assets','recordings',m.poster));
 for(const [i,lang] of localeOrder.entries()){
  const [title,intro,choose,open,archive]=presentation[i];
  const nav=moments.map(m=>`<a href="#visual-history-${m.key}" aria-label="${m.year}: ${esc(m.title[i])}"><bdi>${m.year}</bdi></a>`).join('');
  const cards=moments.map(m=>`<article id="visual-history-${m.key}" tabindex="-1" data-visual-history-node><small><bdi>${m.year}</bdi></small><h4>${esc(m.title[i])}</h4><figure><img src="/assets/recordings/${m.poster}" alt="" width="${m.poster.endsWith('.jpg')?320:480}" height="${m.poster.endsWith('.jpg')?180:360}" loading="lazy" decoding="async"><figcaption>${esc(m.caption[i])}</figcaption></figure><p><bdi dir="ltr">${esc(m.credit)}</bdi></p><a href="https://www.youtube.com/watch?v=${m.id}">${open} ↗</a></article>`).join('');
  const block=`<section class="visual-history" id="visual-history" tabindex="-1" aria-labelledby="visual-history-title"><h3 id="visual-history-title">${title}</h3><p>${intro}</p><nav aria-label="${choose}">${nav}</nav><div class="visual-history-grid">${cards}</div></section>`;
  const file=path.join(output,lang==='he'?'':lang,'index.html');
  let s=await fs.readFile(file,'utf8');
  const section=/<section[^>]*\bid="visual-archive"[^>]*>[\s\S]*?<\/header>/i;
  const invite=/<section[^>]*\bid="personal-moments"[^>]*>[\s\S]*?<\/header>/i;
  if(!section.test(s)||!invite.test(s))throw Error('Missing visual history placement '+lang);
  s=s.replace(section,m=>m+block).replace(invite,m=>m+`<p><a href="#visual-history">${archive} ↓</a></p>`).replace('</head>',`<style data-visual-history-css>${css}</style></head>`);
  await fs.writeFile(file,s);
 }
}
