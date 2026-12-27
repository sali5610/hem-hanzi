const fs=require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const src = require('node:fs').readFileSync('public/character-structures.js','utf8');
const data = src.slice(src.indexOf('const shortOrigins'),src.indexOf('function conciseOrigin'));
const tips = vm.runInNewContext(data+';shortOrigins');
const check = t => assert.doesNotMatch(t,/\p{Script=Han}{2}/u);
assert.throws(()=>check('Nhớ qua 手机'));
for(const [,t] of Object.values(tips)) check(t);
for(const [,t] of src.slice(src.indexOf('function conciseOrigin'),src.indexOf('class="origin-tip"')).matchAll(/tip='([^']+)'/g)) check(t);
console.log(Object.keys(tips).length,'character tips checked');

const ctx=vm.createContext({
 cardId:c=>c.senseId||c.h, reviewedMeaningNote:()=> 'detail',
 structureText:String, etymologyReviews:{}
});
for(const name of ['hsk-data','compound-notes'])
 vm.runInContext(fs.readFileSync('public/'+name+'.js','utf8'),ctx);
vm.runInContext(src.slice(src.indexOf('const shortOrigins'),src.indexOf('function characterStructureHTML')),ctx);
const {cards,words,senses,render}=vm.runInContext('({cards:hskCards,words:compoundStudyNotes,senses:senseMemoryTips,render:conciseOriginHTML})',ctx);
const tip=(h,c)=>render(h,null,c,[]).split('class="origin-tip"')[1]?.split('</p>')[0].replace(/<[^>]+>/g,'');
for(const c of cards){
 for(const h of c.h){
  const value=tip(h,c);
  assert.ok(value,c.h+' / '+h);
  check(value);
 }
 if(c.h.length>1) assert.ok(words[c.h]?.[1],c.h);
}
for(const [id,value] of Object.entries(senses)){
 const c=cards.find(x=>x.senseId===id);
 assert.ok(c,id);
 assert.ok(tip(c.h,c).includes(value),id);
}
for(const [word,[,value]] of Object.entries(words)){
 assert.ok(value.trim(),word);
 for(const phrase of value.match(/\p{Script=Han}{2,}/gu)||[])
  assert.ok(word.includes(phrase),word+' requires '+phrase);
}
assert.match(tip('奶',{h:'奶'}),/sữa/);
assert.match(tip('本',{h:'本',senseId:'本-9'}),/quyển/);
assert.match(tip('本',{h:'本'}),/gốc/);
assert.match(tip('点',{h:'点',exampleWord:'有点儿'}),/chút/);
assert.match(tip('儿',{h:'哪儿'}),/-r/);
assert.match(tip('子',{h:'子',exampleWord:'杯子'}),/zi/);
assert.match(tip('兴',{h:'大兴机场'}),/xīng/);
console.log(cards.length,'cards,',Object.keys(words).length,'compounds,',Object.keys(senses).length,'sense overrides');
