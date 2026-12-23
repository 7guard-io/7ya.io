import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { test } from 'node:test';
import { channelStreamVideos, mobilizationLinks } from './social-mobilization-20261223.mjs';

const locales = [
  ['he', '', 'rtl'],
  ['en', 'en/', 'ltr'],
  ['ru', 'ru/', 'ltr'],
  ['ar', 'ar/', 'rtl'],
];

test('canonical YouTube handle points to verified @Igor.vepretski across key built routes', async () => {
  for (const [locale, prefix] of locales) {
    for (const route of ['', 'igor-vepretski/', 'influence/', 'media/']) {
      const html = await fs.readFile(`dist/${prefix}${route}index.html`, 'utf8');
      assert.ok(
        html.includes('https://www.youtube.com/@Igor.vepretski'),
        `${locale}/${route} missing live @Igor.vepretski YouTube URL`
      );
      assert.ok(
        !html.includes('https://www.youtube.com/@IgorVepretski'),
        `${locale}/${route} still exposes broken 404 @IgorVepretski handle`
      );
    }
  }
});

test('built /influence/ exposes Social Mobilization Hub in all four locales without autoplay iframes', async () => {
  for (const [locale, prefix, dir] of locales) {
    const html = await fs.readFile(`dist/${prefix}influence/index.html`, 'utf8');
    const sections = html.match(/<section id="social-mobilization"[\s\S]*?<\/section>/g) || [];
    assert.equal(sections.length, 1, `${locale}/influence must have exactly one #social-mobilization section`);
    const section = sections[0];
    assert.ok(section.includes(`lang="${locale}"`), `${locale} lang attribute`);
    assert.ok(section.includes(`dir="${dir}"`), `${locale} dir attribute`);
    assert.doesNotMatch(section, /<iframe\b/i, 'embeds must stay click-to-play facades');
    assert.equal((section.match(/data-sm-video="/g) || []).length, 12, `${locale}/influence should show 12 mobilization videos`);
    assert.equal((section.match(/data-sm-tiktok="/g) || []).length, 6, `${locale}/influence should show 6 verified TikTok records`);
    assert.equal((section.match(/data-sm-link-pillar="/g) || []).length, mobilizationLinks.length, `${locale}/influence viral & action links`);
    for (const link of mobilizationLinks) {
      assert.ok(section.includes(link.url.replace(/&/g, '&amp;')), `${locale}/influence missing link ${link.url}`);
    }
    assert.ok(html.includes('/styles/social-mobilization-20261223.css'), `${locale}/influence stylesheet linked`);
  }
});

test('built /media/ exposes full 18-video Channel Media Stream + verified TikTok clips across all four locales', async () => {
  for (const [locale, prefix, dir] of locales) {
    const html = await fs.readFile(`dist/${prefix}media/index.html`, 'utf8');
    const sections = html.match(/<section id="public-channel-stream"[\s\S]*?<\/section>/g) || [];
    assert.equal(sections.length, 1, `${locale}/media must have exactly one #public-channel-stream section`);
    const section = sections[0];
    assert.ok(section.includes(`lang="${locale}"`), `${locale} lang attribute`);
    assert.ok(section.includes(`dir="${dir}"`), `${locale} dir attribute`);
    assert.doesNotMatch(section, /<iframe\b/i, 'embeds must stay click-to-play facades');
    assert.equal((section.match(/data-sm-video="/g) || []).length, channelStreamVideos.length);
    for (const item of channelStreamVideos) {
      assert.ok(section.includes(`data-sm-video="${item.id}"`), `${locale}/media missing video ${item.id}`);
      assert.ok(section.includes(`https://www.youtube-nocookie.com/embed/${item.id}`), `${locale}/media missing embed facade ${item.id}`);
      assert.ok(section.includes(`https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`), `${locale}/media missing thumbnail ${item.id}`);
    }
    assert.equal((section.match(/data-sm-tiktok="/g) || []).length, 6);
  }
});

test('homepage links cleanly into #social-mobilization and #public-channel-stream in all four locales', async () => {
  for (const [locale, prefix] of locales) {
    const routePrefix = locale === 'he' ? '/' : `/${locale}/`;
    const html = await fs.readFile(`dist/${prefix}index.html`, 'utf8');
    assert.ok(html.includes(`href="${routePrefix}influence/#social-mobilization"`), `${locale} home missing mobilization link`);
    assert.ok(html.includes(`href="${routePrefix}media/#public-channel-stream"`), `${locale} home missing media stream link`);
  }
});
