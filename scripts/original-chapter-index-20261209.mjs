import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {canonicalRoutes} from './site-contract.mjs';

const locales=['he','en','ru','ar'];
const read=async name=>JSON.parse(await fs.readFile(new URL('../data/'+name,import.meta.url),'utf8'));
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={
he:['פרקי החיים דרך המקורות','כל תצלום וסרטון מוביל לפרסום או למוצג המקורי.','למקור','לפרק המלא','אין עדיין מדיה מאושרת לפרק זה.','בחזרה למסע החיים'],
en:['Life chapters, through the originals','Each image and film leads to its original publication or exhibit.','Original source','Full chapter','No cleared media is available for this chapter yet.','Explore the journey'],
ru:['Главы жизни в первоисточниках','Каждое изображение и видео ведёт к оригинальной публикации или экспонату.','Первоисточник','Вся глава','Для этой главы пока нет разрешённых материалов.','Путь жизни'],
ar:['فصول الحياة عبر المصادر الأصلية','تقود كل صورة وفيديو إلى المنشور أو المعروض الأصلي.','المصدر الأصلي','الفصل الكامل','لا توجد وسائط مجازة لهذا الفصل بعد.','استكشف الرحلة']
};
const css="<style data-original-chapter-index> .original-chapter-index{box-sizing:border-box;width:min(calc(100% - 1.5rem),82rem);margin:clamp(1.2rem,3vw,3rem) auto;padding:clamp(.6rem,2vw,1.5rem);background:#131817;color:#f4efdf;border-radius:0;overflow:hidden}.original-chapter-index *{box-sizing:border-box;min-width:0}.original-chapter-index h2,.original-chapter-index h3,.original-chapter-index a,.original-chapter-index figcaption strong{color:#f4efdf!important}.original-chapter-index header{padding:clamp(.8rem,3vw,2rem) 0}.original-chapter-index h2{font-size:clamp(2rem,5vw,4rem);line-height:1.06;margin:0 0 .55rem;letter-spacing:-.035em}.original-chapter-index header p,.original-chapter-index figcaption,.original-chapter-index .chapter-gap{color:#c5cec8!important;line-height:1.5}.original-chapter-index .chapter-row{border-top:1px solid #53615a;padding:1.4rem 0;scroll-margin-top:5rem}.original-chapter-index .chapter-row h3{font-size:clamp(1.5rem,3vw,2.5rem);margin:0 0 1rem}.original-chapter-index .chapter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(.65rem,2vw,1.5rem);align-items:start}.original-chapter-index figure{margin:0;background:transparent;border:0;border-radius:0;overflow:hidden}.original-chapter-index figure:first-child:last-child{grid-column:1/-1;max-width:100%}.original-chapter-index img{display:block;width:100%;height:auto;max-height:36rem;aspect-ratio:4/3;object-fit:contain;background:#202825;filter:none!important;opacity:1!important}.original-chapter-index figcaption{padding:.8rem 0 1.2rem;font-size:1rem}.original-chapter-index figcaption strong{display:block;font-size:clamp(1.05rem,2vw,1.6rem);line-height:1.25}.original-chapter-index a{min-height:44px;display:inline-flex;align-items:center;text-underline-offset:4px}.original-chapter-index figure>a{display:block;min-height:0;position:relative}.original-chapter-index figure[data-media-kind=video]>a:after{content:\"\\25B6\";position:absolute;inset-inline-end:1rem;bottom:1rem;background:#131817;color:#fff;padding:.5rem .8rem;border:1px solid #fff;border-radius:99px;pointer-events:none}.original-chapter-index a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:repeat(12,minmax(0,1fr))}.original-chapter-index[data-home-chapters] figure{grid-column:span 6}.original-chapter-index[data-home-chapters] figure:nth-child(3n+1){grid-column:span 7}.original-chapter-index[data-home-chapters] figure:nth-child(3n+2){grid-column:span 5}.original-chapter-index[data-home-chapters] figure:nth-child(3n){grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:1.5rem}.original-chapter-index[data-home-chapters] figure[data-media-kind=photo] img{aspect-ratio:auto;max-height:35rem}.original-chapter-index .chapter-gap{font-size:1rem;margin:.4rem 0}.original-chapter-index .chapter-credit{display:block;font-size:.85rem;margin-top:.4rem;overflow-wrap:anywhere}@media(max-width:700px){.original-chapter-index .chapter-grid,.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:minmax(0,1fr)}.original-chapter-index[data-home-chapters] figure:nth-child(n){grid-column:1/-1;display:block}.original-chapter-index img{max-height:28rem}.original-chapter-index figcaption{padding:.65rem 0 1rem}} .original-chapter-index .chapter-more{margin-block:1.25rem;border-block-start:1px solid #53615a}.original-chapter-index .chapter-more summary{cursor:pointer;min-height:48px;padding:.9rem 0;color:#f1cb81;font-size:1.05rem;font-weight:700}.original-chapter-index .chapter-more summary:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.original-chapter-index .chapter-more[open] summary{margin-block-end:1rem}.original-chapter-index[data-home-chapters] .chapter-more figure:nth-child(n){display:block;grid-column:span 4}.original-chapter-index[data-home-chapters] .chapter-more img{aspect-ratio:4/3;max-height:18rem}@media(max-width:700px){.original-chapter-index[data-home-chapters] .chapter-more figure:nth-child(n){grid-column:1/-1}} </style>";
 const matteArchiveCss='<style data-matte-archive> .original-chapter-index,.seven-route-editorial[data-world]{border-radius:16px;border:1px solid #87928e;box-shadow:inset 0 0 0 6px rgba(185,196,190,.11),0 16px 38px -30px rgba(12,20,20,.4)}.original-chapter-index{background:#22282b}.original-chapter-index .chapter-grid figure,.seven-route-editorial[data-world] figure{border-radius:10px;background:rgba(235,239,235,.045);outline:1px solid rgba(194,202,197,.25);outline-offset:-1px;padding:clamp(6px,1vw,12px)}.original-chapter-index img,.seven-route-editorial[data-world] img{border-radius:5px;background:#282f30}.original-chapter-index .chapter-grid figcaption,.seven-route-editorial[data-world] figcaption{padding-inline:.4rem}.original-chapter-index h2,.seven-route-editorial[data-world] h2{letter-spacing:normal;text-wrap:balance}.original-chapter-index .chapter-more summary{border-radius:8px;padding-inline:.65rem}.seven-album-opening{border-radius:12px;overflow:hidden;border:1px solid #a0aaa6}.seven-album-opening>a{border-radius:6px}@media(max-width:700px){.original-chapter-index,.seven-route-editorial[data-world]{border-radius:12px;box-shadow:inset 0 0 0 3px rgba(185,196,190,.11)}.original-chapter-index .chapter-grid figure,.seven-route-editorial[data-world] figure{padding:6px}} </style>';
export async function installOriginalChapterIndex(out){
 const [manifest,home,journey]=await Promise.all(['public-media.json','home-editorial.json','journey-chapters.json'].map(read));
 const map=new Map(manifest.records.map(r=>[r.id,r]));
 assert.equal(map.size,manifest.records.length);
 const hashes=new Set();
 for(const r of map.values()){
   assert.ok(['owned','cc0','external-citation'].includes(r.rights));
   assert.ok(r.src.startsWith('/assets/')&&!r.src.includes('..'));
   assert.ok(r.caption_he&&r.caption_en);
   const bytes=await fs.readFile(path.join(out,r.src.slice(1)));
   assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),r.sha256,r.id);
   assert.ok(!hashes.has(r.sha256),'Duplicate media bytes: '+r.id); hashes.add(r.sha256);
 }

 // Reuse already public, reviewed ledger records. These are publication previews,
 // not new photographs, independent verification, or proof of a research claim.
 const filmLabels={
 'DMG-022':locales.map(()=>'BIZZI · Official video'),
 'DMG-023':locales.map(()=>'BIZZI · YouTube Music'),
 'DMG-081':['מת על אקסל · רון נשר ואיגור ופרצקי','Excel · Ron Nesher and Igor Vepretski','Excel · Рон Нешер и Игорь Вепрецкий','Excel · رون نيشر وإيغور فيبرتسكي'],
 'DMG-119':['מת על אקסל · פרסום נוסף','Excel · Additional release','Excel · Дополнительная публикация','Excel · إصدار إضافي'],
 'DMG-344':locales.map(()=>'Excel feat. Ron Nesher · YouTube Music'),
 'DMG-291':['למה עזבתי את משטרת ישראל','Why I left the Israel Police','Почему я ушёл из полиции Израиля','لماذا تركت الشرطة الإسرائيلية'],
 'DMG-087':['ערוץ 13 · הונאת קשישים','Channel 13 · Fraud targeting older adults','13-й канал · Обман пожилых людей','القناة 13 · الاحتيال على كبار السن'],
 'DMG-324':locales.map(()=>'Одинокий · NAWAN × wtudyin4 × YD500'),
 'DMG-086':['חלל אינטראקטיבי לנוער בסיכון','Interactive space for at-risk youth','Интерактивное пространство для подростков','مساحة تفاعلية للشباب المعرضين للخطر'],
 'DMG-088':['StartOn: חלל לנוער','StartOn: a space for youth','StartOn: пространство для молодёжи','StartOn: مساحة للشباب'],
 'DMG-089':['ראיון על הונאת קשישים','Interview about fraud against older people','Интервью о мошенничестве против пожилых','مقابلة عن الاحتيال على المسنين'],
 'DMG-093':['פרדי מוסקוביץ: שיחה על נוער בסיכון','Freddy Moskovitz: a conversation about at-risk youth','Фредди Московиц: разговор о подростках группы риска','فريدي موسكوفيتش: حوار عن الشباب المعرضين للخطر'],
 'DMG-120':['פרח במדבר','Flower in the desert','Цветок в пустыне','زهرة في الصحراء'],
 'DMG-349':['הרצאה בניצוצות: איך כוכב TikTok משנה את העולם?','Nitzotzot talk: how does a TikTok creator change the world?','Лекция Nitzotzot: как автор TikTok меняет мир?','محاضرة نيتسوتسوت: كيف يغير صانع تيك توك العالم؟'],
 'DMG-024':['Родители чистили картошку — פודקאסט','Parents peeled potatoes — podcast','Родители чистили картошку — подкаст','كان الوالدان يقشران البطاطا — بودكاست'],
 'DMG-026':['מנפצי תקרות הזכוכית — פרק 18','Breaking glass ceilings — episode 18','Разрушая стеклянные потолки — выпуск 18','تحطيم السقوف الزجاجية — الحلقة 18'],
 'DMG-079':['חינוך רוסי','Russian upbringing','Русское воспитание','التربية الروسية'],
 'DMG-163':['СупаПорп — מוזיקה','СупаПорп — music','СупаПорп — музыка','СупаПорп — موسيقى'],
 'DMG-176':['איגור ופרצקי | #7YA','Igor Vepretski | #7YA','Игорь Вепрецкий | #7YA','إيغور فيبريتسكي | #7YA'],
 'DMG-001':['Joy stick — הופעה אצל יוצר אחר','Joy stick — appearance on another creator’s channel','Joy stick — участие на канале другого автора','Joy stick — ظهور على قناة صانع آخر'],
 'DMG-018':['יוצרים מהבית — פרק 3','Creating from home — episode 3','Творчество из дома — выпуск 3','الإبداع من المنزل — الحلقة 3'],
 'DMG-020':['מוחות בתנועה — פרק 18','Minds in Motion — episode 18','Умы в движении — выпуск 18','عقول في حركة — الحلقة 18'],
 'DMG-021':['Mindset — פרק 102','Mindset — episode 102','Mindset — выпуск 102','Mindset — الحلقة 102'],
 'DMG-082':['אני עידו','I am Ido','Я Идо','أنا عيدو'],
 'DMG-293':['משברים ועיצוב דמות המנהיג','Crises and the development of leadership','Кризисы и становление лидера','الأزمات وتشكيل القيادة'],
 'DMG-294':['איגור ופרצקי: מנער בסיכון ליזם חברתי — בשיחה עם אורן אגמון','Igor Vepretski: from at-risk youth to social entrepreneur — in conversation with Oren Agmon','Игорь Вепрецкий: от подростка группы риска к социальному предпринимателю — беседа с Ореном Агмоном','إيغور فيبريتسكي: من شاب معرض للخطر إلى رائد اجتماعي — في حوار مع أورين أغامون'],
 'DMG-071':['פיצוץ של מתיחה','A prank video','Видео с розыгрышем','فيديو مقلب'],
 'DMG-084':['הפוזה לא משתלמת','Showing off does not pay','Показуха не окупается','التباهي لا يستحق'],
 'DMG-341':['רק ילדי שנות התשעים יבינו','Only children of the nineties will understand','Поймут только дети девяностых','لن يفهم إلا أبناء التسعينيات'],
 'DMG-175':["ראיון אישי על StartOn","A personal interview about StartOn","Личное интервью о StartOn","مقابلة شخصية عن StartOn"],
 'DMG-292':["מנער בסיכון לקרימינולוג ויזם חברתי","From at-risk youth to criminologist and social entrepreneur","От подростка группы риска к криминологу и социальному предпринимателю","من شاب معرض للخطر إلى مختص بعلم الجريمة ورائد اجتماعي"],
 'DMG-326':["#7YA — NAWAN","#7YA — NAWAN","#7YA — NAWAN","#7YA — NAWAN"],
 'DMG-327':["רוח, מוזיקה, אחדות — NAWAN","Spirit, music, unity — NAWAN","Дух, музыка, единство — NAWAN","الروح والموسيقى والوحدة — NAWAN"],
 'DMG-025':["סרטון קצר אצל יוצר אחר","Short video published by another creator","Короткое видео у другого автора","فيديو قصير لدى صانع محتوى آخر"],
 'DMG-027':["מנפצי תקרות הזכוכית — פרק 54","Breaking glass ceilings — episode 54","Разрушая стеклянные потолки — выпуск 54","تحطيم السقوف الزجاجية — الحلقة 54"],
 'DMG-016':["חוזר לשכונה — ראיון StartOn","Returning to the neighborhood — StartOn interview","Возвращение в район — интервью StartOn","العودة إلى الحي — مقابلة StartOn"],
 'DMG-019':["נדל״ן וירושה — פרק 29","Real estate and inheritance — episode 29","Недвижимость и наследство — выпуск 29","العقارات والميراث — الحلقة 29"]
,'DMG-015':["מהבריחה מנובה להתפכחות","From the Nova festival escape to reflection","От побега с фестиваля Nova к переосмыслению","من الهروب من مهرجان نوفا إلى التأمل"]
,'DMG-287':["האם ישראל צריכה מנהיגות חדשה?","Does Israel need new leadership?","Нужно ли Израилю новое руководство?","هل تحتاج إسرائيل إلى قيادة جديدة؟"]
 };
 const topics=[
  ['roots',['שורשים ושייכות','Roots and identity','Корни и идентичность','الجذور والهوية'],['082','024','341']],
  ['service',['המשטרה והקול הציבורי','Policing and public advocacy','Полиция и общественная деятельность','الشرطة والعمل العام'],['291','087','089']],
  ['youth',['בחזרה לשכונה · StartOn','Back to the neighborhood · StartOn','Возвращение в район · StartOn','العودة إلى الحي · StartOn'],['016','175','294','086','088']],
  ['talks',['ראיונות והרצאות','Interviews and talks','Интервью и выступления','مقابلات ومحاضرات'],['292','349','027','020','021']],
  ['music',['מוזיקה ושיתופי פעולה','Music and collaborations','Музыка и совместные проекты','الموسيقى والتعاون الفني'],['120','326','327','022','081','163','324']],
  ['humor',['הומור ברשת','Online comedy','Юмор в сети','فكاهة على الإنترنت'],['079','001','084','071']]
 ,['leadership',['מנהיגות וקול ציבורי','Leadership and public voice','Лидерство и общественный голос','القيادة والصوت العام'],['287','293','176']]
 ,['appearances',['אורח אצל יוצרים אחרים','Appearances on other creators’ channels','Гость на каналах других авторов','ظهور على قنوات صانعي محتوى آخرين'],['015','025','026']]
 ];
 const filmRoutes={
 '':topics.flatMap(([, , ids])=>ids),
 journey:["082","341","291","087","093","294","024","120","292","175","016"],
 museum:["082","341","079","071","120","001","025","081","022","327","292"],
 history:["341","082","024","291","016","120","175","292"],
 'igor-vepretski':["082","294","024","021","292","175","291","087"],
 starton:["086","088","093","294","016","175","292"],
 speaker:["087","349","293","026","021","027","292","294","019","175"],
 media:["022","081","120","163","326","327","324","023","119","344","018","001","071","084","287","015","025","087"],
 music:["022","081","163","326","327","324","023","119","344"],
 library:["026","020","021","018","349","120","027","019","022","081","023","344","287","015","292","175","291","087"],
 influence:["079","001","071","084","341","089","025","087","081","022"],
 research:["020","021","294","089","292","175","087","293"],
 articles:["087","291","089","093","026","294","019","016","292","175"],
 evidence:["089","086","001","087"],
 ledger:["089","086","001","291"],
 go:["082","176","001","022","291"],
 entity:["082","176","294","175","291"],
 '7ya':["176","018","001","120","326","327","324","287","015","022","349"],
 talk:["026","020","021","293","027","294","292","019","287","015","175"],
 create:["018","022","081","120","084","326","327","324","349"],
 radar:["086","093","016","175"],
 ai:["349","020","292","175"],
 'response-ai':["089","026","087","292"],
 verify:["089","001","087"],
 chat:["082","021","175","292"],
 contact:["082","294","175","292"],
 control:["176","086","175"],
 'delta-audit':["086","088","016"]
 };
 // Period sources are public links, not cleared personal military photographs.
 const serviceSources={
 he:['שנות השירות · פרק בתמונות','26.4.2011 · כתבת פרופיל מתקופת השירות הצבאי','13.5.2022 · הדרך מהצבא למיאמי ולמשטרה','לתצלומים ולתעודות מהמשטרה','לפרסומים ולהד הציבורי','השירות הצבאי: המקור המצולם נמצא בכתבה המקורית. אין כאן תצלום צבאי בבעלות מאומתת.','משטרת ישראל · ארכיון אישי','עדות אישית · וידאו'],
 en:['Years of service · A chapter in pictures','26 Apr 2011 · Profile from the military years','13 May 2022 · From the army to Miami and the police','Police photographs and certificates','Publications and public response','Military years: the historical photograph is in the original article. No cleared owned military photograph is presented here.','Israel Police · Personal archive','First-person testimony · Video'],
 ru:['Годы службы · Глава в фотографиях','26.04.2011 · Статья периода военной службы','13.05.2022 · От армии к Майами и полиции','Фотографии и документы полиции','Публикации и отклик аудитории','Армейский снимок находится в оригинальной статье. Собственная армейская фотография с подтверждёнными правами пока не представлена.','Полиция Израиля · Личный архив','Личный рассказ · Видео'],
 ar:['سنوات الخدمة · فصل بالصور','26.4.2011 · تقرير خلال فترة الخدمة العسكرية','13.5.2022 · من الجيش إلى ميامي والشرطة','صور الشرطة والشهادات','المنشورات وتفاعل الجمهور','الصورة العسكرية التاريخية موجودة في المقال الأصلي؛ لا تُعرض هنا صورة عسكرية شخصية مجازة.','شرطة إسرائيل · الأرشيف الشخصي','شهادة شخصية · فيديو']
 };
 const serviceSourceRail=(l,isHome)=>{
  const c=serviceSources[l],prefix=l==='he'?'/':'/'+l+'/';
  const links=[
   ['https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html',c[1],true],
   ['https://holon.mynet.co.il/local_news/article/hjxqegkiq',c[2],true],
   [prefix+'journey/#chapter-police',c[3],false],
   [prefix+'influence/',c[4],false]
  ];
  const visuals=isHome?'<div class="service-visuals">'+['police-photo','police-cert','police-voice'].map((id,i)=>{
   const r=map.get(id);assert.ok(r,id);
   const href=i===2?r.source:prefix+'journey/#chapter-police';
   return '<a class="service-visual" href="'+escape(href)+'"'+(i===2?' target="_blank" rel="noopener noreferrer"':'')+'><img src="'+escape(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+escape(r['caption_'+l])+'" loading="lazy" decoding="async"><span>'+escape(i===2?c[7]:r['caption_'+l])+'</span></a>';
  }).join('')+'</div>':'';
  return '<aside class="service-source-rail"'+(isHome?' id="service-visual-gallery"':'')+' data-service-source-rail="'+(isHome?'home':'chapter')+'"><h3>'+escape(c[0])+'</h3>'+visuals+'<p>'+escape(c[5])+'</p><div class="service-source-links">'+links.map(([url,label,ext])=>'<a href="'+escape(url)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+'>'+escape(label)+' ↗</a>').join('')+'</div></aside>';
 };
 const serviceSourceCss='<style data-service-source-rail-css>.service-source-rail{scroll-margin-block-start:5rem;margin-block:1rem 1.75rem;padding:clamp(.9rem,2vw,1.5rem);border-block-start:1px solid #847051;background:#202825;color:#f4efdf}.service-source-rail h3{font-size:clamp(1.1rem,2vw,1.65rem);margin:0 0 .65rem}.service-source-rail .service-source-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem 1.2rem}.service-source-rail a{min-height:44px;display:flex!important;align-items:center;overflow-wrap:anywhere;text-decoration:underline!important;text-underline-offset:4px}.service-source-rail a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.service-visuals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem;margin-block:1rem}.service-visuals .service-visual{display:block!important;text-decoration:none!important}.service-visuals img{width:100%;height:clamp(180px,28vw,320px);object-fit:contain;aspect-ratio:auto!important;background:#131817}.service-visual span{display:block;padding:.5rem 0}.original-chapter-index .film-metrics{display:flex;flex-wrap:wrap;gap:.25rem .8rem;color:#f1cb81;font-size:.85rem;font-variant-numeric:tabular-nums;margin-top:.35rem}.original-chapter-index .film-metrics span{white-space:nowrap}.original-chapter-index .film-metric-date{display:block;font-size:.72rem;color:#c5cec8!important;margin-top:.2rem}@media(max-width:700px){.service-source-rail .service-source-links{grid-template-columns:1fr}.service-visuals{grid-template-columns:repeat(2,minmax(0,1fr))}.service-visuals .service-visual:first-child{grid-column:1/-1}.service-visuals .service-visual:first-child img{height:auto;max-height:440px}}</style>';
 const filmCopy={
 he:['עוד מקורות מצולמים','תצוגות מקדימות של פרסומים מקוריים. הן מספקות הקשר, לא אימות עצמאי.','פתיחת הסרטון המקורי'],
 en:['More original films','Previews of original publications for context, not independent verification.','Open the original film'],
 ru:['Другие оригинальные видео','Превью оригинальных публикаций для контекста, а не независимой проверки.','Открыть оригинальное видео'],
 ar:['المزيد من الأفلام الأصلية','معاينات للمنشورات الأصلية للسياق وليست تحققًا مستقلًا.','افتح الفيلم الأصلي']
 };
 const filmCss='<style data-seven-context-films-css>.film-topics{display:flex;flex-wrap:wrap;gap:.55rem}.film-topics a{display:inline-flex;align-items:center;min-height:44px;padding:.45rem .85rem;border:1px solid #a39e8f;border-radius:2rem;text-decoration:none}.film-topics a:is(:hover,:focus-visible){background:#35413f}.film-group{scroll-margin-top:7rem;margin-top:1.6rem}.film-group h4{font-size:clamp(1.2rem,2vw,1.65rem);color:inherit;margin:0 0 .75rem}.film-group:target h4{color:#f1cb81}.seven-context-films{margin-block:1.6rem 0;padding-block-start:1.25rem;border-block-start:1px solid #70766e}.seven-context-films h3{font-size:clamp(1.3rem,2.6vw,2.15rem);line-height:1.15;margin:0 0 .45rem;color:inherit!important}.seven-context-films p{color:inherit!important;opacity:.85;margin:.3rem 0 1rem;font-size:.92rem}.seven-context-films .film-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.65rem,2vw,1.35rem)}.seven-context-films .context-film-card>a{display:block!important;position:relative;min-width:0;text-decoration:none;color:inherit!important}.seven-context-films .film-poster{position:relative;display:block;aspect-ratio:16/9;background:#202825;overflow:hidden}.seven-context-films .film-poster img{display:block!important;width:100%!important;height:100%!important;max-height:none!important;aspect-ratio:16/9!important;object-fit:contain!important;opacity:1!important;filter:none!important}.seven-context-films .film-poster b{position:absolute;inset-inline-end:.55rem;bottom:.55rem;background:#101513;color:white;padding:.35rem .6rem;border:1px solid #ffffffa0;border-radius:50%;font-size:1rem}.seven-context-films .film-caption{display:block;padding:.55rem 0;font-size:clamp(.88rem,1.35vw,1.08rem);line-height:1.35;overflow-wrap:anywhere}.seven-context-films small{display:block;font-size:.72rem;opacity:.82;margin-top:.2rem}.seven-context-films a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.seven-context-films .context-film-card{min-width:0;align-self:start}.seven-context-films .context-film-play{display:block;min-height:44px;width:100%;padding:.5rem .75rem;border:1px solid currentColor;border-radius:.4rem;background:transparent;color:inherit;font:inherit;cursor:pointer}.seven-context-films .context-film-play[hidden],.seven-context-films .seven-media-slot[hidden]{display:none!important}.seven-context-films .context-film-play:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.seven-context-films .context-film-card:has(.context-film-play[aria-expanded=true]){grid-column:1/-1}.seven-context-films .context-film-card:has(.context-film-play[aria-expanded=true]) .film-poster{max-width:30rem}.seven-context-films .seven-media-slot iframe{display:block;width:100%;max-width:56rem;aspect-ratio:16/9;height:auto;border:0;margin:.65rem auto 0}@media(max-width:680px){.seven-context-films .film-strip{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-context-films .context-film-card:first-child{grid-column:1/-1}.seven-context-films .film-caption{padding:.45rem 0}}@media(prefers-reduced-motion:no-preference){.seven-context-films a:hover .film-poster{outline:2px solid #f1cb81;outline-offset:-2px}}</style>';
 const ledger=JSON.parse(await fs.readFile(path.join(out,'knowledge/master-public-record-20260918.json'),'utf8'));
 const ledgerMap=new Map(ledger.records.map(r=>[r.id,r]));
 assert.deepEqual(Object.keys(filmRoutes).sort(),[...canonicalRoutes].sort(),'Every canonical world must have contextual publications');
 const impact=JSON.parse(await fs.readFile(new URL('../knowledge/impact-public-posts-20261205.json',import.meta.url),'utf8')).records;
 const snapshots=new Map();
 for(const r of impact){
  if(r.platform!=='YouTube'||!/^\d{4}-\d{2}-\d{2}$/.test(r.asOf||'')||r.url!=='https://www.youtube.com/watch?v='+r.id||!r.metrics)continue;
  const old=snapshots.get(r.url);if(!old||old.asOf<r.asOf)snapshots.set(r.url,r);
 }
 // The external appearance is a separately dated public counter, never owned reach.
 const external=ledgerMap.get('DMG-001');
 if(external?.date==='captured 2026-08-19'&&external.verification==='COUNTER_FOUND')snapshots.set(external.url,{asOf:'2026-08-19',metrics:{views:external.metrics.views,likes:external.metrics.likes_reactions,comments:external.metrics.comments},external:true});
 const metricWords={he:['צפיות','לייקים','תגובות','נמדד','הפצה חיצונית'],en:['views','likes','comments','Snapshot','External publication'],ru:['просмотров','лайков','комментариев','Снимок','Внешняя публикация'],ar:['مشاهدات','إعجابات','تعليقات','لقطة بتاريخ','نشر خارجي']};
 const metricHtml=(url,l)=>{
  const row=snapshots.get(url);if(!row)return '';
  const w=metricWords[l],keys=['views','likes','comments'];
  const parts=keys.flatMap((k,i)=>Number.isSafeInteger(row.metrics[k])&&row.metrics[k]>=0?['<span>'+new Intl.NumberFormat(l).format(row.metrics[k])+' '+escape(w[i])+'</span>']:[]);
  if(!parts.length)return '';
  return '<span class="film-metrics">'+parts.join('')+'</span><small class="film-metric-date">'+escape(w[3]+' '+row.asOf+(row.external?' · '+w[4]:''))+'</small>';
 };
 const filmIndex=new Map();
 for(const [id,captions] of Object.entries(filmLabels)){
   const row=ledgerMap.get(id);assert.ok(row&&row.archive_only===false&&row.source_class==='public-url'&&row.political===false&&row.platform==='YouTube',id+' public non-political source required');
   const u=new URL(row.url),video=u.searchParams.get('v');
   assert.ok(u.protocol==='https:'&&u.hostname==='www.youtube.com'&&u.pathname==='/watch'&&!u.username&&!u.password&&!u.port&&/^[A-Za-z0-9_-]{11}$/.test(video),id+' exact YouTube source');
   // Prefer the existing canonical poster if a future media recovery adds this film.
   const canonical=manifest.records.find(r=>r.source===row.url);
   const poster=canonical?.src||'https://i.ytimg.com/vi/'+video+'/hqdefault.jpg';
   assert.equal(captions.length,locales.length);
   filmIndex.set(id,{url:row.url,video,captions,poster});
 }

 // Restore exact original publications from the public portfolio and impact catalog.
 // The preview is the source video's own thumbnail, not a newly generated image.
 // Only the individually reviewed public video IDs may enter this rail.
 const portfolioCaptions={
  'R_zfXdJ5URU':['StartOn — ראיון באולפן העולם הבוקר','StartOn — interview on HaOlam HaBoker','StartOn — интервью в студии HaOlam HaBoker','StartOn — مقابلة في استوديو HaOlam HaBoker'],
  'ZbJOUaNPmD8':['StartOn — פרסום אישי מבית הנשיא','StartOn — personal video from the President’s Residence','StartOn — личное видео из резиденции президента','StartOn — فيديو شخصي من مقر الرئيس'],
  '5SFPoRsI7U8':['תושבי עפולה מתגייסים לתרומות — תיעוד קהילתי','Afula residents mobilize donations — community footage','Жители Афулы собирают пожертвования — репортаж','سكان العفولة يحشدون التبرعات — توثيق مجتمعي'],
  '2Dk1J4y-CXs':['יצירת תוכן שיווקי — נופש בישראל','Marketing content — a holiday in Israel','Маркетинговый контент — отдых в Израиле','صناعة محتوى تسويقي — عطلة في إسرائيل'],
  'g9sibxfsjys':['רעיון לאלבום היפ־הופ לנוער בסיכון','A proposal for a hip-hop album for at-risk youth','Идея хип-хоп-альбома для подростков группы риска','مقترح ألبوم هيب هوب للشباب المعرضين للخطر'],
  'YM1hVWP-qgA':['StartOn — מתוך שיחה על הדרך מהמשטרה לעשייה חברתית','StartOn — a conversation about the path from policing to social work','StartOn — разговор о пути от полиции к общественной деятельности','StartOn — حديث عن المسار من الشرطة إلى العمل المجتمعي'],
  "2fTGH_s_btw":["מאחורי הרשתות החברתיות — שיטות עבודה","Behind social media — working methods","Как устроены соцсети — методы работы","خلف وسائل التواصل — أساليب العمل"],
  "RNWrGvipAqY":["תהליך יצירה — באיזו שפה להקליט?","Creative process — which language to record in?","Творческий процесс — на каком языке записывать?","العملية الإبداعية — بأي لغة نسجل؟"],
  "HtQtsRF0tmw":["מרכז טכנולוגי בחולון — שיחה ברוסית","Holon technology center — Russian-language discussion","Технологический центр в Холоне — беседа","مركز تكنولوجي في حولون — حوار باللغة الروسية"],
  "M25mWyG7TLg":["BIZZI עם NAWAN — פרסום מוזיקלי","BIZZI with NAWAN — music publication","BIZZI с NAWAN — музыкальная публикация","BIZZI مع NAWAN — إصدار موسيقي"],
  "DYGmSk2Pyms":["כולם מוכנים? — פרסום היפ־הופ","Everyone ready? — hip-hop publication","Все готовы? — публикация о хип-хопе","هل الجميع مستعد؟ — منشور هيب هوب"],
  "jY4GcUNVOQg":["חצופה — פרסום מוזיקלי","Hatzufa — music publication","Хацуфа — музыкальная публикация","هاتسوفا — منشور موسيقي"],
  "xyNS6o07uEo":["שיחה על ילדות, הגירה ושייכות","A conversation about childhood, migration and belonging","Разговор о детстве, миграции и принадлежности","حوار عن الطفولة والهجرة والانتماء"],
  "NX5NHRfDNUQ":["ראיון עם שלומי הסטר — מנוער בסיכון ליזמות חברתית","Interview with Shlomi Haster — from at-risk youth to social entrepreneurship","Интервью со Шломи Хастером — от трудного детства к социальному предпринимательству","مقابلة مع شلومي هاستر — من شباب معرضين للخطر إلى ريادة اجتماعية"],
  "vGLT5uKnll0":["StartOn — מרחבים אינטראקטיביים לנוער בסיכון","StartOn — interactive spaces for at-risk youth","StartOn — интерактивные пространства для подростков группы риска","StartOn — مساحات تفاعلية للشباب المعرضين للخطر"],
  "D8E876SaWpI":["פודקאסט מוחות בתנועה","Brains in Motion podcast","Подкаст Brains in Motion","بودكاست Brains in Motion"],
  "KFbjQv243x8":["103FM — שיחה עם ברק סרי","103FM — conversation with Barak Seri","103FM — беседа с Бараком Сери","103FM — حوار مع باراك سيري"],
  "aFGLZHqwAXw":["СупаПорп — עם NAWAN ו־Papipablo","СупаПорп — with NAWAN and Papipablo","СупаПорп — с NAWAN и Papipablo","СупаПорп — مع NAWAN وPapipablo"],
  "tL8ofb9d2dY":["Pimp My Vibe — פרק 1","Pimp My Vibe — episode 1","Pimp My Vibe — выпуск 1","Pimp My Vibe — الحلقة الأولى"],
  "SOx8DUXFIEw":["StartOn — תיעוד בווידאו","StartOn on video","StartOn — видеоматериалы","StartOn — توثيق بالفيديو"],
  "fxFAUrb1h0M":["הסיפור בגוף ראשון","First-person recording","Рассказ от первого лица","تسجيل بصوت صاحب القصة"]
 };
 const portfolioRoutes={
  "journey":["R_zfXdJ5URU","ZbJOUaNPmD8","5SFPoRsI7U8","YM1hVWP-qgA","HtQtsRF0tmw","xyNS6o07uEo","NX5NHRfDNUQ","fxFAUrb1h0M"],
  "starton":["R_zfXdJ5URU","ZbJOUaNPmD8","g9sibxfsjys","YM1hVWP-qgA","HtQtsRF0tmw","NX5NHRfDNUQ","vGLT5uKnll0","SOx8DUXFIEw"],
  "speaker":["R_zfXdJ5URU","HtQtsRF0tmw","NX5NHRfDNUQ","D8E876SaWpI","KFbjQv243x8"],
  "media":["R_zfXdJ5URU","5SFPoRsI7U8","2Dk1J4y-CXs","M25mWyG7TLg","YM1hVWP-qgA","DYGmSk2Pyms","jY4GcUNVOQg","D8E876SaWpI","KFbjQv243x8","aFGLZHqwAXw","tL8ofb9d2dY"],
  "influence":["5SFPoRsI7U8","2fTGH_s_btw","KFbjQv243x8","D8E876SaWpI","aFGLZHqwAXw"],
  "music":["RNWrGvipAqY","M25mWyG7TLg","DYGmSk2Pyms","jY4GcUNVOQg","aFGLZHqwAXw","tL8ofb9d2dY"],
  "create":["2Dk1J4y-CXs","2fTGH_s_btw","RNWrGvipAqY","M25mWyG7TLg","g9sibxfsjys","DYGmSk2Pyms","jY4GcUNVOQg","aFGLZHqwAXw","tL8ofb9d2dY"],
  "museum":["xyNS6o07uEo","NX5NHRfDNUQ","fxFAUrb1h0M","aFGLZHqwAXw"],
  "history":["xyNS6o07uEo","fxFAUrb1h0M"],
  "igor-vepretski":["NX5NHRfDNUQ","xyNS6o07uEo","fxFAUrb1h0M"],
  "library":["D8E876SaWpI","KFbjQv243x8","NX5NHRfDNUQ","aFGLZHqwAXw","tL8ofb9d2dY"],
  "research":["D8E876SaWpI","NX5NHRfDNUQ"],
  "articles":["KFbjQv243x8","NX5NHRfDNUQ"],
  "7ya":["fxFAUrb1h0M","tL8ofb9d2dY"],
  "talk":["D8E876SaWpI","KFbjQv243x8","NX5NHRfDNUQ"],
  "radar":["vGLT5uKnll0"],
  "chat":["fxFAUrb1h0M"],
  "go":["fxFAUrb1h0M"],
  "entity":["fxFAUrb1h0M"],
  "contact":["fxFAUrb1h0M"],
  "ai":["D8E876SaWpI"],
  "response-ai":["KFbjQv243x8"],
  "verify":["KFbjQv243x8"],
  "evidence":["KFbjQv243x8"],
  "ledger":["KFbjQv243x8"],
  "control":["fxFAUrb1h0M"],
  "delta-audit":["SOx8DUXFIEw"]
 };
 const localPortfolioPosters=new Set(['DYGmSk2Pyms','jY4GcUNVOQg']);
 const portfolioIndex=new Map();
 for(const [id,captions] of Object.entries(portfolioCaptions)){
  const row=impact.find(r=>r.platform==='YouTube'&&r.id===id&&r.url==='https://www.youtube.com/watch?v='+id);
  assert.ok(row&&row.title,id+' exact public impact catalog record required');
  assert.match(id,/^[A-Za-z0-9_-]{11}$/);
  assert.equal(captions.length,locales.length);
  assert.ok(![...filmIndex.values()].some(v=>v.video===id),id+' already in contextual films');
  portfolioIndex.set(id,{url:row.url,captions,poster:manifest.records.find(r=>r.source===row.url)?.src||(localPortfolioPosters.has(id)?'/assets/recordings/'+id+'-reviewed.jpg':'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg')});
 }
 const existingSourceIds=html=>{
  const ids=new Set();
  for(const m of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)){
   try{
    const u=new URL(m[1].replace(/&amp;/g,'&'));
    if(!['www.youtube.com','youtube.com','m.youtube.com','youtu.be'].includes(u.hostname))continue;
    const id=u.hostname==='youtu.be'?u.pathname.slice(1):u.pathname.startsWith('/shorts/')?u.pathname.split('/')[2]:u.searchParams.get('v');
    if(/^[A-Za-z0-9_-]{11}$/.test(id||''))ids.add(id);
   }catch{}
  }
  return ids;
 };
 const inlinePlayback={he:['נגן כאן','סגור נגן'],en:['Play here','Close player'],ru:['Смотреть здесь','Закрыть плеер'],ar:['شاهد هنا','أغلق المشغّل']};
 // Preserve the direct original link even if embedding is unavailable.
 const playableFilm=(anchor,video,cap,l)=>{
  assert.match(video,/^[A-Za-z0-9_-]{11}$/);
  const slot='context-film-player-'+video;
  if(video==='hDcKJ46PBJ4')return '<div class="context-film-card">'+anchor+'</div>';
  const [play,close]=inlinePlayback[l];
  return '<div class="context-film-card" data-context-film-card data-seven-embed="https://www.youtube-nocookie.com/embed/'+video+'" data-seven-player-title="'+escape(cap)+'">'+anchor+'<button class="context-film-play" type="button" data-seven-play data-seven-close="'+escape(close)+'" aria-label="'+escape(play+' — '+cap)+'" aria-controls="'+slot+'" aria-expanded="false" hidden>'+escape(play)+'</button><div class="seven-media-slot" id="'+slot+'" hidden></div></div>';
 };
 const ensureFilmRuntime=html=>html.includes('/scripts/media-facades-20261204.js')?html:html.replace('</body>','<script defer src="/scripts/media-facades-20261204.js"></script></body>');
 const portfolioCards=(route,l,existingHtml)=> (portfolioRoutes[route]||[]).filter(id=>!existingSourceIds(existingHtml).has(id)).map(id=>{
  const v=portfolioIndex.get(id);assert.ok(v,id);
  const cap=v.captions[locales.indexOf(l)];
  return playableFilm('<a data-portfolio-video-id="'+id+'" href="'+escape(v.url)+'" target="_blank" rel="noopener noreferrer"><span class="film-poster"><img src="'+escape(v.poster)+'" width="480" height="360" loading="lazy" decoding="async" alt="'+escape(cap)+'"><b aria-hidden="true">▶</b></span><span class="film-caption">'+escape(cap)+'<small>YouTube · '+escape(filmCopy[l][2])+'</small></span></a>',id,cap,l);
 }).join('');
 const topicNav=l=>'<div class="film-topics">'+topics.map(([key,title])=>'<a href="#films-'+key+'">'+escape(title[locales.indexOf(l)])+'</a>').join('')+'</div>';
 const filmStrip=(route,l,existingHtml='')=>{
   const copy=filmCopy[l], ids=filmRoutes[route].map(x=>'DMG-'+x);
   assert.equal(new Set(ids).size,ids.length);
   assert.ok(ids.length>=2);
   const card=id=>{
     const v=filmIndex.get(id);assert.ok(v,id);
     const cap=v.captions[locales.indexOf(l)];
     return playableFilm('<a data-route-archive-id="'+id+'" href="'+escape(v.url)+'" target="_blank" rel="noopener noreferrer"><span class="film-poster"><img src="'+escape(v.poster)+'" width="480" height="360" loading="lazy" decoding="async" alt="'+escape(cap)+'"><b aria-hidden="true">▶</b></span><span class="film-caption">'+escape(cap)+'<small>YouTube · '+escape(copy[2])+'</small>'+metricHtml(v.url,l)+'</span></a>',v.video,cap,l);
   };
   const cards=route?ids.map(card).join('')+portfolioCards(route,l,existingHtml):topics.map(([key,title,group])=>
     '<div class="film-group" id="films-'+key+'"><h4>'+escape(title[locales.indexOf(l)])+'</h4><div class="film-strip">'+group.map(id=>card('DMG-'+id)).join('')+'</div></div>'
   ).join('');
   return '<div class="seven-context-films" data-seven-context-films aria-label="'+escape(copy[0])+'"><h3>'+escape(copy[0])+'</h3><p>'+escape(copy[1])+'</p>'+(route?'<div class="film-strip">'+cards+'</div>':cards)+'</div>';
 };

 assert.equal(home.chapters.length,6);assert.equal(journey.chapters.length,7);
 for(const l of locales){
 const prefix=l==='he'?'/':'/'+l+'/', t=labels[l];
 const figure=(id,chapter,isHome,featured=false)=>{const r=map.get(id);assert.ok(r,id);const cap=r['caption_'+l],target=isHome?prefix+'journey/#chapter-'+chapter.id:r.source,ext=!isHome&&target.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
  return '<figure data-media-kind="'+escape(r.kind)+'" data-original-media-id="'+escape(id)+'"><a href="'+escape(target)+'"'+ext+'><img src="'+escape(r.src)+'" alt="'+escape(cap)+'" width="'+r.width+'" height="'+r.height+'" loading="'+(featured?'eager':'lazy')+'" decoding="async"></a><figcaption><strong>'+escape(isHome?chapter['label_'+l]:cap)+'</strong><span class="chapter-credit" dir="auto">'+escape(isHome?cap:r.credit+(r.date?' · '+r.date:''))+'</span>'+metricHtml(r.source,l)+'<a href="'+escape(target)+'"'+ext+'>'+escape(isHome?t[3]:t[2])+' ↗</a></figcaption></figure>';
 };
 for(const isHome of [true,false]){
  const file=path.join(out,l==='he'?'':l,isHome?'':'journey','index.html');let h=await fs.readFile(file,'utf8');
  const moreLabel={he:'עוד רגעים מהארכיון',en:'More moments from the archive',ru:'Другие моменты из архива',ar:'لحظات أخرى من الأرشيف'}[l];
  const homeLeads=['roots','legacy-community-event','police-photo','legacy-starton-working-portrait','podcast','music-excel'];
  assert.equal(homeLeads.length,home.chapters.length);
  assert.ok(home.chapters.every((c,i)=>c.items.includes(homeLeads[i])));
  const homeExtra=home.chapters.flatMap((c,i)=>c.items.filter(id=>id!==homeLeads[i]).map(id=>figure(id,c,false)));
  const chapterWords={he:['הסיפור שלי','מקורות ועדויות','המשך המסע','תקופות היצירה, StartOn ו־7YA חופפות. המדיה יכולה לכלול עדויות מאוחרות על התקופה; תאריך צילום לא ידוע אינו מוצג כתאריך האירוע.'],en:['My story','Sources and testimony','The next chapter','The creative, StartOn and 7YA periods overlap. Media may include later testimony about the period; unknown capture dates are not treated as event dates.'],ru:['Моя история','Источники и свидетельства','Продолжение пути','Периоды творчества, StartOn и 7YA пересекаются. Материалы могут содержать более поздние свидетельства; неизвестная дата съёмки не считается датой события.'],ar:['قصتي','المصادر والشهادات','متابعة الرحلة','تتداخل فترات الإبداع وStartOn و7YA. قد تتضمن الوسائط شهادات لاحقة عن الفترة؛ ولا يُعامل تاريخ تصوير مجهول على أنه تاريخ الحدث.']};
 const chapterNarrative=(c,locale,i)=>{
   const words=chapterWords[locale];
   assert.ok(/^#[0-9a-f]{6}$/i.test(c.accent));
   assert.ok(c.narrative[locale]&&c.transition[locale]&&c.sources.length);
   const links=c.sources.map(r=>{
     assert.ok(r.url.startsWith('https://')||r.url.startsWith('/'));
     const target=r.url==='/research/'?prefix+'research/':r.url;
     return '<li><a href="'+escape(target)+'"'+(target.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':'')+'>'+escape(r.label[locale])+'</a></li>';
   }).join('');
   const next=journey.chapters[i+1];
   return '<div class="chapter-narrative" style="--chapter-accent:'+c.accent+'"><span class="chapter-period" dir="ltr">'+escape(c.years)+'</span><h4>'+escape(words[0])+'</h4><p>'+escape(c.narrative[locale])+'</p><details class="chapter-evidence"><summary>'+escape(words[1])+'</summary><ul>'+links+'</ul></details><p class="chapter-transition">'+escape(c.transition[locale])+'</p>'+(next?'<a class="chapter-next" href="#chapter-'+escape(next.id)+'">'+escape(words[2]+' · '+next['label_'+locale])+' →</a>':'<a class="chapter-next" href="'+prefix+'research/">'+escape(words[2])+' →</a>')+'</div>';
 };
 const chapterNav='<nav class="chronological-chapter-nav" aria-label="'+escape(t[0])+'">'+journey.chapters.map((c,i)=>'<a href="#chapter-'+escape(c.id)+'"><span dir="ltr">'+escape(String(i+1).padStart(2,'0')+' / '+c.years)+'</span>'+escape(c['label_'+l])+'</a>').join('')+'</nav><p class="chapter-period-note">'+escape(chapterWords[l][3])+'</p>';
 const chronologyCss='<style data-chronological-chapters>.original-chapter-index[data-journey-chapters] .chronological-chapter-nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.5rem;margin-block:1rem}.chronological-chapter-nav a{display:flex!important;flex-direction:column;align-items:flex-start!important;justify-content:center;gap:.2rem;padding:.7rem;border:1px solid #87928e;text-decoration:none;min-height:70px}.chronological-chapter-nav span{font-size:.8rem;color:#d1c3aa}.chapter-period-note{font-size:.9rem;max-width:75ch;color:#c5cec8!important}.original-chapter-index[data-journey-chapters] .chapter-row{padding-block:clamp(2rem,5vw,4rem)}.chapter-narrative{position:relative;max-width:76ch;margin:1.25rem auto 0;padding:clamp(1rem,3vw,2rem);border-inline-start:4px solid var(--chapter-accent);background:#191e20;color:#f4efdf}.chapter-period{display:block;font-size:.9rem;letter-spacing:.1em;color:var(--chapter-accent);font-weight:700}.chapter-narrative h4{font-size:clamp(1.4rem,3vw,2.1rem);margin:.4rem 0;color:#f4efdf}.chapter-narrative p{font-size:clamp(1.04rem,1.5vw,1.2rem);line-height:1.8;color:#f4efdf!important}.chapter-narrative .chapter-evidence{border-block:1px solid #596461;padding:.65rem 0}.chapter-evidence summary{cursor:pointer;min-height:44px;padding:.55rem 0;color:var(--chapter-accent);font-weight:700}.chapter-evidence ul{padding-inline-start:1.2rem;margin:0}.chapter-narrative .chapter-transition{color:#c5cec8!important;margin-top:1.1rem}.chapter-narrative .chapter-next{border:1px solid var(--chapter-accent);padding:.55rem .9rem;text-decoration:none}.chapter-legacy-anchor{display:block;scroll-margin-block-start:6rem}.chronological-chapter-nav a:focus-visible,.chapter-evidence summary:focus-visible,.chapter-next:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}</style>';
 const rows=isHome?'<div class="chapter-grid chapter-leads">'+home.chapters.map((c,i)=>figure(homeLeads[i],c,true,i===0)).join('')+'</div>'+(homeExtra.length?'<details class="chapter-more"><summary>'+escape(moreLabel)+' ('+homeExtra.length+')</summary><div class="chapter-grid">'+homeExtra.join('')+'</div></details>':''):journey.chapters.map((c,i)=>'<div class="chapter-row" id="chapter-'+c.id+'"><h3>'+escape(String(i+1).padStart(2,'0')+' · '+c['label_'+l])+'</h3>'+(c.aliases||[]).map(id=>'<span id="chapter-'+escape(id)+'" class="chapter-legacy-anchor"></span>').join('')+(c.items.length?'<div class="chapter-grid">'+c.items.slice(0,3).map(id=>figure(id,c,false)).join('')+'</div>'+(c.items.length>3?'<details class="chapter-more"><summary>'+escape(moreLabel)+' ('+(c.items.length-3)+')</summary><div class="chapter-grid">'+c.items.slice(3).map(id=>figure(id,c,false)).join('')+'</div></details>':''):'<p class="chapter-gap">'+escape(t[4])+'</p>'+(c.id==='service'?serviceSourceRail(l,false):''))+chapterNarrative(c,l,i)+'</div>').join('');
  const block='<section class="original-chapter-index" id="original-chapters" '+(isHome?'data-home-chapters':'data-journey-chapters')+' aria-labelledby="original-chapters-title"><header><h2 id="original-chapters-title">'+escape(t[0])+'</h2><p>'+escape(t[1])+'</p></header>'+(isHome?topicNav(l)+filmStrip('',l)+serviceSourceRail(l,true)+rows:chapterNav+rows+filmStrip('journey',l,h))+'</section>';
  assert.ok(h.includes('</main>')&&h.includes('</head>'));
  assert.ok(!h.includes('id="original-chapters"'));
  // Place the originals directly after the existing hero, without cutting nested sections.
  const start=h.search(isHome?/<section\b[^>]*\bid="home"[^>]*>/i:/<section\b[^>]*\bclass="shell hero"[^>]*>/i);
  let boundary=-1;
  if(start>=0){let depth=0;const tags=/<\/?section\b[^>]*>/gi;tags.lastIndex=start;let m;while((m=tags.exec(h))){depth+=m[0].startsWith('</')?-1:1;if(depth===0){boundary=tags.lastIndex;break;}}}
  if(boundary<0){const main=h.match(/<main\b[^>]*>/i);assert.ok(main,'main opening');boundary=main.index+main[0].length;}
  const frontIds=['studio-portrait','police-photo','return-interview','starton-video'];
  const front='<div class="seven-album-opening" data-seven-album-opening aria-label="'+escape(t[0])+'">'+frontIds.map(id=>{const r=map.get(id);assert.ok(r,id);return '<a href="#original-chapters"><img src="'+escape(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+escape(r['caption_'+l])+'" loading="eager" decoding="async"><span>'+escape(r['caption_'+l])+'</span></a>';}).join('')+'</div>';
  const frontCss='<style data-seven-album-opening-css>.seven-album-opening{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:min(100%,82rem);margin:0 auto;background:#131817;box-sizing:border-box;padding:4px}.seven-album-opening>a{position:relative;min-width:0;display:block!important;overflow:hidden;color:#fff!important;isolation:isolate}.seven-album-opening img{display:block!important;width:100%!important;height:clamp(112px,20vw,290px)!important;object-fit:cover!important;object-position:center;opacity:1!important;filter:none!important}.seven-album-opening span{display:block;position:absolute;inset-inline:0;bottom:0;padding:.45rem;background:linear-gradient(transparent,rgba(0,0,0,.94));color:#fff;font-size:clamp(.72rem,1.4vw,1rem);line-height:1.25;text-shadow:0 1px 3px #000}.seven-album-opening a:focus-visible{outline:3px solid #f1cb81;outline-offset:-3px}@media(max-width:700px){.seven-album-opening{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-album-opening img{height:clamp(100px,30vw,190px)!important}}</style>';
  // Keep a single personal opening: the canonical hero already contains the portrait, film and recognition sources.
  // The four original album scenes remain available in the journey and the chapter index.
  if(isHome){
   assert.ok(h.includes('data-human-recognition'),'Canonical homepage recognition must remain');
   h=(h.slice(0,boundary)+block+h.slice(boundary)).replace('</head>',css+filmCss+serviceSourceCss+matteArchiveCss+'</head>');
  }else{
   h=(h.slice(0,boundary)+block+h.slice(boundary)).replace(/<main\b[^>]*>/i,m=>m+front).replace('</head>',css+frontCss+filmCss+serviceSourceCss+matteArchiveCss+chronologyCss+'</head>');
  }
  await fs.writeFile(file,ensureFilmRuntime(h),'utf8');
 }
 const routeMap={"museum":["gallery","return-interview","roots","police-photo","starton-video","music-bizzi","studio-portrait","channel13-interview","yt-hkz2hKD3RnE","yt-cRdXv2txHwA","yt-s8aZjA0Kc2o","yt-hMe1S0F_9EA","yt-3u9j0U6ugf0","yt-hisArYLNszw","yt-iTIibRHEEDo","yt-qj6HcVSw8_Q","yt-sJhjAUaNF20","yt-nEowNMk5IDc","yt-3_op69h6fbE","police-voice","music-supa","starton-president-hall","starton-president-meeting","starton-team-garden","starton-founders-portrait","starton-explainer-cover","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3","meta-vis-00168","meta-vis-00319","meta-vis-00645","meta-vis-00650","meta-vis-00651","meta-vis-00652","meta-vis-00657","meta-vis-00659","legacy-studio-behind-scenes","legacy-lecture-presentation","legacy-creative-collaboration","legacy-radio-studio-conversation","legacy-dfine-studio-conversation","legacy-service-portrait","legacy-starton-working-portrait","legacy-starton-discussion","legacy-community-event","legacy-holon-newspaper-cover","legacy-group-meeting","legacy-public-reception","legacy-public-meeting","legacy-public-group-portrait","portfolio-R_zfXdJ5URU","portfolio-s6aTBikwhKk","portfolio-3XxoBtSL2pg","portfolio-5SFPoRsI7U8","portfolio-2Dk1J4y-CXs"],"igor-vepretski":["feature","studio-portrait","first-person-recording","police-photo","return-interview","roots","police-voice","starton-president-hall","starton-president-meeting","starton-team-garden","starton-founders-portrait","starton-explainer-cover","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3","meta-vis-00168","meta-vis-00651","meta-vis-00659","legacy-studio-behind-scenes","legacy-lecture-presentation","legacy-creative-collaboration","legacy-radio-studio-conversation","legacy-dfine-studio-conversation","legacy-service-portrait","legacy-starton-working-portrait","legacy-starton-discussion","legacy-community-event","legacy-holon-newspaper-cover","legacy-group-meeting","legacy-public-reception","legacy-public-meeting","legacy-public-group-portrait"],"starton":["feature","starton-video","return-interview","starton","neighborhood","yt-hkz2hKD3RnE","yt-cRdXv2txHwA","yt-s8aZjA0Kc2o","yt-hMe1S0F_9EA","yt-3u9j0U6ugf0","starton-president-hall","starton-president-meeting","starton-team-garden","starton-founders-portrait","starton-explainer-cover","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3","meta-vis-00657","legacy-starton-working-portrait","legacy-starton-discussion","legacy-community-event","legacy-holon-newspaper-cover","portfolio-R_zfXdJ5URU","portfolio-s6aTBikwhKk"],"speaker":["feature","podcast","channel13-interview","radio","interview-nx","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3","legacy-studio-behind-scenes","legacy-lecture-presentation","legacy-creative-collaboration","legacy-radio-studio-conversation","legacy-dfine-studio-conversation"],"media":["gallery","music-excel","channel13-interview","podcast","radio","music-bizzi","vibe","yt-iTIibRHEEDo","yt-qj6HcVSw8_Q","yt-sJhjAUaNF20","yt-nEowNMk5IDc","yt-3_op69h6fbE","music-supa","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3","meta-vis-00168","meta-vis-00319","meta-vis-00645","meta-vis-00650","meta-vis-00651","meta-vis-00652","meta-vis-00657","meta-vis-00659","legacy-studio-behind-scenes","legacy-lecture-presentation","legacy-creative-collaboration","legacy-radio-studio-conversation","legacy-dfine-studio-conversation","legacy-group-meeting","legacy-public-reception","legacy-public-meeting","legacy-public-group-portrait","legacy-community-event","legacy-holon-newspaper-cover","portfolio-2Dk1J4y-CXs","portfolio-3XxoBtSL2pg","portfolio-R_zfXdJ5URU"],"library":["gallery","yt-nEowNMk5IDc","roots","interview-nx","research-conversation","first-person-recording","channel13-interview","radio","yt-hkz2hKD3RnE","yt-cRdXv2txHwA","yt-s8aZjA0Kc2o","yt-hMe1S0F_9EA","yt-3u9j0U6ugf0","yt-hisArYLNszw","yt-iTIibRHEEDo","yt-qj6HcVSw8_Q","yt-sJhjAUaNF20","yt-3_op69h6fbE","starton-president-hall","starton-president-meeting","starton-team-garden","starton-founders-portrait","starton-explainer-cover","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3","meta-vis-00168","meta-vis-00319","meta-vis-00645","meta-vis-00650","meta-vis-00651","meta-vis-00652","meta-vis-00657","meta-vis-00659","legacy-studio-behind-scenes","legacy-lecture-presentation","legacy-creative-collaboration","legacy-radio-studio-conversation","legacy-dfine-studio-conversation","legacy-service-portrait","legacy-starton-working-portrait","legacy-starton-discussion","legacy-community-event","legacy-holon-newspaper-cover","legacy-group-meeting","legacy-public-reception","legacy-public-meeting","legacy-public-group-portrait"],"history":["feature","roots","first-person-recording","police-photo","neighborhood","yt-hisArYLNszw","police-voice","legacy-studio-behind-scenes","legacy-lecture-presentation","legacy-creative-collaboration","legacy-radio-studio-conversation","legacy-dfine-studio-conversation","legacy-service-portrait","legacy-starton-working-portrait","legacy-starton-discussion","legacy-community-event","legacy-holon-newspaper-cover","legacy-group-meeting","legacy-public-reception","legacy-public-meeting","legacy-public-group-portrait"],"influence":["gallery","channel13-interview","radio","return-interview","music-bizzi","vibe","yt-sJhjAUaNF20","meta-vis-00168","meta-vis-00319","meta-vis-00645","meta-vis-00650","meta-vis-00651","meta-vis-00652","meta-vis-00657","meta-vis-00659","legacy-group-meeting","legacy-public-reception","legacy-public-meeting","legacy-public-group-portrait","legacy-community-event","legacy-holon-newspaper-cover"],"evidence":["evidence","police-cert","police-photo","legacy-service-portrait"],"ledger":["evidence","police-photo","police-cert"],"research":["feature","research-conversation","podcast","yt-hkz2hKD3RnE","portfolio-3XxoBtSL2pg","yt-hisArYLNszw","legacy-lecture-presentation"],"articles":["gallery","interview-nx","channel13-interview","radio","starton-tv-cover-1","starton-tv-cover-2","starton-tv-cover-3"],"go":["gallery","yt-sJhjAUaNF20","studio-portrait","starton-video","music-bizzi","channel13-interview"],"entity":["feature","first-person-recording","studio-portrait"],"7ya":["feature","music-bizzi","first-person-recording","studio-portrait","music-supa"],"talk":["feature","radio","podcast","channel13-interview","first-person-recording"]};
 assert.equal(new Set(Object.values(routeMap).map(([,lead])=>lead)).size,Object.keys(routeMap).length,'Each digital world needs a distinct original opening');
 // Utility routes use contextual examples after their primary task, not new front-page claims.
 const utilityRoutes={"music":["gallery","music-excel","music-bizzi","music-supa","legacy-creative-collaboration"],"create":["feature","vibe","yt-qj6HcVSw8_Q","music-bizzi","yt-iTIibRHEEDo","portfolio-2Dk1J4y-CXs","meta-vis-00652","music-excel"],"radar":["gallery","yt-3u9j0U6ugf0","starton-video","yt-s8aZjA0Kc2o"],"ai":["gallery","yt-hkz2hKD3RnE","research-conversation","podcast"],"response-ai":["gallery","channel13-interview","radio","return-interview"],"verify":["evidence","police-cert","police-photo","police-voice"],"chat":["gallery","first-person-recording","studio-portrait","roots"],"contact":["gallery","studio-portrait","interview-nx","yt-iTIibRHEEDo"],"control":["gallery","first-person-recording","starton-video","research-conversation"],"delta-audit":["gallery","neighborhood","yt-cRdXv2txHwA","starton"]};
 Object.assign(routeMap,utilityRoutes);
 assert.deepEqual(Object.keys(routeMap).sort(),canonicalRoutes.filter(r=>r&&r!=='journey').sort(),'Every canonical world has original media');
 assert.ok(Object.values(routeMap).every(([, ...ids])=>ids.length>=2&&new Set(ids).size===ids.length),'Each world needs multiple distinct sources');
 const routeLabels={"he":["מהארכיון המקורי","למקור","צילום או תצוגה מקדימה של ההקלטה","תיעוד ומקורות"],"en":["From the original archive","Original source","Photograph or recording preview","Records and sources"],"ru":["Из оригинального архива","Первоисточник","Фотография или кадр записи","Документы и источники"],"ar":["من الأرشيف الأصلي","المصدر الأصلي","صورة أو معاينة التسجيل","الوثائق والمصادر"]};
 const routeCss="<style data-seven-route-editorial-css>.seven-route-editorial{width:min(calc(100% - 1.5rem),78rem);margin:1.25rem auto 2rem;padding:clamp(.6rem,2vw,1.5rem);box-sizing:border-box;background:#131817;color:#f4efdf;overflow:hidden}.seven-route-editorial h2{color:#f4efdf!important;font-size:clamp(1.45rem,3vw,2.5rem);line-height:1.12;margin:.2rem 0 1rem}.seven-route-editorial .route-scenes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.5rem,1.5vw,1.25rem);align-items:start}.seven-route-editorial[data-layout=feature] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-route-editorial[data-layout=feature] figure:first-child{grid-column:1/-1}.seven-route-editorial[data-layout=feature] figure:first-child img{max-height:clamp(220px,40vw,460px);object-fit:contain}.seven-route-editorial figure{margin:0;min-width:0}.seven-route-editorial figure>a{display:block;position:relative;color:#f4efdf!important;text-decoration:none}.seven-route-editorial img{width:100%!important;display:block;aspect-ratio:4/3;height:auto;object-fit:contain;max-height:330px;background:#202825;opacity:1!important;filter:none!important}.seven-route-editorial figcaption{padding:.55rem 0 1rem;color:#f4efdf!important;font-size:clamp(.85rem,1.4vw,1.15rem);line-height:1.35}.seven-route-editorial figcaption small{display:block;color:#c5cec8!important;font-size:.75rem;margin:.3rem 0}.seven-route-editorial[data-layout=evidence] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-route-editorial[data-layout=evidence] img{object-fit:contain;aspect-ratio:auto;max-height:420px}.seven-route-editorial a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}@media(max-width:600px){.seven-route-editorial .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-route-editorial[data-layout=feature] .route-scenes,.seven-route-editorial[data-layout=evidence] .route-scenes{grid-template-columns:minmax(0,1fr)}.seven-route-editorial[data-layout=gallery] figure:first-child{grid-column:1/-1}}</style>";
 const worldCss='<style data-seven-world-css>'+ "\n/* Each digital world has its own editorial rhythm; original media and source links stay intact. */\n.seven-route-editorial[data-world]{--world-accent:#f1cb81;--world-bg:#131817;background:var(--world-bg);border-block-start:3px solid var(--world-accent);padding:clamp(1rem,3.5vw,2.75rem);margin-block:clamp(.75rem,3vw,2rem);width:min(calc(100% - 1rem),82rem)}\n.seven-route-editorial[data-world] h2{font-size:clamp(1.75rem,4vw,3.75rem);max-inline-size:25ch;letter-spacing:-.025em;margin-block:0 1.5rem;text-wrap:balance}\n.seven-route-editorial[data-world] .route-scenes{gap:clamp(1rem,2vw,2rem)}\n.seven-route-editorial[data-world] figure{min-width:0}\n.seven-route-editorial[data-world] figure>a{border-block-end:1px solid color-mix(in srgb,var(--world-accent),transparent 65%);padding-block-end:.45rem}\n.seven-route-editorial[data-world] figcaption{font-size:clamp(.95rem,1.4vw,1.2rem);overflow-wrap:anywhere}\n.seven-route-editorial[data-world] figcaption small:last-child{color:var(--world-accent)!important}\n.seven-route-editorial[data-world] img{background:color-mix(in srgb,var(--world-bg),white 6%);height:auto!important;object-fit:contain!important}\n.seven-route-editorial[data-world=\"museum\"]{--world-bg:#1c1915;--world-accent:#e9c99d}\n.seven-route-editorial[data-world=\"igor-vepretski\"]{--world-bg:#1a1d22;--world-accent:#f2d0ad}\n.seven-route-editorial[data-world=\"starton\"]{--world-bg:#132321;--world-accent:#a9e0bd}\n.seven-route-editorial[data-world=\"speaker\"]{--world-bg:#211a22;--world-accent:#e8b9d8}\n.seven-route-editorial[data-world=\"media\"]{--world-bg:#14151c;--world-accent:#bed0ff}\n.seven-route-editorial[data-world=\"library\"]{--world-bg:#1e211a;--world-accent:#dce0ac}\n.seven-route-editorial[data-world=\"history\"]{--world-bg:#241c16;--world-accent:#eec2a0}\n.seven-route-editorial[data-world=\"influence\"]{--world-bg:#172129;--world-accent:#a9dfed}\n.seven-route-editorial[data-world=\"evidence\"]{--world-bg:#191e24;--world-accent:#cbd9e8}\n.seven-route-editorial[data-world=\"ledger\"]{--world-bg:#192321;--world-accent:#bad8ce}\n.seven-route-editorial[data-world=\"research\"]{--world-bg:#1c1b2a;--world-accent:#cdc7ff}\n.seven-route-editorial[data-world=\"articles\"]{--world-bg:#241e1b;--world-accent:#f2c6ab}\n.seven-route-editorial[data-world=\"go\"]{--world-bg:#152020;--world-accent:#c2eadf}\n.seven-route-editorial[data-world=\"entity\"]{--world-bg:#24201b;--world-accent:#e9d3aa}\n.seven-route-editorial[data-world=\"7ya\"]{--world-bg:#161c19;--world-accent:#f1cb81}\n.seven-route-editorial[data-world=\"talk\"]{--world-bg:#1c1d29;--world-accent:#d9c7ff}\n@media(min-width:701px){\n.seven-route-editorial[data-world=\"museum\"] .route-scenes{grid-template-columns:repeat(12,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"museum\"] figure{grid-column:span 4}\n.seven-route-editorial[data-world=\"museum\"] figure:nth-child(6n+1){grid-column:span 8}\n.seven-route-editorial[data-world=\"igor-vepretski\"] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"igor-vepretski\"] figure:first-child{grid-column:1/-1}\n.seven-route-editorial[data-world=\"igor-vepretski\"] figure:first-child>a{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.65fr);align-items:center;gap:2rem}\n.seven-route-editorial[data-world=\"starton\"] .route-scenes{grid-template-columns:repeat(6,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"starton\"] figure{grid-column:span 2}\n.seven-route-editorial[data-world=\"starton\"] figure:nth-child(-n+2){grid-column:span 3}\n.seven-route-editorial[data-world=\"speaker\"] .route-scenes,.seven-route-editorial[data-world=\"talk\"] .route-scenes,.seven-route-editorial[data-world=\"articles\"] .route-scenes{grid-template-columns:minmax(0,1fr)}\n.seven-route-editorial:is([data-world=\"speaker\"],[data-world=\"talk\"],[data-world=\"articles\"]) figure>a{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:center;gap:1.5rem}\n.seven-route-editorial[data-world=\"media\"] .route-scenes{grid-template-columns:repeat(4,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"media\"] figure:first-child{grid-column:span 2;grid-row:span 2}\n.seven-route-editorial[data-world=\"media\"] figure:first-child img{max-height:none;aspect-ratio:4/3}\n.seven-route-editorial[data-world=\"library\"] .route-scenes{grid-template-columns:repeat(4,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"history\"] .route-scenes{grid-template-columns:minmax(0,1fr);border-inline-start:2px solid var(--world-accent);padding-inline-start:2rem}\n.seven-route-editorial[data-world=\"history\"] figure>a{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:2rem;align-items:center}\n.seven-route-editorial[data-world=\"influence\"] .route-scenes{grid-template-columns:repeat(3,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"influence\"] figure:first-child{grid-column:span 2}\n.seven-route-editorial[data-world=\"evidence\"] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"evidence\"] figure:first-child{grid-column:1/-1}\n.seven-route-editorial[data-world=\"ledger\"] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"ledger\"] figure:last-child{grid-column:1/-1}\n.seven-route-editorial[data-world=\"research\"] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"research\"] figure:first-child{grid-column:1/-1}\n.seven-route-editorial[data-world=\"research\"] figure:first-child>a{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:center;gap:2rem}\n.seven-route-editorial[data-world=\"go\"] .route-scenes{grid-template-columns:repeat(3,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"go\"] figure:first-child{grid-column:auto}\n.seven-route-editorial[data-world=\"entity\"] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"entity\"] figure:first-child{grid-column:auto}\n.seven-route-editorial[data-world=\"7ya\"] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}\n.seven-route-editorial[data-world=\"7ya\"] figure:first-child{grid-column:1/-1}\n}\n@media(max-width:700px){\n.seven-route-editorial[data-world]{width:100%;padding:1rem;margin-block:1rem}\n.seven-route-editorial[data-world] .route-scenes{grid-template-columns:minmax(0,1fr)!important}\n.seven-route-editorial[data-world] figure{grid-column:1/-1!important}\n.seven-route-editorial[data-world] figure>a{display:block}\n.seven-route-editorial[data-world] img{max-height:26rem;aspect-ratio:auto!important}\n}\n@media(prefers-reduced-motion:no-preference){\n.seven-route-editorial[data-world] figure>a{transition:background-color .18s ease}\n.seven-route-editorial[data-world] figure>a:hover{background:color-mix(in srgb,var(--world-bg),white 5%)}\n}\n"+'</style>';
 const routeTitles={"museum":["החיים שלי דרך מה שנשאר מתועד","My life through the surviving record","Моя жизнь в сохранившихся материалах","حياتي عبر ما بقي موثقًا"],"igor-vepretski":["להכיר אותי דרך הרגעים עצמם","Meet me through the moments","Знакомство со мной через моменты жизни","تعرّف إليّ من خلال اللحظات"],"starton":["מהשכונה אל StartOn — הדרך בתיעוד המקורי","From the neighborhood to StartOn — original records","От района к StartOn — в первоисточниках","من الحي إلى StartOn — التوثيق الأصلي"],"speaker":["הקול שלי בשיחות ובבמות","My voice in conversations and on stage","Мой голос в беседах и на сцене","صوتي في الحوارات وعلى المنصات"],"media":["הסרטים, הראיונות והיצירה שלי","My films, interviews and creative work","Мои фильмы, интервью и творчество","أفلامي ومقابلاتي وأعمالي الإبداعية"],"library":["לפתוח את הספרייה דרך רגעים אמיתיים","Open the library through real moments","Библиотека через реальные моменты","افتح المكتبة من خلال لحظات حقيقية"],"history":["תחנות בזמן — מתוך התיעוד המקורי","Milestones through the original record","Вехи времени в первоисточниках","محطات زمنية من التوثيق الأصلي"],"influence":["המקומות שבהם הסיפור שלי הגיע לקהל","Where my story reached an audience","Где моя история нашла аудиторию","حيث وصلت قصتي إلى الجمهور"],"evidence":["המקורות שמאחורי הסיפור","The sources behind the story","Источники, стоящие за историей","المصادر وراء القصة"],"ledger":["מסמכים ותצלומים — לקרוא את המקור","Documents and photographs — read the source","Документы и фотографии — читать источник","وثائق وصور — اقرأ المصدر"],"research":["השיחות שקדמו לשאלות המחקר","Conversations behind the research questions","Беседы, стоящие за исследовательскими вопросами","الحوارات وراء أسئلة البحث"],"articles":["הסיפור כפי שסופר בראיונות","The story as told in interviews","История, рассказанная в интервью","القصة كما رُويت في المقابلات"],"go":["שלוש דרכים לפגוש אותי","Three ways to meet me","Три способа познакомиться со мной","ثلاث طرق للتعرّف إليّ"],"entity":["האדם שמאחורי הזהות הדיגיטלית","The person behind the digital identity","Человек за цифровой идентичностью","الإنسان وراء الهوية الرقمية"],"7ya":["האדם והיצירה שמאחורי 7YA","The person and work behind 7YA","Человек и творчество за 7YA","الإنسان والإبداع وراء 7YA"],"talk":["לפני שנדבר — הקול שלי במקור","Before we talk — hear my original voice","Прежде чем говорить — мой голос в оригинале","قبل أن نتحدث — صوتي في المصدر الأصلي"]};
 Object.assign(routeTitles,{"music":["מתוך האולפן והארכיון המקורי","From the studio and original archive","Из студии и оригинального архива","من الاستوديو والأرشيف الأصلي"],"create":["יצירה בפועל — מתוך הפרסומים שלי","Creation in practice — my original releases","Творчество на практике — мои публикации","الإبداع في الواقع — منشوراتي الأصلية"],"radar":["StartOn במקור — מהרעיון לתיעוד","StartOn in the original record — from idea to documentation","StartOn в первоисточниках — от идеи к документированию","StartOn في المصادر الأصلية — من الفكرة إلى التوثيق"],"ai":["האדם, הטכנולוגיה והחינוך — שיחות מקור","People, technology and education — original conversations","Человек, технологии и образование — оригинальные беседы","الإنسان والتكنولوجيا والتعليم — حوارات أصلية"],"response-ai":["פרסומים שאפשר לפתוח ולשמוע בעצמם","Publications you can open and hear for yourself","Публикации, которые можно открыть и услышать","منشورات يمكنك فتحها والاستماع إليها"],"verify":["דוגמאות למקורות מסוגים שונים","Examples of different kinds of sources","Примеры разных видов источников","أمثلة على أنواع مختلفة من المصادر"],"chat":["לפני השיחה עם העוזר — הקול האנושי במקור","Before chatting with the assistant — the original human voice","Перед беседой с помощником — голос человека в оригинале","قبل التحدث إلى المساعد — الصوت البشري الأصلي"],"contact":["לפני שמתחברים — להכיר את האדם","Before connecting — meet the person","Прежде чем связаться — познакомьтесь с человеком","قبل التواصل — تعرّف إلى الإنسان"],"control":["דוגמאות למדיה שהמערכת נועדה לשמור נגישה","Examples of media the system exists to keep accessible","Примеры материалов, доступ к которым поддерживает система","أمثلة على الوسائط التي يهدف النظام إلى إبقائها متاحة"],"delta-audit":["תיעוד הרעיון החברתי — לא הוכחת ביצוע","The social idea on record — not proof of completion","Социальная идея в записи — не доказательство выполнения","توثيق الفكرة الاجتماعية — لا إثبات للإنجاز"]});
 const [,sourceLabel]=routeLabels[l];
 assert.deepEqual(Object.keys(routeTitles).sort(),Object.keys(routeMap).sort());
 assert.ok(Object.values(routeTitles).every(row=>row.length===locales.length&&row.every(Boolean)));
 for(const [route,[layout,...ids]] of Object.entries(routeMap)){
  const file=path.join(out,l==='he'?'':l,route,'index.html');let h=await fs.readFile(file,'utf8');
  assert.ok(!h.includes('data-seven-route-editorial'));
  const scenes=ids.map(id=>{const r=map.get(id);assert.ok(r,id);const cap=r['caption_'+l];return '<figure data-route-media-id="'+escape(id)+'"><a href="'+escape(r.source)+'" rel="noopener noreferrer"><img src="'+escape(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+escape(cap)+'" loading="lazy" decoding="async"><figcaption>'+escape(cap)+'<small dir="auto">'+escape(r.credit)+'</small><small>'+escape(sourceLabel)+'</small></figcaption></a></figure>';});
  const moreRouteLabel={he:'עוד תיעוד מקורי',en:'More original records',ru:'Другие оригинальные материалы',ar:'المزيد من التوثيق الأصلي'}[l];
  const previewCount=layout==='evidence'?2:['museum','igor-vepretski','starton','speaker','media','library','history','influence','research'].includes(route)?12:route==='create'?8:4;
  const routePreview=scenes.slice(0,previewCount).join('');
  const routeMore=scenes.length>previewCount?'<details class="route-more"><summary>'+escape(moreRouteLabel)+' ('+(scenes.length-previewCount)+')</summary><div class="route-scenes route-scenes-expanded">'+scenes.slice(previewCount).join('')+'</div></details>':'';
  const section='<section class="seven-route-editorial" data-seven-route-editorial data-world="'+escape(route)+'" data-layout="'+layout+'" lang="'+l+'" dir="'+(['he','ar'].includes(l)?'rtl':'ltr')+'" aria-labelledby="route-editorial-title"><h2 id="route-editorial-title">'+escape(routeTitles[route][locales.indexOf(l)])+'</h2><div class="route-scenes route-scenes-preview">'+routePreview+'</div>'+routeMore+filmStrip(route,l,h)+'</section>';
  const main=h.match(/<main\b[^>]*>/i);assert.ok(main,route);let boundary=main.index+main[0].length;
  if(Object.hasOwn(utilityRoutes,route)){
    // Do not put a film wall ahead of a form, dashboard or conversation entry.
    const close=h.lastIndexOf('</main>');assert.ok(close>boundary,route+' main close');
    boundary=close;
  }else{
    // Place the route editorial gallery after the first hero/header section containing <h1>
    // so the page title and primary context always stay above the fold.
    const mainEnd=h.lastIndexOf('</main>');
    const mainInner=h.slice(boundary,mainEnd>boundary?mainEnd:h.length);
    const h1Idx=mainInner.search(/<h1\b/i);
    if(h1Idx>=0){
      const afterH1=mainInner.slice(h1Idx);
      const closeBlock=afterH1.search(/<\/(?:section|header)>/i);
      if(closeBlock>=0){
        const tagLen=afterH1.slice(closeBlock).match(/^<\/(?:section|header)>/i)[0].length;
        boundary=boundary+h1Idx+closeBlock+tagLen;
      }
    }
  }
  h=(h.slice(0,boundary)+section+h.slice(boundary)).replace('</head>',routeCss+worldCss+filmCss+matteArchiveCss+"<style data-seven-progressive-discovery>.seven-route-editorial .route-more{margin-block:1rem;border-block-start:1px solid var(--world-accent,#f1cb81)}.seven-route-editorial .route-more summary{min-height:48px;padding:.8rem .65rem;cursor:pointer;color:var(--world-accent,#f1cb81);font-weight:700;line-height:1.5}.seven-route-editorial .route-more summary:focus-visible{outline:3px solid currentColor;outline-offset:2px}.seven-route-editorial .route-more[open] summary{margin-block-end:1rem}@media(max-width:700px){.seven-route-editorial[data-world]:not([data-layout=evidence]) .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:.6rem}.seven-route-editorial[data-world]:not([data-layout=evidence]) .route-scenes figure{grid-column:auto!important;grid-row:auto!important}.seven-route-editorial[data-world]:not([data-layout=evidence]) .route-scenes-preview figure:first-child{grid-column:1/-1!important}.seven-route-editorial[data-world]:not([data-layout=evidence]) .route-scenes img{aspect-ratio:4/3!important;object-fit:contain!important;max-height:180px}.seven-route-editorial[data-world]:not([data-layout=evidence]) .route-scenes-preview figure:first-child img{max-height:280px}.seven-route-editorial .route-scenes figcaption{font-size:.88rem;line-height:1.35}.seven-route-editorial .route-scenes figure>a{padding-block-end:.25rem}}</style>"+'</head>');
  await fs.writeFile(file,ensureFilmRuntime(h),'utf8');
 }
 }
}
