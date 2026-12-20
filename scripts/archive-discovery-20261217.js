(()=>{const panel=document.getElementById('archive-live-discovery');if(!panel)return;const status=panel.querySelector('[data-ald-status]'),card=panel.querySelector('.ald-card'),buttons=[...panel.querySelectorAll('button[data-id]')];let loaded=false;function choose(b){for(const x of buttons)x.setAttribute('aria-pressed',String(x===b));const t=[...panel.querySelectorAll('template[data-id]')].find(t=>t.dataset.id===b.dataset.id);if(t)card.replaceChildren(t.content.cloneNode(true));const img=card.querySelector('img');if(img)img.addEventListener('error',()=>img.remove(),{once:true});}function reveal(list){if(!list.length)return false;for(const b of list){if(!b.querySelector('img')&&b.dataset.image){const img=document.createElement('img');img.src=b.dataset.image;img.alt='';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.remove(),{once:true});b.prepend(img);}b.hidden=false;}choose(list[0]);status.textContent='';loaded=true;return true;}async function load(){if(loaded)return;status.textContent=status.dataset.loading;try{const r=await fetch('/api/archive-discovery',{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('unavailable');const j=await r.json();if(!Array.isArray(j.items))throw Error('invalid');const available=buttons.filter(b=>j.items.includes(b.dataset.id));if(!available.length)throw Error('empty');reveal(available)}catch{if(!reveal(buttons))status.textContent=status.dataset.error}}for(const b of buttons)b.addEventListener('click',()=>choose(b));load()})();
(()=>{const form=document.querySelector('#archive-live-discovery .ald-search');if(!form)return;
const status=form.querySelector('[data-search-status]'),list=form.querySelector('[data-search-results]'),input=form.querySelector('input'),button=form.querySelector('button');
form.addEventListener('submit',async event=>{
 event.preventDefault();const query=input.value.trim();if(!query||button.disabled)return;
 button.disabled=true;status.textContent=status.dataset.loading;list.replaceChildren();
 try{
  const res=await fetch('/api/guide',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'discovery',message:query,locale:form.closest('[lang]').lang}),signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('search');const data=await res.json();
  if(data.kind!=='discovery'||!Array.isArray(data.items)||!['nvidia','7ya-directory'].includes(data.provider))throw Error('invalid');
  for(const item of data.items.slice(0,6)){
   let url;try{url=new URL(item.href)}catch{continue}
   if(url.protocol!=='https:'||url.username||url.password||url.port||!/^(?:(?:www|m|web)\.)?(?:facebook\.com|instagram\.com|tiktok\.com|youtube\.com|youtu\.be)$/i.test(url.hostname)||typeof item.label!=='string')continue;
   const li=document.createElement('li'),a=document.createElement('a'),meta=document.createElement('small');
   a.href=url.href;a.rel='noopener noreferrer';a.textContent=item.label;
   meta.textContent=[item.platform,item.date].filter(Boolean).join(' · ');
   li.append(a,meta);list.append(li);
  }
  const method=data.provider==='nvidia'?status.dataset.nvidia:status.dataset.catalog;
  status.textContent=list.children.length?method:method+' · '+status.dataset.empty;
 }catch{status.textContent=status.dataset.error;}finally{button.disabled=false;}
});})();
