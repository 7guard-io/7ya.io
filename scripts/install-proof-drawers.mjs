import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy={
 he:['מסמכים ומקורות','פתח פרטי ראיה','מקור ישיר','סגירה','בדיקת גיבוב','טוען ראיה','טרם נבדק גיבוב הרשומה','בודק גיבוב','גיבוב הרשומה תואם; אין בכך אימות הטענה','אי התאמה בגיבוב','בדיקת גיבוב אינה זמינה','לא ניתן לפתוח; המקור הישיר זמין','תיאור','ישות','פעולה','גורם','תאריך קליטה','תאריך אירוע','רמת אימות','מצב C2PA','גיבוב הנכס'],
 en:['Documents and sources','Open evidence details','Direct source','Close','Check digest','Loading evidence','Record digest not yet checked','Checking digest','Record digest matches; this does not verify the claim','Digest mismatch','Digest check unavailable','Unable to open; direct source remains available','Description','Entity','Activity','Agent','Capture date','Event date','Verification tier','C2PA status','Asset digest'],
 ru:['Документы и источники','Открыть сведения','Прямой источник','Закрыть','Проверить хеш','Загрузка','Хеш записи ещё не проверен','Проверка хеша','Хеш записи совпадает; это не подтверждает утверждение','Хеш не совпадает','Проверка хеша недоступна','Не удалось открыть; прямой источник доступен','Описание','Сущность','Действие','Агент','Дата получения','Дата события','Уровень проверки','Статус C2PA','Хеш файла'],
 ar:['الوثائق والمصادر','فتح تفاصيل الدليل','المصدر المباشر','إغلاق','فحص البصمة','جارٍ تحميل الدليل','لم تُفحص بصمة السجل بعد','جارٍ فحص البصمة','بصمة السجل مطابقة؛ هذا لا يثبت الادعاء','البصمة غير مطابقة','فحص البصمة غير متاح','تعذر الفتح؛ المصدر المباشر متاح','الوصف','الكيان','النشاط','الجهة','تاريخ الالتقاط','تاريخ الحدث','مستوى التحقق','حالة C2PA','بصمة الملف']
};
export async function installProofDrawers(output,projection){
 const records=projection.widgets.filter(w=>w.widget_type==='proof_drawer_trigger');
 if(!records.length)return;
 if(records.some(w=>w.clearance.status!=='CLEARED_PUBLIC'||w.clearance.privacy_cleared!==true||w.render_policy.public_emit!==true))throw Error('Nonpublic drawer record');
 const css=await fs.readFile(new URL('../styles/7ya-proof-drawer.css',import.meta.url),'utf8');
 await fs.mkdir(path.join(output,'scripts'),{recursive:true});
 await fs.mkdir(path.join(output,'styles'),{recursive:true});
 await fs.writeFile(path.join(output,'styles/7ya-proof-drawer.css'),css,{flag:'wx'});
 for(const name of ['proof-drawer-fsm','proof-drawer-view']){
   const source=await fs.readFile(new URL('../src/state/'+name+'.ts',import.meta.url),'utf8');
   const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
   await fs.writeFile(path.join(output,'scripts',name+'.js'),js,{flag:'wx'});
 }
 for(const [locale,c] of Object.entries(copy)){
   const page=path.join(output,...(locale==='he'?[]:[locale]),'evidence','index.html');
   let html=await fs.readFile(page,'utf8');
   if(!html.includes('</main>')||!html.includes('</head>')||html.includes('data-proof-section'))throw Error('Unexpected evidence page shape');
   const messages=Object.fromEntries(['LOADING_RECORD','DRAWER_OPEN_UNCHECKED','HASH_VERIFYING','DRAWER_OPEN_MATCHED','INTEGRITY_ALERT','HASH_UNAVAILABLE','ERROR_FALLBACK'].map((s,i)=>[s,c[i+5]]));
   const markup='<section class="widget-proof" data-proof-section data-proof-messages="'+esc(JSON.stringify(messages))+'" data-proof-labels="'+esc(JSON.stringify(c.slice(12)))+'"><h2 tabindex="-1" data-proof-fallback>'+esc(c[0])+'</h2><p role="status" data-proof-notice></p>'+records.map(w=>'<article><h3>'+esc(w.i18n[locale].title)+'</h3><p>'+esc(w.i18n[locale].summary)+'</p><a href="'+esc(w.provenance.source_url)+'">'+esc(c[2])+'</a> <button type="button" hidden data-proof-open="'+esc(w.id)+'">'+esc(c[1])+'</button></article>').join('')+'<dialog aria-labelledby="widget-proof-heading"><button type="button" data-proof-close>'+esc(c[3])+'</button><h2 id="widget-proof-heading" tabindex="-1" data-drawer-heading>'+esc(c[0])+'</h2><dl data-proof-fields></dl><button type="button" data-proof-verify>'+esc(c[4])+'</button><p role="status" aria-live="polite" data-proof-status></p></dialog></section>';
   html=html.replace('</head>',()=>'<link rel="stylesheet" href="/styles/7ya-proof-drawer.css"><script type="module" src="/scripts/proof-drawer-view.js"></script></head>').replace('</main>',()=>markup+'</main>');
   await fs.writeFile(page,html,'utf8');
 }
}
