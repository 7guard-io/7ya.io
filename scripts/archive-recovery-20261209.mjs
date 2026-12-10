import {readFileSync} from 'node:fs';
import {isPubliclyExposable} from './public-projection-policy.mjs';

// Exact public recording IDs already present in the live homepage mosaic on 2026-12-09.
// Dated provider metadata and original thumbnails; playback is opt-in, not guaranteed.
const selected=new Set(["weuWv0tBt1U","sQE6QZvJh9E","D_vPqEwVPOE","sJXEeLOaF2U","7lX2jLj01nU"]);
const records=JSON.parse(readFileSync(new URL('../knowledge/impact-public-posts-20261205.json',import.meta.url),'utf8')).records;
export const recoveredRecordings=records.flatMap(r=>{
  if(!selected.has(r.id)||r.platform!=='YouTube'||!isPubliclyExposable(r,'social')||
     r.url!=='https://www.youtube.com/watch?v='+r.id||!r.title||
     !/^\d{4}-\d{2}-\d{2}$/.test(r.date||'')||
     !((r.metadataSource==='YouTube via vidIQ'&&r.metadataAsOf==='2026-12-06')||
       (r.metadataSource==='vidIQ exact public video ID'&&r.metadataAsOf==='2026-12-08')))return [];
  return [{id:r.id,platform:'YouTube',kind:'video',account:'',title:r.title,date:r.date,url:r.url,
    image:'https://i.ytimg.com/vi/'+r.id+'/hqdefault.jpg',player:'https://www.youtube-nocookie.com/embed/'+r.id}];
});
