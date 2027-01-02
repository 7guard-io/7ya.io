import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {topLevelChildren} from './compact-personal-experience.mjs';

const work=['legacy-starton-working-portrait','legacy-lecture-presentation','studio-headphones-portrait'];
const life=['igor-evening-portrait-white-tee','holon-night-bus-stop','tel-aviv-towers-night-skyline','igor-concrete-stairs-night','mediterranean-sunset-israel-coast','igor-yellow-cap-portrait'];
const t={
 he:{title:'בין הרגעים הגדולים',intro:'לא רק ראיונות, תעודות או הישגים. שישה תצלומים מהארכיון האישי: איגור ביום־יום והנופים שסביבו.',dated:'תאריך פרסום',undated:'תאריך לא מתועד',archive:'הארכיון האישי · תצלום מקורי',work:'תצלום מהארכיון, לא הוכחה לתוצאה'},
 en:{title:'Between the big moments',intro:'Beyond interviews, certificates and achievements. Six photographs from the personal archive: everyday Igor and the places around him.',dated:'Publication date',undated:'Date not documented',archive:'Personal archive · original photograph',work:'Archive photograph, not evidence of an outcome'},
 ru:{title:'Между большими событиями',intro:'Не только интервью, дипломы и достижения. Шесть фотографий из личного архива: Игорь в повседневной жизни и окружающие его места.',dated:'Дата публикации',undated:'Дата не зафиксирована',archive:'Личный архив · оригинальная фотография',work:'Архивный снимок, не доказательство результата'},
 ar:{title:'بين اللحظات الكبيرة',intro:'ليست الحكاية مقابلات وشهادات وإنجازات فقط. ست صور من الأرشيف الشخصي: إيغور في حياته اليومية والمشاهد المحيطة به.',dated:'تاريخ النشر',undated:'التاريخ غير موثق',archive:'الأرشيف الشخصي · صورة أصلية',work:'صورة أرشيفية، وليست دليلاً على نتيجة'}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`
body.home-page #work .work-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important;overflow:visible!important}
body.home-page #work .work-card{display:flex!important;flex-direction:column!important;min-width:0!important;min-height:0!important;grid-column:auto!important;background-image:none!important;padding:0 0 18px!important;overflow:hidden!important;align-items:stretch!important;justify-content:flex-start!important}
body.home-page #work .work-card>*:not(.work-original-frame){margin-inline:16px!important;max-width:calc(100% - 32px)!important}
body.home-page #work .work-card .work-original-frame{margin:0 0 14px!important;background:#20241e!important;display:block!important;min-width:0}
body.home-page #work .work-card.visual:after,body.home-page #work .work-card.visual:before{content:none!important;display:none!important}
body.home-page #work .work-card span,body.home-page #work .work-card.visual span{position:static!important;inset:auto!important;display:block!important;margin-block:0 8px!important}
body.home-page #work .work-card.visual>div{position:static!important;z-index:auto!important;padding:0!important;}
body.home-page #work .work-card .work-original-frame img,body.home-page #work .work-card.visual .work-original-frame img{position:static!important;inset:auto!important;display:block!important;width:100%!important;height:clamp(160px,18vw,270px)!important;object-fit:contain!important;filter:none!important;background:#20241e}
.work-original-frame figcaption{display:block!important;position:static!important;padding:8px 10px!important;font-size:.78rem!important;line-height:1.4!important;color:#f0e8d7!important}
body.home-page #work .work-card .work-original-frame figcaption small{display:block!important;margin-top:4px;color:#d7d1bf!important;font-weight:400;font-size:.74rem!important}
body.home-page #work .work-card h3{margin-block:.25em!important;font-size:clamp(1.55rem,2.8vw,2.3rem)!important;line-height:1.1!important;overflow-wrap:anywhere;max-width:100%!important}
body.home-page #work .work-card p{margin-block:.4em 1em!important}body.home-page #work .work-card b{display:block!important;position:static!important;margin-top:auto!important;padding-top:9px!important}
.life-frame-essay{box-sizing:border-box;width:calc(100% - 28px);max-width:1160px;margin:24px auto!important;padding:clamp(16px,3vw,32px)!important;background:#eee9de!important;color:#24271e!important;border:1px solid #bcaf99;border-radius:12px;scroll-margin-top:100px}
.life-frame-essay h2{font-size:clamp(1.8rem,4vw,3.4rem)!important;line-height:1.08!important;color:#24271e!important;margin:.4em 0!important}.life-frame-essay p{color:#44483d!important;max-width:75ch;line-height:1.6!important}
.life-frame-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}.life-frame-grid figure{margin:0!important;min-width:0}.life-frame-grid a{display:block;background:#20241e;border-radius:6px;overflow:hidden}.life-frame-grid img{display:block;width:100%!important;height:clamp(170px,29vw,350px)!important;object-fit:contain!important;filter:none!important}
.life-frame-grid figcaption{color:#353b2f!important;font-size:.92rem!important;line-height:1.4!important;margin-top:6px!important}.life-frame-grid small{display:block;color:#536047!important;font-size:.78rem!important;margin-top:4px}.life-frame-grid a:focus-visible{outline:3px solid #486140;outline-offset:3px}
@media(max-width:760px){body.home-page #work .work-grid{grid-template-columns:minmax(0,1fr)!important}.work-original-frame img{height:clamp(180px,61vw,320px)!important}.life-frame-essay{width:calc(100% - 16px);padding:12px!important}.life-frame-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.life-frame-grid img{height:clamp(140px,48vw,250px)!important}}
`;
export async function installWorkAndLifeFrames(output,root=process.cwd()){
 const registry=JSON.parse(await fs.readFile(path.join(root,'data/public-media.json'),'utf8')).records;
 const rows=new Map();
 for(const id of [...work,...life]){
  const matches=registry.filter(x=>x.id===id);
  if(matches.length!==1)throw Error('Frame identity '+id);
  const r=matches[0];
  if(r.rights!=='owned'||r.kind!=='photo'||!['original-photo','original-archive-photograph'].includes(r.representation)||!r.src.startsWith('/assets/'))throw Error('Frame provenance '+id);
  const b=await fs.readFile(path.join(output,r.src.slice(1)));
  if(createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('Frame integrity '+id);
  rows.set(id,r);
 }
 await fs.writeFile(path.join(output,'styles/work-and-life-frames-20270102.css'),css);
 for(const [locale,c] of Object.entries(t)){
  const prefix=locale==='he'?'':locale;
  const fig=(r,workCard=false)=>{
   const caption=r['caption_'+locale];
   if(!caption)throw Error('Frame caption '+locale+'/'+r.id);
   const im='<img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+esc(caption)+'" loading="lazy" decoding="async">';
   return '<figure'+(workCard?' class="work-original-frame"':'')+' data-original-frame="'+r.id+'">'+(workCard?im:'<a href="'+esc(r.src)+'" aria-label="'+esc(caption)+'">'+im+'</a>')+'<figcaption>'+esc(caption)+'<small>'+esc(workCard?c.work:(r.date&&r.date_type==='publication'?c.dated+': '+r.date:c.undated)+' · '+c.archive)+'</small></figcaption></figure>';
  };
  const home=path.join(output,prefix,'index.html');let h=await fs.readFile(home,'utf8');
  const part=h.match(/<section\b[^>]*\bid="work"[^>]*>[\s\S]*?<\/section>/);
  if(!part)throw Error('Work section '+locale);
  let count=0;
  const updated=part[0].replace(/<a\b[^>]*\bclass="work-card[^"]*"[^>]*>/g,m=>m+fig(rows.get(work[count++]),true));
  if(count!==3)throw Error('Work card count '+locale+'/'+count);
  h=h.replace(part[0],()=>updated).replace('</head>','<link rel="stylesheet" href="/styles/work-and-life-frames-20270102.css">\n</head>');
  await fs.writeFile(home,h);
  const profile=path.join(output,prefix,'igor-vepretski','index.html');h=await fs.readFile(profile,'utf8');
  const m=h.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
  if(!m)throw Error('Profile main '+locale);
  const anchor=topLevelChildren(m[2]).find(x=>x.opening.includes('id="source-life-dossier"'));
  if(!anchor)throw Error('Profile dossier '+locale);
  const section='<section class="life-frame-essay" id="everyday-archive" aria-labelledby="everyday-title"><h2 id="everyday-title">'+esc(c.title)+'</h2><p>'+esc(c.intro)+'</p><div class="life-frame-grid">'+life.map(id=>fig(rows.get(id))).join('')+'</div></section>';
  h=h.replace(m[0],()=>m[1]+m[2].slice(0,anchor.end)+section+m[2].slice(anchor.end)+m[3]).replace('</head>','<link rel="stylesheet" href="/styles/work-and-life-frames-20270102.css">\n</head>');
  await fs.writeFile(profile,h);
 }
 console.log('WORK_AND_LIFE_FRAMES: 9 owned archive assets; 36 visible placements across 8 localized pages, hashes verified.');
}
