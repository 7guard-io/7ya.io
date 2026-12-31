import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { injectMetricoolPage, snippetFor, eligiblePage, METRICOOL_HASH, METRICOOL_MARKER, TRACKER_URL, CONSENT_KEY, metricoolRuntime } from './inject-metricool.mjs';

const page = lang => '<html lang="' + lang + '"><head></head><body>content</body></html>';
test('one localized snippet per eligible page, idempotent, correct public identifier', () => {
  for (const lang of ['he','en','ru','ar']) {
    const file = lang === 'he' ? 'index.html' : lang + '/index.html';
    const once = injectMetricoolPage(file, page(lang));
    assert.equal(once.split(METRICOOL_MARKER).length, 2);
    assert.equal(once.split(TRACKER_URL).length, 2);
    assert.ok(once.includes(METRICOOL_HASH));
    assert.ok(once.includes('padding:12px 16px 96px'), 'reserve space for fixed Ask Igor control');
    assert.ok(once.includes('id="seven-metricool-consent" lang="' + lang + '"'));
    assert.equal(injectMetricoolPage(file, once), once);
    assert.throws(() => injectMetricoolPage(file, once + snippetFor(page(lang))));
  }
});
test('excludes private, noindex, redirects, and API pages; rejects unmanaged trackers', () => {
  for (const file of ['404.html','api/health/index.html','en/chat/index.html','ru/control/index.html','ar/ai/index.html','member/index.html','admin/index.html']) {
    assert.equal(injectMetricoolPage(file, page('en')), page('en'));
  }
  assert.equal(eligiblePage('legacy/index.html', '<meta http-equiv="refresh" content="0;url=/"><body></body>'), false);
  assert.equal(eligiblePage('legacy/index.html', '<meta name="robots" content="noindex"><body></body>'), false);
  assert.throws(() => injectMetricoolPage('index.html', page('en') + TRACKER_URL));
});
function browser({stored = null, host = '7ya.io', search = '', fragment = '', gpc = false, dnt = '0', path = '/'} = {}) {
  const listeners = {}, injected = [], calls = [], values = new Map();
  let reloads = 0;
  if (stored !== null) values.set(CONSENT_KEY, stored);
  const button = name => ({ setAttribute(){}, addEventListener(type, callback){listeners[name] = callback;} });
  const buttons = { '[data-allow]': button('allow'), '[data-decline]': button('decline') };
  const root = {dataset:{}, querySelector: name=>buttons[name]};
  const ctx = {
    document: { getElementById:()=>root, createElement:()=>({remove(){}}), head:{appendChild:script=>injected.push(script)} },
    window: {beTracker:{t:args=>calls.push(args.hash)}},
    location:{protocol:'https:',hostname:host,pathname:path,search,hash:fragment,reload:()=>reloads++},
    navigator:{globalPrivacyControl:gpc,doNotTrack:dnt},
    localStorage:{getItem:key=>values.get(key) ?? null,setItem:(key,value)=>values.set(key,value)}
  };
  const runtime = '(' + metricoolRuntime.toString() + ')(' + [METRICOOL_HASH, TRACKER_URL, CONSENT_KEY].map(JSON.stringify).join(',') + ')';
  vm.runInNewContext(runtime,ctx);
  return {listeners,injected,calls,values,reloads:()=>reloads,runAgain:()=>vm.runInNewContext(runtime,ctx)};
}
test('no request before opt-in; one async vendor call; withdrawal reloads and persists', () => {
  const b = browser();
  assert.equal(b.injected.length,0);
  b.listeners.allow();b.listeners.allow();b.runAgain();
  assert.equal(b.injected.length,1);
  assert.equal(b.injected[0].src,TRACKER_URL);
  assert.equal(b.injected[0].async,true);
  b.injected[0].onload();b.injected[0].onload();
  assert.deepEqual(b.calls,[METRICOOL_HASH]);
  b.listeners.decline();
  assert.equal(b.values.get(CONSENT_KEY),'decline');
  assert.equal(b.reloads(),1);
  assert.equal(browser({stored:'decline'}).injected.length,0);
  assert.equal(browser({stored:'allow'}).injected.length,1);
});
test('no collection from staging, protected routes, GPC, DNT, query strings or fragments', () => {
  for (const options of [{host:'7ya-io.pages.dev'},{path:'/en/chat/'},{search:'?email=test'},{fragment:'#private'},{gpc:true},{dnt:'1'}]) {
    const b = browser({...options,stored:'allow'});
    b.listeners.allow();
    assert.equal(b.injected.length,0);
  }
});
