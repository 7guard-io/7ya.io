import { withoutAtlasOriginals } from './publication-atlas-build.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  criticalArtifactPaths,
  forbiddenArtifactEntries,
  publicDataDirectories,
  publicRootFiles,
  publicRouteDirectories,
} from './site-contract.mjs';
import { generatedLocaleRoots } from './localize-static-site.mjs';

const output = path.join(process.cwd(), 'dist');
const manifestPath = path.join(output, 'artifact-manifest.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));

const failures = [];
const fail = message => failures.push(message);

async function walk(directory, prefix = '') {
  const files = [];
  for (const entry of (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute, relative));
    else if (entry.isFile()) files.push(relative);
    else fail(`unsupported artifact entry ${relative}`);
  }
  return files;
}

function localCandidates(sourceFile, reference) {
  if (!reference || reference.startsWith('#') || /^%23/i.test(reference)) return [];
  let url;
  try { url = new URL(reference, `https://7ya.io/${sourceFile}`); }
  catch { return []; }
  if (!['http:', 'https:'].includes(url.protocol) || url.hostname !== '7ya.io') return [];

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return [`INVALID:${reference}`]; }
  const clean = pathname.replace(/^\/+/, '');
  if (!clean) return ['index.html'];
  if (pathname.endsWith('/')) return [`${clean}index.html`];
  if (path.posix.extname(clean)) return [clean];
  return [clean, `${clean}.html`, `${clean}/index.html`];
}

function referencesFrom(file, body) {
  const references = [];
  if (file.endsWith('.html')) {
    for (const match of body.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) references.push(match[1].trim());
    for (const match of body.matchAll(/\bsrcset=["']([^"']+)["']/gi)) {
      for (const candidate of match[1].split(',')) references.push(candidate.trim().split(/\s+/)[0]);
    }
  }
  if (file.endsWith('.css')) {
    for (const match of body.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) references.push(match[1].trim());
  }
  if (file === 'site.webmanifest') {
    try {
      const webManifest = JSON.parse(body);
      for (const icon of webManifest.icons || []) if (icon?.src) references.push(icon.src);
      for (const shortcut of webManifest.shortcuts || []) {
        for (const icon of shortcut?.icons || []) if (icon?.src) references.push(icon.src);
      }
    } catch {
      fail('site.webmanifest is invalid JSON');
    }
  }
  return references;
}

for (const relative of criticalArtifactPaths) {
  try { await fs.access(path.join(output, relative)); }
  catch { fail(`missing critical artifact path ${relative}`); }
}

for (const relative of forbiddenArtifactEntries) {
  try {
    await fs.access(path.join(output, relative));
    fail(`forbidden artifact entry ${relative}`);
  } catch {}
}

const allowedTopLevel = new Set([
  ...publicRootFiles.map(entry => entry.split('/')[0]),
  ...publicDataDirectories,
  ...publicRouteDirectories,
  ...generatedLocaleRoots,
  'styles',
  'scripts',
  'artifact-manifest.json',
  'deploy-meta.json',
  'llms-full.txt',
  'feed.xml',
  'feeds',
]);

for (const entry of await fs.readdir(output)) {
  if (!allowedTopLevel.has(entry)) fail(`unexpected top-level artifact entry ${entry}`);
}

// Keep /feeds limited to explicitly generated RSS editions.
const expectedGlobalFeeds=['films.xml','life.xml','music.xml','research.xml','starton.xml'];
try {
 const actual=(await fs.readdir(path.join(output,'feeds'),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name));
 if(actual.length!==expectedGlobalFeeds.length||actual.some((e,i)=>!e.isFile()||e.name!==expectedGlobalFeeds[i]))fail('global feed directory contains unexpected entries');
 for(const name of expectedGlobalFeeds){
  const xml=await fs.readFile(path.join(output,'feeds',name),'utf8');
  if(!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')||!xml.includes('<rss version="2.0"')||!xml.includes('href="https://7ya.io/feeds/'+name+'"')||!xml.includes('<item>'))fail('invalid global RSS edition '+name);
 }
}catch(e){fail('global feed directory missing or unreadable: '+e.message);}

const deploymentMeta = JSON.parse(await fs.readFile(path.join(output, 'deploy-meta.json'), 'utf8'));
if (deploymentMeta.schema_version !== 1 || deploymentMeta.artifact !== '7ya-static-site') fail('deployment metadata artifact mismatch');
if (deploymentMeta.source_commit !== null && !/^[0-9a-f]{40}$/i.test(deploymentMeta.source_commit)) fail('deployment metadata has invalid source commit');
if (!['cloudflare-pages','vercel','github-actions','local'].includes(deploymentMeta.provider)) fail('deployment metadata has invalid provider');

const manifestEntries = Object.entries(manifest.files || {});
const artifactFiles = (await walk(output)).filter(file => file !== 'artifact-manifest.json');
if (manifest.schema_version !== 1) fail('artifact manifest schema mismatch');
if (manifest.artifact !== '7ya-static-site') fail('artifact manifest identity mismatch');
if (manifest.file_count !== manifestEntries.length) fail('artifact manifest file count mismatch');
const manifestedFiles = new Set(manifestEntries.map(([file]) => file));
if (artifactFiles.length !== manifestedFiles.size || artifactFiles.some(file => !manifestedFiles.has(file))) {
  fail('artifact files do not exactly match the immutable manifest');
}

// Hashes alone cannot detect a corrupted image that was committed that way.
function imageStructureError(relative,bytes) {
  const ext=path.extname(relative).toLowerCase();
  if(ext==='.png'){
    if(bytes.length<33||!bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))return 'invalid PNG header';
    let offset=8,sawHeader=false,sawData=false;
    while(offset+12<=bytes.length){
      const size=bytes.readUInt32BE(offset),type=bytes.toString('ascii',offset+4,offset+8),end=offset+12+size;
      if(end>bytes.length)return 'truncated PNG chunk';
      if(!sawHeader){if(type!=='IHDR'||size!==13)return 'missing PNG IHDR';sawHeader=true;}
      if(type==='IDAT')sawData=true;
      if(type==='IEND')return size===0&&sawData&&end===bytes.length?null:'invalid PNG end';
      offset=end;
    }
    return 'missing PNG IEND';
  }
  if(ext==='.webp'){
    if(bytes.length<20||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')return 'invalid WebP header';
    const declared=bytes.readUInt32LE(4)+8;
    if(declared>bytes.length||declared<20)return 'truncated WebP container';
    let offset=12;
    while(offset+8<=declared){
      const size=bytes.readUInt32LE(offset+4);offset+=8+size+(size%2);
      if(offset>declared)return 'truncated WebP chunk';
    }
    return offset===declared?null:'incomplete WebP container';
  }
  if(ext==='.jpg'||ext==='.jpeg'){
    if(bytes.length<4||bytes[0]!==0xff||bytes[1]!==0xd8||bytes.lastIndexOf(Buffer.from([0xff,0xd9]))<2)return 'incomplete JPEG container';
  }
  return null;
}
let imageContainers=0;

for (const [relative, expectedHash] of manifestEntries) {
  const body = await fs.readFile(path.join(output, relative));
  const actualHash = crypto.createHash('sha256').update(body).digest('hex');
  if(/\.(png|webp|jpe?g)$/i.test(relative)){imageContainers++;const problem=imageStructureError(relative,body);if(problem)fail(relative+': '+problem);}
  if (actualHash !== expectedHash) fail(`hash mismatch for ${relative}`);

  if (relative.endsWith('.html') || relative.endsWith('.css') || relative === 'site.webmanifest') {
    for (const reference of referencesFrom(relative, body.toString('utf8'))) {
      const candidates = localCandidates(relative, reference);
      if (candidates.length && !candidates.some(candidate => manifest.files?.[candidate])) {
        fail(`${relative} references unpublished path ${reference}`);
      }
    }
  }
}

console.log('IMAGE_CONTAINER_STRUCTURE: '+imageContainers+' raster files checked (not full pixel decoding)');

const brandAssets = [
  'assets/7ya-app-icon-180.png',
  'assets/7ya-app-icon-192.png',
  'assets/7ya-app-icon-512.png',
  'assets/7ya-app-icon-maskable-512.png',
];
for (const relative of brandAssets) {
  if (!manifest.files?.[relative]) fail(`missing branded app icon ${relative}`);
}

const webManifest = JSON.parse(await fs.readFile(path.join(output, 'site.webmanifest'), 'utf8'));
const manifestIcons = webManifest.icons || [];
const hasIcon = (sizes, purpose) => manifestIcons.some(icon =>
  icon.type === 'image/png' &&
  icon.sizes === sizes &&
  String(icon.purpose || 'any').split(/\s+/).includes(purpose)
);
if (!hasIcon('192x192', 'any')) fail('web manifest missing 192x192 PNG icon');
if (!hasIcon('512x512', 'any')) fail('web manifest missing 512x512 PNG icon');
if (!hasIcon('512x512', 'maskable')) fail('web manifest missing dedicated maskable 512x512 PNG icon');

for (const relative of artifactFiles.filter(file => file.endsWith('.html') && file !== '404.html' && !file.startsWith('api/'))) {
  const html = await fs.readFile(path.join(output, relative), 'utf8');
  if (!html.includes('rel="manifest"')) fail(`${relative} missing web manifest link`);
  if (!html.includes('rel="apple-touch-icon"')) fail(`${relative} missing apple touch icon link`);
  if (!html.includes('apple-mobile-web-app-title')) fail(`${relative} missing iOS app title metadata`);
  if (!html.includes('data-7ya-personal-media="20260921"')) fail(`${relative} missing personal media runtime stylesheet`);
  if (!html.includes('personal-media-runtime-20260921.js')) fail(`${relative} missing personal media runtime script`);
}

const forbiddenPlaceholderHosts = [
  'via.placeholder.com',
  'placeholder.com',
  'placehold.co',
  'dummyimage.com',
  'picsum.photos',
  'loremflickr.com'
];
for (const relative of artifactFiles.filter(file => file.endsWith('.html') || file.endsWith('.js') || file.endsWith('.css'))) {
  const body = await fs.readFile(path.join(output, relative), 'utf8');
  for (const host of forbiddenPlaceholderHosts) {
    if (body.includes(host)) fail(`${relative} references placeholder media host ${host}`);
  }
}

const homepageHtml = await fs.readFile(path.join(output, 'index.html'), 'utf8');
const jerusalemDateParts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit'
}).formatToParts(new Date()).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
const expectedHomepageNow = `עכשיו / ${jerusalemDateParts.day}.${jerusalemDateParts.month}.${jerusalemDateParts.year}`;
const expectedSitemapLastmod = `${jerusalemDateParts.year}-${jerusalemDateParts.month}-${jerusalemDateParts.day}`;
if (!homepageHtml.includes(expectedHomepageNow)) fail(`homepage current-date stamp mismatch: expected ${expectedHomepageNow}`);
if (homepageHtml.includes('BUILD_DATE')) fail('homepage leaked BUILD_DATE placeholder into artifact');
const homepageFacebookSourceCount = (homepageHtml.match(/https:\/\/(?:www\.)?facebook\.com\//g) || []).length;
const homepageExternalSourceCount = (homepageHtml.match(/target=["']_blank["']/g) || []).length;
if (homepageFacebookSourceCount < 12) fail(`homepage Facebook coverage regressed: ${homepageFacebookSourceCount} < 12`);
if (homepageExternalSourceCount < 48) fail(`homepage source coverage regressed: ${homepageExternalSourceCount} < 48`);

const localizedCoreRoutes = ['', 'igor-vepretski', 'influence', 'library', 'evidence', 'journey', 'starton', 'media', 'research', 'contact'];
for (const locale of generatedLocaleRoots) {
  const expectedDir = locale === 'ar' ? 'rtl' : 'ltr';
  for (const route of localizedCoreRoutes) {
    const relative = `${locale}/${route ? route + '/' : ''}index.html`;
    if (!manifest.files?.[relative]) {
      fail(`missing localized core route ${relative}`);
      continue;
    }
    const html = await fs.readFile(path.join(output, relative), 'utf8');
    if (!html.includes(`lang="${locale}"`)) fail(`${relative} missing lang=${locale}`);
    if (!html.includes(`dir="${expectedDir}"`)) fail(`${relative} missing dir=${expectedDir}`);
    const canonical = `https://7ya.io/${locale}/${route ? route + '/' : ''}`;
    if (!html.includes(`rel="canonical" href="${canonical}"`)) fail(`${relative} canonical mismatch`);
    for (const lang of ['he','en','ru','ar']) {
      if (!html.includes(`hreflang="${lang}"`)) fail(`${relative} missing hreflang ${lang}`);
    }
    if (!html.includes('hreflang="x-default"')) fail(`${relative} missing x-default hreflang`);
    if (!html.includes('data-seven-languages')) fail(`${relative} missing persistent language switcher`);
  }
}
const sitemapBody = await fs.readFile(path.join(output, 'sitemap.xml'), 'utf8');
if (!sitemapBody.includes(`<lastmod>${expectedSitemapLastmod}</lastmod>`)) fail(`sitemap lastmod mismatch: expected ${expectedSitemapLastmod}`);
for (const locale of generatedLocaleRoots) {
  if (!sitemapBody.includes(`https://7ya.io/${locale}/`)) fail(`sitemap missing ${locale} locale root`);
}

const localeEditorialLeakGuards = {
  'index.html': [
    'נולדתי בחרקוב, גדלתי בחולון',
    'בלי שפה של ארגון גדול',
    'StartOn: מטכנולוגיה לתשתית של שייכות',
    'הפוסטים שלא',
    'שלושה דברים',
    'יש דברים',
    'אפשר לדבר על שיתוף פעולה',
    '7YA מארגנת את הזיכרון'
  ],
  'igor-vepretski/index.html': [
    'נולדתי בחרקוב, גדלתי בישראל',
    'האדם קודם. המערכת רק מארגנת',
    'הזיכרון מקבל ממשק',
    'מה אני בונה',
    'העמוד הזה הוא רק הציר'
  ],
  'journey/index.html': ['לא באתי לבנות'],
  'starton/index.html': ['StartOn נולדה'],
  'media/index.html': ['לא ערכת מדיה'],
  'influence/index.html': ['ההשפעה שלי'],
  'library/index.html': ['לא תיקייה'],
  'evidence/index.html': ['7YA אינה מבקשת אמון עיוור'],
  'research/index.html': ['כאן נמצאים המנוסקריפטים'],
  'speaker/index.html': ['איגור ופרצקי זמין להרצאות'],
  'contact/index.html': ['שיחה טובה מתחילה']
};
for (const locale of generatedLocaleRoots) {
  for (const [route, phrases] of Object.entries(localeEditorialLeakGuards)) {
    const relative = `${locale}/${route}`;
    if (!manifest.files?.[relative]) continue;
    const html = await fs.readFile(path.join(output, relative), 'utf8');
    for (const phrase of phrases) {
      if (withoutAtlasOriginals(html).includes(phrase)) fail(`${relative} leaked untranslated 7YA editorial copy: ${phrase}`);
    }
  }
}

const visitorFacingForbiddenLabels = [
  'PUBLIC RECORD','PUBLIC RECORD / SCALE','MEDIA MASTER LIBRARY','FULL LEDGER','CURATED SOCIAL',
  'OFFICIAL BUSINESS REPORT','OWNER INSIGHTS','PUBLIC SNAPSHOT','PUBLIC POST','PUBLIC COMMENTS','EXTERNAL REPOST',
  'PUBLIC INFLUENCE WALL','DIGITAL INFLUENCE','EVIDENCE WALL','EPISTEMIC CONTRACT','PUBLIC LEDGER',
  'SOURCE SURFACES','PRIVACY BOUNDARY','THE THROUGH-LINE','THE SEVEN CHAPTERS','PERSON BEFORE SYSTEM',
  'OPEN THE SOURCE','PUBLIC SURFACES'
];
const visibleTextOf = html => html.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for (const relative of artifactFiles.filter(file => file.endsWith('.html') && !file.startsWith('api/'))) {
  const html = await fs.readFile(path.join(output, relative), 'utf8');
  const visible = visibleTextOf(withoutAtlasOriginals(html));
  for (const label of visitorFacingForbiddenLabels) if (visible.includes(label)) fail(`${relative} still exposes technical visitor label ${label}`);
  if (/dir=["']ltr["'][^>]*>[^<]*[\u0590-\u05ff]/iu.test(html)) fail(`${relative} keeps dir=ltr on Hebrew visitor text`);
}


for(const locale of ['he','en','ru','ar']){
 const prefix=locale==='he'?'':locale+'/';
 const home=await fs.readFile(path.join(output,prefix+'index.html'),'utf8');
 const album=home.match(/<nav\b[^>]*data-life-album-index[^>]*>[\s\S]*?<\/nav>/i)?.[0]||'';
 if(!album.includes('lang="'+locale+'"'))fail(prefix+'chapter navigation language mismatch');
 if((album.match(/class="life-album-chapter-name"/g)||[]).length!==8)fail(prefix+'missing chapter labels');
 if(locale!=='he'&&/[\u0590-\u05ff]/u.test(album))fail(prefix+'Hebrew text leaked into chapter navigation');
 for(const target of ['home','personal-moments','audience-pulse','story','work','originals','media','now']){
  if(!album.includes('href="#'+target+'"')||!home.includes('id="'+target+'"'))fail(prefix+'broken album target '+target);
 }
 const chat=await fs.readFile(path.join(output,prefix+'chat/index.html'),'utf8');
 for(const marker of ['data-open-digital-guide','/scripts/chat-entry-repair-20261205.js','href="/'+prefix+'contact/"','href="/'+prefix+'evidence/"']){
  if(!chat.includes(marker))fail(prefix+'missing chat recovery path '+marker);
 }
}


/* Verify the final post-processed research pages, not just the research generator. */
const researchCatalog = JSON.parse(await fs.readFile(path.join(output,'knowledge/research-library-20261204.json'),'utf8'));
if(researchCatalog.works.length<6||researchCatalog.programs.length<3||researchCatalog.vna_codebook.length!==12) fail('research archive coverage regressed');
const researchArt = researchCatalog.works.flatMap(work=>work.original_artwork);
if(researchArt.length<9) fail('research original artwork coverage regressed');
for(const url of researchCatalog.provenance_urls){
 const record=JSON.parse(await fs.readFile(path.join(output,url.slice(1)),'utf8'));
 for(const row of record.assets){
  const relative=row.path||path.posix.join(path.posix.dirname(url.slice(1)),row.file);
  const bytes=await fs.readFile(path.join(output,relative));
  if(crypto.createHash('sha256').update(bytes).digest('hex')!==row.sha256) fail('research original hash mismatch: '+relative);
  if(!researchArt.some(art=>art.url==='/'+relative)) fail('research original missing from public catalog: '+relative);
 }
}
for(const locale of ['he','en','ru','ar']){
 const relative=(locale==='he'?'':locale+'/')+'research/index.html';
 const page=await fs.readFile(path.join(output,relative),'utf8');
 if(!page.includes('data-research-cinema="20261210"'))fail(relative+' missing personal cinematic opening');
 if((page.match(/<article\b[^>]*data-story-chapter/g)||[]).length!==researchCatalog.works.length)fail(relative+' chapter count mismatch');
 if((page.match(/<figure data-research-carousel-slide>/g)||[]).length!==6)fail(relative+' missing original SUPERNOAH visual sequence');
 for(const work of researchCatalog.works){
  if(!page.includes('id="work-'+work.key+'"'))fail(relative+' missing work '+work.key);
  for(const context of work.public_context)if(!page.includes(context.url))fail(relative+' missing related publication '+context.url);
  for(const art of work.original_artwork){
   if(!page.includes('src="'+art.url+'"'))fail(relative+' artwork is not rendered '+art.url);
   if(!manifest.files[art.url.slice(1)])fail(relative+' artwork missing from release manifest '+art.url);
  }
 }
 for(const program of researchCatalog.programs)if(!page.includes('id="program-'+program.key+'"'))fail(relative+' missing program '+program.key);
 if(!page.includes('id="academy"'))fail(relative+' missing Academy route anchor');
}

const cname = (await fs.readFile(path.join(output, 'CNAME'), 'utf8')).trim();
if (cname !== '7ya.io') fail(`CNAME mismatch: ${cname}`);

if (failures.length) {
  failures.forEach(message => console.error(`FAIL ${message}`));
  console.error(`STATIC_ARTIFACT_CONTRACT: FAIL (${failures.length})`);
  process.exit(1);
}

console.log(`STATIC_ARTIFACT_CONTRACT: PASS (${manifestEntries.length} verified files)`);