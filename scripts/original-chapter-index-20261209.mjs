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
const css='<style data-original-chapter-index> .original-chapter-index{box-sizing:border-box;width:min(calc(100% - 1.5rem),76rem);margin:clamp(1.5rem,4vw,4rem) auto;padding:clamp(.8rem,3vw,2rem);background:#f6f1e6;color:#20271f;border:1px solid #bcb4a4;border-radius:10px}.original-chapter-index *{box-sizing:border-box;min-width:0}.original-chapter-index h2,.original-chapter-index h3,.original-chapter-index a{color:#20271f!important}.original-chapter-index h2{font-size:clamp(1.6rem,4vw,2.8rem);line-height:1.1;margin:.35rem 0}.original-chapter-index header p,.original-chapter-index figcaption,.original-chapter-index .chapter-gap{color:#475246!important;line-height:1.5}.original-chapter-index .chapter-row{border-top:1px solid #c5bcab;padding:1rem 0;scroll-margin-top:5rem}.original-chapter-index .chapter-row h3{font-size:clamp(1.15rem,2vw,1.65rem);margin:0 0 .7rem}.original-chapter-index .chapter-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.85rem}.original-chapter-index figure{margin:0;background:#fffdf7;border:1px solid #d1c9b9;border-radius:7px;overflow:hidden}.original-chapter-index img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;background:#24241f;filter:none!important;opacity:1!important}.original-chapter-index figcaption{padding:.8rem;font-size:.9rem}.original-chapter-index figcaption strong{display:block;line-height:1.35;color:#20271f}.original-chapter-index a{min-height:44px;display:inline-flex;align-items:center;text-underline-offset:3px}.original-chapter-index figure>a{display:block;min-height:0}.original-chapter-index a:focus-visible{outline:3px solid #456243;outline-offset:3px}.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:repeat(6,minmax(0,1fr))}.original-chapter-index[data-home-chapters] figure{position:relative}.original-chapter-index[data-home-chapters] img{aspect-ratio:3/4}.original-chapter-index .chapter-gap{font-size:.9rem;margin:.4rem 0}.original-chapter-index .chapter-credit{display:block;font-size:.74rem;margin-top:.4rem;overflow-wrap:anywhere}@media(max-width:900px){.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:540px){.original-chapter-index .chapter-grid,.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.original-chapter-index figcaption{padding:.6rem}} </style>';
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
 const figure=(id,chapter,isHome)=>{const r=map.get(id);assert.ok(r,id);const cap=r['caption_'+l],target=isHome?prefix+'journey/#chapter-'+chapter.id:r.source,ext=!isHome&&target.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
  return '<figure data-original-media-id="'+escape(id)+'"><a href="'+escape(target)+'"'+ext+'><img src="'+escape(r.src)+'" alt="'+escape(cap)+'" width="'+r.width+'" height="'+r.height+'" loading="lazy" decoding="async"></a><figcaption><strong>'+escape(isHome?chapter['label_'+l]:cap)+'</strong><span class="chapter-credit" dir="auto">'+escape(isHome?cap:r.credit+(r.date?' · '+r.date:''))+'</span><a href="'+escape(target)+'"'+ext+'>'+escape(isHome?t[3]:t[2])+' ↗</a></figcaption></figure>';
 };
 for(const isHome of [true,false]){
  const file=path.join(out,l==='he'?'':l,isHome?'':'journey','index.html');let h=await fs.readFile(file,'utf8');
  const rows=isHome?'<div class="chapter-grid">'+home.chapters.map(c=>figure(c.items[0],c,true)).join('')+'</div>':journey.chapters.map(c=>'<div class="chapter-row" id="chapter-'+c.id+'"><h3>'+escape(c['label_'+l])+'</h3>'+(c.items.length?'<div class="chapter-grid">'+c.items.map(id=>figure(id,c,false)).join('')+'</div>':'<p class="chapter-gap">'+escape(t[4])+'</p>')+'</div>').join('');
  const block='<section class="original-chapter-index" id="original-chapters" '+(isHome?'data-home-chapters':'data-journey-chapters')+' aria-labelledby="original-chapters-title"><header><h2 id="original-chapters-title">'+escape(t[0])+'</h2><p>'+escape(t[1])+'</p></header>'+rows+'</section>';
  assert.ok(h.includes('</main>')&&h.includes('</head>'));
  assert.ok(!h.includes('id="original-chapters"'));
  // Preserve existing sections; insert directly after the first complete hero section when present.
  const hero=h.match(/<section\b[^>]*\bid="home"[^>]*>[\s\S]*?<\/section>/i);
  // Existing homepage contains nested sections: append at a balanced main boundary instead.
  h=h.replace('</main>',block+'</main>').replace('</head>',css+'</head>');
  await fs.writeFile(file,h,'utf8');
 }
 }
}
