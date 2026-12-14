#!/usr/bin/env node
// Offline Gemini grounding intake. Never calls a provider or publishes content.
import { readFileSync } from 'node:fs';
import { isIP } from 'node:net';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const LIMIT = 2000;
const TRACKING = /^(utm_.*|fbclid|gclid|igshid)$/i;
export function canonical(value) {
  if (typeof value !== 'string' || value.length > 4096) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.port ||
        isIP(u.hostname.replace(/^\[|\]$/g, '')) ||
        !u.hostname.includes('.') || /\.(local|internal|localhost|test|invalid|example|onion)$/i.test(u.hostname) ||
        u.hostname.endsWith('.')) return null;
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) {
      if (TRACKING.test(key)) u.searchParams.delete(key);
    }
    return u.href;
  } catch { return null; }
}

export function intake(interaction, existing = []) {
  if (!Array.isArray(interaction?.steps)) throw new Error('Expected full Interactions JSON with steps; plain model text is not evidence');
  if (interaction.status !== 'completed') throw new Error('Interaction must be completed');
  if (!interaction.steps.some(s => s?.type === 'google_search_result')) throw new Error('No Google Search result step');
  const seen = new Set(existing.map(canonical).filter(Boolean));
  const candidates = [];
  let cited = 0, rejected = 0, duplicate = 0;
  for (const step of interaction.steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step.content)) continue;
    for (const block of step.content) {
      if (block?.type !== 'text' || !Array.isArray(block.annotations)) continue;
      for (const a of block.annotations) {
        if (a?.type !== 'url_citation') continue;
        cited++;
        const url = canonical(a.url);
        if (!url) { rejected++; continue; }
        if (seen.has(url)) { duplicate++; continue; }
        if (candidates.length >= LIMIT) throw new Error('Candidate limit exceeded; split the export');
        seen.add(url);
        candidates.push({ url, enabled: false, source: 'gemini_google_search_citation', review_status: 'pending', publication_approved: false });
      }
    }
  }
  return { schema_version: 1, policy: 'Discovery only. Review identity, rights, URL, source and public visibility before enabling collector targets. No publication approval or metrics.', counts: { cited, rejected, duplicate, candidates: candidates.length }, targets: candidates };
}

function selfTest() {
  const fixture = {status:'completed', steps:[{type:'google_search_result'}, {type:'model_output', content:[{type:'text',text:'https://invented.example.org/post',annotations:[
    {type:'url_citation',url:'https://news.example.org/article?utm_source=x&id=7#section'},
    {type:'url_citation',url:'https://news.example.org/article?id=7'},
    {type:'url_citation',url:'https://127.0.0.1/a'},
    {type:'url_citation',url:'https://user:pass@news.example.org/'},
    {type:'url_citation',url:'https://news.example.org/known'},
    {type:'url_citation',url:'https://social.example.org/post/2'}
  ]}]}]};
  const out = intake(fixture,['https://news.example.org/known']);
  assert.deepEqual(out.counts,{cited:6,rejected:2,duplicate:2,candidates:2});
  assert.equal(out.targets[0].url,'https://news.example.org/article?id=7');
  assert.ok(out.targets.every(t=>!t.enabled && !t.publication_approved));
  assert.throws(()=>intake({status:'completed',steps:[]}));
  assert.throws(()=>intake({...fixture,status:'failed'}));
  assert.equal(canonical('javascript:alert(1)'),null);
  assert.equal(canonical('https://machine.internal/path'),null);
  console.log('Gemini discovery intake self-test passed');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv[2] === '--self-test') selfTest();
    else {
      const [input, known] = process.argv.slice(2);
      if (!input) throw new Error('Usage: node scripts/gemini-discovery-intake.mjs interaction.json [known-urls.json]');
      const existing = known ? JSON.parse(readFileSync(known,'utf8')) : [];
      if (!Array.isArray(existing) || existing.some(x=>typeof x !== 'string')) throw new Error('Known URLs must be a JSON string array');
      const raw = readFileSync(input,'utf8');
      if (Buffer.byteLength(raw)>20_000_000) throw new Error('Export exceeds 20 MB');
      console.log(JSON.stringify(intake(JSON.parse(raw),existing),null,2));
    }
  } catch (e) { console.error('Gemini intake failed:',e.message); process.exitCode=1; }
}
