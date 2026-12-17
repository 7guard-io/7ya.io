import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const repo=process.env.ARCHIVE_REPO || process.cwd();
const commit=process.env.ARCHIVE_COMMIT || execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const read=p=>JSON.parse(execFileSync('git',['-C',repo,'show',commit+':'+p],{maxBuffer:30_000_000,encoding:'utf8'}));
const hash=(...s)=>createHash('sha256').update(s.join(':')).digest('hex').slice(0,32);
const q=v=>v==null?'NULL':typeof v==='number'&&Number.isFinite(v)?String(v):"'"+String(v).replace(/\0/g,'').replace(/'/g,"''")+"'";
const insert=(table,row)=>'INSERT OR IGNORE INTO '+table+' ('+Object.keys(row).join(',')+') VALUES ('+Object.values(row).map(q).join(',')+');';
const day=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v)&&Number.isFinite(Date.parse(v))?v:null;
const clean=v=>typeof v==='string'&&v.trim()?v.trim().slice(0,500):null;
const now=new Date().toISOString();
function locator(value){
 try{
  const u=new URL(value); if(u.protocol!=='https:'||u.username||u.password)return null;
  const h=u.hostname.toLowerCase().replace(/^www\./,'');let m;
  if((h==='youtube.com'||h==='m.youtube.com'||h==='music.youtube.com')&&(m=u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/)?.[1])||h==='youtu.be'&&(m=u.pathname.split('/')[1])){
   if(!/^[\w-]{11}$/.test(m))return null;return {platform:'youtube',external_id:m,url:'https://www.youtube.com/watch?v='+m};
  }
  if(h==='instagram.com'&&(m=u.pathname.match(/^\/(p|reel|tv)\/([\w-]+)\/?$/)))return {platform:'instagram',external_id:m[2],url:'https://www.instagram.com/'+m[1]+'/'+m[2]+'/'};
  if(h==='tiktok.com'&&(m=u.pathname.match(/^\/(@[\w.-]+)\/video\/(\d+)\/?$/)))return {platform:'tiktok',external_id:m[2],url:'https://www.tiktok.com/'+m[1]+'/video/'+m[2],account:m[1]};
  if(['facebook.com','m.facebook.com','web.facebook.com','fb.watch'].includes(h)){
   if(h==='fb.watch'&&!/^\/[\w-]+\/?$/.test(u.pathname))return null;
   if(h!=='fb.watch'&&!(/\/(?:posts|videos|reel|photo|permalink|share)\//.test(u.pathname)||['/story.php','/permalink.php','/watch/','/photo.php'].includes(u.pathname)))return null;
   for(const k of [...u.searchParams.keys()])if(!['v','id','story_fbid','fbid'].includes(k))u.searchParams.delete(k);
   u.hostname=h==='fb.watch'?h:'www.facebook.com';u.hash='';u.pathname=u.pathname.replace(/\/$/,'')||'/';
   return {platform:'facebook',external_id:u.toString(),url:u.toString()};
  }
  if(h==='linkedin.com'&&/^\/(?:posts\/|feed\/update\/urn:li:)/.test(u.pathname)){
    u.search='';u.hash='';u.hostname='www.linkedin.com';return {platform:'linkedin',external_id:u.pathname.replace(/\/$/,''),url:u.toString()};
  }
  if(['x.com','twitter.com'].includes(h)&&(m=u.pathname.match(/^\/[^/]+\/status\/(\d+)/)))return {platform:'x',external_id:m[1],url:'https://x.com'+m[0]};
  // For already reviewed editorial sources only: reject credentials, trackers and all query strings.
  if(['mynet.co.il','holon.mynet.co.il','13tv.co.il','14tv.co.il','zman.co.il','hidabroot.org','103fm.maariv.co.il','open.spotify.com','music.apple.com','podbean.com','podtail.com','nrg.co.il'].some(x=>h===x||h.endsWith('.'+x))&&u.pathname.length>2&&!u.search){u.hash='';return {platform:h,external_id:u.toString(),url:u.toString()};}
 }catch{}return null;
}
const tables={provenance:new Map(),publishers:new Map(),archive_records:new Map(),media_assets:new Map(),social_posts:new Map(),moments:new Map(),metrics:new Map()};
const stats={}; const accepted=new Map();
function add(t,r){if(!tables[t].has(r.id))tables[t].set(r.id,r);}
function prov(path,rowid,loc,notes){
 const id=hash('github',commit,path,rowid);add('provenance',{id,source_type:'import',source_name:'github-approved-public',source_url:'https://github.com/7guard-io/7ya.io/blob/'+commit+'/'+path,adapter:'github-seed',fetched_at:now,notes:clean(notes)});return id;
}
function ingest(path,r,kind){
 const raw=r.url||r.source||r.sourceUrl;const loc=locator(raw);const st=stats[path]??={seen:0,accepted:0,skipped:0};st.seen++;
 if(!loc||r.archive_only===true||r.privacyNote||/QUARANTIN|CONFLICT|PRIVATE|ATTRIBUTION_PENDING|UNKNOWN/i.test(typeof r.verification==='string'?r.verification:'')){st.skipped++;return;}
 if(kind==='master'&&(r.source_class!=='public-url'||/ANALYTICS|SNAPSHOT|COUNTER RECOVERY|CAPACITY|GROUPED RECOVERY|NATIVE MEDIA CHILD/i.test(r.object_type)||/candidate|pending|unresolved|potential/i.test(r.relationship||''))){st.skipped++;return;}
 const id=hash(loc.platform,loc.external_id);
 const provenance_id=prov(path,r.id||loc.external_id,loc,r.evidence||r.verification?.method||r.source_note||(kind==='master'?r.verification:'Reviewed public source index'));
 const title=clean(r.title||r.caption_he);const published_at=day(r.date||r.publishedAt);
 const ownership=typeof r.owned==='boolean'?(r.owned?'owned':'external'):/^owned\b|^owner-published/i.test(r.relationship||'')?'owned':/^external\b|^third-party\b/i.test(r.relationship||'')?'external':'unknown';
 const handle=clean(r.account||loc.account);
 let publisher_id=null;
 if(handle&&/^@[\w.-]+$/.test(handle)){publisher_id=hash('publisher',loc.platform,handle.toLowerCase());add('publishers',{id:publisher_id,platform:loc.platform,external_id:handle.toLowerCase(),handle,verified:0,provenance_id});}
 if(!tables.archive_records.has(id)){add('archive_records',{id,platform:loc.platform,external_id:loc.external_id,publisher_id,title,summary:clean(r.summary),status:'published',source_url:loc.url,published_at,captured_at:now,provenance_id,ownership,cluster:clean(r.theme||r.chapters?.[0])});accepted.set(id,path);}
 else {const a=tables.archive_records.get(id); if(!a.title&&title)a.title=title;if(!a.published_at&&published_at)a.published_at=published_at;if(!a.publisher_id&&publisher_id)a.publisher_id=publisher_id;if(a.ownership==='unknown'&&ownership!=='unknown')a.ownership=ownership;}
 if(['instagram','tiktok','facebook','linkedin','x','youtube'].includes(loc.platform))add('social_posts',{id:hash('post',id),platform:loc.platform,external_id:loc.external_id,publisher_id,archive_id:id,posted_at:published_at,permalink:loc.url,provenance_id});
 if(kind==='curated'&&title)add('moments',{id:hash('moment',id),title,description:clean(r.summary),era:clean(r.theme),occurred_at:published_at,archive_id:id,provenance_id});
 // Only explicitly reviewed original-publication media, never raw social CDN or private paths.
 if(kind==='media'&&['external-citation','owned','cc0'].includes(r.rights)&&typeof r.src==='string'&&/^\/assets\/[a-zA-Z0-9_./%-]+$/.test(r.src)&&!r.src.includes('..')){
   const url='https://7ya.io'+r.src;add('media_assets',{id:hash('media',url),archive_id:id,platform:loc.platform,external_id:hash('asset',url),kind:/\.(webp|jpg|jpeg|png|avif|gif)$/i.test(url)?'image':r.kind,url,alt_text:clean(r.alt||r.caption_he),width:Number.isInteger(r.width)?r.width:null,height:Number.isInteger(r.height)?r.height:null,checksum:clean(r.sha256),source_url:loc.url,provenance_id});
 }
 if(kind==='reviewed'&&loc.platform==='youtube'&&typeof r.image==='string'&&r.image.startsWith('https://i.ytimg.com/vi/'+loc.external_id+'/'))add('media_assets',{id:hash('media',r.image),archive_id:id,platform:loc.platform,external_id:hash('asset',r.image),kind:'image',url:r.image,alt_text:title,source_url:loc.url,provenance_id});
 const measured_at=day(r.metric_as_of),source=clean(r.metric_source);
 if(measured_at&&source)for(const [metric,value] of Object.entries(r.metrics||{}))if(/^(views|likes|reactions|likes_reactions|comments|shares|saves|reach|impressions)$/.test(metric)&&Number.isSafeInteger(value)&&value>=0)add('metrics',{id:hash('metric',id,metric,measured_at,source),subject_type:'archive',subject_id:id,platform:loc.platform,metric,value,unit:'count',measured_at,source,provenance_id});
 st.accepted++;
}
for(const [p,key,k] of [
 ['knowledge/verified-public-media-20261204.json','records','verified'],
 ['knowledge/reviewed-public-media-expansion-20261208.json','records','reviewed'],
 ['knowledge/reviewed-public-catalog-recovery-20261214.json','records','reviewed'],
 ['data/public-media.json','records','media'],
 ['knowledge/social-corpus-20260918.json','moments','curated'],
 ['knowledge/metricool-public-tiktok-snapshot-20261213.json','records','snapshot'],
 ['knowledge/master-public-record-20260918.json','records','master']
])for(const r of read(p)[key])ingest(p,r,k);
const sql=Object.entries(tables).flatMap(([t,rows])=>[...rows.values()].map(r=>insert(t,r))).join('\n')+'\n';
fs.writeFileSync('seed-approved-public.sql',sql);
const counts=Object.fromEntries(Object.entries(tables).map(([k,v])=>[k,v.size]));
const platforms={};for(const a of tables.archive_records.values())platforms[a.platform]=(platforms[a.platform]||0)+1;
const receipt={commit,counts,platforms,sources:stats,sqlBytes:Buffer.byteLength(sql)};
fs.writeFileSync('seed-receipt.json',JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt,null,2));