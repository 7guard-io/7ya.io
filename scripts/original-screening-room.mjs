import fs from 'node:fs/promises';
import path from 'node:path';
const locales=['he','en','ru','ar'];
const copy={
 he:['המדיה המקורית שלי','מסך צפייה','וידאו ומוזיקה מהערוץ שלי. אפשר לצפות כאן בלחיצה או לפתוח את המקור.','הצג נגן','סגור נגן','לסרטון המקורי','פורסם','לכל ההקלטות','לארכיון המוזיקה','למסע החיים'],
 en:['My original media','Screening room','Video and music from my channel. Play them here on request or open the original.','Show player','Close player','Open original video','Published','All recordings','Music archive','Life journey'],
 ru:['Мои видео и музыка','Зал просмотра','Записи с моего канала. Смотрите здесь или откройте оригинал.','Показать плеер','Закрыть плеер','Открыть оригинал','Опубликовано','Все записи','Музыкальный архив','Моя история'],
 ar:['أعمالي الإعلامية الأصلية','قاعة المشاهدة','فيديو وموسيقى من قناتي. شغّلها هنا عند الطلب أو افتح المصدر الأصلي.','إظهار المشغّل','إغلاق المشغّل','فتح الفيديو الأصلي','تاريخ النشر','جميع التسجيلات','أرشيف الموسيقى','مسيرة حياتي'],
};
const shortcuts={
 he:['קפיצה לתוכן','עיתונות וראיונות','פודקאסטים','חיפוש בספרייה','פרסומים נבחרים','מקורות וראיות','לצפות במדיה'],
 en:['Jump to content','Press and interviews','Podcasts','Search the library','Selected publications','Sources and evidence','Watch media'],
 ru:['Перейти к разделу','Пресса и интервью','Подкасты','Поиск в библиотеке','Избранные публикации','Источники и свидетельства','Смотреть видео'],
 ar:['انتقل إلى المحتوى','الصحافة والمقابلات','البودكاست','ابحث في المكتبة','منشورات مختارة','المصادر والأدلة','شاهد الفيديو']
};
const shortcutStyle='<style>.ya-library-shortcuts{display:flex;flex-wrap:wrap;gap:6px 12px;margin:1rem auto 0;padding-inline:16px;max-width:1200px}.ya-library-shortcuts a{display:inline-flex;align-items:center;min-height:44px;padding:.35rem .65rem;border:1px solid currentColor;border-radius:6px;text-underline-offset:3px}.ya-library-shortcuts a:focus-visible{outline:2px solid currentColor;outline-offset:3px}</style>';
// Dated by the publication shown on Igor’s verified public uploads channel.
// These dates describe the uploads, not necessarily the filming dates.
const works=[
 ['XmJOj1vzBlQ','2025-01-14','19:20','Igor Vepretski · Mishgal',
  ['חינוך, חברה ופוליטיקה — שיחה עם משעל','Education, society and politics with Mishgal','Об образовании, обществе и политике с Мишгалем','حوار مع مشعال عن التعليم والمجتمع والسياسة']],
 ['D_vPqEwVPOE','2025-11-20','1:27','Igor Vepretski',
  ['מעבר לשוליים: סיפור של תקווה ושינוי','Beyond the margins: a story of hope and change','За пределами окраин: история надежды и перемен','خارج الهامش: قصة أمل وتغيير']],
 ['0WXNQrnXWoU','2023-12-24','2:33','Igor Vepretski × Tay Lerner · Prod. by Wain',
  ['חצופה — עם טאי לרנר','Chatzufa with Tay Lerner','«Хацуфа» с Таем Лернером','«حاتسوفا» مع تاي ليرنر']],
 ['ZbJOUaNPmD8','2026-09-24','0:37','Igor Vepretski · StartOn',
  ['StartOn בבית הנשיא — מתוך הארכיון שלי','StartOn at the President’s Residence, from my archive','StartOn в резиденции президента: из моего архива','StartOn في مقر الرئيس، من أرشيفي']],
 ['g9sibxfsjys','2023-10-23','1:00','Igor Vepretski',
  ['הרעיון לאלבום היפ־הופ עם נוער בסיכון','An idea for a hip-hop album with young people at risk','Идея хип-хоп-альбома с подростками в трудной ситуации','فكرة ألبوم هيب هوب مع شباب في ظروف صعبة']],
 ['vGLT5uKnll0','2023-02-17','0:50','Igor Vepretski · StartOn',
  ['StartOn — חללים אינטראקטיביים לנוער','StartOn: interactive spaces for young people','StartOn: интерактивные пространства для молодёжи','StartOn: مساحات تفاعلية للشباب']]
];
const esc=x=>String(x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
export async function installOriginalScreeningRoom(output){
 for(const [id] of works)await fs.access(path.join(output,'assets','recordings',id+'.jpg'));
 for(const [i,l] of locales.entries()){
  const [title,kicker,summary,play,close,source,published,recordings,music,journey]=copy[l];
  const prefix=l==='he'?'/':'/'+l+'/';
  const [jump,press,podcasts,search,selected,evidence,watch]=shortcuts[l];
  const shortcutsNav=(links,style='')=>`<nav data-content-shortcuts${style?' class="'+style+'"':''} aria-label="${esc(jump)}">${links.map(([href,label])=>`<a href="${href}">${esc(label)}</a>`).join('')}</nav>`;
  const mediaPaths=shortcutsNav([['#recordings',recordings],[prefix+'articles/#press-archive',press],['#longform',podcasts],[prefix+'influence/#music-archive',music],[prefix+'journey/#journey-public-echo',journey]],'old-film-actions');
  const cards=works.map(([id,date,duration,credit,t],n)=>{
   const name=esc(t[i]),player='https://www.youtube-nocookie.com/embed/'+id,url='https://www.youtube.com/watch?v='+id;
   const lead=n===0?' old-film-lead':'';
   return `<article class="old-film-card${lead}" data-original-film="${id}" data-seven-embed="${player}" data-seven-player-title="${name}"><div class="old-film-picture"><img src="/assets/recordings/${id}.jpg" alt="" width="320" height="180" ${n===0?'fetchpriority="high"':'loading="lazy"'} decoding="async"><span aria-label="${duration}" dir="ltr">${duration}</span><div class="seven-media-slot" id="film-window-${id}" hidden></div></div><div class="old-film-copy"><p class="old-film-meta">${esc(published)} <time datetime="${date}"><bdi>${date}</bdi></time> · <span dir="auto">${esc(credit)}</span></p><h3>${name}</h3><div class="old-film-actions"><button type="button" data-seven-play data-seven-close="${esc(close)}" aria-expanded="false" aria-controls="film-window-${id}" hidden>${esc(play)}</button><a href="${url}" rel="noopener noreferrer">${esc(source)} <span aria-hidden="true">↗</span></a></div></div></article>`;
  }).join('');
  const block=`<section id="original-screening-room" class="original-screening-room" aria-labelledby="original-screening-title" lang="${l}" dir="${l==='he'||l==='ar'?'rtl':'ltr'}"><header><p class="screening-kicker">${esc(kicker)}</p><h2 id="original-screening-title">${esc(title)}</h2><p>${esc(summary)}</p>${mediaPaths}</header><div class="old-film-grid">${cards}</div></section>`;
  const file=path.join(output,l==='he'?'':l,'media','index.html');let page=await fs.readFile(file,'utf8');
  if(!/<main\b[^>]*>/i.test(page)||!page.includes('media-facades-20261204.js')||page.includes('id="original-screening-room"'))throw new Error('Original media mount not ready: '+l);
  // Keep the version explanation, but don't put it between the viewer and the first film.
  const notice=page.match(/<aside\b[^>]*data-locale-context[^>]*>[\s\S]*?<\/aside>/i)?.[0];
  if(notice)page=page.replace(notice,'');
  page=page.replace(/<main\b[^>]*>/i,m=>m+'\n'+block+(notice?'\n'+notice:'')).replace('</head>','<link rel="stylesheet" href="/styles/original-screening-room-20261205.css">\n</head>');
  await fs.writeFile(file,page);
  const libFile=path.join(output,l==='he'?'':l,'library','index.html');
  let lib=await fs.readFile(libFile,'utf8');
  const explorer=/<section\b[^>]*data-living-explorer[^>]*>/;
  const hero=/<main\b[^>]*>/;
  if(!explorer.test(lib)||!hero.test(lib)||!lib.includes('id="publication-atlas"'))throw new Error('Library shortcut targets missing: '+l);
  const libPaths=shortcutsNav([['#library-explorer',search],['#publication-atlas',selected],[prefix+'media/#original-screening-room',watch],[prefix+'evidence/#ledger',evidence]],'ya-library-shortcuts');
  lib=lib.replace(explorer,tag=>tag.replace('>',' id="library-explorer">')).replace(hero,tag=>tag+libPaths).replace('</head>',shortcutStyle+'</head>');
  await fs.writeFile(libFile,lib);

 }
}
