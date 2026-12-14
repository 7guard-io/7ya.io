(()=>{const root=document.querySelector('[data-gc]');if(!root)return;
const form=root.querySelector('form'),grid=root.querySelector('.gc-grid'),status=root.querySelector('.gc-status'),cards=[...grid.children],copy=JSON.parse(root.dataset.copy);
const themes={all:[],roots:['immigration','jersey'],police:['police'],starton:['starton'],now:['now']};
const params=new URLSearchParams(location.search);let seed=Number(params.get('gcSeed'))||0;seed=Math.max(0,Math.min(999999,Math.trunc(seed)));
form.q.value=(params.get('gcQ')||'').slice(0,100);form.theme.value=Object.hasOwn(themes,params.get('gcTheme'))?params.get('gcTheme'):'all';
const norm=s=>s.normalize('NFKC').toLocaleLowerCase().trim();
function render(){const terms=norm(form.q.value).split(/\s+/).filter(Boolean),tags=themes[form.theme.value]||[],matched=cards.filter(c=>(!tags.length||tags.some(t=>c.dataset.gcTags.split(' ').includes(t)))&&terms.every(t=>norm(c.dataset.gcSearch).includes(t)));
const offset=matched.length?seed%matched.length:0;const selected=matched.slice(offset).concat(matched.slice(0,offset)).slice(0,6);
for(const c of cards)c.hidden=true;for(const c of selected){c.hidden=false;grid.append(c)}status.textContent=selected.length?selected.length+' '+copy.count:copy.empty;
}
function link(){const u=new URL(location.href);u.searchParams.set('gcQ',form.q.value.trim());u.searchParams.set('gcTheme',form.theme.value);u.searchParams.set('gcSeed',String(seed));u.hash='generative-canon';return u.href}
form.addEventListener('submit',e=>{e.preventDefault();seed=0;render()});form.theme.addEventListener('change',()=>{seed=0;render()});
root.querySelector('[data-gc-next]').addEventListener('click',()=>{seed=(seed+1)%1000000;render()});
root.querySelector('[data-gc-share]').addEventListener('click',async()=>{const url=link();try{if(navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);status.textContent=copy.copied}catch(e){if(e.name!=='AbortError')status.textContent=url}});
form.hidden=false;render();
})();
