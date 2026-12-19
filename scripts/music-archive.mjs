import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const locales=['he','en','ru','ar'];
const strings=[
 ['ארכיון המוזיקה שלי','קליפים מקוריים וסינגלים שיצאו בשם איגור או עידו ופרצקי. לכל יצירה יש קישור למקור.','לקליפ המקורי','לפתיחת הנגן','סגירת הנגן','להאזנה ב־Amazon Music','לארכיון המוזיקה','הוצאה רשמית'],
 ['My music archive','Original videos and released singles credited to Igor or Ido Vepretski. Each recording links to its source.','Original video','Load player','Close player','Listen on Amazon Music','Open the music archive','Official release'],
 ['Мой музыкальный архив','Оригинальные клипы и синглы, выпущенные под именем Игоря или Идо Вепрецкого. У каждой записи есть ссылка на источник.','Оригинальный клип','Открыть плеер','Закрыть плеер','Слушать в Amazon Music','Открыть музыкальный архив','Официальный релиз'],
 ['أرشيف موسيقاي','مقاطع أصلية وأغانٍ منفردة صدرت باسم إيغور أو إيدو فيبريتسكي. لكل تسجيل رابط إلى مصدره.','الفيديو الأصلي','فتح المشغّل','إغلاق المشغّل','استمع عبر Amazon Music','افتح أرشيف الموسيقى','إصدار رسمي']
];
const verifiedPosters={
 'R58T4DQu33w.jpg':'4629b6b463a384734e151e3347607f5c9b6952c3dedca2fe43fb05eb139bb23f',
 'H9tn761ou3Y.jpg':'5b79a8f5c7ccfd2a3370d8f3584007f20c62dfa8d6ce57192f6de6d5fbcc99bb'
};
const videos=[
 ['jRjZjpqAgEw','BIZZI','NAWAN feat. Vepretski · Nawan1','jRjZjpqAgEw.webp',480,360],
 ['2HGMUN2jDwQ','Met Al Excel','Ron Nesher & Igor (Ido) Vepretski','2HGMUN2jDwQ.webp',480,360],
 ['R58T4DQu33w',['אני עידו','Ani Ido (I’m Ido)','Ani Ido («Я Идо»)','Ani Ido (أنا إيدو)'],'Igor (Ido) Vepretski · prod. Elad Pakado','R58T4DQu33w.jpg',480,360],
 ['aFGLZHqwAXw','СупаПорп','Igor Vepretski feat. NAWAN & Papipablo','aFGLZHqwAXw.jpg',320,180],
 ['H9tn761ou3Y','Kipod · XL','Kipod · External cultural crossover (2020)','H9tn761ou3Y.jpg',480,360]
];
// Documentary context recovered from the owner's Facebook export, not new release dates.
const facebookArchiveNotes={
 '2HGMUN2jDwQ':[
 ['28.07.2015 · מתוך פוסט בפייסבוק המזכיר את רון נשר','03.06.2026 · פוסט תודה לרון נשר על ההזדמנות המוזיקלית שנתן לי.','תצלום מקורי שצורף לפוסט מ־2015 · ארכיון אישי'],
 ['28 Jul 2015 · From a Facebook post mentioning Ron Nesher','3 Jun 2026 · A Facebook post thanking Ron Nesher for the musical opportunity he gave me.','Original photograph attached to the 2015 post · personal archive'],
 ['28.07.2015 · Из публикации Facebook с упоминанием Рона Нешера','03.06.2026 · Благодарность Рону Нешеру за возможность в музыке.','Оригинальная фотография из публикации 2015 года · личный архив'],
 ['28.07.2015 · من منشور في فيسبوك يذكر رون نيشر','03.06.2026 · منشور شكر لرون نيشر على الفرصة الموسيقية التي أتاحها لي.','صورة أصلية مرفقة بمنشور 2015 · الأرشيف الشخصي']
 ],
 'jRjZjpqAgEw':[
 ['05.06.2026 · בפייסבוק שיתפתי קטע מהקליפ עם כתוביות בעברית.','',''],
 ['5 Jun 2026 · I shared an excerpt of the video with Hebrew subtitles on Facebook.','',''],
 ['05.06.2026 · Я поделился фрагментом клипа с субтитрами на иврите в Facebook.','',''],
 ['05.06.2026 · شاركت مقتطفاً من الفيديو مع ترجمة عبرية على فيسبوك.','','']
 ],
 'aFGLZHqwAXw':[
 ['21.07.2024 · בפייסבוק הצגתי את היצירה עם NAWAN ו־Papipablo וקישור לקליפ.','',''],
 ['21 Jul 2024 · I introduced the track with NAWAN and Papipablo on Facebook, linking to the video.','',''],
 ['21.07.2024 · В Facebook я представил трек с NAWAN и Papipablo и ссылку на клип.','',''],
 ['21.07.2024 · قدمت الأغنية مع NAWAN وPapipablo على فيسبوك وأرفقت رابط الفيديو.','','']
 ],
 'R58T4DQu33w':[
 ['2020 · פורסם תחת שם הבמה ההיסטורי עידו ופרצקי בהפקת אלעד פקדו.','',''],
 ['2020 · Released under the historical stage name Ido Vepretski, produced by Elad Pakado.','',''],
 ['2020 · Выпущено под историческим сценическим именем Идо Вепрецкий (продюсер Элад Пакадо).','',''],
 ['2020 · صدر تحت الاسم الفني التاريخي إيدو فيبريتسكي من إنتاج إلعاد باكادو.','','']
 ]
};
const archiveContext=(id,i)=>{
 const note=facebookArchiveNotes[id]?.[i];if(!note)return '';
 const [first,second,caption]=note;
 return '<aside class="music-archive-context" data-facebook-owner-context><p>'+esc(first)+'</p>'+(caption?'<figure><img src="/assets/recordings/facebook-2015-07-28-original.jpg" width="853" height="640" alt="" loading="lazy" decoding="async"><figcaption>'+esc(caption)+'</figcaption></figure>':'')+(second?'<p>'+esc(second)+'</p>':'')+'</aside>';
};
const singles=[
 ['חצופה','Igor Vepretski','B0D47SVPFK','track/3eVSdl8O4f6iTW3z5GnFtC','ab67616d00001e02863b7682c162f31e49d8a4f2'],
 ['מת על אקסל','Igor Vepretski feat. Ron Nesher','B0CRLZM22R','album/3qNdMkJYEriPcnqtJPh9Pp','ab67616d00001e02847c8b316f33ae986b2a686f'],
 ['אני עידו','Igor Vepretski','B0CRB6P847','track/2nCRXH0UNhuR7J09qdreaw','ab67616d00001e028ccebc7bbcb43a6cd9088f9a']
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const css='.music-archive-context{margin-block-start:1rem;padding-block-start:.8rem;border-top:1px solid #686b60}.music-archive-context figure{margin:.7rem 0}.music-archive-context figure img{aspect-ratio:853/640;object-fit:contain}.music-archive-context figcaption{font-size:.85rem;color:#ddd8ce;line-height:1.5;margin-top:.4rem}.music-archive{margin:clamp(1rem,4vw,3rem) auto;max-width:70rem;padding:clamp(1rem,4vw,2rem);color:#f5f0e4;background:#151815;border:1px solid #575a4e;border-radius:1rem;scroll-margin-block-start:4.5rem}.music-archive h2{font-size:clamp(1.7rem,5vw,3rem);margin:0;line-height:1.12}.music-archive p{color:#ddd8ce;margin:.45rem 0 .9rem}.music-archive-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.music-archive article{min-inline-size:0;overflow-wrap:anywhere;border:1px solid #686b60;border-radius:.6rem;padding:1rem}.music-archive h3{margin:.6rem 0;color:inherit}.music-archive img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:.3rem}.music-archive img.music-cover-square{aspect-ratio:1/1;max-width:220px;margin-bottom:.6rem;object-fit:contain;background:#121016}.music-archive .music-release-links{display:flex;flex-wrap:wrap;gap:.8rem;align-items:center}.music-archive :is(a,button){min-height:44px;display:inline-flex;align-items:center;color:#f2d785;font:inherit}.music-archive button{margin-inline-start:.6rem;background:transparent;border:1px solid #a39771;border-radius:.3rem;padding:.2rem .6rem;cursor:pointer}.music-archive [hidden]{display:none!important}.music-archive iframe{display:block;width:100%;height:auto;aspect-ratio:16/9;border:0;margin-block-start:.6rem}.music-archive :is(a,button):focus-visible{outline:2px solid #f2d785;outline-offset:3px}@media(max-width:600px){.music-archive-grid{grid-template-columns:minmax(0,1fr)}}';
export async function installMusicArchive(out){
 for(const [file,expected] of Object.entries(verifiedPosters)){
  const bytes=await fs.readFile(path.join(out,'assets','recordings',file));
  if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Music archive media hash mismatch: '+file);
 }
 for(const [i,l] of locales.entries()){
  const [title,intro,original,play,close,listen,open,official]=strings[i];
  const locale=l==='he'?'':'/'+l;
  const lead=`<section id="music-archive" class="music-archive" aria-labelledby="music-archive-title"><header><h2 id="music-archive-title">${title}</h2><p>${intro}</p></header><div class="music-archive-grid">`;
  const clips=videos.map(([id,rawName,credit,asset,width,height])=>{const name=Array.isArray(rawName)?rawName[i]:rawName;return `<article data-music-release data-seven-embed="https://www.youtube-nocookie.com/embed/${id}" data-seven-player-title="${esc(name)}"><img src="${asset.startsWith('https://')?asset:'/assets/recordings/'+asset}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async"><h3 dir="auto">${esc(name)}</h3><p dir="auto">${esc(credit)}</p><a href="https://www.youtube.com/watch?v=${id}">${original} ↗</a><button type="button" data-seven-play data-seven-close="${close}" aria-expanded="false" hidden>${play}</button><div class="seven-media-slot" hidden></div>${archiveContext(id,i)}${id==="2HGMUN2jDwQ"?'<p><a href="https://www.youtube.com/watch?v=s8AA35j06B0" target="_blank" rel="noopener noreferrer">YouTube Topic · '+esc(official)+' ↗</a> · <a href="https://clips2016-3.blogspot.com/2019/02/ido-vepretski.html?m=0" target="_blank" rel="noopener noreferrer">2019-02-23 · '+({he:"\u05e4\u05e8\u05e1\u05d5\u05dd \u05d7\u05d9\u05e6\u05d5\u05e0\u05d9",en:"External coverage",ru:"\u0412\u043d\u0435\u0448\u043d\u044f\u044f \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u044f",ar:"\u0646\u0634\u0631 \u062e\u0627\u0631\u062c\u064a"}[l])+'</a></p>':id==="R58T4DQu33w"?'<p><a href="https://www.youtube.com/watch?v=ysTchwRZ7-E" target="_blank" rel="noopener noreferrer">'+({he:"מאחורי הקלעים של ההפקה · Kipod",en:"Behind the scenes of the production · Kipod",ru:"За кулисами записи · Kipod",ar:"خلف كواليس الإنتاج · Kipod"}[l])+' ↗</a></p>':id==="aFGLZHqwAXw"?'<p><a href="https://www.youtube.com/watch?v=o8MgXeeLEpA" target="_blank" rel="noopener noreferrer">YouTube Topic · '+esc(official)+'</a></p>':""}</article>`;}).join('');
  const tracks=singles.map(([name,credit,id,spotifyPath,art])=>`<article data-music-release><img class="music-cover-square" src="https://image-cdn-fa.spotifycdn.com/image/${art}" width="300" height="300" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><small>${official}</small><h3><span data-ya-original lang="he" dir="auto">${esc(name)}</span></h3><p dir="auto">${esc(credit)}</p><div class="music-release-links"><a href="https://open.spotify.com/${spotifyPath}" target="_blank" rel="noopener noreferrer">Spotify ↗</a><a href="https://music.amazon.com/albums/${id}" target="_blank" rel="noopener noreferrer">${listen} ↗</a></div></article>`).join('');
  const file=(route)=>path.join(out,l==='he'?'':l,route,'index.html');

  // A dedicated music destination, generated from the same canonical archive (no parallel catalogue).
  const worldCopy={
   he:['מוזיקה ותרבות','מהאולפן אל הבמה','קליפים, סינגלים ושיתופי פעולה מתוך הארכיון המקורי.','ראשי','אלבום החיים','מדיה','מחקר','StartOn','השפעה','7YA יצירה','פרופילי אמן','עידו ופרצקי — שם במה היסטורי','לדלג לתוכן'],
   en:['Music & Culture','From studio to stage','Original videos, singles and collaborations from the archive.','Home','Life Album','Media','Research','StartOn','Public impact','7YA Create','Artist profiles','Ido Vepretski — historical stage name','Skip to content'],
   ru:['Музыка и культура','От студии до сцены','Оригинальные клипы, синглы и совместные работы из архива.','Главная','Альбом жизни','Медиа','Исследования','StartOn','Общественный отклик','7YA Create','Профили артистов','Идо Вепрецкий — прежнее сценическое имя','К содержанию'],
   ar:['الموسيقى والثقافة','من الاستوديو إلى المسرح','فيديوهات وأغانٍ وتعاونات أصلية من الأرشيف.','الرئيسية','ألبوم الحياة','الوسائط','الأبحاث','StartOn','التأثير العام','7YA إبداع','صفحات الفنان','إيدو فيبريتسكي — اسم فني سابق','انتقل إلى المحتوى']
  }[l];
  const [world,headline,sub,homeLabel,journeyLabel,mediaLabel,researchLabel,startonLabel,impactLabel,createLabel,artistLabel,legacyLabel,skip]=worldCopy;
  const href=locale+'/music/';
  const alternates=locales.map(k=>'<link rel="alternate" hreflang="'+k+'" href="https://7ya.io'+(k==='he'?'':'/'+k)+'/music/">').join('')+'<link rel="alternate" hreflang="x-default" href="https://7ya.io/music/">';
  const langLinks=locales.map(k=>'<a href="'+(k==='he'?'':'/'+k)+'/music/" lang="'+k+'"'+(k===l?' aria-current="page"':'')+'>'+k.toUpperCase()+'</a>').join('');
  const worldCss='*{box-sizing:border-box}html{color-scheme:dark;scroll-behavior:smooth}body{margin:0;background:#121016;color:#faf3e9;font:16px/1.6 system-ui,sans-serif}a{color:#f6ce92}a:focus-visible,button:focus-visible{outline:3px solid #f6ce92;outline-offset:4px}header.mw-nav,main,footer.mw-footer{max-width:1120px;margin:auto;padding:clamp(14px,3vw,32px)}footer.mw-footer{padding-bottom:84px}.mw-nav{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}.mw-nav nav,.mw-links{display:flex;flex-wrap:wrap;gap:12px}.mw-nav a,.mw-links a{display:inline-flex;align-items:center;min-height:44px}.mw-nav [aria-current=page]{font-weight:700;text-decoration:underline}.mw-hero{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,4vw,48px);align-items:center;padding:clamp(18px,4vw,48px);background:linear-gradient(120deg,#352137,#17131e);border-radius:20px}.mw-hero img{width:100%;height:auto;object-fit:cover;aspect-ratio:4/3;border-radius:12px}.mw-hero h1{font-size:clamp(2.1rem,6vw,4.3rem);line-height:1.08;margin:.35em 0}.mw-kicker{color:#f6ce92;letter-spacing:.12em;font-weight:700}.mw-artist{padding:1.2rem;border:1px solid #68506c;border-radius:14px;margin-block:1.2rem;background:#211925}.mw-artist h2{margin:0}.music-archive{margin-inline:0;max-width:none;background:#211925;border-color:#68506c}.music-archive article{background:#2b2230;border-color:#68506c}.music-archive img{object-fit:contain;background:#121016}.film-metrics{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.film-metrics span{display:inline-block;padding:2px 8px;border-radius:999px;background:rgba(246,206,146,.14);border:1px solid rgba(246,206,146,.32);font-size:.8rem;color:#faf3e9}.mw-skip{position:absolute;inset-inline-start:8px;top:-100px}.mw-skip:focus{top:8px;background:#121016;padding:12px;z-index:2}@media(max-width:700px){.mw-hero{grid-template-columns:1fr}.mw-hero img{max-height:260px}.mw-nav{justify-content:flex-start}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}';
  const pageTitle=world+' | Igor Vepretski · 7YA';
  const cover='https://7ya.io/assets/recordings/jRjZjpqAgEw.webp';
  const ogLocale={he:'he_IL',en:'en_US',ru:'ru_RU',ar:'ar_IL'}[l];
  const metadata='<link rel="manifest" href="/site.webmanifest" data-7ya-pwa="20260817"><link rel="apple-touch-icon" sizes="180x180" href="/assets/7ya-app-icon-180.png"><meta name="apple-mobile-web-app-title" content="7YA"><link rel="stylesheet" href="/styles/personal-media-runtime-20260921.css?v=1" data-7ya-personal-media="20260921"><script src="/scripts/personal-media-runtime-20260921.js?v=2" defer></script><meta name="robots" content="index, follow, max-image-preview:large"><title>'+esc(pageTitle)+'</title><meta name="description" content="'+esc(sub)+'"><link rel="canonical" href="https://7ya.io'+href+'">'+alternates+'<meta property="og:type" content="website"><meta property="og:title" content="'+esc(pageTitle)+'"><meta property="og:description" content="'+esc(sub)+'"><meta property="og:url" content="https://7ya.io'+href+'"><meta property="og:locale" content="'+ogLocale+'"><meta property="og:image" content="'+cover+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(pageTitle)+'"><meta name="twitter:description" content="'+esc(sub)+'"><meta name="twitter:image" content="'+cover+'">';
  const worldPage='<!doctype html><html lang="'+l+'" dir="'+(['he','ar'].includes(l)?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+metadata+'<style>'+css+worldCss+'</style><script src="/scripts/media-facades-20261204.js" defer></script></head><body><a class="mw-skip" href="#music-content">'+skip+'</a><header class="mw-nav"><a href="'+locale+'/"><strong>7YA / IGOR VEPRETSKI</strong></a><nav aria-label="'+world+'"><a href="'+locale+'/">'+homeLabel+'</a><a href="'+locale+'/journey/">'+journeyLabel+'</a><a href="'+locale+'/media/">'+mediaLabel+'</a><a href="'+locale+'/research/">'+researchLabel+'</a><a href="'+locale+'/starton/">'+startonLabel+'</a><a href="'+locale+'/influence/">'+impactLabel+'</a><a href="'+locale+'/create/">'+createLabel+'</a></nav><nav aria-label="Language">'+langLinks+'</nav></header><main id="music-content"><section class="mw-hero"><div><p class="mw-kicker">03 / '+world+'</p><h1>'+headline+'</h1><p>'+sub+'</p><div class="mw-links"><a href="#music-archive">'+open+' ↓</a><a href="https://open.spotify.com/artist/7jbbLh0bQ6P7eSZ6v3JQ4Y">Spotify ↗</a></div></div><img src="/assets/recordings/jRjZjpqAgEw.webp" width="480" height="360" alt="BIZZI · NAWAN feat. Vepretski"></section><section class="mw-artist"><h2>'+artistLabel+'</h2><div class="mw-links"><a href="https://open.spotify.com/artist/7jbbLh0bQ6P7eSZ6v3JQ4Y" target="_blank" rel="noopener noreferrer">Igor Vepretski · Spotify ↗</a><a href="https://open.spotify.com/artist/0fgRoQ6PoCHlVCIr8a5d6u" target="_blank" rel="noopener noreferrer">'+legacyLabel+' · Spotify ↗</a><a href="https://music.youtube.com/channel/UCyxk2AupRjm7KQ5EeWrV1Fw" target="_blank" rel="noopener noreferrer">YouTube Music ↗</a><a href="https://music.apple.com/us/artist/ido-vepretski/1527248864" target="_blank" rel="noopener noreferrer">Apple Music ↗</a><a href="https://www.deezer.com/en/artist/102641762" target="_blank" rel="noopener noreferrer">Deezer ↗</a></div></section>'+lead+clips+tracks+'</div></section></main><footer class="mw-footer"><a href="'+locale+'/media/#gemini-music-catalog">'+mediaLabel+' ↗</a> · <a href="'+locale+'/">7YA.IO</a></footer></body></html>';
  await fs.mkdir(path.dirname(file('music')),{recursive:true});
  await fs.writeFile(file('music'),worldPage,'utf8');

  const influence=await fs.readFile(file('influence'),'utf8');
  const anchor=/<section class="platform-river section" id="public-channels"[^>]*>/;
  if(!anchor.test(influence))throw Error('Music archive cannot find '+l+' public channels');
  const runtime=influence.includes('/scripts/media-facades-20261204.js')?'':'<script src="/scripts/media-facades-20261204.js" defer></script>';
  await fs.writeFile(file('influence'),influence.replace(anchor,m=>lead+clips+tracks+'</div></section>'+m).replace('</head>','<style>'+css+'</style>'+runtime+'</head>'));
  const go=await fs.readFile(file('go'),'utf8');
  const position=/<h3[^>]*\bid="profile-music"[^>]*>[\s\S]*?<\/h3>/;
  if(!position.test(go))throw Error('Music archive link cannot find '+l+' profile');
  await fs.writeFile(file('go'),go.replace(position,m=>m+`<p><a href="${locale}/music/">${open} ↗</a></p>`));
 }
}
