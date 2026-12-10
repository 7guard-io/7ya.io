import test from 'node:test';
import assert from 'node:assert/strict';
import {readResearchDerivatives,optimizeResearchHtml} from './research-media-derivatives.mjs';
test('canonical sources and responsive hashes',async()=>{
 const m=await readResearchDerivatives(process.cwd());
 assert.equal(m.assets.length,9);assert.equal(m.assets.reduce((n,r)=>n+r.variants.length,0),18);
 assert.ok(m.assets.every(r=>r.variants[0].bytes<r.source_bytes));
});
test('responsive artwork preserves original links and unrelated media',async()=>{
 const m=await readResearchDerivatives(process.cwd()),r=m.assets[0],src='/'+r.source_path;
 const untouched='<img src="/assets/hero.webp" fetchpriority="high" alt="Hero"><img src="https://example.org/image.jpg" alt="External">';
 const html=untouched+'<a href="'+src+'"><img src="'+src+'" alt="" loading="eager"></a>';
 for(const l of ['he','en','ru','ar']){
  const result=optimizeResearchHtml(html,m,l);
  assert.ok(result.startsWith(untouched));assert.ok(result.includes('href="'+src+'"'));assert.ok(result.includes('srcset='));
  assert.ok(result.includes('loading="lazy"'));assert.ok(result.includes('width="'+r.variants[1].width+'"'));assert.ok(result.includes('alt="'+r.alt[l]+'"'));
  assert.equal(optimizeResearchHtml(result,m,l),result);
 }
});
