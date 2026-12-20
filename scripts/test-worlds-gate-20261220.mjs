import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { WORLDS_LOCALES, worldsCanonicalUrl, worldsPathFor } from './worlds-gate-20261220.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');
const emojiRegex = /\p{Extended_Pictographic}/u;
const expectedWorldSlugs = ['journey', 'media', 'music', 'research', 'starton', 'influence', 'create'];

test('dist/_redirects exposes /worlds/ static gate and four locale redirects', async () => {
  const redirects = await fs.readFile(path.join(dist, '_redirects'), 'utf8');
  const requiredRules = [
    '/worlds /worlds/index.html 200',
    '/worlds/ /worlds/index.html 200',
    '/en/worlds /en/worlds/index.html 200',
    '/en/worlds/ /en/worlds/index.html 200',
    '/ru/worlds /ru/worlds/index.html 200',
    '/ru/worlds/ /ru/worlds/index.html 200',
    '/ar/worlds /ar/worlds/index.html 200',
    '/ar/worlds/ /ar/worlds/index.html 200',
    '/worlds/he /worlds/ 301',
    '/worlds/he/ /worlds/ 301',
    '/worlds/en /en/worlds/ 301',
    '/worlds/en/ /en/worlds/ 301',
    '/worlds/ru /ru/worlds/ 301',
    '/worlds/ru/ /ru/worlds/ 301',
    '/worlds/ar /ar/worlds/ 301',
    '/worlds/ar/ /ar/worlds/ 301',
  ];
  for (const rule of requiredRules) {
    assert.ok(redirects.includes(rule), `Missing _redirects rule: ${rule}`);
  }
});

for (const locale of WORLDS_LOCALES) {
  test(`built ${worldsPathFor(locale)} static gate meets 7ya.io visual, no-JS, SEO and routing contracts`, async () => {
    const prefix = locale === 'he' ? '' : `${locale}/`;
    const file = path.join(dist, prefix, 'worlds', 'index.html');
    const html = await fs.readFile(file, 'utf8');
    const expectedDir = locale === 'he' || locale === 'ar' ? 'rtl' : 'ltr';

    assert.match(html, new RegExp(`<html\\b[^>]*lang="${locale}"[^>]*dir="${expectedDir}"`));
    assert.ok(!/noindex/i.test(html), `${locale}/worlds must remain indexable`);
    assert.ok(!emojiRegex.test(html), `${locale}/worlds must contain zero emojis`);
    assert.ok(!html.includes('/intelligence/'), `${locale}/worlds must not link to non-existent /intelligence/`);

    // Palette tokens from 7ya.io design spec
    for (const token of ['#0B0B0B', '#F2F2EE', '#8A8A8A', '#FF5A1F']) {
      assert.ok(html.includes(token), `${locale}/worlds missing palette token ${token}`);
    }

    // Canonical & hreflang SEO contract
    assert.ok(html.includes(`<link rel="canonical" href="${worldsCanonicalUrl(locale)}"`));
    for (const alt of WORLDS_LOCALES) {
      assert.ok(html.includes(`hreflang="${alt}" href="${worldsCanonicalUrl(alt)}"`));
    }
    assert.ok(html.includes(`hreflang="x-default" href="${worldsCanonicalUrl('he')}"`));

    // No-JS static language switcher links
    for (const alt of WORLDS_LOCALES) {
      assert.ok(html.includes(`href="${worldsPathFor(alt)}"`), `${locale}/worlds missing static link to ${alt}`);
    }
    assert.ok(html.includes(`href="${worldsPathFor(locale)}" hreflang="${locale}" lang="${locale}" aria-current="page"`));

    // All 7 canonical world cards rendered statically in HTML (zero JS dependency)
    for (const slug of expectedWorldSlugs) {
      assert.ok(
        html.includes(`class="card" href="/${prefix}${slug}/"`),
        `${locale}/worlds missing static card link to /${prefix}${slug}/`,
      );
    }

    // Preserved archive & community anchors
    for (const anchor of [
      `/${prefix}journey/`,
      `/${prefix}history/`,
      `/${prefix}igor-vepretski/`,
      `/${prefix}create/#community-tools`,
      `/${prefix}contact/`,
    ]) {
      assert.ok(html.includes(`href="${anchor}"`), `${locale}/worlds missing preserved link ${anchor}`);
    }

    // No Hebrew leakage into EN / RU / AR visible text
    if (locale !== 'he') {
      const visible = html
        .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');
      assert.ok(!/[\u0590-\u05ff]/u.test(visible), `${locale}/worlds leaked Hebrew text`);
    }
  });
}
