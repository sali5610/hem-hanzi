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
 const host={keys,readCloud:async()=>{if(mode==='offline')throw Error('offline');return clone(cloud)},post:async r=>{
  posts++;if(mode==='drop-before')throw Error('network');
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
 reset();mode='drop-after';out=await a.begin(id,draft('b'));assert.equal(out.status,'applied');assert.equal(posts,1);assert.equal(cloud.revision,8);
 cloud.receipts.device='later-mutation';cloud.revision++;assert.equal((await a.recover(id,clone(cloud))).status,'applied');assert.equal(posts,1);
 reset();mode='drop-before';out=await a.begin(id,draft('c'));assert.equal(out.status,'uncertain');assert.ok(record);const mutation=record.mutation;assert.equal(cloud.revision,7);
 mode='ok';out=await create(host).recover(id,clone(cloud));assert.equal(out.status,'applied');assert.equal(cloud.receipts.device,mutation);assert.equal(posts,2);
 reset();mode='other-wins';out=await a.begin(id,draft('d'));assert.equal(out.reason,'revision-changed');assert.equal(posts,1);assert.equal((await a.recover(id,clone(cloud))).reason,'revision-changed');assert.equal(posts,1);assert.ok(await a.acknowledge(out.record,id));
 reset();mode='reject';out=await a.begin(id,draft('e'));assert.equal(out.status,'rejected');assert.equal(cloud.revision,7);assert.ok(record);
 reset();mode='switch';out=await a.begin(id,draft('f'));assert.equal(out.status,'uncertain');assert.ok(record);assert.equal(await a.acknowledge(record,id),false);assert.equal((await a.recover(id,clone(cloud))).reason,'identity-or-record');
 reset();cloud.data[bk].休.tier=1;out=await a.begin(id,draft('g'));assert.equal(out.reason,'stale-base');assert.equal(posts,0);assert.equal(record,null);
 reset();local[bk]='{}';out=await a.begin(id,draft('h'));assert.equal(out.reason,'stale-base');assert.equal(posts,0);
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
