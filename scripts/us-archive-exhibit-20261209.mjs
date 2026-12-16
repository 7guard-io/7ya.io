import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
// Owner-cleared archive photographs; archive-range only, not exact capture dates.
// 2026-12-15 Gemini Original_Media_Staging OMS-005/006 reviewed against actual originals and existing 480px derivatives.
// Welcome original SHA256 ce20931890a089e7a6859c1fb08101901df49de831ba4fa0d5d4c238efa8ec55
// Beach original SHA256 3ca7b1608dcdfd9b7d9d0b2d2b14312cf82affdae48590db6ae48a2788d8b885
// Drive staging OMS-004/007: visually reviewed and matched original catalog SHA-256. Web derivatives omit EXIF.
const rows=[
 ['visual-us-archive-18032304761301023','times-square',761,947,'',['ניו יורק, טיימס סקוור','Times Square, New York','Таймс-сквер, Нью-Йорк','تايمز سكوير، نيويورك'],['דיוקן מתוך הארכיון האישי, בסביבה עירונית הומה.','A personal archive portrait in a busy urban setting.','Портрет из личного архива в оживлённой городской среде.','صورة من الأرشيف الشخصي في بيئة حضرية مزدحمة.']],
 ['visual-us-archive-17907797633972264','welcome',1200,1500,'',['שלט קבלת פנים אישי','A personal welcome sign','Личное приветствие','لافتة ترحيب شخصية'],['שלט בכתב יד מתקופת ארצות הברית, ובו הכיתוב Welcome to U of I.','A handwritten welcome sign from the U.S. archive, reading Welcome to U of I.','Рукописный плакат из американского архива с надписью Welcome to U of I.','لافتة مكتوبة بخط اليد من الأرشيف الأمريكي تحمل عبارة Welcome to U of I.']],
 ['visual-us-archive-18052090372710357','beach',1194,1486,'',['רגע אישי בחוף','A personal moment at the beach','Личный момент на пляже','لحظة شخصية على الشاطئ'],['תצלום לא רשמי מהאלבום האישי; מקום הצילום המדויק אינו ידוע.','An informal photograph from the personal album; exact location unknown.','Неформальная фотография из личного альбома; точное место неизвестно.','صورة غير رسمية من الألبوم الشخصي؛ الموقع الدقيق غير معروف.']],
 ["visual-us-archive-18050992384734683","mural",900,1125,"",["לצד אמנות רחוב","Beside street art","Рядом с уличным искусством","بجانب فن الشارع"],["תצלום מקורי מהארכיון האישי של תקופת ארצות הברית. המיקום המדויק אינו מאומת.","Original photograph from the personal U.S. archive. Exact location unverified.","Оригинальная фотография из личного архива периода жизни в США. Точное место не подтверждено.","صورة أصلية من الأرشيف الشخصي لفترة الولايات المتحدة؛ لم يُتحقق من المكان الدقيق."]],
 ["visual-us-archive-17891983421964311","boardwalk",960,1200,"",["רגע של הומור","A playful moment","Шутливый момент","لحظة مرحة"],["תצלום אישי לצד מתקן צילום בצורת כריש. תאריך ומיקום מדויקים אינם ידועים.","Personal photograph beside a shark-shaped photo prop. Exact date and location are unknown.","Личная фотография рядом с декорацией в форме акулы. Точные дата и место неизвестны.","صورة شخصية بجانب مجسم قرش للتصوير؛ التاريخ والمكان الدقيقان غير معروفين."]],
];
const recovered={"mural":{"original":"a3874589f85f3d726ec8deeca997178bb9ce3da34a7ac35939fd625aefd7dbb2","derivative":"a5501a95bea8df2141dd3a604ee977e73c43b34f83bc22431f6210cad7f2f939"},"boardwalk":{"original":"9fa30fb45ac0f795fd65ab715fc0e654754a611ac288fc5b19af79de8dc6a4b4","derivative":"643e259163922d5eeba45fe96a81a1458a2745c9a1e0ffb32f65dfa4a61f8be6"}};
const widths=(slug,w)=>recovered[slug]?[w]:[480,...(w>960?[960]:[]),w];
const teaserRows=[rows[0],rows[3],rows[4]];
const copy={
 he:['ארכיון אישי · 2011–2015','שנים של דרך. רגעים של חיים.','חמישה תצלומי מקור מארכיון ארצות הברית. טווח השנים מתוך רשומת הארכיון; מועד הצילום המדויק ומועד הפרסום אינם ידועים.','לתצלום באתר','לארכיון ארצות הברית'],
 en:['Personal archive · 2011–2015','Years of travel. Moments of life.','Five original photographs from the U.S. archive. The range comes from the archive record; exact capture and publication dates are unknown.','View photograph','Explore the U.S. archive'],
 ru:['Личный архив · 2011–2015','Годы пути. Моменты жизни.','Пять оригинальных фотографий из американского архива. Диапазон указан в архивной записи; точные даты съёмки и публикации неизвестны.','Посмотреть фотографию','Американский архив'],
 ar:['الأرشيف الشخصي · 2011–2015','سنوات من المسيرة ولحظات من الحياة','خمس صور أصلية من أرشيف الولايات المتحدة. النطاق من سجل الأرشيف؛ تاريخا التصوير والنشر الدقيقان غير معروفين.','عرض الصورة','أرشيف الولايات المتحدة']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root='/assets/us-archive-20261209/';
export function archiveExhibit(locale){
 const i=Object.keys(copy).indexOf(locale), c=copy[locale];
 if(i<0)throw Error('Invalid archive locale');
 return '<section id="us-archive" class="us-archive" aria-labelledby="us-archive-title"><header><small>'+esc(c[0])+'</small><h2 id="us-archive-title">'+esc(c[1])+'</h2><p>'+esc(c[2])+'</p></header><div class="us-archive-grid">'+rows.map(([id,slug,w,h,source,t,caption])=>{
 const sizes=widths(slug,w);const base=root+slug+'-';
 return '<figure data-archive-id="'+id+'"><img src="'+base+w+'.webp" srcset="'+sizes.map(n=>base+n+'.webp '+n+'w').join(', ')+'" sizes="(max-width: 640px) 92vw, 40vw" width="'+w+'" height="'+h+'" loading="lazy" decoding="async" alt="'+esc(t[i])+'"><figcaption><small>'+esc(c[0])+'</small><h3>'+esc(t[i])+'</h3><p>'+esc(caption[i])+'</p><a href="'+base+w+'.webp" target="_blank" rel="noopener noreferrer">'+esc(c[3])+' ↗</a></figcaption></figure>';
 }).join('')+'</div></section>';
}
const style='<style data-us-archive-css>.us-archive{box-sizing:border-box;width:min(calc(100% - 2rem),68rem);margin:2rem auto 4rem;padding:clamp(1rem,4vw,3rem);background:#10100f;color:#f4eee3;border:1px solid #3a2d1d;scroll-margin-block-start:5rem}.us-archive *{box-sizing:border-box}.us-archive header{max-width:65ch;margin-bottom:2rem}.us-archive h2{font-size:clamp(2rem,5vw,4rem);line-height:1.1;color:#f4eee3!important;margin:.5rem 0}.us-archive p{color:#d6cbbb!important;line-height:1.65}.us-archive small{color:#d6b77d!important}.us-archive-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(1rem,2vw,2rem)}.us-archive figure{min-width:0;margin:0;background:#1a1815;border:1px solid #57462c}.us-archive img{display:block;width:100%;height:auto;aspect-ratio:auto;object-fit:contain;filter:none!important;opacity:1!important}.us-archive figcaption{padding:1rem}.us-archive h3{font-size:clamp(1.2rem,2vw,1.8rem);color:#f4eee3!important;line-height:1.25;margin:.4rem 0}.us-archive a{color:#d6b77d!important;display:inline-flex;align-items:center;min-height:44px;text-decoration:underline}.us-archive a:focus-visible{outline:3px solid #d6b77d;outline-offset:3px}@media(max-width:700px){.us-archive-grid{grid-template-columns:1fr}}</style>';

const teaserCopy={
 he:['ארצות הברית · מהאלבום האישי','רגעים מתקופת החיים בארצות הברית','לפרק ולאלבום'],
 en:['United States · from the personal album','Moments from the U.S. years','Explore the chapter and album'],
 ru:['США · из личного альбома','Моменты из американского периода','Глава и альбом'],
 ar:['الولايات المتحدة · من الألبوم الشخصي','لحظات من سنوات الولايات المتحدة','استكشف الفصل والألبوم']
};
export function archiveTeaser(locale){
 const c=teaserCopy[locale],i=Object.keys(copy).indexOf(locale),href=(locale==='he'?'/':'/'+locale+'/')+'journey/#us-archive';
 if(!c||i<0)throw Error('Invalid teaser locale');
 return '<aside class="us-archive-teaser" data-us-archive-teaser><div class="us-archive-teaser-images">'+teaserRows.map(([id,slug,w,h,source,t])=>'<a href="'+href+'"><img src="'+root+slug+'-'+widths(slug,w)[0]+'.webp" width="'+widths(slug,w)[0]+'" height="'+Math.round(widths(slug,w)[0]*h/w)+'" alt="'+esc(t[i])+'" loading="lazy" decoding="async"></a>').join('')+'</div><div class="us-archive-teaser-copy"><small>'+esc(c[0])+'</small><h3>'+esc(c[1])+'</h3><a href="'+href+'">'+esc(c[2])+' ↗</a></div></aside>';
}
const teaserStyle='<style data-us-archive-teaser-css>.us-archive-teaser{box-sizing:border-box;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:center;gap:clamp(1rem,3vw,2.5rem);padding:clamp(.75rem,2vw,1.5rem);margin:0 0 2rem;background:#241f18;border-block:1px solid #847051;color:#f4eee3}.us-archive-teaser-images{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.35rem}.us-archive-teaser-images a{display:block;min-width:0}.us-archive-teaser img{display:block;width:100%;height:auto;aspect-ratio:4/5;max-height:300px;object-fit:contain;background:#151310;opacity:1!important;filter:none!important}.us-archive-teaser h3{font-size:clamp(1.25rem,3vw,2.2rem);line-height:1.2;margin:.5rem 0;color:#f4eee3!important}.us-archive-teaser small,.us-archive-teaser a{color:#f1cb81!important}.us-archive-teaser-copy>a{min-height:44px;display:inline-flex;align-items:center;text-decoration:underline}.us-archive-teaser a:focus-visible{outline:3px solid #f1cb81;outline-offset:2px}@media(max-width:700px){.us-archive-teaser{grid-template-columns:minmax(0,1fr);gap:.65rem}}</style>';
export async function installUsArchive(output){
 for(const [,slug,w] of rows)for(const n of widths(slug,w)){const file=path.join(output,root.slice(1),slug+'-'+n+'.webp');await fs.access(file);if(recovered[slug]&&createHash('sha256').update(await fs.readFile(file)).digest('hex')!==recovered[slug].derivative)throw Error('US archive hash mismatch '+slug);}
 for(const locale of Object.keys(copy)){
  const prefix=locale==='he'?'':locale;
  const target=path.join(output,prefix,'journey','index.html');let page=await fs.readFile(target,'utf8');
  // Use the new canonical chapter index, not the superseded public echo insertion.
  // The US album is present; never show a generic "no media" placeholder beside it.
  // Distinguish the documented US period from a confirmed Miami capture location.
  const locationNote={
   he:'התצלומים מתעדים את תקופת החיים בארצות הברית; מיקום הצילומים במיאמי לא אומת.',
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
