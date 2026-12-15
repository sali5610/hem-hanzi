import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import * as server from '../worker/portable-progress-validation.mjs';
const read=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const cloud=read('cloud-save.js'),merge=read('save-merge.js'),rewards=read('rewards.js');
const client=new Function(cloud.slice(0,cloud.indexOf('\nconst store')).trim()+'\n'+cloud.slice(cloud.indexOf('const TRANSFER_LIMIT='),cloud.indexOf('function transferCurrent('))+'\nreturn {validateTransferData,emptyTransferTarget};')();
const mergeSave=new Function(merge+'\nreturn mergeSave;')();
const grade=new Function('reviewIntervals',rewards.slice(rewards.indexOf('function applyLegacyDueGrade('),rewards.indexOf('function gradeDueRecall('))+'\nreturn applyLegacyDueGrade;')([1,3,7,14].map(x=>x*86400000));
function runTransferTests(client,server,mergeSave,review,protocol,grade,assert){
 const bk='hanzi-garden-v1',nk='hanzi-match-navigation-v1';
 const card={h:'休',p:'xiū',m:'nghỉ',lesson:1},item={...card,tier:0,nextReviewAt:1,seen:1,wrong:0};
 const base={[bk]:{休:item},[nk]:{version:1,coverage:{},sessions:{},unlocked:1,lastSession:null}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 function screen(id,remembered=true){
  const record={card,tier:0,dueAt:1,revision:protocol.gradeRevision(item),repairRequired:false};
  let t=review.begin({sessionId:id,records:[record],now:100,rng:()=>.37});const q=review.current(t).question;
  t=review.advance(t,q.questionId,{type:'show-options'},110);
  t=review.advance(t,q.questionId,{type:'submit',ids:[q.options.find(o=>o.label==='休').id]},120);
  t=review.advance(t,q.questionId,{type:'rate',remembered},130);
  const decision=review.finalize(t,[record],140);
  const remediationSession=remembered?null:{id:'fixture',context:{type:'review',dueBatch:true,started:true,reviewIds:['休']},activities:[{key:'characters',pool:[card]}],boards:{},completed:[],index:0,page:0,finished:false};
  const staged=protocol.stageDecision({decision,bookData:base[bk],navData:base[nk],remediationSession,projectGrade:grade,now:140,activeRound:'fixture'});
  assert.ok(staged);
  return {[bk]:staged.book,[nk]:staged.navigation};
 }
 const passed=screen('screen-1'),failed=screen('screen-2',false);
 for(const v of [client,server]){
  assert.equal(v.validateTransferData(base),base);
  assert.equal(v.validateTransferData(passed),passed);
  assert.equal(v.validateTransferData(failed),failed);
  assert.equal(v.emptyTransferTarget(passed),false);
  assert.equal(v.emptyTransferTarget({}),true);
  const receipt=x=>x[nk].sessions['screen-1'].screenReceipt;
  const mutate=fn=>{const x=clone(passed);fn(x,receipt(x));return x;};
  for(const x of [
   mutate((x,r)=>r.observations[0].id='["screen-1","q-0","<script>"]'),
   mutate((x,r)=>r.observations[0].revision='["javascript:alert(1)",null,null,null,null,null,null,null,null,null,null,null]'),
   mutate((x,r)=>r.observations[0].id='["wrong-session","q-0","休"]'),
   mutate((x,r)=>r.observations[0].points=1),
   mutate((x,r)=>r.observations[0].objectiveUnaidedRecall=true),
   mutate((x,r)=>r.pass.push('休')),
   mutate((x,r)=>r.applied=[]),
   mutate((x,r)=>r.observations=[]),
   mutate(x=>x[nk].sessions['screen-1'].finished=false),
   mutate(x=>delete x[nk].sessions['screen-1'].screenReceipt),
   mutate(x=>x[bk].休.m='<script>'),
   mutate((x,r)=>r.observations[0].question.prompt='a"b'),
   mutate((x,r)=>r.observations[0].revision='["constructor",null,null,null,null,null,null,null,null,null,null,null]'),
  ])assert.throws(()=>v.validateTransferData(x));
 }
 assert.deepEqual(mergeSave(base,passed,base),passed);
 assert.deepEqual(mergeSave(base,base,passed),passed);
 assert.deepEqual(mergeSave(base,passed,passed),passed);
 assert.throws(()=>mergeSave(base,passed,failed),/recall-merge-conflict/);
 assert.throws(()=>mergeSave(base,failed,passed),/recall-merge-conflict/);
 const concurrent=clone(base);concurrent[bk].休.seen++;
 assert.throws(()=>mergeSave(base,passed,concurrent),/recall-merge-conflict/);
 const different=clone(base);different[bk].好={h:'好',p:'hǎo',m:'tốt; khỏe',seen:1};
 const combined=mergeSave(base,passed,different);
 assert.equal(combined[bk].休.tier,1);assert.equal(combined[bk].好.seen,1);
 assert.equal(combined[nk].sessions['screen-1'].screenReceipt.sessionId,'screen-1');
 const changed=clone(passed);changed[nk].sessions['screen-1'].screenReceipt.observations[0].ratedAt=131;
 assert.throws(()=>mergeSave(base,passed,changed),/recall-merge-conflict/);
 const lost=clone(passed);delete lost[nk].sessions['screen-1'].screenReceipt;
 assert.throws(()=>mergeSave(passed,lost,passed),/recall-merge-conflict/);
 const later=clone(passed);later[bk].休.seen++;
 assert.deepEqual(mergeSave(passed,later,passed),later);
 return 'portable receipt and sync merge guards passed';
}
console.log(runTransferTests(client,server,mergeSave,createSmartReview(recallEngine),createRecallCommitProtocol(),grade,assert));
