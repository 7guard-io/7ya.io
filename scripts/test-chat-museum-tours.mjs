import test from 'node:test';
import assert from 'node:assert/strict';
import {repairChatEntry} from './personal-editorial-build.mjs';
for(const l of ['he','en','ru','ar'])test(l+' static opt-in museum routes need no chat input',()=>{
 const pre=l==='he'?'/':'/'+l+'/';
 const out=repairChatEntry('<html><head></head><body><section class="chat-entry"><h1>Guide</h1></section></body></html>',l);
 const nav=out.match(/<nav[^>]*data-chat-museum-tours[^>]*>[\s\S]*?<\/nav>/)?.[0]||'';
 assert.equal((nav.match(/<li>/g)||[]).length,3);
 assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['journey/#film-growing','starton/','journey/#film-creation','media/#original-media-gallery','research/#academy','create/#creator-workshop'].map(t=>pre+t));
 assert.ok(out.includes('data-open-digital-guide')&&out.includes(pre+'contact/')&&out.includes(pre+'evidence/'));
 assert.ok(!nav.includes('form')&&!nav.includes('script'));
});
