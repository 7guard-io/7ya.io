import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {shouldCopyPublicSource} from './public-registry-output.mjs';
const locales=['he','en','ru','ar'];
const labels={
 he:['הארכיון בתמונות','לכל התמונות והמקורות','פרטי מקור','לפרסום המקורי','תאריך מתועד','SHA-256 של הקובץ בתוצר הבנייה','מדיה שכבר מופיעה בארכיון הציבורי; התאמת גיבוב אינה אימות הטענה.'],
 en:['The archive in pictures','All images and sources','Source details','Original publication','Recorded date','SHA-256 of the build asset','Media already displayed in the public archive; matching a digest does not verify a claim.'],
 ru:['Архив в фотографиях','Все изображения и источники','Сведения об источнике','Оригинальная публикация','Указанная дата','SHA-256 файла сборки','Материалы публичного архива; совпадение хеша не подтверждает утверждение.'],
 ar:['الأرشيف بالصور','جميع الصور والمصادر','تفاصيل المصدر','النشر الأصلي','التاريخ المسجل','بصمة SHA-256 لملف البناء','مواد معروضة في الأرشيف العام؛ تطابق البصمة لا يثبت الادعاء.']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routes=['index.html','media/index.html','journey/index.html','life-media/index.html','igor-vepretski/index.html'];
export async function installArchiveSourceWidget(output,root=process.cwd()){
 const records=JSON.parse(await fs.readFile(path.join(root,'data/public-media.json'),'utf8')).records;
 const rendered=await Promise.all(locales.map(async l=>(await Promise.all(routes.map(r=>fs.readFile(path.join(output,l==='he'?'':l,r),'utf8').catch(e=>{if(e.code==='ENOENT')return '';throw e;})))).join('\n')));
 const seen=new Set(), selected=[];
 for(const r of records){
  if(!['owned','cc0','external-citation'].includes(r.rights)||!['original-publication-poster','original-exhibit','original-photo','original-archive-photograph'].includes(r.representation))continue;
  if(!/^\/assets\/[\w./-]+\.(?:jpg|jpeg|png|webp)$/i.test(r.src)||r.src.split('/').includes('..')||!r.sha256||!locales.every(l=>typeof r['caption_'+l]==='string'&&r['caption_'+l].trim()))continue;
  if(!rendered.every(h=>h.includes('src="'+r.src+'"')))continue;
  if(!shouldCopyPublicSource(root,path.join(root,r.src.slice(1))))continue;
  let u;try{u=new URL(r.source);}catch{continue;}
  if(u.protocol!=='https:'||u.username||u.password)continue;
  const data=await fs.readFile(path.join(output,r.src.slice(1)));
  const hash=createHash('sha256').update(data).digest('hex');
  if(hash!==r.sha256)throw Error('Archive widget digest mismatch: '+r.id);
  if(seen.has(hash))continue;seen.add(hash);selected.push(r);
 }
 selected.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 if(!selected.length)throw Error('Archive widget has no eligible media');
 const css='.archive-source-widget{max-width:72rem;margin:1.5rem auto;padding:1rem;background:#101113;color:#f2f2ee;border:1px solid #555;border-radius:12px;box-sizing:border-box;overflow-wrap:anywhere}.archive-source-widget h2,.archive-source-widget h3,.archive-source-widget a,.archive-source-widget summary{color:#f2f2ee!important}.asw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}.asw-card{min-width:0;background:#22262c;padding:10px;border:1px solid #555;border-radius:8px}.asw-card img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#0b0b0b}.asw-card h3{font-size:1rem;margin:8px 0}.archive-source-widget summary,.archive-source-widget a{min-height:44px;line-height:1.5;padding:8px 0;box-sizing:border-box}.archive-source-widget summary{cursor:pointer;color:#ffb28c!important}.archive-source-widget a{display:inline-flex;align-items:center;text-decoration:underline}.archive-source-widget code{overflow-wrap:anywhere;font-size:.75rem}.archive-source-widget :focus-visible{outline:3px solid #ff9a60;outline-offset:3px}.asw-more{margin-top:12px}@media(max-width:480px){.asw-grid{grid-template-columns:minmax(0,1fr)}}';
 await fs.writeFile(path.join(output,'styles/archive-source-widget.css'),css);
 for(const l of locales){
  const c=labels[l],prefix=l==='he'?'':l+'/';
  const cards=selected.map(r=>'<article class="asw-card" data-archive-media="'+esc(r.id)+'"><a href="'+esc(r.source)+'"><img src="'+esc(r.src)+'" alt="'+esc(r['caption_'+l])+'" width="'+Number(r.width)+'" height="'+Number(r.height)+'" loading="lazy" decoding="async"></a><h3>'+esc(r['caption_'+l])+'</h3><details><summary>'+c[2]+'</summary><a href="'+esc(r.source)+'">'+c[3]+'</a>'+(r.date?'<p>'+c[4]+': <bdi>'+esc(r.date)+'</bdi></p>':'')+'<p>'+c[5]+': <code dir="ltr">'+r.sha256+'</code></p></details></article>');
  const section='<section id="archive-source-widget" class="archive-source-widget" aria-labelledby="archive-source-heading"><h2 id="archive-source-heading">'+c[0]+' · '+selected.length+'</h2><p>'+c[6]+'</p><div class="asw-grid">'+cards.slice(0,6).join('')+'</div><details class="asw-more"><summary>'+c[1]+' ('+selected.length+')</summary><div class="asw-grid">'+cards.slice(6).join('')+'</div></details></section>';
  const evidence=path.join(output,prefix,'evidence/index.html');
  let html=await fs.readFile(evidence,'utf8');
  if(!html.includes('</main>')||html.includes('id="archive-source-widget"'))throw Error('Archive widget mount missing or duplicate: '+l);
  html=html.replace('</head>','<link rel="stylesheet" href="/styles/archive-source-widget.css"></head>').replace('</main>',()=>section+'</main>');
  await fs.writeFile(evidence,html);
  const media=path.join(output,prefix,'media/index.html');
  html=await fs.readFile(media,'utf8');
  const nav=html.match(/<nav class="visitor-action-nav exhibit"[^>]*>[\s\S]*?<\/nav>/);
  if(!nav)throw Error('Media navigation mount missing: '+l);
  const first=selected[0];
  const entry='<a href="/'+prefix+'evidence/#archive-source-widget"><img src="'+esc(first.src)+'" alt="" loading="lazy" decoding="async"><span>'+c[0]+' · '+selected.length+'</span></a>';
  html=html.replace(nav[0],()=>nav[0].replace('</div></nav>',()=>entry+'</div></nav>'));
  if(!html.includes('href="/'+prefix+'evidence/#archive-source-widget"'))throw Error('Archive navigation insertion failed: '+l);
  await fs.writeFile(media,html);
 }
 console.log('ARCHIVE_SOURCE_WIDGET: '+selected.length+' distinct existing public assets, SHA-256 matched, four locales; no new rights claims');
 return selected.length;
}
