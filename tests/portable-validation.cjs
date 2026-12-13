const assert=require('node:assert/strict'),fs=require('node:fs');
const client=fs.readFileSync('public/cloud-save.js','utf8');
const server=fs.readFileSync('worker/portable-progress-validation.mjs','utf8');
const extract=s=>s.slice(s.indexOf('const TRANSFER_LIMIT='),s.indexOf('  return data;',s.indexOf('const TRANSFER_LIMIT='))+'  return data;'.length).replace('export function','function');
assert(extract(client).length>1000);
assert.equal(extract(client),extract(server),'Portable validation must remain identical across browser and Worker');
console.log('Portable validator parity PASS');
const empty=s=>s.slice(s.indexOf('function emptyTransferTarget(')).split('\n}\n')[0];
assert.equal(empty(client),empty(server),'Empty target validation must remain identical');

 // A real retained memory event generated even while FSRS scheduling is off.
const vm=require('node:vm');
const memory=fs.readFileSync('public/memory-srs.js','utf8');
const history=vm.runInNewContext(memory+"\nsrsObserve(undefined,[123,'round-1',3,'assembly']);",{gameStorage:{atomicActions:true}});
const observation=JSON.parse(JSON.stringify(history));
const key=Object.keys(observation.observations)[0],event=observation.observations[key];
const check=vm.runInNewContext("const saveKeys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];\n"+extract(server)+"\n}\nvalidateTransferData;");
const make=(k,v)=>({'hanzi-garden-v1':{'好':{h:'好',p:'hǎo',m:'tốt',memorySrs:{assembly:{base:null,events:[],observations:{[k]:v}}}}}});
const data=make(key,event);assert.equal(check(data),data);
assert.equal(JSON.stringify(check(data)),JSON.stringify(data));
for(const [k,v] of [
 [JSON.stringify([123,'round-2',3,'assembly']),event],
 [JSON.stringify([123,'round-1',2,'assembly']),[123,'round-1',2,'assembly']],
 [JSON.stringify([123,'<img>',3,'assembly']),[123,'<img>',3,'assembly']],
 [JSON.stringify([123,'javascript:evil',3,'assembly']),[123,'javascript:evil',3,'assembly']],
 [JSON.stringify([123,'round-1',3,'a"b']),[123,'round-1',3,'a"b']]
])assert.throws(()=>check(make(k,v)),/invalid-transfer:VALUE/);
assert.throws(()=>check({'hanzi-garden-v1':{'好':{h:'好',p:'hǎo',m:'tốt',[key]:event}}}),/invalid-transfer:VALUE/);
assert.throws(()=>check({'hanzi-garden-v1':{'好':{h:'好',p:'hǎo',m:'tốt',extra:JSON.parse('{"__proto__":true}')}}}),/invalid-transfer:VALUE/);
const answer=JSON.stringify(['好','assembly']);
const session={id:'s',context:{},activities:[{key:'assembly',pool:[]}],boards:{},completed:[],index:0,page:0,skillAnswers:{[answer]:'remembered'},skillFailures:{[answer]:true}};
const nav={'hanzi-match-navigation-v1':{version:1,coverage:{},sessions:{s:session},unlocked:1}};
assert.equal(check(nav),nav);
session.skillAnswers[answer]='<img>';assert.throws(()=>check(nav),/invalid-transfer:VALUE/);
console.log('Structured memory identity regression PASS');
