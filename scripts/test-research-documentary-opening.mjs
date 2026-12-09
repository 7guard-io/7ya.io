import test from 'node:test';
import assert from 'node:assert/strict';
import {addResearchOpening} from './research-documentary-opening.mjs';
const base='<html><head></head><body><main><section class="hero"><h1>Research</h1></section><section id="academy">Academy</section></main></body></html>';
for(const l of ['he','en','ru','ar'])test(l+' research notebook connects two sourced stages to an activity',()=>{
 const prefix=l==='he'?'/':'/'+l+'/';
 const h=addResearchOpening(base,l);
 assert.ok(h.indexOf('id="research-opening"')>h.indexOf('</h1>'));
 assert.ok(h.indexOf('id="research-opening"')<h.indexOf('id="academy"'));
 assert.ok(h.includes('https://www.zman.co.il/350569/')&&h.includes('https://theoptimist.news/the-door-is-digital-the-change-is-human/'));
 assert.ok(h.includes('href="'+prefix+'create/#creator-workshop"')&&h.includes('href="#academy"'));
 assert.ok(!h.includes('<img ')&&!h.includes('<iframe'));
 assert.equal(addResearchOpening(h,l),h);
});
