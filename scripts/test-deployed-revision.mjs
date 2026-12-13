import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyOrigins, validateRevision } from './check-deployed-revision.mjs';
const expected = 'a'.repeat(40);
const valid = {artifact:'7ya-static-site',provider:'cloudflare-pages',source_commit:expected};
test('exact expected SHA is accepted, stale SHA or wrong artifact rejected',()=>{
  assert.deepEqual(validateRevision(valid,expected),[]);
  assert.deepEqual(validateRevision({...valid,source_commit:'b'.repeat(40)},expected),['source_commit mismatch']);
  assert.deepEqual(validateRevision({...valid,provider:'other'},expected),['unexpected provider']);
  assert.deepEqual(validateRevision({...valid,artifact:'other'},expected),['unexpected artifact']);
});
test('both production origins must match; requests use independent cache busters',async()=>{
  const probes=[];
  const result=await verifyOrigins(expected,['https://7ya.io','https://7ya-io.pages.dev'],async(url,options)=>{
    probes.push(url.searchParams.get('release_probe'));
    assert.equal(options.redirect,'error');
    assert.equal(options.cache,'no-store');
    return new Response(JSON.stringify(url.hostname==='7ya.io'?valid:{...valid,source_commit:'b'.repeat(40)}),{status:200});
  });
  assert.equal(new Set(probes).size,2);
  assert.deepEqual(result[0].errors,[]);
  assert.deepEqual(result[1].errors,['source_commit mismatch']);
});
test('HTTP failure cannot be interpreted as success',async()=>{
  const [result]=await verifyOrigins(expected,['https://7ya.io'],async()=>new Response('unavailable',{status:503}));
  assert.equal(result.observed,null);
  assert.match(result.errors[0],/HTTP 503/);
});
test('short commit or branch name is rejected',async()=>{
  await assert.rejects(verifyOrigins('main',['https://7ya.io']),/full 40-character/);
});
