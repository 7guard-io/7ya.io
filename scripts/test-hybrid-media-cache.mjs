import test from 'node:test';
import assert from 'node:assert/strict';
import {readHybridMedia,optimizeHybridHtml} from './hybrid-media-cache.mjs';
test('existing local assets match pinned hashes and only allowlisted thumbnails are rewritten',async()=>{
 const rows=await readHybridMedia(process.cwd());
 assert.equal(rows.length,10);
 const r=rows.find(x=>x.video_id==='kS2CRiqRaXo');
 const src='https://i.ytimg.com/vi/'+r.video_id+'/hqdefault.jpg';
 const gap='<img src="https://i.ytimg.com/vi/EsaD-lVsKHc/hqdefault.jpg">';
 const hero='<img src="'+src+'" fetchpriority="high">';
 const before=gap+hero+'<a href="'+r.source_url+'"><img src="'+src+'" alt="video" width="10" height="10"></a>';
 const after=optimizeHybridHtml(before,rows);
 assert.ok(after.startsWith(gap+hero));assert.ok(after.includes('href="'+r.source_url+'"'));
 assert.ok(after.includes('src="/'+r.source_path+'"'));assert.ok(after.includes('width="480" height="360"'));
 assert.equal(optimizeHybridHtml(after,rows),after);
});
