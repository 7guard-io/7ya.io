import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {renderGeminiCatalog,installGeminiCatalog} from './gemini-music-catalog.mjs';
const locales=['he','en','ru','ar'];
for(const l of locales)test('reviewed Gemini media '+l,()=>{
 const h=renderGeminiCatalog(l);
 assert.equal((h.match(/data-gemini-media-id=/g)||[]).length,10);
 assert.equal(new Set([...h.matchAll(/data-gemini-media-id="([^"]+)"/g)].map(m=>m[1])).size,10);
 assert.equal((h.match(/<img /g)||[]).length,7);
 assert.doesNotMatch(h,/drive\.google|docs\.google|7bvyBbgoGXUSQNdZlhf13I|<iframe|<script/);
 assert.match(h,/7jbbLh0bQ6P7eSZ6v3JQ4Y/);
 assert.match(h,/H9tn761ou3Y/);
 assert.equal((h.match(/class="gemini-related-video"/g)||[]).length,3);
 for(const id of ['jRjZjpqAgEw','2HGMUN2jDwQ','R58T4DQu33w']) assert.ok(h.includes('class="gemini-related-video" href="https://www.youtube.com/watch?v='+id+'"'));
});
test('install on four locale routes; preserve existing content',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'7ya-gemini-test-'));
 try{
 for(const l of locales){const dir=path.join(root,l==='he'?'':l,'media');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),'<html><head></head><body><main><h1>Original</h1></main></body></html>');}
 await installGeminiCatalog(root);
 for(const l of locales){const h=await fs.readFile(path.join(root,l==='he'?'':l,'media','index.html'),'utf8');assert.ok(h.includes('<h1>Original</h1>'));assert.ok(h.includes(renderGeminiCatalog(l)));assert.equal((h.match(/id="gemini-music-catalog"/g)||[]).length,1);}
 await assert.rejects(installGeminiCatalog(root));
 }finally{await fs.rm(root,{recursive:true,force:true})}
});
