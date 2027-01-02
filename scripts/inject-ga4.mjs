import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

export const GA4_MEASUREMENT_ID = 'G-PVKYN39ZNF';
export const GA4_MARKER = '<!-- 7YA_GA4 -->';

export const GA4_PRIVACY_MARKER = '<!-- 7YA_GA4_PRIVACY_V1 -->';

const snippet = [
  '  ' + GA4_MARKER,
  '  ' + GA4_PRIVACY_MARKER,
  '  <script async src="https://www.googletagmanager.com/gtag/js?id=' + GA4_MEASUREMENT_ID + '"></script>',
  '  <script>',
  '    window.dataLayer = window.dataLayer || [];',
  '    function gtag(){dataLayer.push(arguments);}',
  "    gtag('js', new Date());",
  "    gtag('config', '" + GA4_MEASUREMENT_ID + "');",
  "    function safePage(path){var m=String(path||\"/\").match(/^\\/(?:(en|ru|ar)(?:\\/|$))?(?:(igor-vepretski|journey|media|music|research|starton|influence|create|worlds|evidence|contact|talk|library|history|academy|chat|articles|go|control)(?:\\/|$))?/);var prefix=m&&m[1]?\"/\"+m[1]:\"\";if(m&&m[2])return prefix+\"/\"+m[2]+\"/\";return path===\"/\"||path===prefix||path===prefix+\"/\"?prefix+\"/\":prefix+\"/other/\";}",
  "    (function(){",
  "      var providers=[\"youtube\",\"spotify\",\"instagram\",\"facebook\",\"tiktok\",\"native\"], surfaces=[\"publication_atlas\",\"culture_social\"];",
  "      var views=new WeakSet(), plays=new WeakSet(), searches=new Map(), ytPending=new Set(), ytRequested=false;",
  "      function event(name,params){params.page_path=safePage(location.pathname);gtag(\"event\",name,params);}",
  "      function provider(url){try{var u=new URL(url,location.href);if(u.protocol!==\"https:\"||u.username||u.password||u.port)return null;var map={\"www.youtube-nocookie.com\":\"youtube\",\"open.spotify.com\":\"spotify\",\"www.instagram.com\":\"instagram\",\"www.facebook.com\":\"facebook\",\"www.tiktok.com\":\"tiktok\"};return Object.prototype.hasOwnProperty.call(map,u.hostname)?map[u.hostname]:null;}catch(_){return null;}}",
  "      function play(element,p){if(!element||!element.isConnected||!views.has(element)||plays.has(element)||!providers.includes(p))return;plays.add(element);event(\"sevenya_play_start\",{media_provider:p});}",
  "      function attachYT(frame){if(!frame.isConnected)return;try{new window.YT.Player(frame,{events:{onStateChange:function(e){if(e.data===1)play(frame,\"youtube\");}}});}catch(_){}}",
  "      function flushYT(){if(!window.YT||typeof window.YT.Player!==\"function\")return;ytPending.forEach(attachYT);ytPending.clear();}",
  "      function register(frame,url){var p=provider(url);if(!p||!frame||!frame.isConnected||views.has(frame))return;views.add(frame);event(\"sevenya_player_view\",{media_provider:p});if(p!==\"youtube\")return;",
  "        if(window.YT&&typeof window.YT.Player===\"function\"){attachYT(frame);return;}ytPending.add(frame);if(ytRequested)return;ytRequested=true;",
  "        var prior=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){try{if(typeof prior===\"function\")prior();}finally{flushYT();}};",
  "        var script=document.createElement(\"script\");script.src=\"https://www.youtube.com/iframe_api\";script.async=true;script.onerror=function(){ytRequested=false;ytPending.clear();};document.head.appendChild(script);",
  "      }",
  "      function prepare(url){if(provider(url)!==\"youtube\")return url;var u=new URL(url,location.href);u.searchParams.set(\"enablejsapi\",\"1\");u.searchParams.set(\"origin\",location.origin);return u.href;}",
  "      function search(surface,hasQuery,hasResults){if(!surfaces.includes(surface)||typeof hasQuery!==\"boolean\"||typeof hasResults!==\"boolean\")return;clearTimeout(searches.get(surface));if(!hasQuery){searches.delete(surface);return;}searches.set(surface,setTimeout(function(){searches.delete(surface);event(\"sevenya_search_outcome\",{search_surface:surface,result_status:hasResults?\"results\":\"no_results\"});},650));}",
  "      document.addEventListener(\"toggle\",function(e){var el=e.target;if(!el||el.tagName!==\"DETAILS\"||!el.open)return;el.querySelectorAll(\"video,audio\").forEach(function(media){if(!views.has(media)){views.add(media);event(\"sevenya_player_view\",{media_provider:\"native\"});}});},true);",
  "      document.addEventListener(\"playing\",function(e){var el=e.target;if(!el||![\"VIDEO\",\"AUDIO\"].includes(el.tagName)||!el.isConnected||el.readyState<2||el.paused)return;if(!views.has(el)){views.add(el);event(\"sevenya_player_view\",{media_provider:\"native\"});}play(el,\"native\");},true);",
  "      window.sevenyaUX=Object.freeze({preparePlayer:prepare,playerOpened:register,searchOutcome:search});",
  "    })();",
  "    document.addEventListener(\"click\",function(e){",
  "      var t=e.target&&e.target.closest?e.target.closest(\"a[href],button,[data-open-digital-guide],summary\"):null;",
  "      if(!t)return;",
  "      var page=safePage(location.pathname);",
  "      if(t.matches(\"[data-open-digital-guide],.signal-key-trigger\")){gtag(\"event\",\"ask_igor_open\",{page_path:page});return;}",
  "      if(t.tagName===\"SUMMARY\"){gtag(\"event\",\"section_expand\",{label:\"summary\",page_path:page});return;}",
  "      if(t.tagName===\"A\"&&t.href){",
  "        try{",
  "          var u=new URL(t.href,location.href);",
  "          if(u.protocol===\"mailto:\"||u.protocol===\"tel:\"){gtag(\"event\",\"sevenya_contact_click\",{contact_channel:u.protocol===\"mailto:\"?\"email\":\"phone\",page_path:page});return;}",
  "          if(u.protocol!==\"https:\"&&u.protocol!==\"http:\")return;",
  "          if(u.origin!==location.origin){",
  "            var h=u.hostname.toLowerCase().replace(/^www\\./,\"\");",
  "            var groups={\"facebook.com\":\"facebook\",\"m.facebook.com\":\"facebook\",\"instagram.com\":\"instagram\",\"youtube.com\":\"youtube\",\"youtu.be\":\"youtube\",\"youtube-nocookie.com\":\"youtube\",\"tiktok.com\":\"tiktok\",\"linkedin.com\":\"linkedin\",\"t.me\":\"telegram\",\"wa.me\":\"whatsapp\",\"api.whatsapp.com\":\"whatsapp\",\"open.spotify.com\":\"spotify\"};",
  "            var platform=Object.prototype.hasOwnProperty.call(groups,h)?groups[h]:\"other\";",
  "            if(/\\/contact\\/$/.test(page)&&((platform===\"telegram\"&&u.pathname===\"/vepretski\")||platform===\"whatsapp\")){gtag(\"event\",\"sevenya_contact_click\",{contact_channel:platform,page_path:page});return;}",
  "            gtag(\"event\",\"social_outbound_click\",{platform:platform,page_path:page});",
  "          }else if(/^\\/(?:(?:en|ru|ar)\\/)?(?:journey|media|music|research|starton|influence|create|worlds|evidence|igor-vepretski|contact|talk|library)(?:\\/|$)/.test(u.pathname)){",
  "            gtag(\"event\",\"world_navigation\",{destination:safePage(u.pathname),page_path:page});",
  "          }",
  "        }catch(_){}",
  "      }",
  "    },{passive:true});",
  '  </script>'
].join('\n');


// Execute the generated listener in a network-free VM before each site build.
export function verifyGa4Privacy() {
  const script = snippet.match(/<script>\s*([\s\S]+?)<\/script>/)[1];
  let listener;const handlers={};
  const context = { URL, Date, location: new URL('https://example.invalid/en/contact/'), dataLayer: [],
    document: { addEventListener(event, fn) { handlers[event]=fn;if (event === 'click') listener = fn; } } };
  context.window = context;
  runInNewContext(script, context, { timeout: 1000 });
  function emit(target) {
    const before = context.dataLayer.length;
    listener({ target: { closest: () => ({ matches: () => false, ...target }) } });
    return context.dataLayer.length === before ? null : Array.from(context.dataLayer.at(-1));
  }
  const cases = [
    ['mailto:synthetic@example.invalid?subject=TEST_ONLY', 'sevenya_contact_click', 'email'],
    ['tel:+0000000000', 'sevenya_contact_click', 'phone'],
    ['https://t.me/vepretski?text=TEST_ONLY', 'sevenya_contact_click', 'telegram'],
    ['https://t.me/other?text=TEST_ONLY', 'social_outbound_click', 'telegram'],
    ['https://www.youtube.com/watch?v=TEST_ONLY#FRAGMENT', 'social_outbound_click', 'youtube'],
    ['https://sample.invalid/?sample=TEST_ONLY#FRAGMENT', 'social_outbound_click', 'other'],
    ['https://constructor/?sample=TEST_ONLY', 'social_outbound_click', 'other'],
    ['https://example.invalid/en/media/TEST_ONLY?q=TEST_ONLY', 'world_navigation', '/en/media/'],
    ['javascript:void(0)', null],
    ['data:text/plain,TEST_ONLY', null]
  ];
  for (const [href, name, value] of cases) {
    const result = emit({ tagName:'A', href });
    if (!name) { assert.equal(result, null); continue; }
    assert.equal(result[1], name);
    assert.equal(result[2].contact_channel ?? result[2].platform ?? result[2].destination, value);
    assert.equal(result[2].page_path, '/en/contact/');
    assert(!JSON.stringify(result).includes('TEST_ONLY'));
    assert(!Object.hasOwn(result[2], 'link_url'));
  }
  const summary = emit({ tagName:'SUMMARY', textContent:'TEST_ONLY' });
  assert.equal(summary[1], 'section_expand');
  assert.equal(summary[2].label, 'summary');
  context.location = new URL('https://example.invalid/ru/media/TEST_ONLY?search=TEST_ONLY');
  const open = emit({ tagName:'A', href:'https://t.me/vepretski', matches:()=>true });
  assert.equal(open[1], 'ask_igor_open');
  assert.equal(open[2].page_path, '/ru/media/');
  assert(!JSON.stringify(open).includes('TEST_ONLY'));
  const ux=context.sevenyaUX;
  const q = new URL(ux.preparePlayer('https://www.youtube-nocookie.com/embed/abcdefghijk'));
  assert.equal(q.searchParams.get('enablejsapi'),'1');
  assert.equal(q.searchParams.get('origin'),'https://example.invalid');
  let onStateChange;
  context.YT={Player:function(frame,opts){onStateChange=opts.events.onStateChange;}};
  const frame={isConnected:true};
  const size=context.dataLayer.length;
  ux.playerOpened(frame,q.href);
  assert.equal(context.dataLayer.length,size+1);
  assert.equal(context.dataLayer.at(-1)[1],'sevenya_player_view');
  onStateChange({data:3});
  assert.equal(context.dataLayer.length,size+1);
  onStateChange({data:1});
  assert.equal(context.dataLayer.at(-1)[1],'sevenya_play_start');
  onStateChange({data:1});ux.playerOpened(frame,q.href);
  assert.equal(context.dataLayer.length,size+2);
  const pending=new Map();let timer=0;
  context.setTimeout=fn=>{pending.set(++timer,fn);return timer;};
  context.clearTimeout=id=>pending.delete(id);
  ux.searchOutcome('publication_atlas',true,false);
  ux.searchOutcome('publication_atlas',true,true);
  assert.equal(pending.size,1);
  for(const fn of pending.values())fn();
  assert.equal(context.dataLayer.at(-1)[1],'sevenya_search_outcome');
  assert.equal(context.dataLayer.at(-1)[2].result_status,'results');
  ux.searchOutcome('culture_social',true,false);
  [...pending.values()].at(-1)();
  assert.equal(context.dataLayer.at(-1)[2].result_status,'no_results');
  assert(!JSON.stringify(context.dataLayer.at(-1)).includes('TEST_ONLY'));
  const native={tagName:'VIDEO',isConnected:true,readyState:0,paused:true};
  handlers.toggle({target:{tagName:'DETAILS',open:true,querySelectorAll:()=>[native]}});
  assert.equal(context.dataLayer.at(-1)[1],'sevenya_player_view');
  const beforeNative=context.dataLayer.length;
  handlers.playing({target:native});
  assert.equal(context.dataLayer.length,beforeNative);
  native.paused=false;native.readyState=3;
  handlers.playing({target:native});
  assert.equal(context.dataLayer.at(-1)[1],'sevenya_play_start');
  handlers.playing({target:native});
  assert.equal(context.dataLayer.length,beforeNative+1);
  return cases.length + 10;
}

async function listHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listHtmlFiles(path));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(path);
  }
  return files;
}

export async function injectGa4(root = 'dist') {
  const privacyCases = verifyGa4Privacy();
  const files = await listHtmlFiles(root);
  if (!files.length) throw new Error('No HTML files found under ' + root);
  let injected = 0;
  let alreadyConfigured = 0;

  for (const file of files) {
    if (file.replaceAll('\\', '/').includes('/api/')) continue;
    const html = await readFile(file, 'utf8');
    const ids = [...html.matchAll(/googletagmanager\.com\/(?:gtm|gtag)\/js\?id=(G-[A-Z0-9]+)/g)].map((match) => match[1]);
    if (ids.some((id) => id !== GA4_MEASUREMENT_ID)) {
      throw new Error(file + ' contains a conflicting Google tag ID: ' + ids.join(', '));
    }
    if (ids.length > 1) throw new Error(file + ' contains more than one Google tag loader');
    if (html.includes(GA4_MARKER) || ids.length === 1) {
      if (!html.includes(GA4_PRIVACY_MARKER) || html.includes('link_url:u.href')) throw new Error(file + ' contains an unverified older GA4 listener');
      alreadyConfigured += 1;
      continue;
    }
    if (!html.includes('</head>')) throw new Error(file + ' is missing </head>');
    await writeFile(file, html.replace('</head>', snippet + '\n</head>'), 'utf8');
    injected += 1;
  }
  console.log('GA4_PRIVACY_CONTRACT: PASS (' + privacyCases + ' isolated cases)');
  console.log('Google tag ' + GA4_MEASUREMENT_ID + ': injected=' + injected + ', already-configured=' + alreadyConfigured + ', total=' + files.length);
  return { injected, alreadyConfigured, total: files.length };
}

const invokedDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) await injectGa4(process.argv[2] ?? 'dist');
