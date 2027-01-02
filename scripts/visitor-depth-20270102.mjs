import fs from 'node:fs/promises';
import path from 'node:path';
import {topLevelChildren} from './compact-personal-experience.mjs';

// Keep the source-led opening and place each world's most useful existing
// exhibit before the long catalog. Reorder nodes, never re-create records.
const plans={
 journey:['original-chapters','service-archive'],
 media:['original-screening-room','story-films'],
 music:['music-archive'],
 research:['research-library'],
 starton:['original-starton-gallery','sources','model'],
 influence:['impact-voices','public-impact'],
 create:['creator-workshop','creator'],
 library:['library-explorer','publication-atlas'],
 evidence:['achievement-exhibit'],
 contact:['lanes'],
 'igor-vepretski':['achievement-exhibit','story-films']
};
const labels={
 he:['מסע נוסף בארכיון','אפשר לבחור נושא או לחפש רגע מצולם'],
 en:['Explore another archive moment','Choose a topic or find a photographed moment'],
 ru:['Ещё один момент из архива','Выберите тему или найдите момент на фотографии'],
 ar:['لحظة أخرى من الأرشيف','اختر موضوعاً أو ابحث عن لحظة مصوّرة']
};
const idOf=x=>x.opening.match(/\sid="([^"]+)"/)?.[1]||'';
const css=`
/* Documentary entry: preserve original portraits and readable context. */
html[data-seven-cinema] main[data-seven-depth] > section[data-matte-plate] {
 min-height:0!important; height:auto!important; padding:clamp(20px,4vw,54px)!important;
 gap:clamp(14px,3vw,38px)!important; align-items:center!important; box-sizing:border-box;
}
html[data-seven-cinema] main[data-seven-depth] > section[data-matte-plate] h1{
 font-size:clamp(2rem,4.8vw,4.7rem)!important; line-height:1.08!important;
 max-inline-size:100%; overflow-wrap:anywhere; margin-block:0 .35em!important;
}
main[data-seven-depth] .depth-hero-copy{min-width:0;align-self:center}
main[data-seven-depth="influence"] > section[data-matte-plate] .influence-portrait,
main[data-seven-depth="create"] > section[data-matte-plate] .hero-copy {align-self:start!important}
main[data-seven-depth] .depth-hero-copy .eyebrow{margin:0 0 .7rem}
main[data-seven-depth] .depth-hero-copy .lead{margin:.8rem 0 0;line-height:1.65;max-inline-size:46ch}
html[data-seven-cinema] main[data-seven-depth="media"] > section[data-matte-plate="media"],
html[data-seven-cinema] main[data-seven-depth="library"] > section[data-matte-plate="library"] {
 display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;
}
main[data-seven-depth] .iv-route-opening{margin:0!important;width:100%!important;min-width:0!important;max-width:100%!important;align-self:center}
main[data-seven-depth] .iv-route-opening img{display:block;max-width:100%;height:auto;object-fit:contain}
html[data-seven-cinema] main[data-seven-depth="media"] .visitor-action-nav.exhibit {
 width:100%!important;max-width:none!important;grid-column:1/-1;margin:0!important;background:transparent!important;
}
main[data-seven-depth="media"] .visitor-action-nav.exhibit > div{
 display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important
}
main[data-seven-depth="media"] .visitor-action-nav.exhibit a{min-width:0;min-height:44px;overflow-wrap:anywhere}
main[data-seven-depth="media"] .visitor-action-nav.exhibit img{height:clamp(72px,8vw,108px)!important;width:100%!important;object-fit:cover}
main[data-seven-depth] > .depth-archive-extra { box-sizing:border-box; max-width:1180px;width:calc(100% - 28px);margin:1.1rem auto;border:1px solid #ac9e89;border-radius:12px;background:var(--life-canvas,#f3eee4);color:#241e16}
.depth-archive-extra > summary{cursor:pointer;min-height:44px;padding:16px 18px;font-weight:750;line-height:1.4}
.depth-archive-extra > p{padding:0 18px;margin:0 0 10px;line-height:1.45}
.depth-archive-extra > .ald{width:calc(100% - 18px)!important;margin:0 auto 9px!important;max-width:100%!important}
main[data-seven-depth] > section[id], main[data-seven-depth] > aside[id]{scroll-margin-top:100px}
main[data-seven-depth] .visual-editorial-grid[data-frame-count="5"]{grid-template-columns:repeat(3,minmax(0,1fr))}
main[data-seven-depth] .visual-editorial-grid[data-frame-count="5"] .visual-editorial-frame:first-child{grid-column:span 2}
main[data-seven-depth] .visual-editorial-frame a{background:#ded7cb}
main[data-seven-depth] .visual-editorial-frame img{object-fit:contain!important;filter:none!important}

@media(min-width:761px){
 html[data-seven-cinema] main[data-seven-depth] > section[data-matte-plate] :is(.hero-portrait,.hero-media,.hero-visual) img{
   max-height:510px;object-fit:contain;object-position:center;
 }
}
@media(max-width:760px){
 html[data-seven-cinema] main[data-seven-depth] > section[data-matte-plate]{padding:16px!important;gap:14px!important}
 html[data-seven-cinema] main[data-seven-depth="media"] > section[data-matte-plate="media"],
 html[data-seven-cinema] main[data-seven-depth="library"] > section[data-matte-plate="library"]{
   grid-template-columns:minmax(0,1fr)!important;
 }
 main[data-seven-depth="media"] .visitor-action-nav.exhibit > div{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 main[data-seven-depth="media"] .visitor-action-nav.exhibit img{height:80px!important}
 main[data-seven-depth] > .depth-archive-extra{width:calc(100% - 16px)}
 main[data-seven-depth] .visual-editorial-grid[data-frame-count="5"]{grid-template-columns:repeat(2,minmax(0,1fr))}
 main[data-seven-depth] .visual-editorial-grid[data-frame-count="5"] .visual-editorial-frame:first-child{grid-column:1/-1}
}
@media(forced-colors:active){.depth-archive-extra{border:1px solid CanvasText}}
`;

export function refineDepthHtml(html,route,locale){
 const plan=plans[route];if(!plan)return html;
 const m=html.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
 if(!m||m[1].includes('data-seven-depth'))throw Error('Depth shell: '+route+'/'+locale);
 let body=m[2];let chunks=topLevelChildren(body).map(x=>({...x,markup:body.slice(x.start,x.end)}));
 if(!chunks.length)throw Error('Missing hero: '+route+'/'+locale);
 let hero=chunks[0],extra='';
 // Media/library use a flat grid whose auto placement separated the heading,
 // source image, and introduction. Group the text, let the image breathe.
 if(route==='media'||route==='library'){
  const h=hero.markup.match(/^(<section\b[^>]*>)([\s\S]*?)(<\/section>)$/i);
  if(!h)throw Error('Media hero structure: '+locale+'/'+route);
  const nodes=topLevelChildren(h[2]).map(x=>({...x,markup:h[2].slice(x.start,x.end)}));
  const figure=nodes.find(x=>x.opening.includes('class="iv-route-opening"'));
  const nav=nodes.find(x=>x.opening.includes('class="visitor-action-nav'));
  const archive=nodes.find(x=>idOf(x)==='archive-live-discovery');
  if(!figure||(route==='media'&&(!nav||!archive)))throw Error('Source opening components: '+locale+'/'+route);
  const text=nodes.filter(x=>x!==figure&&x!==nav&&x!==archive);
  hero.markup=h[1]+'<div class="depth-hero-copy">'+text.map(x=>x.markup).join('\n')+'</div>\n'+figure.markup+'\n'+(nav?.markup||'')+h[3];
  if(archive){const c=labels[locale];extra='<details class="depth-archive-extra"><summary>'+c[0]+'</summary><p>'+c[1]+'</p>'+archive.markup+'</details>';}
 }
 const pinned=chunks.slice(1).filter(x=>x.opening.includes('class="visual-editorial"'));
 const primary=plan.map(id=>{
  const found=chunks.find(x=>idOf(x)===id);if(!found)throw Error('Depth primary missing '+locale+'/'+route+'#'+id);return found;
 });
 const moved=new Set([hero,...pinned,...primary]);
 // Preserve every top-level section, including disclosures and links.
 const ordered=route==='media'?[hero,...primary,...pinned]:[hero,...pinned,...primary];
 const rest=chunks.filter(x=>!moved.has(x));
 const rebuilt=ordered.map(x=>x.markup).join('\n')+'\n'+extra+'\n'+rest.map(x=>x.markup).join('\n');
 // A relocation must not drop a source link, image, anchor, or player.
 const signature=(value)=>[...value.matchAll(/\s(?:id|href|src|data-seven-embed)="([^"]+)"/g)].map(m=>m[0].trim()).sort().join('\n');
 if(signature(body)!==signature(rebuilt))throw Error('Depth changed source references: '+locale+'/'+route);
 return html.replace(m[0],()=>m[1].replace(/>$/,' data-seven-depth="'+route+'">')+rebuilt+m[3])
   .replace('/scripts/influence-social-live-20260918.js?v=4', '/scripts/influence-social-live-20260918.js?v=5')
   .replace('</head>','<link rel="stylesheet" href="/styles/7ya-visitor-depth-20270102.css?v=2">\n</head>');
}
export async function installVisitorDepth(output){
 await fs.writeFile(path.join(output,'styles','7ya-visitor-depth-20270102.css'),css,'utf8');
 let count=0;
 for(const locale of ['he','en','ru','ar'])for(const route of Object.keys(plans)){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  const html=await fs.readFile(file,'utf8');await fs.writeFile(file,refineDepthHtml(html,route,locale),'utf8');count++;
 }
 console.log('VISITOR_DEPTH: '+count+' world and supporting pages prioritized; source content retained.');
}
