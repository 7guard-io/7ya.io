import fs from 'node:fs/promises';
import path from 'node:path';
const COPY={
he:['ארכיונים משלימים','הספרייה הקיימת נשארת מקור התצוגה. מנוע הארכיון העצמאי הוא מאגר נוסף, עם כיסוי שונה. אין לחבר את הספירות.','לפרסומים באתר','למנוע הארכיון העצמאי','סטטוס תשתית'],
en:['Complementary archives','The existing library remains the site experience. The independent archive engine is a separate collection with different coverage. Do not add the totals.','Site publications','Independent archive explorer (Hebrew)','Infrastructure status'],
ru:['Дополнительные архивы','Существующая библиотека остаётся основным интерфейсом сайта. Независимый архив — отдельная коллекция с другим охватом. Не суммируйте показатели.','Публикации сайта','Независимый архив (на иврите)','Статус инфраструктуры'],
ar:['أرشيفات متكاملة','تبقى المكتبة الحالية واجهة الموقع. محرك الأرشيف المستقل مجموعة منفصلة ذات تغطية مختلفة. لا تجمع الأعداد.','منشورات الموقع','مستكشف الأرشيف المستقل (بالعبرية)','حالة البنية التحتية']};
const ID='7ya-independent-archive-bridge';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function injectArchiveBridge(html,locale){
 const c=COPY[locale];if(!c)throw Error('unsupported locale');
 if(html.includes('id="'+ID+'"'))return html;
 const matches=[...html.matchAll(/<\/main\s*>/gi)];if(matches.length!==1)throw Error('expected one closing main');
 const prefix=locale==='he'?'/':'/'+locale+'/';
 const markup=`<section id="${ID}" lang="${locale}" dir="${['he','ar'].includes(locale)?'rtl':'ltr'}" aria-labelledby="${ID}-title"><h2 id="${ID}-title">${escape(c[0])}</h2><p>${escape(c[1])}</p><nav aria-label="${escape(c[0])}"><a href="${prefix}influence/#public-impact">${escape(c[2])}</a> · <a href="https://api.7ya.io/explore" hreflang="he">${escape(c[3])}</a> · <a href="https://api.7ya.io/api/v1/status">${escape(c[4])}</a></nav></section>\n`;
 const index=matches[0].index;return html.slice(0,index)+markup+html.slice(index);
}
export async function installArchiveBridge(output){
 const changes=[];
 for(const locale of Object.keys(COPY))for(const route of ['library','influence']){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  const html=await fs.readFile(file,'utf8');changes.push([file,injectArchiveBridge(html,locale),html]);
 }
 // Validate every target before writing any changes to the local build artifact.
 for(const [file,next,old] of changes)if(next!==old)await fs.writeFile(file,next,'utf8');
}
