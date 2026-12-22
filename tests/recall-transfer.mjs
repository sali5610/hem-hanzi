import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallBank,recallContextBank,recallEngine} from '../public/active-recall.js';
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
 // JSON object key ordering is not a different receipt or a new grade.
 const reorder=x=>Array.isArray(x)?x.map(reorder):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).reverse().map(k=>[k,reorder(x[k])])):x;
 const reopened=reorder(passed);
 assert.notEqual(JSON.stringify(reopened),JSON.stringify(passed));
 assert.deepEqual(mergeSave(base,passed,reopened),passed);
 assert.equal(mergeSave(base,passed,reopened),reopened,'prefer server serialization when the logical save is identical');
 assert.deepEqual(mergeSave(passed,passed,reopened),passed);
 assert.deepEqual(mergeSave(base,reorder(base),passed),passed);
 const reorderedConflict=reorder(passed);reorderedConflict[bk].休.seen++;
 assert.throws(()=>mergeSave(base,passed,reorderedConflict),/recall-merge-conflict/);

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

// Context-clue questions must survive the *durable* receipt, not just the
// question engine. Exercise every reviewed context-clue entry through both
// grades, both portable validators and the real save merge with no live data.
function auditContextReceipts(){
 const bk='hanzi-garden-v1',nk='hanzi-match-navigation-v1',rows=[...recallBank.filter(r=>r[9]!==undefined),...recallContextBank];
 const protocol=createRecallCommitProtocol(),review=createSmartReview(recallEngine);
 assert.equal(rows.length,136);
 let tested=0;
 for(let start=0;start<rows.length;start+=12){
  const batch=rows.slice(start,start+12);
  const cards=batch.map(([senseId,h,p,m])=>({senseId,h,p,m,...(senseId.startsWith('radical-')?{kind:'radical',radical:true}:{})}));
  const book=Object.fromEntries(cards.map(c=>[c.senseId,{...c,tier:1,nextReviewAt:1,seen:1,wrong:0}]));
  const nav={version:1,coverage:{},sessions:{},unlocked:16,lastSession:null};
  const base={[bk]:book,[nk]:nav};
  const snapshot=JSON.stringify(base);
  const records=cards.map(card=>({card,tier:1,dueAt:1,revision:protocol.gradeRevision(book[card.senseId]),repairRequired:false}));
  for(const remembered of [true,false]){
   const id='context-receipts-'+start+'-'+remembered;
   let turn=review.begin({sessionId:id,records,now:100,rng:()=>.37});
   assert.ok(turn);
   while(review.current(turn)){
    const {question:q,id:cardId}=review.current(turn),row=batch.find(r=>r[0]===cardId);
    assert.equal(q.prompt,row[9]);assert.equal(q.modality,'meaning-to-glyph');
    const remaining=q.options.slice(),ids=q.answer.map(label=>remaining.splice(remaining.findIndex(o=>o.label===label),1)[0].id);
    if(!remembered)ids[0]=remaining[0].id;
    turn=review.advance(turn,q.questionId,{type:'show-options'},110);
    turn=review.advance(turn,q.questionId,{type:'submit',ids},120);
    turn=review.advance(turn,q.questionId,{type:'rate',remembered:true},130);
   }
   const decision=review.finalize(turn,records,140);
   assert.ok(decision);
   assert.equal(decision.observations.length,batch.length);
   assert.deepEqual(decision.remediationIds,remembered?[]:cards.map(c=>c.senseId));
   assert.equal(decision.pass.length,remembered?batch.length:0);
   const remediationSession=remembered?null:{id:'fixture',context:{type:'review',dueBatch:true,started:true,ids:[],reviewIds:decision.remediationIds},activities:[{key:'characters',pool:cards}],boards:{},completed:[],index:0,page:0,finished:false};
   const staged=protocol.stageDecision({decision,bookData:book,navData:nav,remediationSession,projectGrade:grade,now:140,activeRound:'fixture'});
   assert.ok(staged,'stage contextual receipts '+id);
   const portable=JSON.parse(JSON.stringify({[bk]:staged.book,[nk]:staged.navigation}));
   for(const v of [client,server])assert.equal(v.validateTransferData(portable),portable,'portable '+id);
   assert.deepEqual(mergeSave(base,base,portable),portable);
   assert.deepEqual(mergeSave(portable,portable,portable),portable);
   assert.equal(JSON.stringify(base),snapshot,'do not mutate base');
   for(const [i,c] of cards.entries()){
    assert.equal(portable[bk][c.senseId].tier,remembered?2:0);
    assert.equal(portable[bk][c.senseId].wrong,remembered?0:1);
    const event=portable[nk].sessions[id].screenReceipt.observations[i];
    assert.equal(event.cardId,c.senseId);assert.equal(event.question.prompt,batch[i][9]);assert.equal(event.qualified,remembered);
    tested++;
   }
  }
 }
 assert.equal(tested,rows.length*2);
 return tested;
}
console.log('Context clue durable receipt/portable/merge audit:',auditContextReceipts(),'card-grade cases PASS');
