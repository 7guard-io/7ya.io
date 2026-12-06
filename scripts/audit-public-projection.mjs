// Diagnostic gate for legacy public registry projections.
// IDs are classification signals, NOT proof that a record is sensitive.
// Do not log record payloads. A clean scan is not a privacy certification.
import fs from 'node:fs/promises';
import path from 'node:path';
import {isPubliclyExposable} from './publication-atlas-build.mjs';

const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const [master,social]=await Promise.all([
  read('knowledge/master-public-record-20260918.json'),
  read('knowledge/social-corpus-20260918.json')
]);
const restricted=new Set([
  ...master.records.filter(r=>!isPubliclyExposable(r,'ledger')),
  ...social.moments.filter(r=>r.archive_only===true)
].map(r=>r.id).filter(id=>typeof id==='string'&&id.length));
if(!restricted.size)throw new Error('No restricted identifiers loaded; audit cannot establish coverage');
const output=path.resolve('dist');
const root=await fs.lstat(output);
if(!root.isDirectory()||root.isSymbolicLink())throw new Error('Expected a real dist directory');
const textTypes=new Set(['.html','.htm','.json','.jsonld','.js','.mjs','.cjs','.css','.xml','.svg','.txt','.md','.csv','.tsv','.map','.webmanifest','.yaml','.yml','.ndjson']);
const findings=[];
let scanned=0;
async function walk(dir){
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isSymbolicLink())throw new Error('Symlink in build output; audit incomplete');
    if(entry.isDirectory()){await walk(file);continue;}
    if(!entry.isFile()||(!textTypes.has(path.extname(file).toLowerCase())&&!['_headers','_redirects'].includes(entry.name)))continue;
    const body=await fs.readFile(file,'utf8');
    scanned++;
    const count=[...restricted].filter(id=>body.includes(id)).length;
    if(count)findings.push({file:path.relative(output,file),restricted_id_matches:count});
  }
}
await walk(output);
if(!scanned)throw new Error('No text artifacts scanned');
console.log(JSON.stringify({scanned_files:scanned,restricted_identifiers:restricted.size,files_with_matches:findings.length,findings},null,2));
if(findings.length)process.exitCode=1;
// Limitations: does not detect transformed/redacted IDs, sensitive fields
// without known IDs, binary assets, Worker bundles, Git history or caches.
// Resolve classifications and investigate hits before enabling release gating.
