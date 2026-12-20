import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {renderDossier,installProfessionalDossier} from './professional-dossier-20261213.mjs';
const locales=['he','en','ru','ar'],routes=['','igor-vepretski','journey','research','starton','speaker','articles','media'];
test('all 32 route projections are localized, source-linked and privacy bounded',()=>{
 for(const locale of locales)for(const route of routes){
  const html=renderDossier(locale,route);
  assert.match(html,/data-dossier-life/);
  assert.ok(html.includes('dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'"'));
  assert.ok(!/drive\.google|mail\.google|mailto:|054-3777857|Igor_Vepretski_Official|beytenu/i.test(html));
  assert.equal((html.match(/id="dossier-life-title"/g)||[]).length,1);
  if(route==='research')assert.match(html,/91\.03/);
  if(route==='journey')assert.match(html,/≈40/);
 }
});
test('installer renders inside main and rejects a second installation',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'dossier-test-'));
 try{
  for(const asset of ['personal-hero-20260716/igor-executive.webp','service-archive-20261208/police-archive.webp','personal-moments-20261204/SOx8DUXFIEw.webp']){
   const file=path.join(root,'assets',asset);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,'test fixture');
  }
  for(const locale of locales)for(const route of routes){
   const f=path.join(root,locale==='he'?'':locale,route,'index.html');await fs.mkdir(path.dirname(f),{recursive:true});
   await fs.writeFile(f,'<html><head></head><body><main><section>Existing story</section>'+(route===''?'<details data-home-deep-archive>Archive</details>':'')+'</main></body></html>');
  }
  await installProfessionalDossier(root);
  for(const locale of locales)for(const route of routes){
   const html=await fs.readFile(path.join(root,locale==='he'?'':locale,route,'index.html'),'utf8');
   assert.ok(html.indexOf('data-dossier-life')<html.indexOf('</main>'));
   assert.ok(html.includes('Existing story'));
   if(route==='')assert.ok(html.indexOf('data-dossier-life')<html.indexOf('data-home-deep-archive'));
  }
  await assert.rejects(installProfessionalDossier(root),/Duplicate dossier/);
 }finally{await fs.rm(root,{recursive:true,force:true})}
});
