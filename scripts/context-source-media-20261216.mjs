import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Only exact, editorially reviewed source identities. Never infer evidence from keywords.
export const contextualTargets={
  '': {
    'now-pulse':['first-person-recording'],
    'storyflow':['channel13-interview','legacy-holon-newspaper-cover'],
    'originals':['music-bizzi','starton-video','first-person-recording'],
    'impact-wall':['first-person-recording'],
    'media':['starton-video'],
  },
  journey:{work:['channel13-interview','legacy-holon-newspaper-cover']},
  influence:{
    'meta-activity-map':['legacy-holon-newspaper-cover'],
    'external-echoes':['music-bizzi','return-interview','legacy-holon-newspaper-cover'],
  },
};
const locales=['he','en','ru','ar'];
const allowedRepresentation=new Set(['original-publication-poster','original-exhibit','original-photo']);
const allowedRights=new Set(['owned','external-citation']);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const css='<style id="seven-context-evidence-css">a[data-seven-context-evidence] > .seven-context-evidence-img{display:block;width:100%;max-width:22rem;height:auto;max-height:15rem;object-fit:contain;object-position:center;background:#161616;border-radius:.7rem;margin-block:.5rem}a[data-seven-context-evidence] > .seven-context-evidence-credit{display:block;font-size:.72rem;line-height:1.35;margin-bottom:.5rem;opacity:.85}</style>';
const attr=(markup,name)=>{const match=markup.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)','i'));return match?.[1]??match?.[2]??''};
const decode=s=>s.replace(/&amp;|&#38;|&#x26;/gi,'&');
export function verifyContextRecord(r){
 if(!r||!allowedRepresentation.has(r.representation)||!allowedRights.has(r.rights)||!/^\/assets\/[A-Za-z0-9_./-]+$/.test(r.src)||r.src.split('/').includes('..')||!/^https:\/\//.test(r.source)||!Number.isInteger(r.width)||!Number.isInteger(r.height)||r.width<=0||r.height<=0||!/^[a-f0-9]{64}$/.test(r.sha256)||!r.credit||locales.some(l=>!r['caption_'+l]))throw Error('Invalid source-context media '+r?.id);
 return r;
}
export function attachContextMedia(html,route,locale,records){
 const target=contextualTargets[route];if(!target)return {html,placements:[]};
 if(!locales.includes(locale))throw Error('Unknown locale '+locale);
 const lookup=new Map(records.map(r=>[r.id,r]));
 const active=new Map(Object.entries(target).map(([section,ids])=>[section,ids.map(id=>verifyContextRecord(lookup.get(id)))]));
 const stack=[],placements=[],seen=new Set();
 const result=html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<section\b[^>]*>|<\/section\s*>|<a\b[^>]*>[\s\S]*?<\/a\s*>/gi,tag=>{
  if(/^<(?:script|style)\b/i.test(tag))return tag;
  if(/^<section\b/i.test(tag)){stack.push(attr(tag,'id'));return tag}
  if(/^<\/section/i.test(tag)){stack.pop();return tag}
  const section=[...stack].reverse().find(id=>active.has(id));if(!section)return tag;
  const open=tag.match(/^<a\b[^>]*>/i)?.[0];if(!open)return tag;
  const source=decode(attr(open,'href'));
  const r=active.get(section).find(x=>x.source===source);if(!r)return tag;
  const key=section+'\0'+r.id;
  if(seen.has(key))return tag;
  if(/data-seven-context-evidence=|<(?:img|video|audio|iframe)\b/i.test(tag)){seen.add(key);return tag}
  seen.add(key);
  const figure='<img class="seven-context-evidence-img" src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+esc(r['caption_'+locale])+'" loading="lazy" decoding="async"><small class="seven-context-evidence-credit">'+esc(r.credit)+'</small>';
  placements.push({section,id:r.id,source:r.source,representation:r.representation});
  return open.slice(0,-1)+' data-seven-context-evidence="'+esc(r.id)+'" data-seven-context-representation="'+esc(r.representation)+'">'+figure+tag.slice(open.length);
 });
 return {html:placements.length&&!result.includes('id="seven-context-evidence-css"')?result.replace(/<\/head>/i,css+'</head>'):result,placements};
}
export async function installContextSourceMedia(output){
 const {records}=JSON.parse(await readFile('data/public-media.json','utf8'));
 const used=new Set(Object.values(contextualTargets).flatMap(t=>Object.values(t).flat()));
 for(const id of used){const r=verifyContextRecord(records.find(x=>x.id===id));const bytes=await readFile(path.join(output,r.src.slice(1)));if(createHash('sha256').update(bytes).digest('hex')!==r.sha256)throw Error('Source-context digest mismatch '+id)}
 let count=0,pages=0;
 for(const route of Object.keys(contextualTargets))for(const locale of locales){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  const page=await readFile(file,'utf8');
  const result=attachContextMedia(page,route,locale,records);
  if(result.placements.length){await writeFile(file,result.html,'utf8');count+=result.placements.length;pages++}
 }
 console.log('CONTEXT_SOURCE_MEDIA: '+count+' exact-source placements across '+pages+' localized pages');
}
