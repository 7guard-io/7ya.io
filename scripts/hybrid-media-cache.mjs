import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {readResearchDerivatives} from './research-media-derivatives.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
// A narrow allowlist of already-public local files and their existing video identities.
// No provider downloads, new image rights assertions, or private registry inputs.
const videos=[
 ['fxFAUrb1h0M','assets/personal-moments-20261204/fxFAUrb1h0M.webp',480,360,'c649741880c557593d57f3292488360edfad8815fd80e7833d8188d11b6a5f9d',['הסיפור שלי — תצוגה מקדימה','My story — video preview','Моя история — превью видео','قصتي — معاينة الفيديو']],
 ['jRjZjpqAgEw','assets/personal-moments-20261204/jRjZjpqAgEw.webp',480,360,'688ca809cf230839f54b22542a831cb4269b8aa1624ad92926eaee47d858c7fd',['BIZZI — קליפ מוזיקלי','BIZZI — music video','BIZZI — музыкальное видео','BIZZI — فيديو موسيقي']],
 ['SOx8DUXFIEw','assets/personal-moments-20261204/SOx8DUXFIEw.webp',480,360,'ad91af005224ce52720be8b01ff1a0ffc2753ecec972d50d7f1057dcaf331cfc',['StartOn — סרטון המיזם','StartOn — project video','StartOn — видео проекта','StartOn — فيديو المشروع']],
 ['kS2CRiqRaXo','assets/personal-moments-20261204/kS2CRiqRaXo.webp',480,360,'a1d4729c96525e4274ae91cff42d8add6419ee0739ca42b36d34fddcda7b38ff',['עדות אישית על השירות','Personal account of service','Личный рассказ о службе','شهادة شخصية عن الخدمة']],
 ['3h-oEuW8GJI','assets/recordings/3h-oEuW8GJI.webp',480,270,'29926bf270407605f9f2a04300348090e47390041a1537d0855e7bb69f43dee2',['פודקאסט וידאו','Video podcast','Видеоподкаст','بودكاست مرئي']],
 ['AE5hDzLM5XU','assets/recordings/AE5hDzLM5XU.webp',480,360,'64b72ade1ca2716223f6e59dc45600b42835a19336c84db2d168b3b0285e56b2',['ערוץ 13 — ראיון','Channel 13 — interview','Канал 13 — интервью','القناة 13 — مقابلة']],
 ['k9haTADKG3M','assets/recordings/k9haTADKG3M.jpg',320,180,'24943ee58d5352cd0d46361e214e839da0e997efaae5c14cd4c2641afd55ae78',['Joy stick · NAWAN1 — פרסום חיצוני','Joy stick · NAWAN1 — external publication','Joy stick · NAWAN1 — внешняя публикация','Joy stick · NAWAN1 — منشور خارجي']]
];
const portraits=[
 ['assets/igor-home-portrait-20260712.webp',1600,1600,'5403ce8a82baf1e0440ab238702e4398b36ec595389e196e0ed24ff3ccb00ef4',['דיוקן איגור ופרצקי','Igor Vepretski portrait','Портрет Игоря Вепрецкого','صورة إيغور فيبريتسكي']],
 ['assets/personal-hero-20260716/igor-closeup.webp',1200,1200,'d1e2c1df9ec4763f2bfcea90b02a7eb4fa22fdbd8390ab3c5a86037456fe8fb2',['דיוקן מקרוב','Close-up portrait','Портрет крупным планом','صورة مقرّبة']],
 ['assets/personal-hero-20260716/igor-speaker.webp',1120,1400,'af02a949bd3d5c70abc9d64987fc89bc2e4c4134d275f2ecbbb15bc324f9f96f',['איגור ופרצקי — במה','Igor Vepretski — speaking','Игорь Вепрецкий — выступление','إيغور فيبريتسكي — على المنصة']]
];
const alt=labels=>Object.fromEntries(['he','en','ru','ar'].map((l,i)=>[l,labels[i]]));
export async function readHybridMedia(root){
 const entries=[...videos.map(([id,file,width,height,hash,labels])=>({id,file,width,height,hash,labels,source_url:'https://www.youtube.com/watch?v='+id,kind:'existing video preview'})),...portraits.map(([file,width,height,hash,labels])=>({file,width,height,hash,labels,source_url:'https://7ya.io/'+file,kind:'existing portrait'}))];
 return Promise.all(entries.map(async({id,file,width,height,hash,labels,source_url,kind})=>{
  const b=await fs.readFile(path.join(root,file));
  if(sha(b)!==hash)throw Error('HYBRID existing asset hash changed: '+file);
  return {asset_id:'sha256:'+hash,source_path:file,source_sha256:hash,source_bytes:b.length,source_width:width,source_height:height,source_url,kind,rights_status:'EXISTING_PUBLIC_SCOPE_ONLY',independent_rights_review:'PENDING',capture_date:null,alt:alt(labels),...(id?{video_id:id}:{}),variants:[]};
 }));
}
export function optimizeHybridHtml(html,rows){
 const map=new Map(rows.filter(r=>r.video_id).map(r=>['https://i.ytimg.com/vi/'+r.video_id+'/hqdefault.jpg',r]));
 return html.replace(/<img\b[^>]*>/gi,tag=>{
  const r=map.get(tag.match(/\ssrc=(["'])(.*?)\1/i)?.[2]);
  if(!r||/\sfetchpriority=(["'])high\1/i.test(tag)||/\ssrcset=/i.test(tag))return tag;
  return tag.replace(/\ssrc=(["']).*?\1/i,' src="/'+r.source_path+'"')
   .replace(/\s(?:width|height)=(["']).*?\1/gi,'')
   .replace(/\s*\/?>$/,' width="'+r.source_width+'" height="'+r.source_height+'">');
 });
}
export async function installHybridMedia(root,files){
 const rows=await readHybridMedia(root);
 let touched=0;
 for(const rel of files.filter(f=>f.endsWith('.html'))){
  const f=path.join(root,rel),before=await fs.readFile(f,'utf8'),after=optimizeHybridHtml(before,rows);
  if(before!==after){await fs.writeFile(f,after,'utf8');touched++;}
 }
 const research=await readResearchDerivatives(root);
 const manifest={schema:1,scope:'Existing public media only; not independent rights approval; no new publication authorization',assets:[...rows,...research.assets],gap_counts:{hybrid_video_without_local_candidate:1,research_preview_images_without_canonical_match:6}};
 if(new Set(manifest.assets.map(r=>r.asset_id)).size!==manifest.assets.length)throw Error('Duplicate media identity');
 await fs.writeFile(path.join(root,'assets/media-manifest.json'),JSON.stringify(manifest,null,2)+'\n','utf8');
 console.log('HYBRID_MEDIA_CACHE: PASS ('+rows.length+' existing assets, '+touched+' HTML files; '+manifest.assets.length+' manifest rows)');
}
