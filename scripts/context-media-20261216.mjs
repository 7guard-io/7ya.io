import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Contextual projection of EXISTING public media, not an ingestion store.
// Explicit editorial mappings; no arbitrary fallback image or new source claim.
export const routes=Object.freeze({
 '':['roots','legacy-holon-newspaper-cover','channel13-interview'],
 'journey':['roots','legacy-holon-newspaper-cover','neighborhood'],
 'history':['roots','legacy-holon-newspaper-cover','music-excel'],
 'igor-vepretski':['meta-vis-00168','channel13-interview','legacy-holon-newspaper-cover'],
 'influence':['radio','meta-vis-00319','channel13-interview'],
 'media':['meta-vis-00319','meta-vis-00645','music-excel'],
 'starton':['neighborhood','yt-cRdXv2txHwA','legacy-starton-working-portrait'],
 'research':['research-conversation','portfolio-3XxoBtSL2pg','legacy-lecture-presentation'],
 'evidence':['legacy-holon-newspaper-cover','channel13-interview','portfolio-3XxoBtSL2pg'],
 'create':['yt-sJhjAUaNF20','meta-vis-00652','yt-cRdXv2txHwA'],
 'articles':['legacy-holon-newspaper-cover','research-conversation'],
 'talk':['channel13-interview','radio','research-conversation'],
 'response-ai':['research-conversation','radio']
});
const copy={
 he:['מדיה מקורית בהקשר','פריטים מהארכיון הקנוני הקשורים לנושא העמוד.','למקור','תצוגת פרסום','תצלום מקורי','מוצג ארכיוני'],
 en:['Original media in context','Source-linked items from the canonical archive relevant to this page.','Open source','Publication preview','Original photo','Archive exhibit'],
 ru:['Оригинальные материалы в контексте','Материалы канонического архива, относящиеся к теме страницы.','К источнику','Превью публикации','Оригинальное фото','Архивный экспонат'],
 ar:['وسائط أصلية في سياقها','مواد من الأرشيف المرجعي مرتبطة بموضوع هذه الصفحة.','إلى المصدر','معاينة المنشور','صورة أصلية','معروض أرشيفي']
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const representations={'original-publication-poster':3,'original-photo':4,'original-exhibit':5};
const hosts=new Set(['7ya.io','www.youtube.com','www.instagram.com','www.facebook.com','holon.mynet.co.il']);
function sourceOK(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.has(u.hostname)}catch{return false}}
export function eligible(r){
 return Boolean(r&&['owned','external-citation'].includes(r.rights)&&Object.hasOwn(representations,r.representation)
 && /^\/assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(?:webp|jpg|jpeg|png)$/i.test(r.src||'')
 && !r.src.includes('..')&&sourceOK(r.source)&&/^[a-f0-9]{64}$/.test(r.sha256||'')
 && Number.isSafeInteger(r.width)&&r.width>0&&Number.isSafeInteger(r.height)&&r.height>0
 && Object.keys(copy).every(l=>typeof r['caption_'+l]==='string'&&r['caption_'+l].trim()));
}
export function missingRecords(html,ids,registry){
 const byId=new Map(registry.map(r=>[r.id,r]));const seen=new Set();
 return ids.map(id=>byId.get(id)).filter(r=>eligible(r)&&!html.includes(r.src)&&!seen.has(r.src)&&(seen.add(r.src),true));
}
export function render(locale,records){
 if(!records.length)return '';
 const t=copy[locale];
 const cards=records.map(r=>'<figure data-context-media-id="'+esc(r.id)+'"><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+esc(r['caption_'+locale])+'" loading="lazy" decoding="async"></a><figcaption><small>'+esc(t[representations[r.representation]])+'</small><p>'+esc(r['caption_'+locale])+'</p><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer">'+esc(t[2])+' ↗</a></figcaption></figure>').join('');
 return '<section class="context-media" data-context-media aria-labelledby="context-media-title"><h2 id="context-media-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><div class="context-media-grid">'+cards+'</div></section>';
}
const style='<style data-context-media-style>.context-media{max-width:1100px;margin:clamp(1rem,4vw,3rem) auto;padding:clamp(.8rem,3vw,1.6rem);box-sizing:border-box}.context-media-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:1rem}.context-media figure{margin:0;min-width:0;overflow-wrap:anywhere}.context-media img{display:block;width:100%;height:auto;max-height:24rem;object-fit:contain;background:#161918;border-radius:.55rem}.context-media figcaption{padding:.65rem 0}.context-media figcaption p{margin:.35rem 0}.context-media a:focus-visible{outline:2px solid currentColor;outline-offset:4px}</style>';
export async function installContextMedia(output,root){
 const {records}=JSON.parse(await fs.readFile(path.join(root,'data','public-media.json'),'utf8'));
 const verified=[];
 for(const r of records.filter(x=>Object.values(routes).flat().includes(x.id)&&eligible(x))){
  try{const bytes=await fs.readFile(path.join(output,r.src.slice(1)));
   if(createHash('sha256').update(bytes).digest('hex')===r.sha256)verified.push(r);
   else console.warn('CONTEXT_MEDIA withheld hash mismatch: '+r.id);
  }catch{console.warn('CONTEXT_MEDIA withheld unavailable asset: '+r.id)}
 }
 let added=0,checked=0;
 for(const locale of Object.keys(copy))for(const [route,ids] of Object.entries(routes)){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  let html;try{html=await fs.readFile(file,'utf8')}catch(e){if(e.code==='ENOENT')continue;throw e}
  checked++;
  if(html.includes('data-context-media')||!/<\/main\s*>/i.test(html)||!html.includes('</head>'))continue;
  const rows=missingRecords(html,ids,verified);
  if(!rows.length)continue;
  html=html.replace(/<\/main\s*>/i,m=>render(locale,rows)+m).replace('</head>',style+'</head>');
  await fs.writeFile(file,html,'utf8');added+=rows.length;
 }
 console.log('CONTEXT_MEDIA: '+checked+' localized routes checked; '+added+' missing placements supplied from hash-matched public catalog; no new media ingestion');
}
