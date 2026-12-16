import assert from 'node:assert/strict';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
export function runSmartReviewTests(create,engine,assert){
 const review=create(engine),now=10000,rng=()=>0.43;
 const a={card:{h:'休',p:'xiū',m:'nghỉ'},tier:0,dueAt:10,revision:'a',parts:['亻','木']};
 const b={card:{h:'好',p:'hǎo',m:'tốt; khỏe'},tier:0,dueAt:20,revision:'b',parts:['女','子']};
 const unknown={card:{h:'外',p:'wài',m:'ngoài'},tier:0,dueAt:30,revision:'c'};
 const start=records=>review.begin({sessionId:'due-test',records,now,rng});
 const solve=(t,correct=true,remembered=true,hint=false)=>{
  const q=review.current(t).question;
  t=review.advance(t,q.questionId,{type:'show-options'});
  if(hint)t=review.advance(t,q.questionId,{type:'hint'});
  const ids=correct?q.answer.map(a=>q.options.find(o=>o.label===a).id):[q.options.find(o=>o.label!==q.answer[0]).id];
  t=review.advance(t,q.questionId,{type:'submit',ids});
  return review.advance(t,q.questionId,{type:'rate',remembered});
 };
 let t=start([a,b,unknown]);assert.ok(t);assert.equal(review.view(t).total,2);assert.equal(review.finalize(t,[a,b,unknown],now),null);
 const before=JSON.stringify(t);assert.equal(review.advance(t,'wrong-id',{type:'show-options'}),t);assert.equal(JSON.stringify(t),before);
 t=solve(t);const reload=JSON.parse(JSON.stringify(t));assert.deepEqual(review.view(reload),review.view(t));t=solve(reload,false,true);
 const out=review.finalize(t,[a,b,unknown],now);
 assert.deepEqual(out.pass.map(x=>x.id),['休']);assert.deepEqual(out.remediationIds,['好','外']);assert.equal(out.remediate[1].grade,null);assert.equal(out.observations.length,2);assert.equal(out.observations[0].objectiveUnaidedRecall,null);
 assert.equal(out.requiresAtomicCommit,true);
 assert.deepEqual(review.finalize(t,[a,b,unknown],now),out);
 const stale=review.finalize(t,[{...a,dueAt:now+1},{...b,revision:'new'},unknown],now);
 assert.deepEqual(stale.defer,['休','好']);assert.deepEqual(stale.remediationIds,['外']);assert.equal(stale.observations.length,0);
 const retry={...a,repairRequired:true};const repair=review.finalize(solve(start([retry])),[retry],now);assert.equal(repair.remediate[0].reason,'repair');
 const hinted=review.finalize(solve(start([a]),true,true,true),[a],now);assert.equal(hinted.remediate[0].reason,'hint');
 const allPass=review.finalize(solve(solve(start([a,b]))),[a,b],now);assert.equal(allPass.pass.length,2);assert.equal(allPass.remediationIds.length,0);
 const allFail=review.finalize(solve(solve(start([a,b]),false),false),[a,b],now);assert.equal(allFail.pass.length,0);assert.deepEqual(allFail.remediationIds,['休','好']);
 const self=review.finalize(solve(start([a]),true,false),[a],now);assert.equal(self.remediate[0].reason,'self-rating');
 const skipStart=start([a]);let skip=review.advance(skipStart,'q-0',{type:'skip'});skip=review.advance(skip,'q-0',{type:'rate',remembered:true});assert.equal(review.finalize(skip,[a],now).remediate[0].reason,'skipped');
 assert.equal(start([a,a]),null);assert.equal(start([{...a,dueAt:now+1}]),null);
 assert.equal(start(Array.from({length:13},(_,i)=>({...a,card:{...a.card,senseId:'card-'+i}}))),null);
 assert.equal(review.finalize(t,[a,a,b,unknown],now),null);
 const unsupported=start([unknown]);assert.equal(review.view(unsupported).ready,true);assert.deepEqual(review.finalize(unsupported,[unknown],now).remediationIds,['外']);
 const later=review.finalize(t,[a,{...b,repairRequired:true},unknown],now);assert.deepEqual(later.defer,['好']);
 // The unchanged acquisition ID and revision cannot qualify a different
 // lesson meaning, even if the glyph and reading are identical.
 const aliasA={...a,card:{senseId:'part-么',h:'么',p:'me',m:'ghép với 什 để hỏi “cái gì?”'},parts:undefined};
 const aliasB={...aliasA,card:{...aliasA.card,m:'ghép với 怎 để hỏi cách làm: “làm thế nào?”'}};
 assert.equal(start([aliasA,aliasB]),null,'never screen the same SRS ID twice');
 for(const [first,other] of [[aliasA,aliasB],[aliasB,aliasA]]){
  const completed=solve(start([first]));
  assert.equal(review.finalize(completed,[first],now).pass.length,1);
  const changed=review.finalize(completed,[other],now);
  assert.deepEqual(changed.defer,['part-么']);assert.equal(changed.observations.length,0);assert.equal(changed.pass.length,0);assert.equal(changed.remediate.length,0);
 }
 const ctx={ids:[],reviewIds:['old'],priorityPercent:70};
 let calls=0;
 const planner=(c,only,legacy)=>{calls++;assert.equal(only,'all');assert.equal(legacy,false);assert.equal(c.relatedDue,2);assert.equal(c.dueBatch,true);assert.deepEqual(c.reviewIds,['好','外']);return {context:c,activities:[{key:'radicals'},{key:'assembly'},{key:'characters'},{key:'words'}]};};
 const plan=review.prepareRemediation(out,ctx,planner,()=>18);
 assert.equal(plan.workload,18);assert.equal(plan.session.activities.length,4);assert.deepEqual(ctx.reviewIds,['old']);
 assert.deepEqual(review.prepareRemediation(allPass,ctx,()=>{throw Error('all-pass must not plan')},()=>0),{session:null,workload:0});
 assert.equal(review.prepareRemediation(out,ctx,planner,()=>37),null);
 assert.equal(review.prepareRemediation(out,ctx,()=>null,()=>0),null);
 assert.equal(review.prepareRemediation(out,ctx,()=>({context:{reviewIds:['好']},activities:[{}]}),()=>2),null);
 assert.equal(calls,2);
 return 'smart review coordinator regression passed';
}
console.log(runSmartReviewTests(createSmartReview,recallEngine,assert));
