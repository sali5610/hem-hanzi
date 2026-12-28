import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../public/'+name+'.js',import.meta.url),'utf8');
const source=read('navigation');
const tones=Function(source.slice(source.indexOf('function srsToneOptions'),source.indexOf('function srsLessonQuestion'))+';return srsToneOptions')();
const base=x=>x.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'');
assert.deepEqual(tones('kàn').sort(),['kān','kán','kǎn','kàn'].sort());
assert.deepEqual(tones('123'),[]);
assert.ok(tones('nǚ').includes('nǜ'));
assert.ok(tones('xuéshēng',1).includes('xuéshèng'));
let count=0;
for(const [,p] of read('hsk-data').matchAll(/"p":\s*"([^"]+)"/g)){
 const valid=p.split('/').map(x=>x.trim());
 for(let v=0;v<4;v++){
  const choices=tones(p,v);
  assert.equal(new Set(choices).size,4,p);
  assert.deepEqual(choices.filter(x=>valid.includes(x)),[valid[0]]);
  assert.ok(choices.every(x=>base(x)===base(valid[0])),p);
  count++;
 }
}
assert.ok(count>0);
console.log(count);
