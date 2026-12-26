import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';

import {createAccountRecallCommit} from '../public/recall-account.js';
async function runAccountTests(create,assert){
 const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'],bk=keys[0],nk=keys[3];
 const id={owner:'fixture-owner',epoch:'epoch-a'};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const base={[bk]:{休:{tier:0}},[nk]:{sessions:{}}};
 const raw=data=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(data,k)?JSON.stringify(data[k]):null]));
 const draft=name=>({transactionId:name,before:raw(base),after:raw({[bk]:{休:{tier:1}},[nk]:{sessions:{[name]:{screenReceipt:{sessionId:name,pass:['休']}}}}})});
 let cloud={owner:id.owner,revision:7,receipts:{reset:id.epoch},data:clone(base)},record=null,local=raw(base),online=true,posts=0,mode='ok',serial=0;
 const host={keys,readCloud:async()=>{if(mode==='offline')throw Error('offline');if(mode==='preflight-network')throw new TypeError('offline');return clone(cloud)},post:async r=>{
  posts++;
  if(mode==='timeout-once'&&posts===1)throw Object.assign(Error(),{name:'AbortError'});
  if(mode==='timeout-always')throw new TypeError('network');
  if(mode==='gateway-change'){cloud.revision++;return {status:504};}
  if(mode==='drop-before')throw Error('network');
  if(mode==='reject')return {status:400};
  if(mode==='other-wins'){cloud.revision++;return {status:409};}
  if(mode==='switch'){online=false;return {status:401};}
  if(r.revision!==cloud.revision)return {status:409};
  cloud={...cloud,revision:cloud.revision+1,data:clone(r.data),receipts:{...cloud.receipts,device:r.mutation}};
  if(mode==='drop-after')throw Error('network');return {status:200};
 },readRecord:async()=>record&&clone(record),writeRecord:async r=>{record=clone(r)},clearRecord:async()=>{record=null},current:x=>online&&x.owner===id.owner&&x.epoch===id.epoch,mutationId:()=>`mutation-${++serial}`,validate:data=>{if(!data[bk]||!data[nk])throw Error('invalid')},readSnapshot:()=>clone(local)};
 const reset=()=>{cloud={owner:id.owner,revision:7,receipts:{reset:id.epoch},data:clone(base)};record=null;local=raw(base);online=true;posts=0;mode='ok';};
 let a=create(host),out=await a.begin(id,draft('a'));
 assert.equal(out.status,'applied');assert.equal(posts,1);assert.equal(cloud.revision,8);assert.ok(record);assert.deepEqual(local,raw(base));
 assert.equal((await create(host).recover(id,clone(cloud))).status,'applied');assert.equal(posts,1);
 assert.ok(await a.acknowledge(out.record,id));assert.equal(record,null);
 reset();mode='preflight-network';out=await a.begin(id,draft('preflight'));assert.equal(out.status,'retry');assert.equal(posts,0);assert.equal(record,null);assert.deepEqual(local,raw(base));mode='ok';assert.equal((await a.begin(id,draft('preflight'))).status,'applied');assert.equal(posts,1);
 reset();mode='timeout-once';out=await a.begin(id,draft('retry'));assert.equal(out.status,'applied');assert.equal(posts,2);assert.equal(cloud.revision,8);assert.equal(record.mutation,cloud.receipts.device);
 reset();mode='timeout-always';out=await a.begin(id,draft('offline'));assert.equal(out.status,'uncertain');assert.equal(posts,2);assert.ok(record);assert.equal(cloud.revision,7);
 reset();mode='gateway-change';out=await a.begin(id,draft('race'));assert.equal(out.reason,'revision-changed');assert.equal(posts,1);
 reset();mode='drop-after';out=await a.begin(id,draft('b'));assert.equal(out.status,'applied');assert.equal(posts,1);assert.equal(cloud.revision,8);
 cloud.receipts.device='later-mutation';cloud.revision++;assert.equal((await a.recover(id,clone(cloud))).status,'applied');assert.equal(posts,1);
 reset();mode='drop-before';out=await a.begin(id,draft('c'));assert.equal(out.status,'uncertain');assert.ok(record);const mutation=record.mutation;assert.equal(cloud.revision,7);
 mode='ok';out=await create(host).recover(id,clone(cloud));assert.equal(out.status,'applied');assert.equal(cloud.receipts.device,mutation);assert.equal(posts,2);
 reset();mode='other-wins';out=await a.begin(id,draft('d'));assert.equal(out.reason,'revision-changed');assert.equal(posts,1);assert.equal((await a.recover(id,clone(cloud))).reason,'revision-changed');assert.equal(posts,1);assert.ok(await a.acknowledge(out.record,id));
 reset();mode='reject';out=await a.begin(id,draft('e'));assert.equal(out.status,'rejected');assert.equal(cloud.revision,7);assert.ok(record);
 reset();mode='switch';out=await a.begin(id,draft('f'));assert.equal(out.status,'uncertain');assert.ok(record);assert.equal(await a.acknowledge(record,id),false);assert.equal((await a.recover(id,clone(cloud))).reason,'identity-or-record');
 reset();cloud.data[bk].休.tier=1;out=await a.begin(id,draft('g'));assert.equal(out.reason,'stale-base');assert.equal(posts,0);assert.equal(record,null);
 reset();local[bk]='{}';out=await a.begin(id,draft('h'));assert.equal(out.reason,'stale-local');assert.equal(posts,0);
 reset();const unexpected=draft('i');unexpected.after[keys[1]]='{}';assert.equal((await a.begin(id,unexpected)).reason,'unexpected-partition');
 reset();mode='drop-before';await a.begin(id,draft('j'));cloud.receipts.reset='new-epoch';assert.equal((await a.recover(id,clone(cloud))).reason,'identity-or-record');assert.equal(posts,1);
 reset();await a.begin(id,draft('k'));cloud.data[nk].sessions.k.screenReceipt.pass=[];assert.equal((await a.recover(id,clone(cloud))).reason,'receipt-diverged');
 reset();mode='drop-before';await a.begin(id,draft('l'));local[bk]='{}';mode='ok';assert.equal((await a.recover(id,clone(cloud))).reason,'snapshot-changed');assert.equal(posts,1);
 reset();mode='drop-before';await a.begin(id,draft('m'));assert.equal((await a.begin(id,draft('n'))).reason,'pending-or-identity');assert.equal(posts,1);
 return 'account recall CAS and uncertain-response recovery passed';
}
console.log(await runAccountTests(createAccountRecallCommit,assert));

async function runRealReceiptTest(create,review,protocol,grade,validate,assert){
 const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'],bk=keys[0],nk=keys[3];
 const card={h:'休',p:'xiū',m:'nghỉ',lesson:1},item={...card,tier:0,nextReviewAt:1,seen:1};
 const base={[bk]:{休:item},[nk]:{version:1,coverage:{},sessions:{},unlocked:1,lastSession:null}};
 const raw=data=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(data,k)?JSON.stringify(data[k]):null]));
 const record={card,tier:0,dueAt:1,revision:protocol.gradeRevision(item),repairRequired:false};
 let turn=review.begin({sessionId:'account-test',records:[record],now:100,rng:()=>.37});
 const q=review.current(turn).question;
 turn=review.advance(turn,q.questionId,{type:'show-options'},110);
 turn=review.advance(turn,q.questionId,{type:'submit',ids:[q.options.find(o=>o.label==='休').id]},120);
 turn=review.advance(turn,q.questionId,{type:'rate',remembered:true},130);
 const decision=review.finalize(turn,[record],140);
 const staged=protocol.stageDecision({decision,bookData:base[bk],navData:base[nk],remediationSession:null,projectGrade:grade,now:140,activeRound:'test'});
 assert.ok(staged);
 const id={owner:'fixture',epoch:'a'},draft={transactionId:decision.sessionId,before:raw(base),after:raw({[bk]:staged.book,[nk]:staged.navigation})};
 let cloud={owner:id.owner,revision:1,receipts:{reset:id.epoch},data:base},pending=null,posts=0;
 const adapter=create({keys,readCloud:async()=>cloud,post:async r=>{validate(r.data);posts++;cloud={...cloud,revision:2,data:r.data};return {status:200}},readRecord:async()=>pending,writeRecord:async r=>{pending=r},clearRecord:async()=>{pending=null},current:()=>true,mutationId:()=> 'fixture-mutation',validate,readSnapshot:()=>raw(base)});
 const result=await adapter.begin(id,draft);
 assert.equal(result.status,'applied');assert.equal(cloud.data[bk].休.tier,1);assert.equal(base[bk].休.tier,0);
 assert.equal(cloud.data[nk].sessions['account-test'].activities.length,0);
 assert.equal(cloud.data[nk].sessions['account-test'].screenReceipt.observations[0].objectiveUnaidedRecall,null);
 assert.equal(posts,1);assert.equal((await adapter.recover(id,cloud)).status,'applied');assert.equal(posts,1);
 assert.ok(await adapter.acknowledge(result.record,id));
 return 'genuine staged recall receipt accepted by account CAS fixture';
}
const rewards=fs.readFileSync(new URL('../public/rewards.js',import.meta.url),'utf8');
const grade=new Function('reviewIntervals',rewards.slice(rewards.indexOf('function applyLegacyDueGrade('),rewards.indexOf('function gradeDueRecall('))+'\nreturn applyLegacyDueGrade;')([1,3,7,14].map(x=>x*86400000));
console.log(await runRealReceiptTest(createAccountRecallCommit,createSmartReview(recallEngine),createRecallCommitProtocol(),grade,validateTransferData,assert));


 // End-to-end fixture across checkpoint restoration, mixed decision, portable
 // validation, exact CAS recovery and merge, with simulated transport/storage.
 async function runRecoveredMixedReceipt(create,engine,review,protocol,grade,validate,createCheckpoint,source,mergeSave,assert){
  const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'],bk=keys[0],nk=keys[3],id={owner:'fixture-owner',epoch:'epoch-a'};
  const cards=[{h:'休',p:'xiū',m:'nghỉ',lesson:1},{h:'好',p:'hǎo',m:'tốt; khỏe',lesson:1},{h:'多',p:'duō',m:'bao nhiêu; đến mức nào (多大)',lesson:4}];
  const book=Object.fromEntries(cards.map(c=>[c.h,{...c,tier:1,nextReviewAt:1,seen:2,wrong:0}]));
  const navigationData={version:1,coverage:{},sessions:{},unlocked:4,lastSession:null},base={[bk]:book,[nk]:navigationData};
  const raw=data=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(data,k)?JSON.stringify(data[k]):null])),clone=x=>JSON.parse(JSON.stringify(x));
  const storage=new Map(),store={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  const checkpoint=createCheckpoint({store,scopeKey:k=>id.owner+':'+k,identity:()=>id,available:()=>true,lock:async f=>f()});
  const runtime={engine,protocol,review,checkpoint};
  const env={smartReviewRuntime:runtime,SRS_ACTIVE:false,book,navigationData,cardId:c=>c.senseId||c.h,currentDueTurn:()=>null,dueReviewCards:()=>cards,characterPath:()=>({tasks:[]}),playableAssemblyTask:()=>true};
  const restore=()=>new Function(...Object.keys(env),source+'\nreturn restoreRecallDraft;')(...Object.values(env))('due');
  const records=cards.map(card=>({card,tier:1,dueAt:1,revision:protocol.gradeRevision(book[card.h]),repairRequired:false}));
  let turn=review.begin({sessionId:'mixed-recovery',records,now:100,rng:()=>.37});
  assert.ok(turn);assert.ok(turn.items[2].question);assert.match(turn.items[2].question.prompt,/Hỏi mức độ/);
  const write=async(expected,t)=>checkpoint.write('due',expected,{turn:t,selection:[],priority:70});
  let saved=await write(null,turn);
  for(const remembered of [true,false,false]){
   turn=restore().turn;
   const q=review.current(turn).question;
   turn=review.advance(turn,q.questionId,{type:'show-options'},110);
   const label=q.answer[0],option=q.options.find(o=>o.label.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ')===label);
   turn=review.advance(turn,q.questionId,{type:'submit',ids:[option.id]},120);
   saved=await write(saved.raw,turn);
   const restored=restore();
   assert.equal(review.current(restored.turn).state.stage,'reveal');
   turn=review.advance(restored.turn,q.questionId,{type:'rate',remembered},130);
   saved=await write(saved.raw,turn);
  }
  const decision=review.finalize(restore().turn,records,140);
  assert.deepEqual(decision.pass.map(x=>x.id),['休']);assert.deepEqual(decision.remediationIds,['好','多']);
  const remediationSession={id:'fixture',context:{type:'review',dueBatch:true,relatedDue:2,started:true,ids:[],reviewIds:['好','多'],origin:'#review/due'},activities:[{key:'characters',pool:cards.slice(1)}],boards:{},completed:[],index:0,page:0,finished:false};
  const staged=protocol.stageDecision({decision,bookData:book,navData:navigationData,remediationSession,projectGrade:grade,now:140,activeRound:'fixture'});
  assert.ok(staged);
  const data={[bk]:staged.book,[nk]:staged.navigation};
  assert.equal(validate(data),data);
  const draft={transactionId:decision.sessionId,before:raw(base),after:raw(data)};
  for(const mode of ['lost-before','lost-after','other-device']){
   let cloud={owner:id.owner,revision:7,receipts:{reset:id.epoch},data:clone(base)},pending=null,local=raw(base),posts=0,first=true,offline=false;
   const host={keys,readCloud:async()=>{if(offline)throw Error('offline');return clone(cloud)},post:async record=>{
    posts++;
    if(first){first=false;
     if(mode==='lost-before'){offline=true;throw Error('offline');}
     if(mode==='other-device'){cloud.revision++;cloud.data[bk].休.seen++;return {status:409};}
    }
    if(record.revision!==cloud.revision)return {status:409};
    cloud={...cloud,revision:cloud.revision+1,data:clone(record.data)};
    if(mode==='lost-after'){offline=true;throw Error('offline');}return {status:200};
   },readRecord:async()=>pending&&clone(pending),writeRecord:async r=>{pending=clone(r)},clearRecord:async()=>{pending=null},current:()=>true,mutationId:()=> 'same-mutation',validate,readSnapshot:()=>clone(local)};
   let adapter=create(host),result=await adapter.begin(id,draft);
   assert.equal(posts,1);assert.ok(pending);assert.deepEqual(local,raw(base));
   offline=false;adapter=create(host);
   if(mode==='other-device'){
    assert.equal(result.status,'conflict');
    assert.equal((await adapter.recover(id,cloud)).reason,'revision-changed');assert.equal(posts,1);
    assert.equal(cloud.data[bk].休.tier,1);assert.equal(cloud.data[bk].休.seen,3);
    continue;
   }
   assert.equal(result.status,'uncertain');
   result=await adapter.recover(id,clone(cloud));
   assert.equal(result.status,'applied');assert.equal(posts,mode==='lost-before'?2:1);
   assert.equal(cloud.data[bk].休.tier,2);assert.equal(cloud.data[bk].好.tier,0);assert.equal(cloud.data[bk].好.wrong,1);
   assert.equal(cloud.data[bk].多.tier,0);assert.equal(cloud.data[bk].多.wrong,1);
   assert.deepEqual(cloud.data[nk].sessions[decision.sessionId].context.reviewIds,['好','多']);
   const installed=mergeSave(base,base,cloud.data);assert.deepEqual(installed,data);
   local=raw(installed);
   assert.equal((await adapter.recover(id,clone(cloud))).status,'applied');assert.equal(posts,mode==='lost-before'?2:1);
   assert.ok(await adapter.acknowledge(result.record,id));assert.equal(pending,null);
   assert.equal((await adapter.recover(id,clone(cloud))).status,'empty');
  }
  // Durable receipt makes an earlier local checkpoint stale after install.
  navigationData.sessions[decision.sessionId]=staged.session;
  assert.equal(restore(),null);
  return 'restored mixed receipt, lost response, CAS conflict and exact-once recovery passed';
 }
 const cloudSource=fs.readFileSync(new URL('../public/cloud-save.js',import.meta.url),'utf8'),navSource=fs.readFileSync(new URL('../public/navigation.js',import.meta.url),'utf8');
 const createCheckpoint=new Function(cloudSource.slice(cloudSource.indexOf('function createLocalRecallCheckpoint('),cloudSource.indexOf('function localRecallCheckpoint('))+'\nreturn createLocalRecallCheckpoint;')();
 const mergeSave=new Function(fs.readFileSync(new URL('../public/save-merge.js',import.meta.url),'utf8')+'\nreturn mergeSave;')();
 console.log(await runRecoveredMixedReceipt(createAccountRecallCommit,recallEngine,createSmartReview(recallEngine),createRecallCommitProtocol(),grade,validateTransferData,createCheckpoint,navSource.slice(navSource.indexOf('// Phase 4.3c'),navSource.indexOf('function startDueTurn(groupIds=null)')),mergeSave,assert));

// Exercise actual authenticated host and sync boot (not just adapter calls).
// Native Node supplies disposable mock IDB, DOM and Web Lock; the browser
// harness runs the same scenario with real browser persistence and locking.
const {exerciseAccountHost}=await import('./recall-account-host-fixture.mjs');
const hostStorage=new Map(),hostMetadata=new Map();
const testStore={getItem:k=>hostStorage.get(k)??null,setItem:(k,v)=>hostStorage.set(k,String(v)),removeItem:k=>hostStorage.delete(k)};
const testMetadata=async(action,key,value)=>{if(action==='get')return hostMetadata.has(key)?structuredClone(hostMetadata.get(key)):undefined;if(action==='put')hostMetadata.set(key,structuredClone(value));else hostMetadata.delete(key);};
let hostChecks=0;
for(const fixture of [{},{card:{h:'多',p:'duō',m:'bao nhiêu; đến mức nào (多大)',lesson:4},expectedPrompt:'Hỏi mức độ: bao nhiêu tuổi, cao bao nhiêu, lớn đến mức nào.'}]){
 hostStorage.clear();hostMetadata.clear();
 hostChecks+=await exerciseAccountHost({
 ...fixture,
 cloudSource,mergeSource:fs.readFileSync(new URL('../public/save-merge.js',import.meta.url),'utf8'),rewardsSource:rewards,
 store:testStore,metadataAt:testMetadata,navigator:{locks:{request:async(_name,_opts,fn)=>fn()}},document:{querySelector:()=>({})},makeLocation:reload=>({reload}),assert:(ok,message)=>assert.ok(ok,message)
 });
}
assert.equal(hostChecks,32);
console.log('actual account host/boot fixture:',hostChecks,'scenarios PASS');
