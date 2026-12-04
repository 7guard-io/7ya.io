import fs from 'node:fs/promises';
import path from 'node:path';
const locales=['he','en','ru','ar'];
const categories=[
 ['social',['Instagram','Instagram · Archive','TikTok','YouTube','Facebook','LinkedIn','Telegram','Threads','X']],
 ['research',['Academia','Medium','GitHub']],
 ['music',['Spotify','Apple Music','SoundCloud','Slaps']],
 ['more',['Linktree','Telegram Bot','about.me','Gravatar']]
];
const photos=[
 ['/assets/igor-home-portrait-20260712.webp',['באולפן','In the studio','В студии','في الاستوديو']],
 ['/assets/personal-hero-20260716/igor-speaker.webp',['על הבמה','On stage','На сцене','على المسرح']],
 ['/assets/personal-hero-20260716/igor-closeup.webp',['דיוקן אישי','Personal portrait','Личный портрет','صورة شخصية']],
 ['/assets/personal-hero-20260716/igor-public-service.webp',['שירות ועשייה','Public service','Общественная работа','الخدمة العامة']]
];
const copy={
 he:['הפרופילים הציבוריים שלי','רשתות חברתיות','אקדמיה, כתיבה וקוד','מוזיקה','עוד פרופילים וכלים','תמונות מקוריות','אלה קישורים לפרופילים ציבוריים, לא פידים שמסתנכרנים אוטומטית.','מחקר ב־7YA','כל הפרופילים והתמונות','תצלומים מארכיון 7YA · לפתיחת התמונה המקורית'],
 en:['My public profiles','Social channels','Research, writing and code','Music','More profiles and tools','Original photographs','These are public profile links, not automatically synced feeds.','Research on 7YA','All profiles and photographs','7YA archive photographs · open the original image'],
 ru:['Мои публичные профили','Социальные сети','Исследования, тексты и код','Музыка','Другие профили и инструменты','Оригинальные фотографии','Это ссылки на публичные профили, а не автоматически обновляемые ленты.','Исследования на 7YA','Все профили и фотографии','Фотографии архива 7YA · открыть оригинал'],
 ar:['ملفاتي العامة','شبكات التواصل','الأبحاث والكتابة والبرمجة','الموسيقى','ملفات وأدوات أخرى','صور أصلية','هذه روابط لملفات عامة، وليست خلاصات تتزامن تلقائيًا.','الأبحاث على 7YA','كل الملفات والصور','صور من أرشيف 7YA · افتح الصورة الأصلية']
};
// Publisher pages, not social accounts or live sync endpoints.
const authorPages=[
 ['https://www.zman.co.il/writer/20815/',['זמן ישראל · עמוד הכותב','Zman Israel · author page','Zman Israel · страница автора','زمان إسرائيل · صفحة الكاتب']],
 ['https://www.linkedin.com/newsletters/%D7%90%D7%99%D7%92%D7%95%D7%A8-%D7%95%D7%A4%D7%A8%D7%A6%D7%A7%D7%99-%D7%98%D7%95%D7%A8-%D7%93%D7%A2%D7%94-%D7%90%D7%97%D7%A8%D7%AA-6995484076883234816',['LinkedIn · טור דעה אחרת','LinkedIn · newsletter','LinkedIn · рассылка','LinkedIn · نشرة إيغور']]
];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const oldAcademia='https://igorvepretski.academia.edu/';
const academia='https://independentresearcher.academia.edu/vepretski';
export async function installPublicProfileDirectory(output) {
 const raw=JSON.parse(await fs.readFile(path.join(output,'knowledge/social-corpus-20260918.json'),'utf8'));
 const profiles=new Map(raw.platforms.map(item=>[item.name,item]));
 const selected=categories.flatMap(([,group])=>group);
 if (profiles.size!==selected.length || !selected.every(name=>profiles.has(name))) throw Error('Public profile groups do not cover the registered directory');
 for (const [langIndex, locale] of locales.entries()) {
   const r=locale==='he'?'/':'/'+locale+'/';
   const [title,social,research,music,more,photo,description,siteResearch,all,caption]=copy[locale];
   const names=[social,research,music,more];
   const cards=categories.map(([id,list],i)=>`<section class="profile-group" aria-labelledby="profile-${id}"><h3 id="profile-${id}">${esc(names[i])}</h3><ul>${list.map(p=>{
     const v=profiles.get(p);const href=v.url===oldAcademia?academia:v.url;const u=new URL(href);
     if(u.protocol!=='https:'||u.username||u.password)throw Error('Invalid public profile');
     return `<li><a data-public-profile href="${esc(href)}" rel="noopener noreferrer me" target="_blank"><strong>${esc(p==='Academia'?'Academia.edu':p)}</strong><small dir="ltr">${esc(v.handle)}</small><span aria-hidden="true">↗</span></a></li>`;
   }).join('')}</ul>${id==='research'?`<div class="directory-author-pages">${authorPages.map(([href,labels])=>`<a class="directory-research" data-author-page href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(labels[langIndex])} ↗</a>`).join('')}<a class="directory-research" href="${r}research/">${siteResearch} ↗</a></div>`:''}</section>`).join('');
   const gallery=`<section id="photos" class="profile-photos" aria-labelledby="photos-title"><h2 id="photos-title">${photo}</h2><p>${caption}</p><div>${photos.map(([src,t])=>`<a href="${src}"><img src="${src}" alt="" width="400" height="300" loading="lazy" decoding="async"><strong>${esc(t[langIndex])}</strong></a>`).join('')}</div></section>`;
   const dir=`<section class="social-section profile-directory" id="public-profiles" aria-labelledby="social-title"><div class="section-head"><h2 id="social-title">${title}</h2><p>${description}</p></div><div class="profile-groups">${cards}</div></section>${gallery}`;
   const page=path.join(output,...(locale==='he'?[]:[locale]),'go','index.html');
   const html=await fs.readFile(page,'utf8');
   if(!/<section class="social-section"[^>]*>[\s\S]*?<\/section>/.test(html))throw Error('Missing profile directory mount: '+locale);
   await fs.writeFile(page,html.replace(/<section class="social-section"[^>]*>[\s\S]*?<\/section>/,()=>dir).replaceAll(oldAcademia,academia));
   const home=path.join(output,...(locale==='he'?[]:[locale]),'index.html');
   const h=await fs.readFile(home,'utf8');
   const links=`<div class="profile-home-shortcut"><a data-directory-entry href="${r}go/#public-profiles">${all} ↗</a><a href="${r}go/#photos">${photo} ↗</a></div>`;
   await fs.writeFile(home,h.replace(/(<section[^>]+id="recordings"[^>]*>[\s\S]*?<\/header>)/i,'$1'+links).replaceAll(oldAcademia,academia).replace('</head>','<style>.profile-home-shortcut{display:flex;gap:.6rem 1rem;flex-wrap:wrap;margin-block:.25rem .65rem}.profile-home-shortcut a{display:inline-flex;align-items:center;min-block-size:44px;color:inherit;text-underline-offset:.2em}</style></head>'));
 }
}
