import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const media=JSON.parse(read('data/public-media.json')).records;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cases=[
{key:'starton',media:'legacy-holon-newspaper-cover',urls:['https://holon.mynet.co.il/local_news/article/hjxqegkiq','https://commons.wikimedia.org/wiki/File:One_pager_starton_new.pdf','https://www.youtube.com/watch?v=R_zfXdJ5URU'],names:['mynet Holon','StartOn · One Pager','TV · HaOlam HaBoker']},
{key:'fraud',media:'portfolio-3XxoBtSL2pg',urls:['https://www.instagram.com/p/CoXykBwq3Zr/','https://www.youtube.com/watch?v=AE5hDzLM5XU','https://www.youtube.com/watch?v=3XxoBtSL2pg'],names:['Instagram','Channel 13','YouTube · interview']},
{key:'fatherhood',media:null,urls:['https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl','https://www.instagram.com/p/Co4HKRLoack/','https://www.hidabroot.org/article/1179015'],names:['Facebook · Statim','Instagram','Hidabroot']}
];
const labels={
he:{title:'חדר התחקיר',sub:'שלושה תיקי סיפור. פתחו את המקורות ובדקו בעצמכם.',note:'הקשרים הם תמטיים לפי הארכיון; אין כאן טענה מי פרסם ראשון או שמקור אחד גרם לאחר.',proof:'מפת מקורות',source:'פתח מקור',illustration:'אילוסטרציה של קשר בין מקורות',cases:[['מהשכונה ל־StartOn','כתבה מקומית, מסמך המיזם וראיון טלוויזיה.'],['הונאות קשישים','פרסום ברשת ושני ראיונות בנושא.'],['אבהות והד ציבורי','פרסום בעמוד חיצוני, פוסט באינסטגרם וכתבה.']]},
en:{title:'The investigation room',sub:'Three story files. Open the sources and inspect the evidence yourself.',note:'Connections are thematic archive groupings, not proof of publication order or causality.',proof:'Source map',source:'Open source',illustration:'Illustration of source relationships',cases:[['From the neighborhood to StartOn','Local press, the project document and a TV interview.'],['Fraud against older people','A social publication and two interviews on the subject.'],['Fatherhood and public response','An external publisher, an Instagram post and an article.']]},
ru:{title:'Комната расследования',sub:'Три досье. Откройте источники и изучите их самостоятельно.',note:'Связи тематические, а не доказательство порядка публикаций или причинности.',proof:'Карта источников',source:'Открыть источник',illustration:'Иллюстрация связей между источниками',cases:[['От района к StartOn','Местная пресса, документ проекта и телеинтервью.'],['Мошенничество против пожилых','Публикация в соцсети и два интервью по теме.'],['Отцовство и общественный отклик','Внешний издатель, публикация в Instagram и статья.']]},
ar:{title:'غرفة التحقيق',sub:'ثلاثة ملفات قصصية. افتح المصادر وتحقق منها بنفسك.',note:'الروابط موضوعية وفق الأرشيف، ولا تثبت ترتيب النشر أو العلاقة السببية.',proof:'خريطة المصادر',source:'افتح المصدر',illustration:'رسم توضيحي للعلاقات بين المصادر',cases:[['من الحي إلى StartOn','صحافة محلية ووثيقة المشروع ومقابلة تلفزيونية.'],['الاحتيال على كبار السن','منشور اجتماعي ومقابلتان حول الموضوع.'],['الأبوة والصدى العام','ناشر خارجي ومنشور في إنستغرام ومقال.']]}
};
const home=read('index.html');
for(const c of cases)for(const url of c.urls)assert(home.includes(url)||media.some(m=>m.source===url),'unproven URL '+url);
for(const [lang,t] of Object.entries(labels)){
 const file=(lang==='he'?'':lang+'/')+'influence/index.html';
 let html=read(file);
 assert(html.includes('id="digital-corkboard"'));
 const dossier='<section class="dc-investigation" id="dc-investigation" aria-labelledby="dc-investigation-title"><header><p class="dc-kicker">7YA / SOURCE DOSSIERS / 01–03</p><h3 id="dc-investigation-title">'+E(t.title)+'</h3><p>'+E(t.sub)+'</p></header><div class="dc-case-grid">'+cases.map((c,i)=>{
 const r=media.find(m=>m.id===c.media); if(r)assert(fs.existsSync(r.src.slice(1)));
 const visual=r?'<a href="'+E(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+E(r.src)+'" alt="'+E(r['caption_'+lang])+'" width="'+r.width+'" height="'+r.height+'" loading="lazy" decoding="async"></a>':'<div class="dc-case-art" role="img" aria-label="'+E(t.illustration)+'"><svg viewBox="0 0 220 110" aria-hidden="true"><path d="M38 30L110 55L182 82M38 82L110 55L182 30" fill="none" stroke="#8de1d5" stroke-dasharray="3 5"/><g fill="#172a2c" stroke="#ffca85" stroke-width="2"><rect x="14" y="15" width="48" height="30" rx="3"/><rect x="14" y="67" width="48" height="30" rx="3"/><rect x="158" y="15" width="48" height="30" rx="3"/><rect x="158" y="67" width="48" height="30" rx="3"/><circle cx="110" cy="55" r="16"/></g><path d="M103 55l5 5 10-11" stroke="#ffca85" fill="none" stroke-width="2"/></svg><span>'+E(t.illustration)+'</span></div>';
 return '<article class="dc-case" data-case="'+c.key+'"><div class="dc-case-id"><span>CASE / 0'+(i+1)+'</span><span>03 SOURCES</span></div><div class="dc-case-visual">'+visual+'</div><h4>'+E(t.cases[i][0])+'</h4><p>'+E(t.cases[i][1])+'</p><ol class="dc-source-trail" aria-label="'+E(t.proof)+'">'+c.urls.map((url,j)=>'<li><a href="'+E(url)+'" target="_blank" rel="noopener noreferrer"><span class="dc-source-number" aria-hidden="true">0'+(j+1)+'</span><span>'+E(c.names[j])+'<small>'+E(t.source)+'</small></span><span aria-hidden="true">↗</span></a></li>').join('')+'</ol></article>';
 }).join('')+'</div><p class="dc-case-disclaimer">'+E(t.note)+'</p></section>';
 if(html.includes('id="dc-investigation"'))throw Error('Already inserted '+file);
 html=html.replace('<footer class="dc-foot">',dossier+'<footer class="dc-foot">');
 assert(html.includes(dossier));
 fs.writeFileSync(file,html);
}
console.log('3 source dossiers × 4 locales; all 9 source links match existing public archive');
