import test from 'node:test';
import assert from 'node:assert/strict';
import {compactHomepage,topLevelChildren} from './compact-personal-experience.mjs';
test('retain original sections and deep anchor IDs while grouping nonessential homepage material',()=>{
 const source='<html><head></head><body><main><section id="home"><h1>Person</h1></section><section id="editorial-opening"><img src="/real.webp"><h2>Media</h2></section><section id="media"><div id="nested"><p>Original content</p></div><script>const x="<div>";</script></section><section id="work">Original work</section><section id="listen"><audio controls></audio></section></main></body></html>';
 for(const l of ['he','en','ru','ar']){
  const html=compactHomepage(source,l);
  for(const {start,end} of topLevelChildren(source.match(/<main>([\s\S]*?)<\/main>/)[1])){
   assert.ok(html.includes(source.match(/<main>([\s\S]*?)<\/main>/)[1].slice(start,end)));
  }
  assert.equal((html.match(/class="seven-compact-fold"/g)||[]).length,2);
  assert.ok(html.includes('data-seven-compact-search'));
  assert.ok(html.includes('id="nested"'));
  assert.ok(html.includes('impact-archive-20261205.json'));
  assert.ok(html.includes('addEventListener("hashchange",openHash)'));
 }
});
test('tokenizer ignores raw script markup and comments',()=>{
 const chunks=topLevelChildren('<section id="a"><!-- <div> --><script>let x="<i>";</script><img src="a"></section><nav>n</nav>');
 assert.equal(chunks.length,2);
});
