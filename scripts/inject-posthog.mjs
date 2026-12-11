import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MARKER = '<!-- 7YA_POSTHOG_CONSENT_GATED -->';
const script = '<script defer src="/scripts/7ya-posthog.js" data-seven-analytics></script>';
const eligible = /^(?:(?:en|ru|ar|he)\/)?(?:media|library|create)\/index\.html$/;
export async function injectPostHog(root='dist', env=process.env) {
  const token = env.SEVEN_POSTHOG_PROJECT_TOKEN || '';
  const host = env.SEVEN_POSTHOG_HOST || '';
  if (env.SEVEN_POSTHOG_ENABLED !== 'true') return {enabled:false, injected:0};
  if (!/^phc_[A-Za-z0-9_-]+$/.test(token) || host !== 'https://eu.i.posthog.com') {
    console.warn('SEVEN_POSTHOG_PROJECT_TOKEN / SEVEN_POSTHOG_HOST missing or unconfigured; analytics disabled.');
    return {enabled:false, injected:0};
  }
  const release = /^[a-f0-9]{7,40}$/i.test(env.CF_PAGES_COMMIT_SHA || '') ? env.CF_PAGES_COMMIT_SHA : 'unknown';
  const template = await readFile(new URL('./posthog-browser.template.js',import.meta.url),'utf8');
  await mkdir(join(root,'scripts'),{recursive:true});
  await writeFile(join(root,'scripts','7ya-posthog.js'),template.replace('__SEVEN_CONFIG__',JSON.stringify({token,host,release})));
  let injected=0;
  async function walk(dir,prefix='') {
    for(const entry of await readdir(dir,{withFileTypes:true})) {
      const rel=prefix+entry.name;
      const absolute=join(dir,entry.name);
      if(entry.isDirectory()) await walk(absolute,rel+'/');
      else if(entry.isFile() && eligible.test(rel)) {
        const html=await readFile(absolute,'utf8');
        if(html.includes(MARKER)) continue;
        if(!html.includes('</head>')) throw Error('Missing head: '+rel);
        await writeFile(absolute,html.replace('</head>',MARKER+'\n'+script+'\n</head>'));
        injected++;
      }
    }
  }
  await walk(root);
  console.log('7YA PostHog consent-gated script: '+injected+' routes');
  return {enabled:true,injected};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await injectPostHog(process.argv[2] || 'dist');
