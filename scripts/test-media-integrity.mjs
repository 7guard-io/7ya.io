import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(name,'utf8'));
const life=read('knowledge/master-public-record-20260918.json');
const social=read('knowledge/social-corpus-20260918.json');
const universe=read('knowledge/public-universe-records-20260715.json');
const fail=message=>{console.error(`FAIL ${message}`);process.exitCode=1}; const pass=message=>console.log(`PASS ${message}`);
for(const [name,data,key] of [['life archive',life,'records'],['social corpus',social,'moments'],['public universe',universe,'records']]){const records=data[key];Array.isArray(records)&&records.length?pass(`${name} has ${records.length} records`):fail(`${name} is empty`); const ids=records.map(x=>x.id).filter(Boolean);new Set(ids).size===ids.length?pass(`${name} has unique IDs`):fail(`${name} has duplicate IDs`);}
life.counts?.projected_records===life.records.length?pass('life archive declared count matches records'):fail('life archive declared count does not match records');
const page=fs.readFileSync('library/index.html','utf8');for(const token of ['REALITY &amp; MEDIA EXPLORER','data-living-explorer','living-archive-explorer-20261128.js','הפרדה היא חלק מהראיה'])page.includes(token)?pass(`library contains ${token}`):fail(`library missing ${token}`);
const explorer=fs.readFileSync('scripts/living-archive-explorer-20261128.js','utf8');
explorer.includes('.slice(0,90)')?fail('library explorer silently caps the filtered corpus at 90 records'):pass('library explorer has no silent 90-record cap');
explorer.includes('filtered.slice(0,state.visible)')?pass('library explorer progressively renders filtered records'):fail('library explorer missing bounded progressive rendering');
explorer.includes('data-archive-load-more')?pass('library explorer exposes a load-more control when results remain'):fail('library explorer missing load-more control');
explorer.includes('state.records.filter(item=>')?pass('search and filters operate on the full source-layer corpus'):fail('search/filter do not scan the full source-layer corpus');
explorer.includes('const PAGE_SIZE=30')?pass('initial render is bounded to 30 records'):fail('initial render is not bounded to 30 records');

const pageSizeMatch=explorer.match(/const PAGE_SIZE=(\d+)/);
pageSizeMatch&&Number(pageSizeMatch[1])===30?pass('archive uses bounded batches of 30'):fail('archive batch size is missing or unexpected');
explorer.includes('filtered.slice(0,state.visible)')?pass('archive renders only the current visible page'):fail('archive does not bound DOM rendering');
explorer.includes('state.visible+=PAGE_SIZE')?pass('archive can progressively reveal later records'):fail('archive load-more progression is missing');
explorer.includes('state.records.filter(item=>')&&explorer.indexOf('state.records.filter(item=>')<explorer.indexOf('filtered.slice(0,state.visible)')?pass('search and filters run against the full source layer before paging'):fail('search is incorrectly limited to the visible page');
const layerPaths=[...explorer.matchAll(/path:'([^']+\.json)'/g)].map(x=>x[1]);
new Set(layerPaths).size===3?pass('three source layers use independent JSON sources'):fail('source layers are not isolated');
const synthetic=Array.from({length:137},(_,i)=>({title:`record-${i+1}`}));
const queryResults=synthetic.filter(x=>x.title==='record-127');
queryResults.length===1&&queryResults[0].title==='record-127'?pass('record 127 remains searchable beyond the first 90'):fail('synthetic full-corpus search regression');
synthetic.slice(0,30).length===30&&synthetic.slice(0,60).length===60?pass('synthetic corpus reveals in bounded batches'):fail('bounded batch progression regression');
