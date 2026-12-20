import fs from 'node:fs/promises';
import path from 'node:path';
const board=/<section id="digital-corkboard"[\s\S]*?<footer class="dc-foot"[\s\S]*?<\/footer>\s*<\/section>/;
// Preserve authored translations after the general Hebrew-source projection.
export async function installLocalizedCorkboard(out){
  for(const locale of ['he','en','ru','ar']){
    const prefix=locale==='he'?'':locale;
    const rel=path.join(prefix,'influence','index.html');
    const source=await fs.readFile(rel,'utf8');
    const file=path.join(out,rel);
    let page=await fs.readFile(file,'utf8');
    const authored=source.match(board)?.[0]?.replace(locale=== 'he'? /$^/ : /\u05e1\u05d8\u05d8\u05d5\u05e1\u05d9\u05dd \u05de\u05e6\u05d9\u05d9\u05e6\u05d9\u05dd/g, 'Statusim Metzaytzim');
    if(!authored||!board.test(page))throw Error('Missing corkboard '+locale);
    page=page.replace(board,()=>authored);
    await fs.writeFile(file,page,'utf8');
    const homeRel=path.join(prefix,'index.html');
    const homeFile=path.join(out,homeRel);
    const sourceHome=await fs.readFile(homeRel,'utf8');
    let home=await fs.readFile(homeFile,'utf8');
    const entry=/<a class="dc-home-link"[^>]*>[\s\S]*?<\/a>/;
    const link=sourceHome.match(entry)?.[0];
    if(link){
      if(entry.test(home))home=home.replace(entry,()=>link);
      else {const end=/<\/main>/i;if(!end.test(home))throw Error('Missing home main '+locale);home=home.replace(end,()=>'<div style="text-align:center;margin:24px auto">'+link+'</div></main>');}
      if(!home.includes('/styles/digital-corkboard-20261214.css'))home=home.replace('</head>','<link rel="stylesheet" href="/styles/digital-corkboard-20261214.css"></head>');
      await fs.writeFile(homeFile,home,'utf8');
    }
  }
  console.log('DIGITAL_CORKBOARD: authored locales restored');
}