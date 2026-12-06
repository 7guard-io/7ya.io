import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('../styles/7ya-semantic-surfaces.css',import.meta.url),'utf8');
const luminance=hex=>{
 const c=hex.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return c[0]*0.2126+c[1]*0.7152+c[2]*0.0722;
};
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
for(const surface of ['editorial','cinema']){
 test(surface+' semantic tokens meet normal text and focus contrast targets',()=>{
  const block=css.split('[data-surface="'+surface+'"]')[1]?.split('}')[0];
  assert.ok(block);
  const token=name=>{const v=block.match(new RegExp('--ya-'+name+':\\s*(#[0-9a-f]{6});','i'));assert.ok(v,name);return v[1];};
  const bg=token('surface');
  for(const name of ['ink','accent-olive','accent-bronze'])assert.ok(ratio(token(name),bg)>=4.5,name);
  assert.ok(ratio(token('focus'),bg)>=3,'focus');
 });
}

test('scrim backing meets normal text contrast against the worst-case photo pixel',()=>{
 for(const surface of ['editorial','cinema']){
  const block=css.split('[data-surface="'+surface+'"]')[1].split('}')[0];
  const fg=block.match(/--ya-ink:\s*(#[0-9a-f]{6});/i)[1];
  const backing=block.match(/--surface-scrim:\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\);/);
  assert.ok(backing);
  const alpha=Number(backing[4]);
  const worst=surface==='cinema'?255:0;
  const bg='#'+backing.slice(1,4).map(c=>Math.round(Number(c)*alpha+worst*(1-alpha)).toString(16).padStart(2,'0')).join('');
  assert.ok(ratio(fg,bg)>=4.5,surface+' scrim');
  const ring=block.match(/--focus-ring:\s*(#[0-9a-f]{6});/i)[1];
  const base=block.match(/--ya-surface:\s*(#[0-9a-f]{6});/i)[1];
  assert.ok(ratio(ring,base)>=3,surface+' ring');
 }
});
