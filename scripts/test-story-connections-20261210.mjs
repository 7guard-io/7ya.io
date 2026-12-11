import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {test} from 'node:test';
import {renderStoryConnections} from './public-conversation-pilot.mjs';
const read=async p=>JSON.parse(await fs.readFile(new URL('../'+p,import.meta.url),'utf8'));
const social=(await read('knowledge/social-corpus-20260918.json')).moments,ledger=(await read('knowledge/master-public-record-20260918.json')).records,media=(await read('data/public-media.json')).records;
test('six connected stories preserve original posters, exact public URLs and four locales',()=>{let first;for(const lang of ['he','en','ru','ar']){const html=renderStoryConnections(social,ledger,media,lang);assert.equal((html.match(/data-story-connection=/g)||[]).length,6);assert.equal((html.match(/<img /g)||[]).length,6);assert.doesNotMatch(html,/<iframe/);const links=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);first??=links;assert.deepEqual(links,first);assert.ok(links.length>=20);assert.equal(links.length,new Set(links).size);assert.ok(links.some(u=>u.includes('facebook.com')));}assert.throws(()=>renderStoryConnections([],ledger,media,'he'),/Missing public story source/);});
