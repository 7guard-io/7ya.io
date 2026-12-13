import test from 'node:test';
import assert from 'node:assert/strict';
import {selectEditorialMoments} from './life-editorial-moments-20261213.mjs';
test('source relationships are affirmative, unknown is not external',()=>{
 const ledger=[['DMG-336','owned/associated Facebook BIZZI clip distribution',false],['DMG-290','StartOn Facebook distribution / Igor appearance',undefined],['DMG-300','external Facebook live/podcast promotion',true],['DMG-178','brand publisher distribution explicitly naming Ido Vepretski and Ron Nesher',true],['DMG-118','owned editorial/opinion post on external publisher',false]];
 const rows=ledger.map(([id,relationship],i)=>({id,relationship,title:'Public fixture',platform:'Facebook',url:'https://www.facebook.com/example/videos/'+(i+1),archive_only:false,source_class:'public-url',political:false}));
 const selected=selectEditorialMoments([],rows,new Set());
 assert.equal(selected.length,ledger.length);
 for(const [id,,expected] of ledger)assert.equal(selected.find(r=>r.id===id).external,expected,id);
});
