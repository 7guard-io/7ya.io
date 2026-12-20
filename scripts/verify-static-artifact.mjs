import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { aliasRoutes, canonicalRoutes, criticalArtifactPaths } from './site-contract.mjs';

const root = path.join(process.cwd(), 'dist');
const mime = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
]);

function routeFile(pathname) {
  if (pathname === '/') return 'index.html';
  const clean = pathname.replace(/^\/+/, '');
  return pathname.endsWith('/') ? `${clean}index.html` : clean;
}

const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    if (pathname.includes('..')) throw new Error('invalid path');
    const relative = routeFile(pathname);
    const absolute = path.join(root, relative);
    const body = await fs.readFile(absolute);
    response.statusCode = 200;
    response.setHeader('Content-Type', mime.get(path.extname(relative)) || 'application/octet-stream');
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(await fs.readFile(path.join(root, '404.html')));
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const base = `http://127.0.0.1:${address.port}`;
const failures = [];
const fail = message => failures.push(message);

async function verifyPublicNavigation() {
  const origin = 'https://7ya.io';
  const entries = await fs.readdir(root, { recursive: true, withFileTypes: true });
  const files = new Set(entries.filter(entry => entry.isFile())
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')));
  const redirects = new Map((await fs.readFile(path.join(root, '_redirects'), 'utf8'))
    .split('\n').map(line => line.trim().split(/\s+/))
    .filter(([from, to]) => from.startsWith('/') && to?.startsWith('/')));
  const pages = new Map();

  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const html = (await fs.readFile(path.join(root, file), 'utf8'))
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1');
    const ids = new Set();
    const references = new Set();
    for (const [tag] of html.matchAll(/<[a-z][\w:-]*(?:[^<>"']|"[^"]*"|'[^']*')*>/gi)) {
      for (const [, name, quote, value] of tag.matchAll(/\s(id|href|src|poster)\s*=\s*(["'])(.*?)\2/gi)) {
        const decoded = value.replace(/&amp;|&#38;/gi, '&');
        if (name.toLowerCase() === 'id') ids.add(decoded);
        else if (decoded) references.add(decoded);
      }
    }
    pages.set(file, { ids, references });
  }

  let count = 0;
  for (const [file, { references }] of pages) {
    const pathname = '/'+file.replace(/(^|\/)index\.html$/, '$1');
    for (const reference of references) {
      let url;
      try {
        url = new URL(reference, origin+pathname);
      } catch {
        fail(pathname+' has an invalid URL: '+reference);
        continue;
      }
      if (url.origin !== origin) continue;
      count++;
      let target;
      let fragment;
      try {
        target = decodeURIComponent(url.pathname);
        fragment = decodeURIComponent(url.hash.slice(1).split(':~:')[0]);
      } catch {
        fail(pathname+' has an invalid URL escape: '+reference);
        continue;
      }
      const visited = new Set();
      while (redirects.has(target) && !visited.has(target)) {
        visited.add(target);
        target = redirects.get(target);
      }
      const direct = routeFile(target);
      const index = routeFile(target.replace(/\/$/, '')+'/');
      const destination = files.has(direct) ? direct : index;
      if (!files.has(destination) || redirects.has(target)) {
        fail(pathname+' links to missing destination '+reference);
      } else if (fragment && pages.has(destination) && !pages.get(destination).ids.has(fragment)) {
        fail(pathname+' links to missing section '+reference);
      }
    }
  }
  return { pages: pages.size, references: count };
}

try {
  for (const route of canonicalRoutes) {
    const pathname = `/${route ? `${route}/` : ''}`;
    const response = await fetch(`${base}${pathname}`);
    const body = await response.text();
    const canonical = `https://7ya.io${pathname}`;
    if (response.status !== 200) fail(`${pathname} returned ${response.status}`);
    if (!body.includes('<meta name="viewport"')) fail(`${pathname} missing viewport`);
    if (!body.includes(`<link rel="canonical" href="${canonical}"`)) fail(`${pathname} canonical mismatch`);
    if (/noindex/i.test(body)) fail(`${pathname} is not indexable`);
  }

  for (const [route, target] of aliasRoutes) {
    const pathname = `/${route}/`;
    const response = await fetch(`${base}${pathname}`);
    const body = await response.text();
    if (response.status !== 200) fail(`${pathname} returned ${response.status}`);
    if (!body.includes('noindex')) fail(`${pathname} alias is indexable`);
    if (!body.includes(`https://7ya.io${target}`)) fail(`${pathname} alias canonical mismatch`);
  }

  for (const relative of criticalArtifactPaths.filter(file => !file.endsWith('index.html'))) {
    const response = await fetch(`${base}/${relative}`);
    if (response.status !== 200) fail(`/${relative} returned ${response.status}`);
  }

  for (const pathname of ['/admin/', '/api/guide', '/definitely-missing-7ya-gate/']) {
    const response = await fetch(`${base}${pathname}`);
    if (response.status !== 404) fail(`${pathname} should fail closed with 404, got ${response.status}`);
  }
} finally {
  await new Promise(resolve => server.close(resolve));
}

const navigation = await verifyPublicNavigation();

if (failures.length) {
  failures.forEach(message => console.error(`FAIL ${message}`));
  console.error(`STATIC_ARTIFACT_ROUTES: FAIL (${failures.length})`);
  process.exit(1);
}

console.log(`STATIC_ARTIFACT_ROUTES: PASS (${canonicalRoutes.length} canonical, ${aliasRoutes.size} aliases, admin/API fail closed; ${navigation.references} references across ${navigation.pages} HTML files)`);
