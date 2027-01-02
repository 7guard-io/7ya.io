import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const recordId='jolt-office-2023';
const context='https://www.linkedin.com/feed/update/urn:li:activity:7016706339124965377/';
const copy={
 he:{kicker:'רגע מהדרך · 2023',title:'מקריירה ביטחונית לעולם הדיגיטל',body:'בתחילת 2023 סיפר איגור על הצעד הראשון שלו בשיווק דיגיטלי ועל האנשים ב־Jolt שפתחו בפניו הזדמנות. התצלום ממשרדי Jolt הוא חלק מהארכיון האישי; הפוסט והתגובות מתעדים את ההקשר, ותעודות הסיום מופיעות בהמשך.',link:'לפרסום המקורי ולתגובות בלינקדאין',more:'לסיפור ולהישגים'},
 en:{kicker:'A moment along the way · 2023',title:'From a security career to digital',body:'In early 2023, Igor described his first steps in digital marketing and the people at Jolt who opened an opportunity. This office photograph is from his personal archive; the post and comments provide context, and the completion records appear below.',link:'Original LinkedIn post and comments',more:'Explore the story and credentials'},
 ru:{kicker:'Момент на жизненном пути · 2023',title:'От карьеры в сфере безопасности к цифровому миру',body:'В начале 2023 года Игорь рассказал о первых шагах в цифровом маркетинге и людях в Jolt, которые открыли перед ним новую возможность. Снимок из офиса Jolt — из личного архива; публикация и комментарии дают контекст, а документы об окончании курса приведены ниже.',link:'Исходная публикация и комментарии в LinkedIn',more:'История и документы'},
 ar:{kicker:'لحظة من المسيرة · 2023',title:'من المسار الأمني إلى العالم الرقمي',body:'في بداية عام 2023 تحدث إيغور عن خطواته الأولى في التسويق الرقمي وعن الأشخاص في Jolt الذين أتاحوا له فرصة جديدة. هذه الصورة من مكاتب Jolt جزء من أرشيفه الشخصي؛ ويوضح المنشور والتعليقات سياقها، وتظهر وثائق إتمام التدريب أدناه.',link:'المنشور الأصلي والتعليقات على لينكدإن',more:'استكشف القصة والوثائق'}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`\n.ae-jolt-moment{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:clamp(14px,3vw,26px);align-items:center;box-sizing:border-box;margin:12px 0 28px;padding:clamp(12px,2.5vw,24px);border:1px solid #80719c;border-radius:12px;background:#211b2e;color:#faf5ee;text-align:start;min-width:0;scroll-margin-top:100px}\n.ae-jolt-moment>div{min-width:0}.ae-jolt-moment figure{min-width:0;margin:0!important;max-width:none!important}.ae-jolt-moment figure>a{display:block;min-width:0;border-radius:6px;overflow:hidden;background:#131319}.ae-jolt-moment img{display:block!important;width:100%!important;height:auto!important;max-height:420px!important;object-fit:contain!important;object-position:center;filter:none!important;border-radius:6px}.ae-jolt-moment strong{display:block;color:#d9c2ff;font-size:.8rem;line-height:1.4}.ae-jolt-moment h3{color:#faf5ee!important;font-size:clamp(1.15rem,2.6vw,2rem)!important;letter-spacing:normal;line-height:1.28;margin:.4rem 0 .6rem!important}.ae-jolt-moment p{color:#e6dee9!important;font-size:.94rem;line-height:1.65;margin:0 0 .9rem!important;overflow-wrap:anywhere}.ae-jolt-moment a.ae-source{display:inline-flex;align-items:center;min-height:44px;color:#f7dc9e!important;overflow-wrap:anywhere}.ae-jolt-moment a:focus-visible{outline:3px solid #ecd194;outline-offset:3px}.visual-credentials .ae-jolt-moment{padding:10px;margin:8px 0 12px;gap:12px;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr)}.visual-credentials .ae-jolt-moment img{max-height:230px!important}.visual-credentials .ae-jolt-moment h3{font-size:clamp(.93rem,1.8vw,1.35rem)!important}\n@media(max-width:640px){.ae-jolt-moment{grid-template-columns:minmax(0,1fr);gap:12px}.ae-jolt-moment img{max-height:380px!important}.visual-credentials .ae-jolt-moment{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8px;padding:8px}.visual-credentials .ae-jolt-moment img{max-height:180px!important}.visual-credentials .ae-jolt-moment h3{font-size:.95rem!important}}\n@media(forced-colors:active){.ae-jolt-moment{border:1px solid CanvasText}}\n`;
export async function installJoltMoment(output,root=process.cwd()) {
  const registry=JSON.parse(await fs.readFile(path.join(root,'data/public-media.json'),'utf8'));
  const rows=registry.records.filter(r=>r.id===recordId);
  if(rows.length!==1)throw Error('Jolt moment registry identity');
  const row=rows[0];
  if(row.kind!=='photo'||row.representation!=='original-archive-photograph'||row.rights!=='owned'||row.source!=='https://7ya.io'+row.src||row.src!=='/assets/cycle2-archive-20261219/jolt-office-2023.webp'||!Object.keys(copy).every(l=>row['caption_'+l])||row.date!==null)throw Error('Jolt public source gate');
  const bytes=await fs.readFile(path.join(output,row.src.slice(1)));
  if(createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('Jolt public image integrity');
  await fs.appendFile(path.join(output,'styles/achievement-exhibit-20261210.css'),css,'utf8');
  let placed=0;
  for(const [locale,t] of Object.entries(copy))for(const route of ['', 'journey','evidence','igor-vepretski','research']){
    const prefix=locale==='he'?'':'/'+locale;
    const file=path.join(output,locale==='he'?'':locale,route,'index.html');
    const html=await fs.readFile(file,'utf8');
    const home=!route;
    const imageHref=home?prefix+'/evidence/#jolt-office-moment':row.src;
    const marker=home?'<div class="visual-credentials-grid">':'<div class="ae-narrative">';
    if(html.split(marker).length!==2||html.includes('id="jolt-office-moment"'))throw Error('Jolt moment anchor: '+locale+'/'+route);
    const card='<article class="ae-jolt-moment" id="jolt-office-moment" aria-labelledby="jolt-office-title"><figure><a href="'+esc(imageHref)+'"><img src="'+esc(row.src)+'" width="'+row.width+'" height="'+row.height+'" alt="'+esc(row['caption_'+locale])+'" loading="lazy" decoding="async"></a></figure><div><strong>'+esc(t.kicker)+'</strong><h3 id="jolt-office-title">'+esc(t.title)+'</h3>'+(home?'':'<p>'+esc(t.body)+'</p>')+'<a class="ae-source" href="'+esc(home?imageHref:context)+'"'+(home?'':' target="_blank" rel="noopener noreferrer"')+'>'+esc(home?t.more:t.link)+' ↗</a></div></article>';
    await fs.writeFile(file,html.replace(marker,()=>card+marker).replace('/styles/achievement-exhibit-20261210.css"','/styles/achievement-exhibit-20261210.css?v=20270102"'),'utf8');
    placed++;
  }
  console.log('JOLT_ORIGINAL_MOMENT: '+placed+' localized placements; one canonical asset; supporting post separated from photo source.');
}
