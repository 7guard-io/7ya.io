import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const runtime=readFileSync(new URL('./locale-runtime-20260919.js',import.meta.url),'utf8');
function navigate(input){
 const url=new URL(input,'https://7ya.io');
 const redirects=[];
 const window={};
 const document={readyState:'loading',addEventListener(){}};
 runInNewContext(runtime,{window,document,URL,URLSearchParams,location:{href:url.href,pathname:url.pathname,origin:url.origin,replace(to){redirects.push(to);}}});
 return {redirects,window};
}
const entries={
  media:'/media/',library:'/library/',research:'/research/',music:'/music/',
  speaker:'/speaker/',blog:'/articles/',create:'/create/',evidence:'/evidence/',
  search:'/#publication-atlas',museum:'/museum/'
};
for(const locale of ['he','en','ru','ar'])test('historic entries: '+locale,()=>{
 const prefix=locale==='he'?'':'/'+locale;
 for(const [page,path] of Object.entries(entries))assert.deepEqual(navigate('/?lang='+locale+'&page='+page).redirects,[prefix+path]);
});
test('keeps incoming tags and explicit anchors without re-encoding',()=>{
 assert.deepEqual(navigate('/ru/?page=search&utm_source=FB%20Page&x=%2B&x=%20#recordings').redirects,['/ru/?utm_source=FB%20Page&x=%2B&x=%20#recordings']);
 assert.deepEqual(navigate('/index.html?l%61ng=en&pa%67e=blog&ref=x').redirects,['/en/articles/?ref=x']);
});
test('clean dedicated paths keep their route',()=>{
 assert.deepEqual(navigate('/ru/media/?lang=ar&page=music#interviews').redirects,['/ar/media/?page=music#interviews']);
 const page=navigate('/ru/media/?page=blog');
 assert.deepEqual(page.redirects,[]);assert.equal(page.window.__7yaLocale,'ru');
 assert.equal(page.window.__7yaCanonicalPath(),'/media/');
 assert.equal(page.window.__7yaLocalizePath('/en/research/#anchor'),'/ru/research/#anchor');
});
test('unknown or absolute destinations are never treated as routes',()=>{
 for(const page of ['invalid','//example.com','https://example.com','../admin','__proto__','constructor']){
   assert.deepEqual(navigate('/?page='+encodeURIComponent(page)).redirects,[]);
 }
 assert.deepEqual(navigate('/?lang=zz&page=media').redirects,['/media/?lang=zz']);
});

test('shared personal-world navigation links directly to canonical routes in every language',async()=>{
 const {primaryNavigation}=await import('./primary-navigation.mjs');
 const destinations=['','igor-vepretski','journey','starton','media','influence','research','chat','contact'];
 for(const locale of ['he','en','ru','ar']){
  const prefix=locale==='he'?'/':'/'+locale+'/';
  for(const route of destinations){
   const html=primaryNavigation(locale,route);
   for(const destination of destinations)assert.ok(html.includes('href="'+prefix+(destination?destination+'/':'')+'"'));
   assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
   assert.equal((html.match(/aria-current="true"/g)||[]).length,1);
   for(const language of ['he','en','ru','ar']){
    const target=(language==='he'?'/':'/'+language+'/')+(route?route+'/':'');
    assert.ok(html.includes('href="'+target+'" lang="'+language+'"'));
   }
  }
 }
});
