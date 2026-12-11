import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import vm from 'node:vm';
import {injectPostHog,MARKER} from './inject-posthog.mjs';
const config={SEVEN_POSTHOG_ENABLED:'true',SEVEN_POSTHOG_PROJECT_TOKEN:'phc_fixture',SEVEN_POSTHOG_HOST:'https://eu.i.posthog.com',CF_PAGES_COMMIT_SHA:'abcdef123'};
test('default off, EU validation, idempotence, scoped route injection and GA4 preserved',async()=>{
 const root=await mkdtemp(join(tmpdir(),'7ya-ph-'));
 try {
  const pages=['media','en/media','ru/library','ar/create','influence','contact','admin','api/media'];
  for(const p of pages){await mkdir(join(root,p),{recursive:true});await writeFile(join(root,p,'index.html'),'<head><!-- 7YA_GA4 --></head>');}
  assert.equal((await injectPostHog(root,{})).enabled,false);
  assert.equal((await injectPostHog(root,{...config,SEVEN_POSTHOG_HOST:'https://example.org'})).enabled,false);
  assert.equal((await injectPostHog(root,config)).injected,4);
  assert.equal((await injectPostHog(root,config)).injected,0);
  for(let i=0;i<pages.length;i++){const html=await readFile(join(root,pages[i],'index.html'),'utf8');assert.equal(html.includes(MARKER),i<4);assert.match(html,/7YA_GA4/);}
  const js=await readFile(join(root,'scripts','7ya-posthog.js'),'utf8');
  const listeners={};const window={};let loads=0;
  const document={addEventListener:(name,fn)=>{listeners[name]=fn;},createElement:()=>{loads++;throw Error('Unexpected SDK load');}};
  vm.runInNewContext(js,{window,document,location:{hostname:'7ya.io',pathname:'/media/'}});
  assert.equal(typeof window.SevenAnalytics.setConsent,'function');
  window.SevenAnalytics.capture('7ya_page_ready');
  window.SevenAnalytics.setConsent(false);
  assert.equal(loads,0);
  const other={};vm.runInNewContext(js,{window:other,document,location:{hostname:'preview.pages.dev',pathname:'/media/'}});
  assert.equal(other.SevenAnalytics,undefined);
 } finally {await rm(root,{recursive:true,force:true});}
});
