// Re-surface already approved, artifact-checked material in the relevant life chapter.
const words={
 he:['עוד רגעים מהפרק','למקור','פריים מתועד','מסמך מקורי'],
 en:['More moments from this chapter','Open source','Documented frame','Original document'],
 ru:['Другие моменты этой главы','К источнику','Архивный кадр','Оригинальный документ'],
 ar:['لحظات أخرى من هذا الفصل','إلى المصدر','لقطة موثقة','وثيقة أصلية']
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function selectChapterMoments(archive,stream,chapterFor){
 const out=[], seen=new Set();
 for(const r of archive){
  if(!['owned','external-citation'].includes(r.rights)||!r.src?.startsWith('/assets/')||!r.source||!Object.keys(words).every(l=>r['caption_'+l]))continue;
  if(seen.has(r.src))continue;
  seen.add(r.src);
  out.push({chapter:chapterFor(r),image:r.src,href:r.source,kind:r.kind,text:Object.fromEntries(Object.keys(words).map(l=>[l,[r['caption_'+l],r.date||'']]))});
 }
 for(const r of stream){
  if(!r.image?.startsWith('/assets/')||!r.href||seen.has(r.image)||!Object.keys(words).every(l=>Array.isArray(r.text?.[l])&&r.text[l][0]))continue;
  seen.add(r.image);out.push({...r,kind:r.kind||'frame'});
 }
 return out;
}
export function renderChapterMoments(locale,key,items,localize){
 const t=words[locale],rows=items.filter(r=>r.chapter===key);
 if(!rows.length)return '';
 const cards=rows.map((r,i)=>{
  const [title,note]=r.text[locale];
  const href=r.href.startsWith('/')&&!r.href.startsWith('/assets/')?localize(locale,r.href):r.href;
  return '<a class="life-moment-tile" data-moment-image="'+esc(r.image)+'" data-moment-kind="'+esc(r.kind||'frame')+'" href="'+esc(href)+'"'+(href.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':'')+'><figure><img src="'+esc(r.image)+'" alt="'+esc(title)+'" loading="lazy" decoding="async"></figure><div><small>'+esc(r.kind==='document'?t[3]:t[2])+' · '+String(i+1).padStart(2,'0')+'</small><strong>'+esc(title)+'</strong>'+(note?'<span>'+esc(note)+'</span>':'')+'<em>'+esc(t[1])+' ↗</em></div></a>';
 }).join('');
 return '<div class="life-chapter-moments" data-chapter-moments="'+esc(key)+'" data-moment-count="'+rows.length+'"><h4>'+esc(t[0])+' <span>'+rows.length+'</span></h4><div class="life-moment-mosaic">'+cards+'</div></div>';
}
