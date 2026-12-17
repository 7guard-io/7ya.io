// The reviewed selection is deliberately narrow; no arbitrary upstream record is exposed.
export const selection=Object.freeze([
 {id:'25c9ec203f643a1a593fc66a62b36fa3',asset:'/assets/personal-moments-20261204/kS2CRiqRaXo.webp',source:'https://www.youtube.com/watch?v=kS2CRiqRaXo'},
 {id:'8352a25b2a95efe8bfd3d5f27a44a82b',asset:'/assets/recordings/hDcKJ46PBJ4.jpg',source:'https://www.youtube.com/watch?v=hDcKJ46PBJ4'},
 {id:'91ea44948c56b1dae4238df4c938d032',asset:'/assets/recordings/AE5hDzLM5XU.webp',source:'https://www.youtube.com/watch?v=AE5hDzLM5XU'},
 {id:'243e5d922b2b7b1de7a30ad721fcbe88',asset:'/assets/recordings/2HGMUN2jDwQ.webp',source:'https://www.youtube.com/watch?v=2HGMUN2jDwQ'},
 {"id":"5610787a43343f89fe71847245337ef0","asset":"/assets/recordings/qOt4MSs7aOg.jpg","source":"https://www.youtube.com/watch?v=qOt4MSs7aOg"},
 {"id":"8049770175957e715930c11e464f0fc8","asset":"/assets/recordings/3XxoBtSL2pg-portfolio.jpg","source":"https://www.youtube.com/watch?v=3XxoBtSL2pg"},
 {"id":"95b8bbac1d0ad59f968169e983a9d7af","asset":"/assets/recordings/SOx8DUXFIEw.webp","source":"https://www.youtube.com/watch?v=SOx8DUXFIEw"}
]);
export function approvedSelection(archive,media){
 return selection.filter(s=>archive.some(a=>a.id===s.id&&a.status==='published'&&a.ownership==='owned'&&a.provenance_id&&a.source_url===s.source)&&media.some(m=>m.archive_id===s.id&&m.kind==='image'&&m.provenance_id&&m.source_url===s.source&&m.url==='https://7ya.io'+s.asset)).map(s=>s.id);
}
export async function readSelection(fetcher=fetch){
 const origin='https://api.7ya.io/api/v1/';
 const get=async p=>{const r=await fetcher(origin+p,{signal:AbortSignal.timeout(4500),redirect:'manual',headers:{accept:'application/json'}});if(!r.ok)throw Error('archive_http_'+r.status);const j=await r.json();if(!Array.isArray(j.data))throw Error('invalid_archive');return j;};
 const [first,media]=await Promise.all([get('archive?limit=100&offset=0'),get('media?limit=100')]);
 const total=Math.min(600,Math.max(0,Number(first.pagination?.total)||0));
 const pages=await Promise.all(Array.from({length:Math.max(0,Math.ceil(total/100)-1)},(_,i)=>get('archive?limit=100&offset='+((i+1)*100))));
 return approvedSelection([first,...pages].flatMap(p=>p.data),media.data);
}
