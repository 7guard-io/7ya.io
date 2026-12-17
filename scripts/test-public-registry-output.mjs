import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {projectRegistries,buildOnlyEvidencePaths,shouldCopyPublicSource} from './public-registry-output.mjs';

test('public projection excludes restricted records and undeclared nested fields without mutating sources',()=>{
  const approved={id:'public',title:'Public title',url:'https://www.youtube.com/watch?v=fxFAUrb1h0M',source_class:'public-url',archive_only:false,metrics:{views:12,access_token:123,shares:-2},owner_notes:'OWNER_SENTINEL',future_field:{secret:'FUTURE_SENTINEL'}};
  const master={records:[approved,{...approved,id:'archived',archive_only:true},{...approved,id:'owner',source_class:'owner-evidence'},{...approved,id:'ledger',source_class:'ledger-only'},{...approved,id:'bad-host',url:'https://unreviewed.example/'},{...approved,id:'bad-flag',archive_only:'false'}]};
  const social={platforms:[{name:'YouTube',url:'https://www.youtube.com/@IgorVepretski',handle:'@IgorVepretski',private_note:'PROFILE_SENTINEL'}],moments:[{...approved,audience_reactions:[{private_note:'REACTION_SENTINEL'}]},{...approved,id:'social-private',archive_only:true}]};
  const before=structuredClone({master,social});
  const out=projectRegistries(master,social);
  assert.deepEqual(out.master.records.map(r=>r.id),['public']);
  assert.deepEqual(out.social.moments.map(r=>r.id),['public']);
  assert.deepEqual(out.master.records[0].metrics,{views:12});
  assert.doesNotMatch(JSON.stringify(out),/SENTINEL|private_note|owner_notes|access_token|future_field/);
  assert.deepEqual(out.master.counts,{projected_records:1,public_urls:1,records_with_metrics:1});
  assert.deepEqual({master,social},before);
});

test('real source registry projections retain public media and internally consistent counts',async()=>{
  const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
  const master=await read('knowledge/master-public-record-20260918.json');
  const social=await read('knowledge/social-corpus-20260918.json');
  const out=projectRegistries(master,social);
  assert.ok(out.master.records.length>200);
  assert.ok(out.social.moments.length>=50);
  assert.equal(out.master.counts.projected_records,out.master.records.length);
  assert.equal(out.social.public_projection_count,out.social.moments.length);
  assert.deepEqual(out.social.platforms,social.platforms);
  for(const r of [...out.master.records,...out.social.moments])assert.ok(r.url.startsWith('https://'));
  assert.ok(out.social.moments.some(r=>r.url.includes('youtube.com')));
});


test('build-only source evidence is excluded from recursive public copy',()=>{
  const root=process.cwd();
  assert.equal(buildOnlyEvidencePaths.length,2);
  for(const relative of [...buildOnlyEvidencePaths,'knowledge/master-public-record-20260918.json','knowledge/social-corpus-20260918.json'])
    assert.equal(shouldCopyPublicSource(root,path.resolve(root,relative)),false,relative);
  assert.equal(shouldCopyPublicSource(root,path.resolve(root,'knowledge')),true);
  assert.equal(shouldCopyPublicSource(root,path.resolve(root,'assets/example.webp')),true);
  assert.equal(shouldCopyPublicSource(root,path.resolve(root,'knowledge/impact-public-posts-20261205.json')),true);
});


import {sourceIdentity,unifyPublicSources} from './unified-public-sources.mjs';
test('unified sources reconcile native aliases without combining distributions or metric observations',()=>{
  const a={url:'https://www.youtube.com/watch?v=fxFAUrb1h0M',title:'Same title',owned:true,metrics:{views:12},metric_as_of:'2026-01-01',metric_source:'provider'};
  const b={...a,url:'https://youtu.be/fxFAUrb1h0M',metrics:{views:20},metric_as_of:'2026-02-01'};
  const c={...a,url:'https://www.instagram.com/reel/ABC123/',owned:false};
  const d={...a,url:'https://www.facebook.com/reel/123',owned:undefined,metrics:{views:1000},metric_as_of:''};
  const out=unifyPublicSources({master:{records:[b,d]},social:{moments:[a,c]}});
  assert.equal(out.counts.source_groups,3);
  assert.equal(out.counts.observations,4);
  const yt=out.records.find(r=>r.canonical_id==='yt:fxFAUrb1h0M');
  assert.equal(yt.ownership,'owned');
  assert.deepEqual(yt.metrics,{views:20});
  assert.equal(yt.observations.length,2);
  assert.equal(out.records.find(r=>r.ownership==='unknown').metrics,undefined);
  assert.equal(sourceIdentity('https://www.instagram.com/p/ABC123/?igsh=abc'),sourceIdentity(c.url));
  assert.equal(sourceIdentity('https://unreviewed.example/a'),'');
});
test('real unified projection counts reconcile and every group has an approved source',async()=>{
  const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
  const p=projectRegistries(await read('knowledge/master-public-record-20260918.json'),await read('knowledge/social-corpus-20260918.json'));
  const u=unifyPublicSources(p);
  assert.equal(u.counts.observations,p.master.records.length+p.social.moments.length);
  assert.equal(u.counts.source_groups,u.records.length);
  assert.equal(u.counts.owned+u.counts.external+u.counts.unknown,u.records.length);
  assert.equal(new Set(u.records.map(r=>r.canonical_id)).size,u.records.length);
  assert.ok(u.records.every(r=>sourceIdentity(r.url)===r.canonical_id));
});
