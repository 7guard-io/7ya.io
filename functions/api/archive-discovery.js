import {readSelection} from '../../shared/archive-discovery-20261217.mjs';
export async function onRequestGet(){
 const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
 try{return new Response(JSON.stringify({items:await readSelection()}),{headers});}
 catch{return new Response(JSON.stringify({items:[],status:'unavailable'}),{status:503,headers});}
}
