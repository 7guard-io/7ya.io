import {readFile,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {topLevelChildren} from './compact-personal-experience.mjs';
const firstPerson={
 he:['כתיבה בגוף ראשון','שני פרסומים אישיים מהארכיון','בלוג אישי · 16.01.2023','מסע החיים בגוף ראשון · 07.10.2024','לקריאת הפרסום המקורי','תצלום ארכיוני להקשר — לא בהכרח מתוך הפרסום'],
 en:['In my own words','Two personal publications from the archive','Personal blog · 16 Jan 2023','A life story in my own words · 7 Oct 2024','Read the original publication','Contextual archival photograph — not necessarily from the publication'],
 ru:['Своими словами','Две авторские публикации из архива','Личный блог · 16.01.2023','История жизни от первого лица · 07.10.2024','Читать оригинальную публикацию','Архивное фото для контекста — не обязательно из публикации'],
 ar:['بكلماتي الخاصة','منشوران شخصيان من الأرشيف','مدونة شخصية · 16.01.2023','قصة الحياة بلسان صاحبها · 07.10.2024','اقرأ المنشور الأصلي','صورة أرشيفية للسياق — ليست بالضرورة من المنشور']
};
const firstPersonSources=[
 {id:'legacy-starton-working-portrait',url:'https://vepretski.blogspot.com/2023/01/blog-post.html',date:'2023-01-16'},
 {id:'police-photo',url:'https://medium.com/@igor.vepretski/igor-vepretski-from-troubled-beginnings-to-social-impact-a-journey-of-resilience-and-purpose-253aa8af266d',date:'2024-10-07'}
];
const routes={
  entity:{match:'id="timeline"',ids:['police-photo','legacy-starton-working-portrait']},
  articles:{match:'press-intro',ids:['legacy-radio-studio-conversation',...firstPersonSources.map(x=>x.id)],firstPerson:true},
  '7ya':{match:'class="identity"',cards:{Igor:'legacy-service-portrait',StartOn:'legacy-starton-working-portrait','History Song':'legacy-studio-behind-scenes','7YA':'legacy-creative-collaboration'}}
};
const labels={he:'\u05de\u05e7\u05d5\u05e8',en:'Original source',ru:'\u041e\u0440\u0438\u0433\u0438\u043d\u0430\u043b',ar:'\u0627\u0644\u0645\u0635\u062f\u0631'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const css='<style id="route-original-context-css">.route-original-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem;margin-block:1.25rem}.route-original-context{margin:0;min-width:0;overflow:hidden;border:1px solid currentColor;border-radius:.85rem}.route-original-context img{display:block;width:100%;height:auto;max-height:24rem;object-fit:contain;background:#151515}.route-original-context figcaption{padding:.65rem .85rem;font-size:.875rem;line-height:1.5}.route-original-context figcaption a{display:inline-block;margin-inline-start:.5rem;text-decoration:underline}.identity article .route-original-context{margin-block:.8rem}.first-person-recovery{margin-block:2rem}.first-person-card{min-width:0;border:1px solid currentColor;border-radius:1rem;overflow:hidden}.first-person-card .route-original-context{border:0;border-radius:0}.first-person-copy{padding:1rem}.first-person-copy h3{margin-block:.5rem}.first-person-copy a{text-decoration:underline}</style>';
export async function installRouteOriginalContext(out){
 const {records}=JSON.parse(await readFile('data/public-media.json','utf8'));let count=0;
 for(const [route,config] of Object.entries(routes))for(const locale of Object.keys(labels)){
  const file=path.join(out,locale==='he'?'':locale,route,'index.html');let page=await readFile(file,'utf8');
  const main=page.match(/(<main\b[^>]*>)([\s\S]*?)<\/main>/i);
  if(!main)throw Error('Missing main '+file);
  const body=main[2],target=topLevelChildren(body).find(x=>x.opening.includes(config.match));
  if(!target)throw Error('Missing section '+file);
  const figures=new Map();
  for(const id of config.ids||Object.values(config.cards)){
   const r=records.find(x=>x.id===id);
   if(!r||r.rights!=='owned'||!['original-photo','original-exhibit'].includes(r.representation)||!r.src.startsWith('/assets/')||r.source!=='https://7ya.io'+r.src||!r['caption_'+locale]||!r.width||!r.height||page.includes(r.src))throw Error('Unapproved or duplicate contextual media '+id+' '+file);
   await access(path.join(out,r.src.slice(1)));
   const caption=esc(r['caption_'+locale]);
   figures.set(id,'<figure class="route-original-context" data-route-original="'+esc(id)+'"><img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+caption+'" loading="lazy" decoding="async"><figcaption>'+caption+' <a href="'+esc(r.source)+'">'+esc(labels[locale])+'</a></figcaption></figure>');
  }
  let section=body.slice(target.start,target.end);
  if(config.cards){for(const [heading,id] of Object.entries(config.cards)){const anchor='<h2>'+heading+'</h2>';if(!section.includes(anchor))throw Error('Missing identity card '+heading+' '+file);section=section.replace(anchor,anchor+figures.get(id));}}
  else if(config.firstPerson){
   const t=firstPerson[locale];
   const cards=firstPersonSources.map((r,i)=>'<article class="first-person-card" data-first-person-source="'+esc(r.date)+'">'+figures.get(r.id)+'<div class="first-person-copy"><p><small>'+esc(t[5])+'</small></p><h3><time datetime="'+esc(r.date)+'">'+esc(t[2+i])+'</time></h3><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t[4])+'</a></div></article>').join('');
   section=section.replace(/<\/section>\s*$/,'<div class="route-original-strip">'+figures.get('legacy-radio-studio-conversation')+'</div><div class="first-person-recovery" data-first-person-recovery aria-labelledby="first-person-title"><h2 id="first-person-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><div class="route-original-strip">'+cards+'</div></div></section>');
  }
  else{section=section.replace(/<\/section>\s*$/,'<div class="route-original-strip">'+[...figures.values()].join('')+'</div></section>');}
  for(const id of figures.keys())if(!section.includes('data-route-original="'+id+'"'))throw Error('Failed placement '+id);
  page=page.replace(main[0],()=>main[1]+body.slice(0,target.start)+section+body.slice(target.end)+'</main>').replace('</head>',css+'</head>');
  await writeFile(file,page,'utf8');count+=figures.size;
 }
 console.log('ROUTE_ORIGINAL_CONTEXT: '+count+' localized placements across 12 pages');
}
