import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const films=[
 ['K2w_U45Q6ic','life',['ראיון אישי עם אורן אגמון','Personal interview with Oren Agmon','Личное интервью с Ореном Агмоном','مقابلة شخصية مع أورين أغمون']],
 ['cRdXv2txHwA','social',['יזמות חברתית אמיתית','Real social entrepreneurship','Настоящее социальное предпринимательство','ريادة اجتماعية حقيقية']],
 ['D8E876SaWpI','voice',['מוחות בתנועה · פודקאסט','Minds in Motion · podcast','Умы в движении · подкаст','عقول في حركة · بودكاست']],
 ['iTIibRHEEDo','voice',['על חלום אחד אני לא מוותר','One dream I will not give up','Мечта, от которой я не откажусь','حلم واحد لن أتخلى عنه']],
 ['8G1xZJyXOME','life',['רגע מהחיים · #7YA','A moment from life · #7YA','Момент из жизни · #7YA','لحظة من الحياة · #7YA']],
 ['aFGLZHqwAXw','music',['СупаПорп · NAWAN & Papipablo','СупаПорп · NAWAN & Papipablo','СупаПорп · NAWAN & Papipablo','СупаПорп · NAWAN & Papipablo']],
 ['ZqxzyLiC87k','music',['מאחורי הקלעים · מת על אקסל','Behind the scenes · Met Al XL','За кадром · Met Al XL','خلف الكواليس · Met Al XL']]
];
const copy={
 he:['מהחיים שלי, עכשיו על המסך','לצפייה','סגור נגן','למקור','לכל הסרטונים','מדיה שנוספה לתצוגה מהארכיון המקורי'],
 en:['From my life, on screen','Watch','Close player','Original','All videos','New to this display, from the original archive'],
 ru:['Моя жизнь на экране','Смотреть','Закрыть','Источник','Все видео','Новые в этой подборке материалы из оригинального архива'],
 ar:['من حياتي إلى الشاشة','شاهد','إغلاق','المصدر','كل الفيديوهات','مختارات جديدة في العرض من الأرشيف الأصلي']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=`<style data-original-premiere-style>
.original-premiere{box-sizing:border-box;max-width:1200px;margin:1.5rem auto 2rem;padding:0 clamp(.75rem,2.2vw,1.75rem);color:inherit;min-width:0}
.original-premiere h2{font-size:clamp(1.4rem,3vw,2.4rem);line-height:1.2;margin:0 0 .4rem}.original-premiere header{display:flex;align-items:baseline;justify-content:space-between;gap:.7rem;flex-wrap:wrap;margin-bottom:.7rem}.original-premiere header a{min-height:44px;display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:4px}
.original-premiere .premiere-note{font-size:.8rem;margin:.4rem 0 1rem;opacity:.82}
.premiere-reel{display:flex;gap:.85rem;overflow-x:auto;overscroll-behavior-inline:contain;scroll-snap-type:x mandatory;padding:0 0 .8rem;scrollbar-width:thin;min-width:0}
.premiere-card{flex:0 0 clamp(230px,29%,340px);scroll-snap-align:start;min-width:0;box-sizing:border-box}
.premiere-card .premiere-cover{position:relative;display:block;overflow:hidden;background:#161714;border-radius:10px;border:1px solid #7777}
.premiere-cover img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;filter:none!important;opacity:1!important;visibility:visible!important}
.premiere-cover span{position:absolute;inset-inline-start:.6rem;inset-block-end:.55rem;background:#10110fdf;color:white;border-radius:50%;width:2.3rem;height:2.3rem;display:grid;place-items:center}
.premiere-card h3{font-size:1rem;line-height:1.35;margin:.6rem 0 .25rem;color:inherit}.premiere-actions{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap}.premiere-actions button,.premiere-actions a{min-height:44px;display:inline-flex;align-items:center;font:inherit}.premiere-actions button{border:0;border-radius:6px;padding:.55rem .9rem;background:#d8c9ac;color:#201c16;cursor:pointer;font-weight:650}.premiere-actions a{text-decoration:underline;text-underline-offset:3px;color:inherit}
.original-premiere [hidden]{display:none!important}.premiere-card iframe{display:block;width:100%!important;height:auto!important;aspect-ratio:16/9;border:0;max-width:none}.original-premiere :focus-visible{outline:2px solid currentColor;outline-offset:3px}
@media(max-width:700px){.premiere-card{flex-basis:82%}.original-premiere{margin-block:1rem 1.5rem}}
</style>`;
export function renderPremiere(locale,route){
 const l=copy[locale],idx=Object.keys(copy).indexOf(locale),prefix=locale==='he'?'/':'/'+locale+'/';
 const chosen=route==='journey'?films.filter(x=>['life','social','voice'].includes(x[1])).slice(0,4):films;
 const cards=chosen.map(([id,cat,t])=>{
  const name=esc(t[idx]),src='https://www.youtube.com/watch?v='+id,slot='premiere-slot-'+id;
  return '<article class="premiere-card" data-premiere-film="'+id+'" data-seven-embed="https://www.youtube-nocookie.com/embed/'+id+'" data-seven-player-title="'+name+'"><a class="premiere-cover" href="'+src+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(l[1])+': '+name+'"><img src="/assets/original-premiere-20261206/'+id+'.jpg" alt="'+name+'" width="320" height="180" loading="lazy" decoding="async"><span aria-hidden="true">▶</span></a><h3>'+name+'</h3><div class="premiere-actions"><button type="button" data-seven-play data-seven-close="'+esc(l[2])+'" aria-expanded="false" aria-controls="'+slot+'" hidden>'+esc(l[1])+' ▶</button><a href="'+src+'" target="_blank" rel="noopener noreferrer">'+esc(l[3])+' ↗</a></div><div class="seven-media-slot" id="'+slot+'" hidden></div></article>';
 }).join('');
 return '<section id="original-premiere" class="original-premiere" data-original-premiere aria-labelledby="premiere-title"><header><h2 id="premiere-title">'+esc(l[0])+'</h2><a href="'+prefix+'media/#original-screening-room">'+esc(l[4])+' ↗</a></header><p class="premiere-note">'+esc(l[5])+'</p><div class="premiere-reel" tabindex="0" role="group" aria-label="'+esc(l[0])+'">'+cards+'</div></section>';
}
export async function installOriginalPremiere(out,sourceRoot=process.cwd()){
 const fixture=JSON.parse(await fs.readFile(path.join(sourceRoot,'scripts/fixtures/original-media-premiere-20261206.json'),'utf8'));
 const archive=JSON.parse(await fs.readFile(path.join(out,'knowledge/impact-archive-20261205.json'),'utf8'));
 assert.equal(fixture.records.length,films.length);
 const assets=path.join(out,'assets/original-premiere-20261206');
 await fs.mkdir(assets,{recursive:true});
 for(const [id] of films){
  assert.ok(archive.records.some(x=>x.id===id&&x.owner===true&&x.platform==='YouTube'&&x.url==='https://www.youtube.com/watch?v='+id),'Unapproved media '+id);
  const row=fixture.records.find(x=>x.id===id);
  assert.ok(row&&row.source==='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg');
  const bytes=Buffer.from(row.jpegBase64,'base64');
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),row.sha256);
  assert.ok(bytes[0]===255&&bytes[1]===216&&bytes[2]===255&&bytes.length>3000);
  await fs.writeFile(path.join(assets,id+'.jpg'),bytes);
 }
 for(const locale of Object.keys(copy)){
  for(const route of ['','media','journey']){
   const file=path.join(out,locale==='he'?'':locale,route,'index.html');
   let html=await fs.readFile(file,'utf8');
   assert.ok(html.includes('media-facades-20261204.js')&&!html.includes('data-original-premiere '));
   const mount=route===''?/<section\b[^>]*\bid="editorial-opening"/i:route==='media'?/<section\b[^>]*\bid="original-screening-room"/i:/<section\b[^>]*\bid="journey-public-echo"/i;
   assert.match(html,mount,'Missing premiere mount '+locale+'/'+route);
   html=html.replace(mount,m=>renderPremiere(locale,route)+'\n'+m).replace('</head>',style+'</head>');
   await fs.writeFile(file,html);
  }
 }
 console.log('ORIGINAL_PREMIERE: 7 verified source JPEGs, 12 localized displays, opt-in original video players');
}
