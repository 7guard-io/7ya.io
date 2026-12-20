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
