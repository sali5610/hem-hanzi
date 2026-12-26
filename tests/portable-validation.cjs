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
const history=vm.runInNewContext(memory+"\nsrsObserve(undefined,[123,'round-1',3,'assembly']);",{gameStorage:{atomicActions:true,retainsSrsEvidence:true}});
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

// Representative synthetic HSK1 history: repeated snapshot fields, FSRS
// observations and all four partitions. Validation must not mutate the
// archive, cache unsafe path-bound identities, or relax any value checks.
const cards={},sessions={};
for(let i=0;i<855;i++){
 const h='字'+i,events=Object.fromEntries(Array.from({length:5},(_,j)=>{
  const event=[123+j,'round-'+i+'-'+j,3,'face'];return [JSON.stringify(event),event];
 }));
 cards[h]={h,p:'zì',m:'chữ',seen:5,wrong:0,tier:1,memorySrs:{face:{base:null,events:[],observations:events}}};
}
for(let i=0;i<5;i++){
 const id='review-'+i,pool=Object.values(cards).slice(i*12,i*12+12);
 const board={tiles:pool.flatMap(card=>[{word:card,matched:true},{word:card,matched:false}]),selected:[],roundHits:[],roundHinted:[],activeWords:pool,assemblyWords:[],assemblyPieces:[],assemblySlots:[]};
 sessions[id]={id,context:{type:'review'},activities:[{key:'characters',pool}],boards:Object.fromEntries(Array.from({length:8},(_,j)=>['0:'+j,board])),completed:[],index:0,page:0};
}
const large=JSON.parse(JSON.stringify({'hanzi-garden-v1':cards,'hanzi-garden-progress-v2':{completed:{}},'hanzi-match-hsk-v1':{done:{},selected:[]},'hanzi-match-navigation-v1':{version:1,coverage:{},sessions,unlocked:1}}));
const wire=JSON.stringify(large);
assert(Buffer.byteLength(wire)>1_000_000);
assert.equal(check(large),large);
assert.equal(JSON.stringify(large),wire);
const last=large['hanzi-match-navigation-v1'].sessions['review-4'].boards['0:7'];
for(const value of ['<img>','javascript:alert(1)','x"x','x'+String.fromCharCode(1)]){
 last.bad=value;assert.throws(()=>check(large),/invalid-transfer:VALUE/);delete last.bad;
}
last.bad=JSON.parse('{"constructor":true}');assert.throws(()=>check(large),/invalid-transfer:VALUE/);delete last.bad;
let deep={};for(let i=0;i<65;i++)deep={a:deep};last.bad=deep;
assert.throws(()=>check(large),/invalid-transfer:VALUE/);delete last.bad;
assert.equal(JSON.stringify(check(large)),wire);
console.log('Large portable history, depth, unsafe fields and path-bound memory validation PASS ('+Buffer.byteLength(wire)+' bytes)');
