(() => {
  const root=document.querySelector('[data-impact-index]');
  if(!root)return;
  const $=s=>root.querySelector(s),c=JSON.parse(root.dataset.impactCopy);
  const browse=$('[data-impact-details]'),output=$('[data-impact-results]'),status=$('[data-impact-status]'),more=$('[data-impact-more]');
  const search=$('[data-impact-query]'),platform=$('[data-impact-platform]'),owner=$('[data-impact-owner]');
  const local=document.documentElement.lang||'en',fmt=new Intl.NumberFormat(local);
  let records=null,pending=false,limit=12;
  const norm=s=>String(s).normalize('NFKC').toLocaleLowerCase();
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  function render(){
    if(!records)return;
    const q=norm(search.value).trim();
    const rows=records.filter(r=>(!platform.value||r.platform===platform.value)&&(!owner.value||r.owner===(owner.value==='original'))&&(!q||norm(r.title+' '+r.platform+' '+(r.date||'')).includes(q)));
    const previous=output.childElementCount,restore=document.activeElement===more;
    output.replaceChildren(...rows.slice(0,limit).map(r=>{
      const item=make('article',''),meta=make('p',[r.platform,r.owner?c.owner:c.external,r.date].filter(Boolean).join(' · ')),title=make('h4',r.title),a=make('a',c.source+' ↗');
      meta.className='yi-meta';title.dir='auto';a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';
      item.append(meta,title);
      if(r.metrics){item.append(make('p',c.keys.flatMap((key,i)=>Number.isInteger(r.metrics[key])?[fmt.format(r.metrics[key])+' '+c.labels[i]]:[]).join(' · ')),make('p',r.asOf+' · '+r.source));}
      else item.append(make('p',c.fallback));
      item.append(a);return item;
    }));
    status.textContent=rows.length?fmt.format(rows.length)+' '+c.posts:c.empty;
    more.hidden=rows.length<=limit;
    if(restore)output.children[previous]?.querySelector('a')?.focus();
  }
  browse.addEventListener('toggle',async()=>{
    if(!browse.open||pending||records)return;
    pending=true;
    try{const res=await fetch(root.dataset.impactIndex);if(!res.ok)throw new Error();const data=await res.json();if(!Array.isArray(data.records))throw new Error();
      records=data.records.filter(r=>/^https:\/\/(?:www\.)?(?:facebook|instagram|youtube|tiktok)\.com\//.test(r.url)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      render();
    }catch{status.textContent=c.failure;}finally{pending=false;}
  });
  for(const el of [search,platform,owner])el.addEventListener(el===search?'input':'change',()=>{limit=12;render()});
  more.addEventListener('click',()=>{limit+=12;render()});
})();
