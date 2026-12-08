import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const read = p => fs.readFile(p,'utf8');

test('integrated directive extends canonical architecture and control-plane evidence is internally consistent', async () => {
 const agents = await read('AGENTS.md');
 const architecture = await read('docs/architecture/2026-09-10-one-corpus-one-projection.md');
 const state = JSON.parse(await read('docs/CONTROL_PLANE_STATE.json'));
 assert.match(agents,/HUMAN FIRST|human first/);
 assert.match(architecture,/DISCOVER → VERIFY → RESOLVE → MAP → DESIGN → BUILD → TEST → REVIEW → PUBLISH → VERIFY PRODUCTION/);
 assert.equal(state.production.provider,'Cloudflare Pages');
 assert.equal(state.production.runtime_dependency_on_appdeploy,false);
 const probe = state.latest_verified_observation;
 assert.match(probe.expected_main_sha,/^[a-f0-9]{40}$/);
 assert.equal(probe.canonical.http,200);
 assert.equal(probe.pages.http,200);
 assert.equal(probe.canonical.source_commit,probe.expected_main_sha);
 assert.equal(probe.pages.source_commit,probe.expected_main_sha);
 assert.ok(probe.limits.length);
});

test('homepage invitation does not assert unsourced audience quotations or a fixed algorithmic expiration',async()=>{
 for(const p of ['index.html','en/index.html']){
  const html=await read(p);
  const section=html.match(/<section class="commenter-call"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(section,p);
  assert.doesNotMatch(section,/כתבתם:|סוף סוף מישהו מדבר תכל׳ס|48\s*(?:שעות|hours)|thousands of you/i,p);
  assert.match(section,/commenter-call-actions/);
  assert.match(section,/action-router/);
 }
});
