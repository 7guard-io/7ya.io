import fs from 'node:fs/promises';
import path from 'node:path';
const COPY={
he:['ארכיונים משלימים','הספרייה הקיימת נשארת מקור התצוגה. מנוע הארכיון העצמאי הוא מאגר נוסף, עם כיסוי שונה. אין לחבר את הספירות.','לפרסומים באתר','למנוע הארכיון העצמאי','סטטוס תשתית'],
en:['Complementary archives','The existing library remains the site experience. The independent archive engine is a separate collection with different coverage. Do not add the totals.','Site publications','Independent archive explorer (Hebrew)','Infrastructure status'],
ru:['Дополнительные архивы','Существующая библиотека остаётся основным интерфейсом сайта. Независимый архив — отдельная коллекция с другим охватом. Не суммируйте показатели.','Публикации сайта','Независимый архив (на иврите)','Статус инфраструктуры'],
ar:['أرشيفات متكاملة','تبقى المكتبة الحالية واجهة الموقع. محرك الأرشيف المستقل مجموعة منفصلة ذات تغطية مختلفة. لا تجمع الأعداد.','منشورات الموقع','مستكشف الأرشيف المستقل (بالعبرية)','حالة البنية التحتية']};
const DISCOVERY={
he:['בחרו איך לחקור את הארכיון','גלריית Facebook ו־Instagram','פרסומים נבחרים עם תצוגה מקורית לפי זמינות.','חיפוש במנוע הארכיון','חפשו במאגר המשלים לפי פלטפורמה ונושא.','הסיפור וההשפעה','רגעים ופרסומים בהקשר של הסיפור האישי.'],
en:['Choose how to explore','Facebook & Instagram gallery','Selected publications with original previews when available.','Search the archive engine','Browse the complementary archive by platform and topic.','Story and public impact','Explore moments and publications in their personal context.'],
ru:['Выберите способ поиска','Галерея Facebook и Instagram','Избранные публикации с оригинальным превью, если оно доступно.','Поиск по архиву','Дополнительный архив по платформам и темам.','История и общественный резонанс','Моменты и публикации в контексте личной истории.'],
ar:['اختر طريقة الاستكشاف','معرض Facebook وInstagram','منشورات مختارة مع معاينة أصلية عند توفرها.','البحث في محرك الأرشيف','تصفح الأرشيف التكميلي حسب المنصة والموضوع.','القصة والأثر العام','لحظات ومنشورات في سياق القصة الشخصية.']};
const ID='7ya-independent-archive-bridge';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function injectArchiveBridge(html,locale){
 const c=COPY[locale];if(!c)throw Error('unsupported locale');
 if(html.includes('id="'+ID+'"'))return html;
 const matches=[...html.matchAll(/<\/main\s*>/gi)];if(matches.length!==1)throw Error('expected one closing main');
 const prefix=locale==='he'?'/':'/'+locale+'/';
 const d=DISCOVERY[locale];
 const card=(url,label,description,extra='')=>`<a class="seven-route-depth-card text" href="${url}"${extra}><h3>${escape(label)}</h3><p>${escape(description)}</p><b aria-hidden="true">↗</b></a>`;
 const markup=`<section id="${ID}" class="seven-route-depth" lang="${locale}" dir="${['he','ar'].includes(locale)?'rtl':'ltr'}" aria-labelledby="${ID}-title"><header class="seven-route-depth-head"><small>7YA / ARCHIVE</small><h2 id="${ID}-title">${escape(d[0])}</h2><p>${escape(c[1])}</p></header><div class="seven-route-depth-grid">${card(prefix+'media/#meta-edition',d[1],d[2])}${card('https://api.7ya.io/explore',d[3],d[4],' hreflang="he"')}${card(prefix+'influence/#public-impact',d[5],d[6])}</div><details><summary>${escape(c[4])}</summary><a href="https://api.7ya.io/api/v1/status">${escape(c[4])} ↗</a></details></section>\n`;
 // Keep the hero first, but put the entry points before long galleries.
 // Count nested sections so a hero with internal sections is not split.
 const mainOpen=[...html.matchAll(/<main\b[^>]*>/gi)];
 if(mainOpen.length!==1||mainOpen[0].index>=matches[0].index)throw Error('expected one opening main');
 const start=mainOpen[0].index+mainOpen[0][0].length;
 const body=html.slice(start,matches[0].index);
 let depth=0,index=matches[0].index;
 for(const token of body.matchAll(/<\/?section\b[^>]*>/gi)){
   if(token[0].startsWith('</')){if(--depth===0){index=start+token.index+token[0].length;break;}}
   else depth++;
 }
 return html.slice(0,index)+markup+html.slice(index);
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
