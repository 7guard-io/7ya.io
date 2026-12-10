import fs from 'node:fs/promises';
import path from 'node:path';
// Owner-selected public archive photographs; archive-range only, not exact capture dates.
// No enrollment claim is inferred from the welcome sign. Mural withheld pending artwork rights.
const rows=[
 ['visual-us-archive-18032304761301023','times-square',761,947,'1r0oTNDxlSyLlWjOTR6VrYb0JiH_3nb6w',['ניו יורק, טיימס סקוור','Times Square, New York','Таймс-сквер, Нью-Йорк','تايمز سكوير، نيويورك'],['דיוקן מתוך הארכיון האישי, בסביבה עירונית הומה.','A personal archive portrait in a busy urban setting.','Портрет из личного архива в оживлённой городской среде.','صورة من الأرشيف الشخصي في بيئة حضرية مزدحمة.']],
 ['visual-us-archive-17907797633972264','welcome',1200,1500,'1qon1m6aXuMb7dQ89wJxnxGjx9vUlTMCg',['קבלת פנים אישית','A personal welcome','Личное приветствие','ترحيب شخصي'],['שלט קבלת פנים בכתב יד. התמונה אינה מעידה על לימודים במוסד.','A handwritten welcome sign; it does not establish enrollment.','Рукописное приветствие; оно не подтверждает обучение в учреждении.','لافتة ترحيب بخط اليد؛ لا تثبت الالتحاق بمؤسسة تعليمية.']],
 ['visual-us-archive-18052090372710357','beach',1194,1486,'11_SHqI2zCg4YogvI0QnmaAgIP1VE-YMg',['רגע של חופש בחוף','A moment of freedom at the beach','Мгновение свободы на пляже','لحظة حرية على الشاطئ'],['צילום אישי לא רשמי על חוף הים.','An informal personal photograph at the beach.','Неформальная личная фотография на пляже.','صورة شخصية غير رسمية على الشاطئ.']]
];
const copy={
 he:['ארכיון אישי · 2011–2015','שנים של דרך. רגעים של חיים.','שלושה צילומי מקור מארכיון ארצות הברית. טווח השנים מתוך רשומת הארכיון; מועד הצילום המדויק ומועד הפרסום אינם ידועים.','לצילום המקורי','לארכיון ארצות הברית'],
 en:['Personal archive · 2011–2015','Years of travel. Moments of life.','Three original photographs from the U.S. archive. The range comes from the archive record; exact capture and publication dates are unknown.','Original photograph','Explore the U.S. archive'],
 ru:['Личный архив · 2011–2015','Годы пути. Моменты жизни.','Три оригинальные фотографии из американского архива. Диапазон указан в архивной записи; точные даты съёмки и публикации неизвестны.','Оригинал фотографии','Американский архив'],
 ar:['الأرشيف الشخصي · 2011–2015','سنوات من المسيرة ولحظات من الحياة','ثلاث صور أصلية من أرشيف الولايات المتحدة. النطاق من سجل الأرشيف؛ تاريخا التصوير والنشر الدقيقان غير معروفين.','الصورة الأصلية','أرشيف الولايات المتحدة']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root='/assets/us-archive-20261209/';
export function archiveExhibit(locale){
 const i=Object.keys(copy).indexOf(locale), c=copy[locale];
 if(i<0)throw Error('Invalid archive locale');
 return '<section id="us-archive" class="us-archive" aria-labelledby="us-archive-title"><header><small>'+esc(c[0])+'</small><h2 id="us-archive-title">'+esc(c[1])+'</h2><p>'+esc(c[2])+'</p></header><div class="us-archive-grid">'+rows.map(([id,slug,w,h,source,t,caption])=>{
 const sizes=[480,...(w>960?[960]:[]),w];const base=root+slug+'-';
 return '<figure data-archive-id="'+id+'"><img src="'+base+w+'.webp" srcset="'+sizes.map(n=>base+n+'.webp '+n+'w').join(', ')+'" sizes="(max-width: 640px) 92vw, 40vw" width="'+w+'" height="'+h+'" loading="lazy" decoding="async" alt="'+esc(t[i])+'"><figcaption><small>'+esc(c[0])+'</small><h3>'+esc(t[i])+'</h3><p>'+esc(caption[i])+'</p><a href="https://drive.google.com/file/d/'+source+'/view" target="_blank" rel="noopener noreferrer">'+esc(c[3])+' ↗</a></figcaption></figure>';
 }).join('')+'</div></section>';
}
const style='<style data-us-archive-css>.us-archive{box-sizing:border-box;width:min(calc(100% - 2rem),76rem);margin:2rem auto 4rem;padding:clamp(1rem,4vw,3rem);background:#10100f;color:#f4eee3;border:1px solid #3a2d1d;scroll-margin-block-start:5rem}.us-archive *{box-sizing:border-box}.us-archive header{max-width:65ch;margin-bottom:2rem}.us-archive h2{font-size:clamp(2rem,5vw,4rem);line-height:1.1;color:#f4eee3!important;margin:.5rem 0}.us-archive p{color:#d6cbbb!important;line-height:1.65}.us-archive small{color:#d6b77d!important}.us-archive-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(1rem,2vw,2rem)}.us-archive figure{min-width:0;margin:0;background:#1a1815;border:1px solid #57462c}.us-archive img{display:block;width:100%;height:auto;aspect-ratio:auto;object-fit:contain;filter:none!important;opacity:1!important}.us-archive figcaption{padding:1rem}.us-archive h3{font-size:clamp(1.2rem,2vw,1.8rem);color:#f4eee3!important;line-height:1.25;margin:.4rem 0}.us-archive a{color:#d6b77d!important;display:inline-flex;align-items:center;min-height:44px;text-decoration:underline}.us-archive a:focus-visible{outline:3px solid #d6b77d;outline-offset:3px}@media(max-width:700px){.us-archive-grid{grid-template-columns:1fr}}</style>';

const teaserCopy={
 he:['ארצות הברית · מהאלבום האישי','שלושה רגעים מתקופת החיים בארצות הברית','לפרק ולתצלומים המקוריים'],
 en:['United States · from the personal album','Three moments from the U.S. years','Explore the chapter and original photographs'],
 ru:['США · из личного альбома','Три момента из американского периода','Глава и оригинальные фотографии'],
 ar:['الولايات المتحدة · من الألبوم الشخصي','ثلاث لحظات من سنوات الولايات المتحدة','استكشف الفصل والصور الأصلية']
};
export function archiveTeaser(locale){
 const c=teaserCopy[locale],i=Object.keys(copy).indexOf(locale),href=(locale==='he'?'/':'/'+locale+'/')+'journey/#us-archive';
 if(!c||i<0)throw Error('Invalid teaser locale');
 return '<aside class="us-archive-teaser" data-us-archive-teaser><div class="us-archive-teaser-images">'+rows.map(([id,slug,w,h,source,t])=>'<a href="'+href+'"><img src="'+root+slug+'-480.webp" width="480" height="'+Math.round(480*h/w)+'" alt="'+esc(t[i])+'" loading="lazy" decoding="async"></a>').join('')+'</div><div class="us-archive-teaser-copy"><small>'+esc(c[0])+'</small><h3>'+esc(c[1])+'</h3><a href="'+href+'">'+esc(c[2])+' ↗</a></div></aside>';
}
const teaserStyle='<style data-us-archive-teaser-css>.us-archive-teaser{box-sizing:border-box;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:center;gap:clamp(1rem,3vw,2.5rem);padding:clamp(.75rem,2vw,1.5rem);margin:0 0 2rem;background:#241f18;border-block:1px solid #847051;color:#f4eee3}.us-archive-teaser-images{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.35rem}.us-archive-teaser-images a{display:block;min-width:0}.us-archive-teaser img{display:block;width:100%;height:auto;aspect-ratio:4/5;max-height:300px;object-fit:contain;background:#151310;opacity:1!important;filter:none!important}.us-archive-teaser h3{font-size:clamp(1.25rem,3vw,2.2rem);line-height:1.2;margin:.5rem 0;color:#f4eee3!important}.us-archive-teaser small,.us-archive-teaser a{color:#f1cb81!important}.us-archive-teaser-copy>a{min-height:44px;display:inline-flex;align-items:center;text-decoration:underline}.us-archive-teaser a:focus-visible{outline:3px solid #f1cb81;outline-offset:2px}@media(max-width:700px){.us-archive-teaser{grid-template-columns:minmax(0,1fr);gap:.65rem}}</style>';
export async function installUsArchive(output){
 for(const [,slug,w] of rows)for(const n of [480,...(w>960?[960]:[]),w])await fs.access(path.join(output,root.slice(1),slug+'-'+n+'.webp'));
 for(const locale of Object.keys(copy)){
  const prefix=locale==='he'?'':locale;
  const target=path.join(output,prefix,'journey','index.html');let page=await fs.readFile(target,'utf8');
  // Use the new canonical chapter index, not the superseded public echo insertion.
  // The US album is present; never show a generic "no media" placeholder beside it.
  // Distinguish the documented US period from a confirmed Miami capture location.
  const locationNote={
   he:'התצלומים מתעדים את תקופת החיים בארצות הברית; מיקום הצילום במיאמי לא אומת.',
   en:'The photographs document the U.S. years; a Miami capture location has not been verified.',
   ru:'Фотографии документируют годы жизни в США; место съёмки в Майами не подтверждено.',
   ar:'توثّق الصور سنوات الحياة في الولايات المتحدة؛ لم يُتحقق من مكان التصوير في ميامي.'
  }[locale];
  const anchor=/(<div class="chapter-row" id="chapter-miami"><h3>[^<]*<\/h3>)<p class="chapter-gap">[^<]*<\/p>/;
  if(!anchor.test(page)||page.includes('id="us-archive"')||!page.includes('</head>'))throw Error('US archive placement missing '+locale);
  page=page.replace(anchor,(_,heading)=>heading+archiveExhibit(locale)+'<p class="chapter-location-note">'+esc(locationNote)+'</p>').replace('</head>',style+'</head>');
  await fs.writeFile(target,page);
  const home=path.join(output,prefix,'index.html');let homePage=await fs.readFile(home,'utf8');
  const homeAnchor=/<section class="original-chapter-index" id="original-chapters"[^>]*><header>[\s\S]*?<\/header>/;
  if(!homeAnchor.test(homePage)||homePage.includes('data-us-archive-teaser>')||!homePage.includes('</head>'))throw Error('US archive homepage placement missing '+locale);
  homePage=homePage.replace(homeAnchor,m=>m+archiveTeaser(locale)).replace('</head>',teaserStyle+'</head>');
  await fs.writeFile(home,homePage);
  // Reuse owner-cleared photographs on the relevant life and archive pages.
  // Keep the exhibit canonical on Journey; these are lightweight navigational previews.
  for(const route of ['igor-vepretski','museum','history','library']){
   const file=path.join(output,prefix,route,'index.html');
   let html=await fs.readFile(file,'utf8');
   const section=/<section\b[^>]*data-seven-route-editorial[^>]*><h2[^>]*>[\s\S]*?<\/h2>/;
   if(!section.test(html)||html.includes('data-us-archive-teaser>')||!html.includes('</head>'))throw Error('US archive contextual placement missing '+locale+'/'+route);
   html=html.replace(section,m=>m+archiveTeaser(locale)).replace('</head>',teaserStyle+'</head>');
   await fs.writeFile(file,html,'utf8');
  }
 }
}
