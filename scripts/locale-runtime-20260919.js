(()=>{
  const supported=new Set(['he','en','ru','ar']);
  const legacyEntries=new Map([
    ['media','/media/'],['library','/library/'],['research','/research/'],
    ['music','/music/'],['speaker','/speaker/'],['blog','/articles/'],
    ['create','/create/'],['evidence','/evidence/'],['search','/#publication-atlas'],
    ['museum','/museum/']
  ]);
  const getParts=value=>{
    const parts=value.split('/').filter(Boolean);
    if(supported.has(parts[0]))parts.shift();
    if(parts.at(-1)==='index.html')parts.pop();
    return parts;
  };
  const route=parts=>'/'+(parts.length?parts.join('/')+'/':'');
  const prefix=(locale,base)=>locale==='he'?base:'/'+locale+base;
  const pathLocale=location.pathname.split('/').filter(Boolean)[0];
  const currentLocale=supported.has(pathLocale)?pathLocale:'he';
  const url=new URL(location.href);
  const requestedLocale=url.searchParams.get('lang');
  const localized=supported.has(requestedLocale);
  const parts=getParts(url.pathname);
  // Only old landing-page links interpret ?page=. Dedicated routes own their content.
  const destination=parts.length===0 ? legacyEntries.get(url.searchParams.get('page')) : null;
  if(localized||destination){
    const target=new URL(destination||route(parts),url.origin);
    const remove=new Set([...(localized?['lang']:[]),...(destination?['page']:[])]);
    // Keep the spelling and ordering of unrelated parameters such as UTM tags.
    const query=url.search.slice(1).split('&').filter(part=>{
      if(!part)return false;
      const key=new URLSearchParams(part).keys().next().value;
      return !remove.has(key);
    }).join('&');
    location.replace(prefix(localized?requestedLocale:currentLocale,target.pathname)+(query?'?'+query:'')+(url.hash||target.hash));
    return;
  }
  window.__7yaLocale=currentLocale;
  window.__7yaCanonicalPath=()=>route(getParts(location.pathname));
  window.__7yaLocalizePath=value=>{
    if(!value||typeof value!=='string'||!value.startsWith('/'))return value;
    let u;try{u=new URL(value,location.origin)}catch{return value}
    return prefix(currentLocale,route(getParts(u.pathname)))+u.search+u.hash;
  };
  const ensureSpeakWithIgor=()=>{
    if(!document.querySelector('link[data-7ya-signal-key-assets="20260715"]')){
      const style=document.createElement('link');style.rel='stylesheet';style.href='/styles/7ya-signal-key-20260715.css?v=20260920-speak2';
      style.dataset.yaSignalKeyAssets='20260715';document.head.append(style);
    }
    if(!document.querySelector('script[data-7ya-signal-key-assets="20260715"]')){
      const script=document.createElement('script');script.src='/scripts/7ya-signal-key-20260715.js?v=20260920-speak2';script.defer=true;
      script.dataset.yaSignalKeyAssets='20260715';document.body.append(script);
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureSpeakWithIgor,{once:true});else ensureSpeakWithIgor();
})();
