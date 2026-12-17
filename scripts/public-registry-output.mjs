import fs from 'node:fs/promises';
import {unifyPublicSources} from './unified-public-sources.mjs';
import path from 'node:path';
import {isPubliclyExposable, allowedMetrics} from './public-projection-policy.mjs';

export const publicRegistryPaths = ['knowledge/master-public-record-20260918.json','knowledge/social-corpus-20260918.json'];
// Research inputs remain in the repository, never in the deployed public artifact.
export const buildOnlyEvidencePaths = Object.freeze([
  'knowledge/youtube-interview-observations-20261207.json',
  'knowledge/journey-source-crosswalk-20261207.json'
]);
export function shouldCopyPublicSource(root,source){
  const absolute=path.resolve(source);
  // Only visually reviewed, owner-cleared derivatives may enter the public US archive.
  const relative=path.relative(root,absolute).split(path.sep).join('/');
  if(relative.startsWith('assets/us-archive-20261209/') && !/^assets\/us-archive-20261209\/(?:times-square-(480|761)|welcome-(480|960|1200)|beach-(480|960|1194)|mural-900|boardwalk-960)\.webp$/.test(relative)) return false;
  return ![...publicRegistryPaths,...buildOnlyEvidencePaths].some(file=>path.resolve(root,file)===absolute);
}

// Explicit public display fields. Never spread a source record into a public file.
const ledgerFields = ['id','chronology','year','object_type','relationship','platform','publisher','title','url','date','verification','political'];
const socialFields = ['id','platform','date','kind','title','summary','url','metric_source','metric_as_of','featured','owned','theme','image','source_url','metric_display','source_note'];
function pick(record, fields) {
  return Object.fromEntries(fields.filter(key => Object.hasOwn(record,key) &&
    ['string','number','boolean'].includes(typeof record[key])).map(key => [key,record[key]]));
}
export function projectRegistries(master, social) {
  if (!Array.isArray(master.records) || !Array.isArray(social.moments) || !Array.isArray(social.platforms)) throw Error('Invalid source registry');
  const records = master.records.filter(r=>isPubliclyExposable(r,'ledger')).map(r=>({
    ...pick(r,ledgerFields), metrics:allowedMetrics(r.metrics), archive_only:false, source_class:'public-url'
  }));
  const moments = social.moments.filter(r=>isPubliclyExposable(r,'social')).map(r=>({
    ...pick(r,socialFields), metrics:allowedMetrics(r.metrics),
    audience_reactions:Array.isArray(r.audience_reactions)?r.audience_reactions.filter(v=>typeof v==='string'):[]
  }));
  return {
    master:{schema_version:1,generated_at:master.generated_at,projection:'public-display-v1',
      counts:{projected_records:records.length,public_urls:records.length,
        records_with_metrics:records.filter(r=>Object.keys(r.metrics).length).length},records},
    social:{schema_version:1,generated_at:social.generated_at,projection:'public-display-v1',
      platforms:social.platforms.map(r=>pick(r,['name','url','handle'])),
      public_projection_count:moments.length,total_record_count:moments.length,moments}
  };
}
export async function installPublicRegistries(output, sourceRoot=process.cwd()) {
  const read=async file=>JSON.parse(await fs.readFile(path.join(sourceRoot,'knowledge',file),'utf8'));
  const [master,social]=await Promise.all([read('master-public-record-20260918.json'),read('social-corpus-20260918.json')]);
  const projected=projectRegistries(master,social);
  await Promise.all([
    fs.writeFile(path.join(output,'knowledge/unified-public-sources.json'),JSON.stringify(unifyPublicSources(projected),null,2)+'\n'),
    fs.writeFile(path.join(output,'knowledge/master-public-record-20260918.json'),JSON.stringify(projected.master,null,2)+'\n'),
    fs.writeFile(path.join(output,'knowledge/social-corpus-20260918.json'),JSON.stringify(projected.social,null,2)+'\n')
  ]);
}
