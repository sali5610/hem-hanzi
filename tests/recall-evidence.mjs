import assert from 'node:assert/strict';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createCumulativeRecall} from '../public/cumulative-recall.js';
import * as evidence from '../public/recall-evidence.js';
function runEvidenceTests(engine,review,cumulative,evidence,assert){
 const {validateRecallEvidence:valid,mergeRecallEvidence:merge,summarizeRecallEvidence:summary}=evidence;
 const card={h:'休',p:'xiū',m:'nghỉ',lesson:1},record={card,tier:0,dueAt:10,revision:'fixture'};
 const start=(id)=>review.begin({sessionId:id,records:[record],now:100,rng:()=>.37});
 function answer(turn,{correct=true,hint=false,remembered=true,skip=false}={}){
  const q=review.current(turn).question;
  if(!skip){
   turn=review.advance(turn,q.questionId,{type:'show-options'},110);
   if(hint)turn=review.advance(turn,q.questionId,{type:'hint'},111);
   const option=q.options.find(o=>correct?o.label===q.answer[0]:o.label!==q.answer[0]);
   turn=review.advance(turn,q.questionId,{type:'submit',ids:[option.id]},120);
  }else turn=review.advance(turn,q.questionId,{type:'skip'},120);
  return review.advance(turn,q.questionId,{type:'rate',remembered},130);
 }
 const event=(id,opts)=>review.finalize(answer(start(id),opts),[record],140).observations[0];
 const good=event('good'),hint=event('hint',{hint:true}),wrong=event('wrong',{correct:false}),skipped=event('skip',{skip:true}),unsure=event('unsure',{remembered:false});
 assert.ok([good,hint,wrong,skipped,unsure].every(valid));
 assert.equal(good.evidenceKind,'recognition-with-choices');assert.equal(hint.evidenceKind,'assisted-recognition');
 assert.equal(wrong.evidenceKind,'incorrect');assert.equal(skipped.evidenceKind,'skipped');
 assert.equal(good.objectiveUnaidedRecall,null);assert.equal(good.preRevealSelfReport,null);
 assert.equal(good.answeredAt,120);assert.equal(good.ratedAt,130);assert.equal(good.startedAt,100);
 assert.equal(good.points,3);assert.equal(hint.points,3);assert.equal(hint.qualified,false);assert.equal(unsure.qualified,false);
 assert.equal(skipped.optionsShown,false);assert.equal(skipped.selected.length,0);
 const broken=[{...good,points:2},{...good,objectiveUnaidedRecall:true},{...good,hintUsed:true},{...good,support:'none'},{...good,id:'fake'},{...good,selected:['invalid']},{...good,attempt:2},{...good,ratedAt:110},{...good,rawAudio:'private'},{...good,context:'cumulative'},{...hint,qualified:true}];
 assert.ok(broken.every(e=>!valid(e)));
 const complete=answer(start('restored')),checkpoint=JSON.parse(JSON.stringify(complete));
 assert.ok(review.finalize(checkpoint,[record],140));
 checkpoint.items[0].state.outcome='incorrect';assert.equal(review.finalize(checkpoint,[record],140),null);
 const early=review.advance(start('clock'),'q-0',{type:'skip'},99);assert.equal(early.items[0].state.stage,'prompt');
 const partial=review.advance(start('clock2'),'q-0',{type:'skip'},120);
 assert.equal(review.advance(partial,'q-0',{type:'rate',remembered:true},119),partial);
 assert.equal(merge([good],[good]).events.length,1);
 const reordered=Object.fromEntries(Object.entries(good).reverse());assert.equal(merge([good],[reordered]).events.length,1);
 assert.equal(merge([good],[{...good,ratedAt:131}]).status,'conflict');
 assert.equal(merge([good],broken).status,'invalid');
 const counts=summary([good,good,hint,wrong,skipped,unsure]).rows[0];
 assert.equal(counts.attempts,5);assert.equal(counts.correctWithChoices,2);assert.equal(counts.correctWithHint,1);assert.equal(counts.incorrect,1);assert.equal(counts.skipped,1);assert.equal(counts.selfReportedRemembered,4);assert.equal(counts.qualified,1);assert.equal(counts.objectiveUnaidedRecall,null);
 const session={id:'challenge-1-2-3-all',context:{type:'challenge',ids:[1,2,3]},groupedCurriculum:true,boards:{},completed:[],activities:[{key:'characters',pool:[card]}],finished:false};
 const boards=[{index:0,page:0,cards:[card]}],turn=cumulative.begin({session,boards,studied:()=>true,now:100,attemptId:'cum',rng:()=>.37});
 const cum=cumulative.finalize(answer(turn),session,boards).observations[0];
 assert.ok(valid(cum));assert.equal(cum.context,'cumulative');assert.ok(!('deadline' in cum)&&!('revision' in cum));assert.equal(summary([good,cum]).rows.length,2);
 assert.equal(summary([{...good,points:0}]).status,'invalid');
 return 'Recall evidence contract passed';
}
const review=createSmartReview(recallEngine);
console.log(runEvidenceTests(recallEngine,review,createCumulativeRecall(recallEngine,review),evidence,assert));
