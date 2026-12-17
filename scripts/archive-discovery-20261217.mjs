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
export function markup(locale){
 const c=copy[locale];const rtl=['he','ar'].includes(locale);
 return '<details id="archive-live-discovery" class="ald" lang="'+locale+'" dir="'+(rtl?'rtl':'ltr')+'"><summary><span><small>7YA / ORIGINAL ARCHIVE</small><strong>'+esc(c[0])+'</strong><span>'+esc(c[1])+'</span></span><b aria-hidden="true">+</b></summary><div class="ald-body"><p>'+esc(c[2])+'</p><p data-ald-status role="status" data-loading="'+esc(c[12])+'" data-error="'+esc(c[13])+'"></p><div class="ald-controls" aria-label="'+esc(c[2])+'">'+selection.map((s,i)=>'<button type="button" hidden data-id="'+s.id+'" aria-pressed="false">'+esc(c[3+i])+'</button>').join('')+'</div><div class="ald-card"></div>'+selection.map((s,i)=>'<template data-id="'+s.id+'"><article><img src="'+s.asset+'" alt="" width="640" height="360" decoding="async"><div><h3>'+esc(c[7+i])+'</h3><a href="'+s.source+'" rel="noopener noreferrer">'+esc(c[11])+' ↗</a></div></article></template>').join('')+'<a class="ald-library" href="'+(locale==='he'?'/':'/'+locale+'/')+'library/">'+esc(c[14])+' ↗</a></div></details>';
}
export function inject(html,locale){
 if(html.includes('id="archive-live-discovery"'))return html;
 const opening=html.match(/<section\b[^>]*class="hero"[^>]*>/i);if(!opening)throw Error('missing media hero '+locale);
 const pos=opening.index+opening[0].length;let depth=1,end=-1;
 for(const m of html.slice(pos).matchAll(/<\/?section\b[^>]*>/gi)){if(m[0].startsWith('</')){if(--depth===0){end=pos+m.index;break}}else depth++}
 if(end<0)throw Error('missing hero end '+locale);
 return (html.slice(0,end)+markup(locale)+html.slice(end)).replace('</head>','<link rel="stylesheet" href="/styles/archive-discovery-20261217.css">\n</head>').replace('</body>','<script src="/scripts/archive-discovery-20261217.js" defer></script>\n</body>');
}
export async function installArchiveDiscovery(output){
 const root=process.cwd();
 for(const dir of ['styles','scripts'])await fs.copyFile(path.join(root,dir,'archive-discovery-20261217.'+(dir==='styles'?'css':'js')),path.join(output,dir,'archive-discovery-20261217.'+(dir==='styles'?'css':'js')));
 for(const locale of Object.keys(copy)){const file=path.join(output,locale==='he'?'':locale,'media','index.html');await fs.writeFile(file,inject(await fs.readFile(file,'utf8'),locale),'utf8')}
}
