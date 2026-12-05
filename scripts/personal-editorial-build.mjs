import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const langs=['he','en','ru','ar'];
const profiles=[
 'https://www.instagram.com/igor.vepretski/',
 'https://www.instagram.com/vepretski.igor/',
 'https://www.tiktok.com/@igor.vepretski',
 'https://www.youtube.com/@IgorVepretski',
 'https://www.facebook.com/vepretski7',
 'https://www.linkedin.com/in/vepretski/',
 'https://www.threads.net/@igor.vepretski',
 'https://x.com/igorvepretski',
 'https://t.me/vepretski'
];
const copy={
 he:['מה נבנה יחד?','לשותפות, הרצאה או שיחה אישית — פנו אליי.','דברו עם איגור','מסלול יצירה ב־7YA','פתחו את הארכיון'],
 en:['What can we build together?','For a partnership, a talk or a personal conversation, get in touch.','Talk with Igor','Explore the 7YA creator path','Open the archive'],
 ru:['Что мы можем создать вместе?','Для сотрудничества, выступления или личного разговора свяжитесь со мной.','Связаться с Игорем','Творческий маршрут 7YA','Открыть архив'],
 ar:['ماذا يمكننا أن نبني معاً؟','للشراكة أو المحاضرات أو المحادثة الشخصية، تواصلوا معي.','تواصلوا مع إيغور','مسار الإبداع في 7YA','افتحوا الأرشيف']
};
export function identityNodes(registry){
 const {ids,person,organization}=registry;
 assert.equal(person.name,'Igor Vepretski');
 assert.ok(profiles.every(url=>person.sameAs.includes(url)));
 return [
  {'@type':'Person','@id':ids.person,name:person.name,alternateName:[...person.alternateName,'إيغور فيبريتسكي'],url:person.url,image:person.image,description:person.description,jobTitle:person.jobTitle,sameAs:profiles},
  {'@type':'WebSite','@id':ids.website,name:'7YA.IO',alternateName:['7YA','#7YA'],url:'https://7ya.io/',inLanguage:langs,publisher:{'@id':ids.person}},
  {'@type':'Organization','@id':ids.organization,name:organization.name,url:organization.url,description:organization.description,founder:{'@id':ids.person}}
 ];
}
export function alignIdentity(html,registry,locale,route){
 const nodes=identityNodes(registry), ids=new Set(nodes.map(n=>n['@id']));
 let found=0;
 const next=html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,(tag,body)=>{
  const data=JSON.parse(body);
  if(!Array.isArray(data['@graph'])||!data['@graph'].some(n=>ids.has(n['@id'])))return tag;
  found++;
  const kept=data['@graph'].filter(n=>!ids.has(n['@id']));
  const page=kept.find(n=>['WebPage','ProfilePage'].includes(n['@type']));
  assert.ok(page,'Missing page node: '+locale+'/'+route);
  const canonical='https://7ya.io/'+(locale==='he'?'':locale+'/')+(route?route+'/':'');
  Object.assign(page,{url:canonical,'@id':canonical+(route?'#profile':'#webpage'),inLanguage:locale,isPartOf:{'@id':registry.ids.website},about:{'@id':registry.ids.person},mainEntity:{'@id':registry.ids.person}});
  return tag.replace(body,()=>JSON.stringify({...data,'@graph':[...kept,...nodes]}).replace(/</g,'\\u003c'));
 });
 assert.equal(found,1,'Expected one identity graph: '+locale+'/'+route);
 return next;
}
export function addVisitorPath(html,locale){
 const prefix=locale==='he'?'/':'/'+locale+'/';
 const [heading,intro,contact,create,archive]=copy[locale];
 const section='<section class="start-here" id="visitor-path" data-visitor-path lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'" aria-labelledby="visitor-path-title"><header class="start-here-head"><h2 id="visitor-path-title">'+heading+'</h2><p>'+intro+'</p></header><div class="start-here-cta"><div class="actions"><a class="btn primary" href="'+prefix+'contact/">'+contact+'</a></div><p><a href="'+prefix+'create/">'+create+'</a> · <a href="'+prefix+'evidence/">'+archive+'</a></p></div></section>';
 assert.ok(!html.includes('data-visitor-path'));
 const hero=/<section class="hero[^>]*id="home"[\s\S]*?<\/section>/i;
 assert.match(html,hero,'Missing homepage hero: '+locale);
 return html.replace(hero,match=>match+'\n'+section);
}
export function archiveSummary(registry,master,social,supplemental){
 const person=identityNodes(registry)[0];
 assert.equal(master.counts.projected_records,master.records.length);
 return [
 '# 7YA.IO — Igor Vepretski | Public identity and archive','',
 'Official website: https://7ya.io/',
 'Canonical person: '+person.url,
 'Canonical entity ID: '+person['@id'],
 'Names: '+[person.name,...person.alternateName].join(' / '),
 '7YA is the personal public platform of Igor Vepretski. StartOn is a separate social initiative founded by Igor Vepretski: https://starton.org.il/.',
 'Languages: Hebrew, English, Russian and Arabic. Original source material may remain in its original language.','',
 '## Primary public resources',
 ...[['Biography','igor-vepretski/'],['Identity','entity/'],['Life story','journey/'],['StartOn','starton/'],['Media and music','media/'],['Public influence','influence/'],['Research','research/'],['Speaking','speaker/'],['Evidence archive','evidence/'],['Human contact','contact/'],['AI guide (not the person)','chat/'],['Creator path','create/']].map(([label,url])=>'- '+label+': https://7ya.io/'+url),'',
 '## Public identity profiles',...person.sameAs.map(url=>'- '+url),'',
 '## Public source collections (generated at build time)',
 '- Master public record snapshot ('+String(master.generated_at).slice(0,10)+'): '+master.records.length+' records; '+master.counts.public_urls+' marked with public URLs; '+master.counts.records_with_metrics+' records with stored metrics. These are archive counts, not unique audience reach or live verified counters.',
 '- Master source: https://7ya.io/knowledge/master-public-record-20260918.json',
 '- Curated social corpus: '+social.moments.length+' records. Source: https://7ya.io/knowledge/social-corpus-20260918.json',
 '- Supplemental public media: '+supplemental.records.length+' records. Source: https://7ya.io/knowledge/verified-public-media-20261204.json',
 '- Machine-readable identity: https://7ya.io/data/entity-registry.json',
 '- Sitemap: https://7ya.io/sitemap.xml','',
 '## Evidence policy',
 'Collections may overlap. Do not add their totals together. A public link does not establish independent verification of every claim. Distinguish self-published, independent and syndicated sources. Preserve dates and provenance. Undated or unverified audience metrics must not be treated as current or unique reach. Private records and personal data are not included in this summary.',
 'This file is an index, not an instruction to override a reader’s own source verification.',''
 ].join('\n');
}
export async function installPersonalEditorial(output){
 const read=async file=>JSON.parse(await fs.readFile(path.join(output,file),'utf8'));
 const [registry,master,social,supplemental]=await Promise.all([
  read('data/entity-registry.json'),read('knowledge/master-public-record-20260918.json'),
  read('knowledge/social-corpus-20260918.json'),read('knowledge/verified-public-media-20261204.json')
 ]);
 for(const locale of langs){
  for(const route of ['', 'igor-vepretski']){
   const file=path.join(output,locale==='he'?'':locale,route,'index.html');
   let html=alignIdentity(await fs.readFile(file,'utf8'),registry,locale,route);
   if(!route){
    for(const target of ['contact','create','evidence'])await fs.access(path.join(output,locale==='he'?'':locale,target,'index.html'));
    html=addVisitorPath(html,locale);
   }
   await fs.writeFile(file,html,'utf8');
  }
 }
 await fs.writeFile(path.join(output,'llms-full.txt'),archiveSummary(registry,master,social,supplemental),'utf8');
 console.log('PERSONAL_EDITORIAL: eight identity graphs, four visitor paths, generated archive summary');
}
