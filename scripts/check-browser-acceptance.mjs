// Browser acceptance for an already-built artifact or an immutable preview.
// No deployment, API submission, credentials or production changes.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/');
const output = path.resolve(process.argv[3] || 'qa-visual');
const locales = {he:'rtl',en:'ltr',ru:'ltr',ar:'rtl'};
const viewports = {mobile:{width:375,height:812},desktop:{width:1440,height:900}};
// TALK is public conversation context; CHAT is the dedicated AI interface.
const routes = ['', 'igor-vepretski/', 'journey/', 'media/', 'influence/', 'library/', 'starton/', 'talk/', 'chat/'];
const axeTags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
const results = [];
await fs.mkdir(output,{recursive:true});
const browser = await chromium.launch({headless:true});
try {
  for (const [device,viewport] of Object.entries(viewports)) {
    for (const [locale,dir] of Object.entries(locales)) {
      const prefix = locale === 'he' ? '/' : '/'+locale+'/';
      const context = await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce'});
      // External providers are not exercised here. Preserve original source links.
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.origin === base.origin && ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort();
      });
      try {
        for (const route of routes) {
          const page = await context.newPage();
          const name = locale+'-'+device+'-'+(route.replaceAll('/','') || 'home');
          const failures = [];
          const errors = [];
          let accessibility = null;
          let hero = null;
          page.on('pageerror',e=>errors.push(e.message));
          try {
            const response = await page.goto(new URL(prefix+route,base).href,{waitUntil:'domcontentloaded',timeout:20000});
            if (!response || response.status() !== 200) failures.push('HTTP '+response?.status());
            if (new URL(page.url()).origin !== base.origin || new URL(page.url()).pathname !== prefix+route) failures.push('unexpected navigation: '+page.url());
            const state = await page.evaluate(async()=>{
              await document.fonts.ready;
              const h = document.documentElement;
              const heading = document.querySelector('h1');
              return {lang:h.lang,dir:getComputedStyle(h).direction,width:h.clientWidth,scrollWidth:h.scrollWidth,
                heading:heading?.textContent?.trim() || '', title:document.title};
            });
            if (state.lang.split('-')[0] !== locale) failures.push('html lang: '+state.lang);
            if (state.dir !== dir) failures.push('direction: '+state.dir);
            if (state.scrollWidth > state.width+2) failures.push('horizontal overflow: '+state.scrollWidth+'/'+state.width);
            if (!state.heading || !state.title) failures.push('missing heading/title');
            const scan = await new AxeBuilder({page}).withTags(axeTags).analyze();
            accessibility = {violations:scan.violations.map(({id,impact,description,helpUrl,nodes})=>({id,impact,description,helpUrl,nodes:nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))})),incomplete:scan.incomplete.map(({id,nodes})=>({id,targets:nodes.map(n=>n.target)}))};
            if (accessibility.violations.length) failures.push('axe: '+accessibility.violations.map(v=>v.id).join(', '));
            if (!route) {
              const nav = page.locator(device==='mobile'?'.mobile-site-nav':'.launch-nav');
              if (!(await nav.isVisible())) failures.push('primary navigation hidden');
              else {
                if (device==='mobile') await nav.locator('summary').click();
                for (const target of Object.keys(locales)) {
                  const href = target==='he'?'/':'/'+target+'/';
                  const link = nav.locator('a[href="'+href+'"][lang="'+target+'"]');
                  if (!(await link.first().isVisible())) failures.push('language switch inaccessible: '+target);
                }
                if (device==='mobile') await nav.locator('summary').click();
              }
              const story = page.locator('[data-home-story]');
              if (!(await story.isVisible())) failures.push('story action hidden');
              else {
                await story.click({timeout:5000});
                if (new URL(page.url()).hash !== '#watch-my-story') failures.push('story click did not reach target');
                if (!(await page.locator('#watch-my-story').isVisible())) failures.push('story destination hidden');
                await page.evaluate(()=>window.scrollTo(0,0));
              }
              const portrait=page.locator('section.hero[id="home"] img').first();
              if (!(await portrait.count())) failures.push('missing hero image');
              else {
                await portrait.scrollIntoViewIfNeeded();
                try { await portrait.evaluate(img=>img.decode()); } catch { failures.push('hero image failed to decode'); }
                hero = await portrait.evaluate(img=>({currentSrc:img.currentSrc,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,widthAttribute:img.getAttribute('width'),heightAttribute:img.getAttribute('height'),srcset:img.getAttribute('srcset'),sizes:img.getAttribute('sizes'),fetchpriority:img.getAttribute('fetchpriority'),loading:img.getAttribute('loading')}));
                if (!hero.naturalWidth) failures.push('hero image has no intrinsic width');
                await page.evaluate(()=>window.scrollTo(0,0));
              }
            }
            await page.screenshot({path:path.join(output,name+'.png'),animations:'disabled',timeout:15000});
            failures.push(...errors.map(e=>'pageerror: '+e));
          } catch(e) { failures.push(String(e)); }
          finally { await page.close(); }
          results.push({locale,device,route:prefix+route,failures,accessibility,hero});
          console.log((failures.length?'FAIL ':'PASS ')+name+' '+failures.join('; '));
        }
      } finally { await context.close(); }
    }
  }
} finally {
  await browser.close();
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify({base:base.href,commit:process.env.GITHUB_SHA||null,externalPlayback:'NOT_TESTED',pixelComparison:'NOT_TESTED',coreWebVitals:'NOT_MEASURED',accessibilityScope:'Automated WCAG A/AA rules only; third-party resources blocked; manual keyboard, focus obstruction and other checks still required',axeTags,results},null,2));
}
if (results.some(r=>r.failures.length)) process.exitCode=1;
