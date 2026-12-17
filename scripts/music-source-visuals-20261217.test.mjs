import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {visuals,verifyMusicSourceVisuals} from './music-source-visuals-20261217.mjs';
test('served-byte ledger matches all three publisher thumbnails',async()=>{await verifyMusicSourceVisuals(process.cwd());assert.equal(new Set(visuals.map(x=>x.record)).size,3);assert(!visuals.some(x=>x.record==='DMG-120'||x.id==='48_J4aqD9jQ'));});
