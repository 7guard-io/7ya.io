import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {compilePublicProjection} from './public-projection-compiler.mjs';
const publicRow={id:'one',title:'Public fixture',platform:'YouTube',url:'https://www.youtube.com/watch?v=fxFAUrb1h0M',source_class:'public-url',archive_only:false,private_note:'PRIVATE_FIXTURE',date:'2026-12-06'};
const input={master:[publicRow,{...publicRow,id:'two',archive_only:true}],social:[],approved:['master:one']};
test('compiler emits only explicit approvals and only the public field schema',()=>{
 const {manifest,sha256}=compilePublicProjection(input);
 assert.deepEqual(JSON.parse(manifest).records,[{id:'master:one',title:'Public fixture',platform:'YouTube',url:publicRow.url,date:publicRow.date}]);
 assert.doesNotMatch(manifest,/PRIVATE_FIXTURE|archive_only|source_class/);
 assert.equal(sha256,createHash('sha256').update(manifest).digest('hex'));
 assert.deepEqual(compilePublicProjection(input),{manifest,sha256});
});
test('compiler rejects missing, duplicated, restricted and unknown approvals',()=>{
 for(const approved of [[],['master:one','master:one'],['master:two'],['master:unknown']])
  assert.throws(()=>compilePublicProjection({...input,approved}));
});
