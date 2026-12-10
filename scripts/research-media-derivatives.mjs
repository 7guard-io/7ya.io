import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const directory='assets/research-original-20261210';
const sha=b=>createHash('sha256').update(b).digest('hex');
const get=async(root,file)=>JSON.parse(await fs.readFile(path.join(root,file),'utf8'));
const safe=(file,ext)=>typeof file==='string'&&file.startsWith(directory+'/')&&!file.slice(directory.length+1).includes('/')&&!file.includes('..')&&file.endsWith(ext);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export async function readResearchDerivatives(root){
 const m=await get(root,directory+'/responsive-derivatives.json'), canonical=new Map(),seen=new Set(),variants=new Set();
 if(m.schema!==1||!Array.isArray(m.assets)||m.assets.length!==9)throw Error('Invalid derivative manifest');
 for(const f of ['carousel-provenance.json','publication-art-provenance.json']){
  for(const r of (await get(root,directory+'/'+f)).assets){const source=r.path||directory+'/'+r.file;if(canonical.has(source))throw Error('Duplicate provenance');canonical.set(source,{...r,registry:directory+'/'+f});}
 }
 for(const r of m.assets){
  const c=canonical.get(r.source_path);
  if(!c||!safe(r.source_path,'.jpg')||seen.has(r.source_path)||r.asset_id!=='sha256:'+c.sha256||r.source_sha256!==c.sha256||r.provenance_registry!==c.registry||r.archive_date!==c.archive_date||r.kind!==c.kind||r.rights_status!=='EXISTING_PUBLIC_SCOPE_ONLY'||r.independent_rights_review!=='PENDING')throw Error('Outside canonical provenance: '+r.source_path);
  seen.add(r.source_path);
  const original=await fs.readFile(path.join(root,r.source_path));
  if(sha(original)!==c.sha256||original.length!==r.source_bytes||!Number.isInteger(r.source_width)||!Number.isInteger(r.source_height)||r.source_width<1||r.source_height<1)throw Error('Changed research original');
  if(!['he','en','ru','ar'].every(l=>typeof r.alt?.[l]==='string'&&r.alt[l].trim()))throw Error('Incomplete alt metadata');
  if(!Array.isArray(r.variants)||r.variants.length!==2)throw Error('Expected two sizes');
  let previous=0;
  for(const v of r.variants){
   if(!safe(v.path,'.webp')||variants.has(v.path)||!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<=previous||v.width>r.source_width||v.height!==Math.round(r.source_height*v.width/r.source_width))throw Error('Bad variant: '+v.path);
   previous=v.width;variants.add(v.path);
   const b=await fs.readFile(path.join(root,v.path));
   if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||sha(b)!==v.sha256||b.length!==v.bytes)throw Error('Invalid derivative bytes: '+v.path);
  }
 }
 if(seen.size!==canonical.size)throw Error('Incomplete research artwork coverage');
 return m;
}
export function optimizeResearchHtml(html,m,locale){
 const rows=new Map(m.assets.map(r=>['/'+r.source_path,r]));
 return html.replace(/<img\b[^>]*>/gi,tag=>{
  const r=rows.get(tag.match(/\ssrc=(["'])(.*?)\1/i)?.[2]);if(!r)return tag;
  const [mobile,desktop]=r.variants;
  const alt=tag.match(/\salt=(["'])(.*?)\1/i)?.[2]||esc(r.alt[locale]||r.alt.en);
  const kept=tag.replace(/\s(?:src|srcset|sizes|width|height|loading|decoding|fetchpriority|alt)=(["']).*?\1/gi,'').replace(/\s*\/?>$/,'');
  return kept+' src="/'+desktop.path+'" srcset="/'+mobile.path+' '+mobile.width+'w, /'+desktop.path+' '+desktop.width+'w" sizes="(max-width: 680px) 92vw, 540px" width="'+desktop.width+'" height="'+desktop.height+'" loading="lazy" decoding="async" alt="'+alt+'">';
 });
}
export async function installResearchDerivatives(root,files){
 const m=await readResearchDerivatives(root);let touched=0;
 for(const rel of files.filter(p=>p.endsWith('.html'))){
  const file=path.join(root,rel),before=await fs.readFile(file,'utf8'),locale=rel.split(/[\\/]/)[0];
  const after=optimizeResearchHtml(before,m,['en','ru','ar'].includes(locale)?locale:'he');
  if(after!==before){await fs.writeFile(file,after,'utf8');touched++;}
 }
 if(!touched)throw Error('Research media integration missing');
 console.log('RESEARCH_MEDIA_DERIVATIVES: PASS ('+m.assets.length+' originals, '+touched+' HTML files)');
}
