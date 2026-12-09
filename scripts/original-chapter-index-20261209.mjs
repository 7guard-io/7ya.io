import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const locales=['he','en','ru','ar'];
const read=async name=>JSON.parse(await fs.readFile(new URL('../data/'+name,import.meta.url),'utf8'));
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={
he:['פרקי החיים דרך המקורות','כל תצלום וסרטון מוביל לפרסום או למוצג המקורי.','למקור','לפרק המלא','אין עדיין מדיה מאושרת לפרק זה.','בחזרה למסע החיים'],
en:['Life chapters, through the originals','Each image and film leads to its original publication or exhibit.','Original source','Full chapter','No cleared media is available for this chapter yet.','Explore the journey'],
ru:['Главы жизни в первоисточниках','Каждое изображение и видео ведёт к оригинальной публикации или экспонату.','Первоисточник','Вся глава','Для этой главы пока нет разрешённых материалов.','Путь жизни'],
ar:['فصول الحياة عبر المصادر الأصلية','تقود كل صورة وفيديو إلى المنشور أو المعروض الأصلي.','المصدر الأصلي','الفصل الكامل','لا توجد وسائط مجازة لهذا الفصل بعد.','استكشف الرحلة']
};
const css="<style data-original-chapter-index> .original-chapter-index{box-sizing:border-box;width:min(calc(100% - 1.5rem),82rem);margin:clamp(1.2rem,3vw,3rem) auto;padding:clamp(.6rem,2vw,1.5rem);background:#131817;color:#f4efdf;border-radius:0;overflow:hidden}.original-chapter-index *{box-sizing:border-box;min-width:0}.original-chapter-index h2,.original-chapter-index h3,.original-chapter-index a,.original-chapter-index figcaption strong{color:#f4efdf!important}.original-chapter-index header{padding:clamp(.8rem,3vw,2rem) 0}.original-chapter-index h2{font-size:clamp(2rem,5vw,4rem);line-height:1.06;margin:0 0 .55rem;letter-spacing:-.035em}.original-chapter-index header p,.original-chapter-index figcaption,.original-chapter-index .chapter-gap{color:#c5cec8!important;line-height:1.5}.original-chapter-index .chapter-row{border-top:1px solid #53615a;padding:1.4rem 0;scroll-margin-top:5rem}.original-chapter-index .chapter-row h3{font-size:clamp(1.5rem,3vw,2.5rem);margin:0 0 1rem}.original-chapter-index .chapter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(.65rem,2vw,1.5rem);align-items:start}.original-chapter-index figure{margin:0;background:transparent;border:0;border-radius:0;overflow:hidden}.original-chapter-index figure:first-child:last-child{grid-column:1/-1;max-width:100%}.original-chapter-index img{display:block;width:100%;height:auto;max-height:36rem;aspect-ratio:4/3;object-fit:contain;background:#202825;filter:none!important;opacity:1!important}.original-chapter-index figcaption{padding:.8rem 0 1.2rem;font-size:1rem}.original-chapter-index figcaption strong{display:block;font-size:clamp(1.05rem,2vw,1.6rem);line-height:1.25}.original-chapter-index a{min-height:44px;display:inline-flex;align-items:center;text-underline-offset:4px}.original-chapter-index figure>a{display:block;min-height:0;position:relative}.original-chapter-index figure[data-media-kind=video]>a:after{content:\"\\25B6\";position:absolute;inset-inline-end:1rem;bottom:1rem;background:#131817;color:#fff;padding:.5rem .8rem;border:1px solid #fff;border-radius:99px;pointer-events:none}.original-chapter-index a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:repeat(12,minmax(0,1fr))}.original-chapter-index[data-home-chapters] figure{grid-column:span 6}.original-chapter-index[data-home-chapters] figure:nth-child(3n+1){grid-column:span 7}.original-chapter-index[data-home-chapters] figure:nth-child(3n+2){grid-column:span 5}.original-chapter-index[data-home-chapters] figure:nth-child(3n){grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:1.5rem}.original-chapter-index[data-home-chapters] figure[data-media-kind=photo] img{aspect-ratio:auto;max-height:35rem}.original-chapter-index .chapter-gap{font-size:1rem;margin:.4rem 0}.original-chapter-index .chapter-credit{display:block;font-size:.85rem;margin-top:.4rem;overflow-wrap:anywhere}@media(max-width:700px){.original-chapter-index .chapter-grid,.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:minmax(0,1fr)}.original-chapter-index[data-home-chapters] figure:nth-child(n){grid-column:1/-1;display:block}.original-chapter-index img{max-height:28rem}.original-chapter-index figcaption{padding:.65rem 0 1rem}} </style>";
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
 assert.equal(home.chapters.length,6);assert.equal(journey.chapters.length,7);
 for(const l of locales){
 const prefix=l==='he'?'/':'/'+l+'/', t=labels[l];
 const figure=(id,chapter,isHome,featured=false)=>{const r=map.get(id);assert.ok(r,id);const cap=r['caption_'+l],target=isHome?prefix+'journey/#chapter-'+chapter.id:r.source,ext=!isHome&&target.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
  return '<figure data-media-kind="'+escape(r.kind)+'" data-original-media-id="'+escape(id)+'"><a href="'+escape(target)+'"'+ext+'><img src="'+escape(r.src)+'" alt="'+escape(cap)+'" width="'+r.width+'" height="'+r.height+'" loading="'+(featured?'eager':'lazy')+'" decoding="async"></a><figcaption><strong>'+escape(isHome?chapter['label_'+l]:cap)+'</strong><span class="chapter-credit" dir="auto">'+escape(isHome?cap:r.credit+(r.date?' · '+r.date:''))+'</span><a href="'+escape(target)+'"'+ext+'>'+escape(isHome?t[3]:t[2])+' ↗</a></figcaption></figure>';
 };
 for(const isHome of [true,false]){
  const file=path.join(out,l==='he'?'':l,isHome?'':'journey','index.html');let h=await fs.readFile(file,'utf8');
  const rows=isHome?'<div class="chapter-grid">'+home.chapters.flatMap((c,i)=>c.items.map((id,j)=>figure(id,c,true,i===0&&j===0))).join('')+'</div>':journey.chapters.map(c=>'<div class="chapter-row" id="chapter-'+c.id+'"><h3>'+escape(c['label_'+l])+'</h3>'+(c.items.length?'<div class="chapter-grid">'+c.items.map(id=>figure(id,c,false)).join('')+'</div>':'<p class="chapter-gap">'+escape(t[4])+'</p>')+'</div>').join('');
  const block='<section class="original-chapter-index" id="original-chapters" '+(isHome?'data-home-chapters':'data-journey-chapters')+' aria-labelledby="original-chapters-title"><header><h2 id="original-chapters-title">'+escape(t[0])+'</h2><p>'+escape(t[1])+'</p></header>'+rows+'</section>';
  assert.ok(h.includes('</main>')&&h.includes('</head>'));
  assert.ok(!h.includes('id="original-chapters"'));
  // Place the originals directly after the existing hero, without cutting nested sections.
  const start=h.search(isHome?/<section\b[^>]*\bid="home"[^>]*>/i:/<section\b[^>]*\bclass="shell hero"[^>]*>/i);
  let boundary=-1;
  if(start>=0){let depth=0;const tags=/<\/?section\b[^>]*>/gi;tags.lastIndex=start;let m;while((m=tags.exec(h))){depth+=m[0].startsWith('</')?-1:1;if(depth===0){boundary=tags.lastIndex;break;}}}
  if(boundary<0){const main=h.match(/<main\b[^>]*>/i);assert.ok(main,'main opening');boundary=main.index+main[0].length;}
  h=(h.slice(0,boundary)+block+h.slice(boundary)).replace('</head>',css+'</head>');
  await fs.writeFile(file,h,'utf8');
 }
 }
}
