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

const save=root.querySelector('[data-gc-save]');
if(save){function updateSave(){save.disabled=!cards.some(c=>!c.hidden)}
save.addEventListener('click',()=>{const selected=[...grid.children].filter(c=>!c.hidden);if(!selected.length)return;const lines=['7YA · '+document.title,link(),''];for(const c of selected)lines.push(c.querySelector('h3').textContent,c.querySelector('a[href]').href,'');const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='7ya-source-collection.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
form.addEventListener('submit',updateSave);form.theme.addEventListener('change',updateSave);root.querySelector('[data-gc-next]').addEventListener('click',updateSave);updateSave()}
})();
