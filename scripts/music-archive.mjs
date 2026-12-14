import fs from 'node:fs/promises';
import path from 'node:path';

const locales=['he','en','ru','ar'];
const strings=[
 ['ארכיון המוזיקה שלי','קליפים מקוריים וסינגלים שיצאו בשם איגור או עידו ופרצקי. לכל יצירה יש קישור למקור.','לקליפ המקורי','לפתיחת הנגן','סגירת הנגן','להאזנה ב־Amazon Music','לארכיון המוזיקה','הוצאה רשמית'],
 ['My music archive','Original videos and released singles credited to Igor or Ido Vepretski. Each recording links to its source.','Original video','Load player','Close player','Listen on Amazon Music','Open the music archive','Official release'],
 ['Мой музыкальный архив','Оригинальные клипы и синглы, выпущенные под именем Игоря или Идо Вепрецкого. У каждой записи есть ссылка на источник.','Оригинальный клип','Открыть плеер','Закрыть плеер','Слушать в Amazon Music','Открыть музыкальный архив','Официальный релиз'],
 ['أرشيف موسيقاي','مقاطع أصلية وأغانٍ منفردة صدرت باسم إيغور أو إيدو فيبريتسكي. لكل تسجيل رابط إلى مصدره.','الفيديو الأصلي','فتح المشغّل','إغلاق المشغّل','استمع عبر Amazon Music','افتح أرشيف الموسيقى','إصدار رسمي']
];
const videos=[
 ['jRjZjpqAgEw','BIZZI','NAWAN feat. Vepretski · Nawan1','jRjZjpqAgEw.webp',480,360],
 ['2HGMUN2jDwQ','Met Al Excel','Ron Nesher & Igor (Ido) Vepretski','2HGMUN2jDwQ.webp',480,360],
 ['rQbAXagOZBU','Perach BaMidbar','Igor (Ido) Vepretski · Zvika Brand','https://i.ytimg.com/vi/rQbAXagOZBU/hqdefault.jpg',480,360],
 ['aFGLZHqwAXw','СупаПорп','Igor Vepretski feat. NAWAN & Papipablo','aFGLZHqwAXw.jpg',320,180]
];
const singles=[
 ['חצופה','Igor Vepretski','B0D47SVPFK'],
 ['פרח במדבר','Igor Vepretski feat. Zvika Brand','B0CRMFDMPC'],
 ['מת על אקסל','Igor Vepretski feat. Ron Nesher','B0CRLZM22R'],
 ['אני עידו','Igor Vepretski','B0CRB6P847']
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const css='.music-archive{margin:clamp(1rem,4vw,3rem) auto;max-width:70rem;padding:clamp(1rem,4vw,2rem);color:#f5f0e4;background:#151815;border:1px solid #575a4e;border-radius:1rem;scroll-margin-block-start:4.5rem}.music-archive h2{font-size:clamp(1.7rem,5vw,3rem);margin:0;line-height:1.12}.music-archive p{color:#ddd8ce;margin:.45rem 0 .9rem}.music-archive-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.music-archive article{min-inline-size:0;overflow-wrap:anywhere;border:1px solid #686b60;border-radius:.6rem;padding:1rem}.music-archive h3{margin:.6rem 0;color:inherit}.music-archive img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:.3rem}.music-archive :is(a,button){min-height:44px;display:inline-flex;align-items:center;color:#f2d785;font:inherit}.music-archive button{margin-inline-start:.6rem;background:transparent;border:1px solid #a39771;border-radius:.3rem;padding:.2rem .6rem;cursor:pointer}.music-archive [hidden]{display:none!important}.music-archive iframe{display:block;width:100%;height:auto;aspect-ratio:16/9;border:0;margin-block-start:.6rem}.music-archive :is(a,button):focus-visible{outline:2px solid #f2d785;outline-offset:3px}@media(max-width:600px){.music-archive-grid{grid-template-columns:minmax(0,1fr)}}';
export async function installMusicArchive(out){
 for(const [i,l] of locales.entries()){
  const [title,intro,original,play,close,listen,open,official]=strings[i];
  const locale=l==='he'?'':'/'+l;
  const lead=`<section id="music-archive" class="music-archive" aria-labelledby="music-archive-title"><header><h2 id="music-archive-title">${title}</h2><p>${intro}</p></header><div class="music-archive-grid">`;
  const clips=videos.map(([id,name,credit,asset,width,height])=>`<article data-music-release data-seven-embed="https://www.youtube-nocookie.com/embed/${id}" data-seven-player-title="${esc(name)}"><img src="${asset.startsWith('https://')?asset:'/assets/recordings/'+asset}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async"><h3 dir="auto">${esc(name)}</h3><p dir="auto">${esc(credit)}</p><a href="https://www.youtube.com/watch?v=${id}">${original} ↗</a><button type="button" data-seven-play data-seven-close="${close}" aria-expanded="false" hidden>${play}</button><div class="seven-media-slot" hidden></div>${id==="2HGMUN2jDwQ"?'<p><a href="https://clips2016-3.blogspot.com/2019/02/ido-vepretski.html?m=0" target="_blank" rel="noopener noreferrer">2019-02-23 · '+({he:"\u05e4\u05e8\u05e1\u05d5\u05dd \u05d7\u05d9\u05e6\u05d5\u05e0\u05d9",en:"External coverage",ru:"\u0412\u043d\u0435\u0448\u043d\u044f\u044f \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u044f",ar:"\u0646\u0634\u0631 \u062e\u0627\u0631\u062c\u064a"}[l])+'</a></p>':id==="aFGLZHqwAXw"?'<p><a href="https://www.youtube.com/watch?v=o8MgXeeLEpA" target="_blank" rel="noopener noreferrer">YouTube Topic · '+esc(official)+'</a></p>':""}</article>`).join('');
  const tracks=singles.map(([name,credit,id])=>`<article data-music-release><small>${official}</small><h3><span data-ya-original lang="he" dir="auto">${esc(name)}</span></h3><p dir="auto">${esc(credit)}</p><a href="https://music.amazon.com/albums/${id}">${listen} ↗</a></article>`).join('');
  const file=(route)=>path.join(out,l==='he'?'':l,route,'index.html');
  const influence=await fs.readFile(file('influence'),'utf8');
  const anchor=/<section class="platform-river section" id="public-channels"[^>]*>/;
  if(!anchor.test(influence))throw Error('Music archive cannot find '+l+' public channels');
  const runtime=influence.includes('/scripts/media-facades-20261204.js')?'':'<script src="/scripts/media-facades-20261204.js" defer></script>';
  await fs.writeFile(file('influence'),influence.replace(anchor,m=>lead+clips+tracks+'</div></section>'+m).replace('</head>','<style>'+css+'</style>'+runtime+'</head>'));
  const go=await fs.readFile(file('go'),'utf8');
  const position=/<h3[^>]*\bid="profile-music"[^>]*>[\s\S]*?<\/h3>/;
  if(!position.test(go))throw Error('Music archive link cannot find '+l+' profile');
  await fs.writeFile(file('go'),go.replace(position,m=>m+`<p><a href="${locale}/influence/#music-archive">${open} ↗</a></p>`));
 }
}
