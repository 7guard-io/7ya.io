import fs from 'node:fs/promises';
import path from 'node:path';
import { canonicalRoutes } from './site-contract.mjs';

const labels={he:'דלג לתוכן המרכזי',en:'Skip to main content',ru:'Перейти к основному содержанию',ar:'انتقل إلى المحتوى الرئيسي'};
const style='.ya-skip-to-main{position:fixed;z-index:2147483000;inset-block-start:max(.5rem,env(safe-area-inset-top));inset-inline-start:.5rem;padding:.6rem .9rem;background:#123316;color:#fff!important;font:700 1rem/1.35 system-ui;border-radius:.3rem;clip-path:inset(50%);inline-size:1px;block-size:1px;overflow:hidden;white-space:nowrap}.ya-skip-to-main:focus{clip-path:none;inline-size:auto;max-inline-size:calc(100vw - 1rem);box-sizing:border-box;block-size:auto;white-space:normal;overflow-wrap:anywhere;outline:3px solid #e4ed9b;outline-offset:3px}.ya-main-target{scroll-margin-block-start:4.75rem}';
const menuScript=`<script data-ya-keyboard-menu>(()=>{const menu=document.querySelector('.mobile-site-nav details');if(!menu)return;const trigger=menu.querySelector('summary');if(!trigger)return;menu.addEventListener('keydown',event=>{if(event.key!=='Escape'||!menu.open)return;event.preventDefault();event.stopPropagation();menu.open=false;trigger.focus();});document.addEventListener('focusin',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false;});document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false;});})();</script>`;
const mainTag=/<main\b[^>]*>/i;
const skipMarkup=/<a\b[^>]*class=["'][^"']*\bskip(?:-link)?\b[^"']*["'][^>]*>/i;
const getAttr=(tag,name)=>tag.match(new RegExp('\\s'+name+'\\s*=\\s*(["\\\'])([^"\\\']*)\\1','i'))?.[2];
function focusable(tag){return /\stabindex\s*=/.test(tag)?tag:tag.replace(/>$/,' tabindex="-1">');}
function matchingTarget(html,id){
 return [...html.matchAll(/<[a-z][a-z0-9-]*\b[^>]*>/gi)].find(m=>getAttr(m[0],'id')===id)?.[0];
}
export async function installKeyboardAccess(output){
 for(const [locale,label] of Object.entries(labels)){
  for(const route of canonicalRoutes){
   const file=path.join(output,locale==='he'?'':locale,route,'index.html');
   let html=await fs.readFile(file,'utf8');
   const opening=html.match(mainTag)?.[0];
   if(!opening)throw Error('Missing main landmark: '+locale+'/'+route);
   const existing=html.match(skipMarkup)?.[0];
   if(existing){
    const id=getAttr(existing,'href')?.replace(/^#/,'');
    const target=id&&matchingTarget(html,id);
    if(!target)throw Error('Existing skip link has no destination: '+locale+'/'+route);
    html=html.replace(target,()=>focusable(target));
   }else{
    const id=getAttr(opening,'id')||'main-content';
    if(!getAttr(opening,'id')&&matchingTarget(html,id))throw Error('Skip link target collides: '+locale+'/'+route);
    const withId=getAttr(opening,'id')?opening:opening.replace(/>$/,' id="'+id+'">');
    const classes=getAttr(withId,'class');
    const withClass=classes!==undefined?withId.replace(/(\sclass=["'])/, '$1ya-main-target '):withId.replace(/>$/,' class="ya-main-target">');
    html=html.replace(opening,()=>focusable(withClass))
      .replace(/<body\b[^>]*>/i,m=>m+`<a class="ya-skip-to-main" href="#${id}">${label}</a>`)
      .replace('</head>',`<style data-ya-keyboard-style>${style}</style></head>`);
   }
   if(route==='chat'){
    html=html.replace('</head>','<style data-ya-inline-chat>main:has(.ya-chat-route){display:flex;align-items:center;flex-direction:column;justify-content:flex-start;gap:1.2rem;min-height:auto;padding:clamp(1rem,4vw,3rem)}.ya-signal-key.ya-chat-route,.ya-signal-key.ya-chat-route[dir=ltr]{position:relative;inset:auto;z-index:auto;width:min(100%,38rem)}.ya-chat-route .ya-signal-panel,.ya-chat-route[dir=ltr] .ya-signal-panel{position:relative;inset:auto;width:100%;height:auto;min-height:0;max-height:none}.ya-chat-route .ya-signal-messages{max-height:44dvh}.ya-chat-route.open .ya-signal-launcher{display:none}</style></head>');
   }
   html=html.replace(/(\/scripts\/7ya-signal-key-20260715\.js\?v=20261009-chat7)(?=")/,'$1&amp;access=1');
   if(!route){
    if(!html.includes('.mobile-site-nav')&&!html.includes('class="mobile-site-nav"'))throw Error('Mobile menu missing on '+locale);
    html=html.replace('</body>',menuScript+'</body>');
   }
   await fs.writeFile(file,html);
  }
 }
}
