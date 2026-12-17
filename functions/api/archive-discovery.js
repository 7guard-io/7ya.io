import {readSelection} from '../../shared/archive-discovery-20261217.mjs';
export async function onRequestGet({env}={}){
 const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
 const binding=env?.ARCHIVE_ENGINE;
 try{
  const items=await readSelection(binding?.fetch?(url,init)=>binding.fetch(url,init):fetch);
  return new Response(JSON.stringify({items}),{headers});
 }catch(error){
  const message=String(error?.message||'');
  const reason=/^archive_http_\d{3}$/.test(message)?message:message==='invalid_archive'?'invalid_archive':error?.name==='TimeoutError'?'timeout':'upstream_error';
  console.warn('archive_discovery',binding?'service_binding':'public_http',reason);
  return new Response(JSON.stringify({items:[],status:'unavailable',reason}),{status:503,headers});
 }
}
