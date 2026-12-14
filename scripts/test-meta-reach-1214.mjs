import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMetaPublicCatalog,renderMetaEdition} from './meta-edition.mjs';
test('matched reach observations retain source/date and render in every locale',()=>{const c=buildMetaPublicCatalog();const rows=c.records.filter(r=>r.reach_observation);assert.equal(rows.length,62);for(const r of rows){assert.ok(Number.isSafeInteger(r.reach_observation.reach)&&r.reach_observation.reach>=0);assert.equal(r.reach_observation.as_of,'2026-12-14');assert.equal(r.reach_observation.source,'Metricool');}for(const l of ['he','en','ru','ar'])assert.equal([...renderMetaEdition(l,'media').matchAll(/class="me-reach"/g)].length,rows.length);});
