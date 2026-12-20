// Release gate for public registry projections; never log record payloads.
// IDs are classification signals, NOT proof that a record is sensitive.
// Do not log record payloads. A clean scan is not a privacy certification.
import fs from 'node:fs/promises';
import path from 'node:path';
import {isPubliclyExposable} from './public-projection-policy.mjs';
import {buildOnlyEvidencePaths} from './public-registry-output.mjs';

const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const [master,social]=await Promise.all([
  read('knowledge/master-public-record-20260918.json'),
  read('knowledge/social-corpus-20260918.json')
]);
const restricted=new Set([
  ...master.records.filter(r=>!isPubliclyExposable(r,'ledger')),
  ...social.moments.filter(r=>!isPubliclyExposable(r,'social'))
].map(r=>r.id).filter(id=>typeof id==='string'&&id.length));
if(!restricted.size)throw new Error('No restricted identifiers loaded; audit cannot establish coverage');
const output=path.resolve('dist');
const root=await fs.lstat(output);
if(!root.isDirectory()||root.isSymbolicLink())throw new Error('Expected a real dist directory');
const textTypes=new Set(['.html','.htm','.json','.jsonld','.js','.mjs','.cjs','.css','.xml','.svg','.txt','.md','.csv','.tsv','.map','.webmanifest','.yaml','.yml','.ndjson']);
const findings=[];
for(const relative of buildOnlyEvidencePaths){
  try {await fs.lstat(path.join(output,relative));findings.push({file:relative,build_only_evidence_exposed:true});}
  catch(error){if(error.code!=='ENOENT')throw error;}
}
const rawRegistryPaths=new Set(['knowledge/master-public-record-20260918.json','knowledge/social-corpus-20260918.json']);
const forbiddenKeys=new Set(['private_note','private_notes','owner_note','owner_notes','password_hash','api_key','access_token','refresh_token']);
const escapeRegex=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const idPatterns=[...restricted].map(id=>new RegExp('(?<![A-Za-z0-9_-])'+escapeRegex(id)+'(?![A-Za-z0-9_-])','u'));
function structuralCount(value){
  if(!value||typeof value!=='object')return 0;
  if(Array.isArray(value))return value.reduce((n,item)=>n+structuralCount(item),0);
  let n=0;
  for(const [key,item] of Object.entries(value)){
    if(forbiddenKeys.has(key.toLowerCase())||
      (key==='archive_only'&&item!==false)||
      (key==='source_class'&&['owner-evidence','ledger-only'].includes(item)))n++;
    n+=structuralCount(item);
  }
  return n;
}
let scanned=0;
async function walk(dir){
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isSymbolicLink())throw new Error('Symlink in build output; audit incomplete');
    if(entry.isDirectory()){await walk(file);continue;}
    if(!entry.isFile()||(!textTypes.has(path.extname(file).toLowerCase())&&!['_headers','_redirects'].includes(entry.name)))continue;
    const body=await fs.readFile(file,'utf8');
    scanned++;
    const relative=path.relative(output,file).split(path.sep).join('/');
    const count=idPatterns.filter(pattern=>pattern.test(body)).length;
    let structural=0;
    let malformedJson=false;
    if(['.json','.jsonld'].includes(path.extname(file).toLowerCase())){
      try{structural=structuralCount(JSON.parse(body));}catch{malformedJson=true;}
    }
    const rawRegistry=rawRegistryPaths.has(relative) && (()=>{try{return JSON.parse(body).projection!=='public-display-v1';}catch{return true;}})();
    if(count||structural||rawRegistry||malformedJson)findings.push({file:relative,restricted_id_matches:count,structural_matches:structural,legacy_raw_registry:rawRegistry,malformed_json:malformedJson});
  }
}
await walk(output);
if(!scanned)throw new Error('No text artifacts scanned');
console.log(JSON.stringify({scanned_files:scanned,restricted_identifiers:restricted.size,files_with_matches:findings.length,findings},null,2));
if(findings.length)process.exitCode=1;
// Limitations: does not detect transformed/redacted IDs, sensitive fields
// without known IDs, binary assets, Worker bundles, Git history or caches.
// Any new classification or display field still requires review.
