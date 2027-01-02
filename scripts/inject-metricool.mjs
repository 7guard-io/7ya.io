import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Website tag from the owner-authorized Metricool Web connection (public browser identifier).
export const METRICOOL_HASH = '25d9b931a4179aa5ce17832dbf050f9b';
export const METRICOOL_MARKER = '<!-- 7YA_METRICOOL_WEB_V1 -->';
export const TRACKER_URL = 'https://tracker.metricool.com/resources/be.js';
export const CONSENT_KEY = '7ya.metricool.analytics.v1';
const labels = {
  he: ['מדידת ביקורים', 'Metricool מודד ביקורים ודפים לצורך סטטיסטיקה מצטברת. אפשר לאשר או לסרב בכל עת.', 'אישור מדידה', 'ללא מדידה'],
  en: ['Website analytics', 'Metricool measures visits and pages for aggregate statistics. You can allow or decline at any time.', 'Allow analytics', 'Decline analytics'],
  ru: ['Статистика посещений', 'Metricool измеряет посещения и просмотры страниц для сводной статистики. Вы можете разрешить или отклонить это в любое время.', 'Разрешить', 'Отклонить'],
  ar: ['إحصاءات الزيارات', 'يقيس Metricool الزيارات والصفحات لإحصاءات إجمالية. يمكنك السماح أو الرفض في أي وقت.', 'سماح بالقياس', 'رفض القياس']
};

// A single browser invocation per page, only after consent, and never on staging.
// The vendor SDK receives no custom event properties or user identifiers from 7YA.
export function metricoolRuntime(hash, trackerUrl, key) {
  'use strict';
  const root = document.getElementById('seven-metricool-consent');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = 'true';
  const allow = root.querySelector('[data-allow]');
  const decline = root.querySelector('[data-decline]');
  const canonical = location.protocol === 'https:' && location.hostname === '7ya.io';
  const privateRoute = /^\/(?:(?:he|en|ru|ar)\/)?(?:api|admin|control|chat|ai|response-ai|healthz|member|member-pass|pass|wallet)(?:\/|$)/i.test(location.pathname);
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes';
  // Query strings and fragments may carry personal details. Don't send those page URLs.
  const eligible = canonical && !privateRoute && !location.search && !location.hash && !privacySignal;
  let consent = null;
  let loader = null;
  let tracked = false;
  try { consent = localStorage.getItem(key); } catch (_) {}
  function setChoice(value) {
    consent = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    allow.setAttribute('aria-pressed', String(value === 'allow'));
    decline.setAttribute('aria-pressed', String(value === 'decline'));
  }
  function start() {
    if (!eligible || consent !== 'allow' || loader || tracked) return;
    loader = document.createElement('script');
    loader.type = 'text/javascript';
    loader.async = true;
    loader.src = trackerUrl;
    loader.referrerPolicy = 'no-referrer';
    loader.onload = function () {
      if (tracked || consent !== 'allow' || location.search || location.hash) return;
      if (window.beTracker && typeof window.beTracker.t === 'function') {
        tracked = true;
        window.beTracker.t({ hash });
      }
    };
    loader.onerror = function () { loader.remove(); loader = null; };
    document.head.appendChild(loader);
  }
  allow.setAttribute('aria-pressed', String(consent === 'allow'));
  decline.setAttribute('aria-pressed', String(consent === 'decline'));
  if (privacySignal) {
    allow.disabled = true;
    allow.setAttribute('aria-pressed', 'false');
  }
  allow.addEventListener('click', function () { setChoice('allow'); start(); });
  decline.addEventListener('click', function () {
    const active = Boolean(loader || tracked);
    setChoice('decline');
    // A fresh page guarantees the vendor SDK is not loaded after withdrawal.
    if (active) location.reload();
  });
  start();
}

export function eligiblePage(file, html) {
  const normalized = file.replaceAll('\\', '/');
  if (!normalized.endsWith('.html') || /^(?:(?:he|en|ru|ar)\/)?(?:api|admin|control|chat|ai|response-ai|healthz|member|member-pass|pass|wallet)(?:\/|$)/i.test(normalized) || normalized === '404.html') return false;
  if (/<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(html)) return false;
  if (/<meta\b[^>]*name\s*=\s*["']?robots\b[^>]*\bnoindex\b/i.test(html) || /<meta\b[^>]*\bnoindex\b[^>]*name\s*=\s*["']?robots\b/i.test(html)) return false;
  return /<\/body>/i.test(html);
}

export function snippetFor(html) {
  const lang = (html.match(/<html\b[^>]*\blang\s*=\s*["']([a-z]{2})/i)?.[1] || 'he').toLowerCase();
  const [title, message, allow, decline] = labels[lang] || labels.he;
  const direction = lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr';
  return [
    METRICOOL_MARKER,
    '<aside id="seven-metricool-consent" lang="' + lang + '" dir="' + direction + '" aria-label="' + title + '" style="box-sizing:border-box;width:100%;max-width:100%;padding:12px 16px 96px;background:#161b19;color:#f4f0e7;font:14px/1.5 system-ui,sans-serif;overflow-wrap:anywhere">',
    '<span>' + message + '</span> <a href="https://help.metricool.com/use-of-cookies-in-metricool-v5dg7" rel="noreferrer noopener" target="_blank" style="color:#f4f0e7;text-decoration:underline">Metricool</a>',
    '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px">',
    '<button type="button" data-allow aria-pressed="false" style="min-height:44px;padding:8px 12px;border:1px solid #c5b79b;border-radius:4px;background:#222a26;color:#f4f0e7;cursor:pointer">' + allow + '</button>',
    '<button type="button" data-decline aria-pressed="false" style="min-height:44px;padding:8px 12px;border:1px solid #c5b79b;border-radius:4px;background:#222a26;color:#f4f0e7;cursor:pointer">' + decline + '</button>',
    '</div></aside>',
    '<style>#seven-metricool-consent button[aria-pressed="true"]{outline:2px solid #e0c99d;background:#3d4b40!important}#seven-metricool-consent button:focus-visible,#seven-metricool-consent a:focus-visible{outline:3px solid #e0c99d;outline-offset:2px}</style>',
    '<script>(' + metricoolRuntime.toString() + ')(' + [METRICOOL_HASH, TRACKER_URL, CONSENT_KEY].map(JSON.stringify).join(',') + ');</script>'
  ].join('\n');
}

export function injectMetricoolPage(file, html) {
  const eligible = eligiblePage(file, html);
  const expected = snippetFor(html);
  if (html.includes(METRICOOL_MARKER)) {
    if (!eligible || html.split(METRICOOL_MARKER).length !== 2 || html.split(TRACKER_URL).length !== 2 || !html.includes(expected)) throw new Error(file + ' invalid or duplicate Metricool integration');
    return html;
  }
  if (/tracker\.metricool\.com|beTracker\.t\s*\(/i.test(html)) throw new Error(file + ' contains an unmanaged Metricool tracker');
  if (!eligible) return html;
  return html.replace(/<\/body>/i, match => expected + '\n' + match);
}

async function walk(root, dir = root) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walk(root, file));
    else if (entry.isFile() && entry.name.endsWith('.html')) result.push(file);
  }
  return result;
}

export async function injectMetricool(root = 'dist', check = false) {
  root = resolve(root);
  let covered = 0;
  let excluded = 0;
  for (const file of await walk(root)) {
    const rel = relative(root, file).replaceAll('\\', '/');
    const html = await readFile(file, 'utf8');
    const next = injectMetricoolPage(rel, html);
    if (eligiblePage(rel, html)) covered++;
    else excluded++;
    if (check && next !== html) throw new Error(rel + ' missing Metricool consent-controlled integration');
    if (!check && next !== html) await writeFile(file, next, 'utf8');
  }
  if (!covered) throw new Error('No eligible public HTML pages found for Metricool');
  console.log('METRICOOL_WEB_' + (check ? 'ARTIFACT' : 'INJECTION') + ': PASS (' + covered + ' eligible pages, ' + excluded + ' excluded)');
  return { covered, excluded };
}

const direct = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (direct) await injectMetricool(process.argv[2] || 'dist', process.argv.includes('--check'));
