import fs from 'node:fs/promises';
import path from 'node:path';
import {selection} from '../shared/archive-discovery-20261217.mjs';
const copy={
 he:['לגלות רגע מהחיים','ארבע נקודות כניסה לארכיון המקורי','בחרו נושא לצפייה בפרסום המקורי.','שירות ושינוי','איך סיפור החיים הוביל ל־StartOn','ריאיון בערוץ 13','מוזיקה ויצירה','למה עזבתי את המשטרה','איך סיפור החיים הוביל ל־StartOn','ריאיון בערוץ 13','מת על אקסל — פרסום מוזיקלי','לצפייה במקור','בודק את הארכיון…','הפריטים אינם זמינים כעת. אפשר להמשיך לספרייה.','לספרייה'],
 en:['Discover a moment','Four ways into the original archive','Choose a topic to view its original publication.','Service and change','StartOn','Channel 13 interview','Music and creation','Why I left the police','How the life story led to StartOn','Channel 13 interview','Music release: Met al Excel','Watch the original','Checking the archive…','Items are unavailable. You can still browse the library.','Library'],
 ru:['Открыть момент','Четыре входа в оригинальный архив','Выберите тему и откройте оригинальную публикацию.','Служба и перемены','StartOn','Интервью 13 каналу','Музыка и творчество','Почему я ушёл из полиции','Как жизненный путь привёл к StartOn','Интервью 13 каналу','Музыкальный релиз: Met al Excel','Смотреть оригинал','Проверяем архив…','Материалы недоступны. Можно открыть библиотеку.','Библиотека'],
 ar:['اكتشف لحظة','أربع مداخل إلى الأرشيف الأصلي','اختر موضوعًا لمشاهدة المنشور الأصلي.','الخدمة والتغيير','StartOn','مقابلة القناة 13','الموسيقى والإبداع','لماذا تركت الشرطة','كيف قادت قصة الحياة إلى StartOn','مقابلة القناة 13','إصدار موسيقي: Met al Excel','شاهد المصدر الأصلي','جارٍ التحقق من الأرشيف…','المواد غير متاحة الآن. يمكنك تصفح المكتبة.','المكتبة']
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const extraCopy={
 he:['שיחה ב־Minds in Motion','הונאת קשישים — ריאיון','StartOn בווידאו','בחרו רגע מתוך התיעוד','בחירת רגע','ארכיון מצולם'],
 en:['Minds in Motion conversation','Interview on elder fraud','StartOn on video','Choose a moment from the record','Select a moment','The visual archive'],
 ru:['Беседа Minds in Motion','Интервью о мошенничестве против пожилых','StartOn на видео','Выберите момент из архива','Выбор момента','Визуальный архив'],
 ar:['حوار Minds in Motion','مقابلة عن الاحتيال على المسنين','StartOn بالفيديو','اختر لحظة من الأرشيف','اختيار لحظة','الأرشيف المرئي']
};
export function markup(locale){
 const c=copy[locale],e=extraCopy[locale],rtl=['he','ar'].includes(locale),titles=[...c.slice(7,11),...e.slice(0,3)];
 return '<div id="archive-live-discovery" class="ald" lang="'+locale+'" dir="'+(rtl?'rtl':'ltr')+'" aria-labelledby="ald-heading"><header class="ald-head"><small>7YA / ORIGINAL ARCHIVE</small><h2 id="ald-heading">'+esc(e[5])+'</h2><p>'+esc(e[3])+'</p></header><div class="ald-body"><p data-ald-status role="status" data-loading="'+esc(c[12])+'" data-error="'+esc(c[13])+'"></p><div class="ald-card" aria-live="polite"></div><div class="ald-controls" aria-label="'+esc(e[4])+'">'+selection.map((s,i)=>'<button type="button" hidden data-id="'+s.id+'" data-image="'+s.asset+'" aria-pressed="false"><span class="ald-number">'+String(i+1).padStart(2,'0')+'</span><span class="ald-label">'+esc(titles[i])+'</span></button>').join('')+'</div>'+selection.map((s,i)=>'<template data-id="'+s.id+'"><article><img src="'+s.asset+'" alt="" width="640" height="360" decoding="async"><div><small>0'+(i+1)+' / 7YA</small><h3>'+esc(titles[i])+'</h3><a href="'+s.source+'" rel="noopener noreferrer">'+esc(c[11])+' ↗</a></div></article></template>').join('')+'<a class="ald-library" href="'+(locale==='he'?'/':'/'+locale+'/')+'library/">'+esc(c[14])+' ↗</a></div></div>';
}
export function inject(html,locale){
 if(html.includes('id="archive-live-discovery"'))return html;
 const opening=html.match(/<section\b[^>]*class="hero"[^>]*>/i);if(!opening)throw Error('missing media hero '+locale);
 const pos=opening.index+opening[0].length;let depth=1,end=-1;
 for(const m of html.slice(pos).matchAll(/<\/?section\b[^>]*>/gi)){if(m[0].startsWith('</')){if(--depth===0){end=pos+m.index;break}}else depth++}
 if(end<0)throw Error('missing hero end '+locale);
 return (html.slice(0,end)+markup(locale)+html.slice(end)).replace('</head>','<link rel="stylesheet" href="/styles/archive-discovery-20261217.css?v=2">\n</head>').replace('</body>','<script src="/scripts/archive-discovery-20261217.js?v=2" defer></script>\n</body>');
}
export async function installArchiveDiscovery(output){
 const root=process.cwd();
 for(const dir of ['styles','scripts'])await fs.copyFile(path.join(root,dir,'archive-discovery-20261217.'+(dir==='styles'?'css':'js')),path.join(output,dir,'archive-discovery-20261217.'+(dir==='styles'?'css':'js')));
 for(const locale of Object.keys(copy)){const file=path.join(output,locale==='he'?'':locale,'media','index.html');await fs.writeFile(file,inject(await fs.readFile(file,'utf8'),locale),'utf8')}
}
