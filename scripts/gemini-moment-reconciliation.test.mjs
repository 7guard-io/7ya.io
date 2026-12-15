import test from 'node:test';
import assert from 'node:assert/strict';
import { getMomentIdentity, momentReconciliation } from './gemini-moment-reconciliation.mjs';
import { addRecordingsEdition } from './recordings-edition.mjs';
test('one canonical interview; all source mirrors retained separately',()=>{
 const m=momentReconciliation.M06;
 for(const id of ['FyWSwDXX47A','NX5NHRfDNUQ','zx2JmfcHoL0']) assert.equal(getMomentIdentity(id),m);
 assert.equal(m.mirrors.length,3);
 assert.equal(m.publishedAt,'2022-09-20T04:35:24Z');
});
test('dates reflect publication, not capture',()=>{
 assert.equal(getMomentIdentity('c6ueWxKXNg0').publishedAt,'2023-08-07T11:53:19Z');
 assert.equal(getMomentIdentity('zKe8u4HdGXE').publishedAt,'2024-08-08T07:08:06Z');
 assert.equal(getMomentIdentity('qj6HcVSw8_Q').publishedAt,'2025-01-27T10:52:56Z');
});
