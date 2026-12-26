import {validateRecallEvidence} from './recall-evidence.js';
/* Phase 4.3: pure due screening coordinator. No DOM/storage/scheduling writes.
 * Host must provide current canonical due records, commit the resulting action
 * atomically, and use the existing full-game planner for remediation. */
export function createSmartReview(engine){
 const idOf=c=>c?.senseId||c?.h;
 const validId=id=>typeof id==='string'&&id.length>0;
 const validRecord=r=>r&&validId(idOf(r.card))&&Number.isInteger(r.tier)&&r.tier>=0&&r.tier<=3&&Number.isFinite(r.dueAt)&&typeof r.revision==='string'&&r.revision.length>0;
 function eligible(r,now){return validRecord(r)&&r.dueAt<=now;}
 function begin({sessionId,records,now,rng=Math.random}){
  if(!validId(sessionId)||!Number.isFinite(now)||!Array.isArray(records)||!records.length||records.length>12||records.some(r=>!eligible(r,now))||new Set(records.map(r=>idOf(r.card))).size!==records.length)return null;
  const items=records.map((r,i)=>{
   const id=idOf(r.card),modes=engine.available(r.card,r.parts).filter(m=>!Array.isArray(r.allowedModalities)||r.allowedModalities.includes(m));
   // Rotate by existing tier + explicit previous completed screening count
   // when supplied; never infer a review history that was not observed.
   const prior=Number.isSafeInteger(r.completedScreens)&&r.completedScreens>=0?r.completedScreens:0;
   const offset=modes.length?(r.tier+prior)%modes.length:0;
   let q=null;
   for(let j=0;j<modes.length&&!q;j++)q=engine.makeQuestion(r.card,{sessionId,questionId:'q-'+i,modality:modes[(offset+j)%modes.length],parts:r.parts,rng,context:'due',repairRequired:r.repairRequired===true});
   if(!q&&engine.makeDueQuestion&&Array.isArray(r.allowedModalities)){
    for(const mode of r.allowedModalities){
     if(mode==='glyph-to-reading')continue;
     const whole=mode==='whole-word';
     q=engine.makeDueQuestion(r.card,{sessionId,questionId:'q-'+i,modality:whole?'meaning-to-glyph':mode,whole,parts:r.parts,rng,context:'due',repairRequired:r.repairRequired===true});
     if(q)break;
    }
   }
   return {id,revision:r.revision,dueAt:r.dueAt,tier:r.tier,repairRequired:r.repairRequired===true,...(typeof r.memoryRevision==='string'?{memoryRevision:r.memoryRevision}:{}),question:q,state:q?engine.start(q):null};
  });
  return {version:1,sessionId,createdAt:now,items};
 }
 // Deferral preserves the frozen plan and existing answers. It is not
 // a synthetic skip/rating and never creates a grade or remediation task.
 function current(turn){return turn?.items.find(i=>!turn.deferred?.includes(i.id)&&i.question&&i.state?.stage!=='done')||null;}
 function matches(i,latest,now){
  if(!eligible(latest,now)||latest.revision!==i.revision||latest.dueAt!==i.dueAt||latest.tier!==i.tier||(latest.repairRequired===true)!==i.repairRequired||
     i.memoryRevision!==undefined&&latest.memoryRevision!==i.memoryRevision)return false;
  if(!i.question)return true;
  const mode=i.question.modality==='meaning-to-glyph'&&!i.question.ordered&&[...latest.card.h].length>1?'whole-word':i.question.modality;
  return (!Array.isArray(latest.allowedModalities)||latest.allowedModalities.includes(mode))&&engine.validateFrozenQuestion(latest.card,i.question,latest.parts);
 }
 function reconcile(turn,records,now,externallyReviewed=[]){
  if(!turn||!Array.isArray(records)||!Number.isFinite(now))return turn;
  const byId=new Map(records.map(r=>[idOf(r.card),r])),excluded=new Set([...turn.deferred||[],...externallyReviewed]);
  const deferred=turn.items.filter(i=>excluded.has(i.id)||!matches(i,byId.get(i.id),now)).map(i=>i.id);
  return JSON.stringify(turn.deferred||[])===JSON.stringify(deferred)?turn:{...turn,deferred};
 }
 function advance(turn,questionId,action,now=Date.now()){
  const entry=current(turn);
  if(!entry||entry.question.questionId!==questionId||!Number.isFinite(now)||now<turn.createdAt||now<(entry.state.answeredAt??turn.createdAt))return turn;
  const next=engine.transition(entry.question,entry.state,action);
  if(next===entry.state)return turn;
  const state={...next};
  if(next.stage==='reveal')state.answeredAt=now;
  if(next.stage==='done')state.ratedAt=now;
  return {...turn,items:turn.items.map(i=>i===entry?{...i,state}:i)};
 }
 function view(turn){
  if(!turn)return null;
  const entry=current(turn),tested=turn.items.filter(i=>!turn.deferred?.includes(i.id)&&i.question&&i.state.stage==='done').length,total=turn.items.filter(i=>!turn.deferred?.includes(i.id)&&i.question).length;
  return {tested,total,ready:!entry,question:entry?{id:entry.question.questionId,...engine.view(entry.question,entry.state)}:null};
 }
 function finalize(turn,records,now){
  if(!turn||turn.version!==1||current(turn)||!Array.isArray(records)||!Number.isFinite(now))return null;
  if(new Set(records.map(r=>idOf(r.card))).size!==records.length)return null;
  const byId=new Map(records.map(r=>[idOf(r.card),r]));
  const pass=[],remediate=[],defer=[],observations=[];
  for(const i of turn.items){
   const latest=byId.get(i.id);
   // Never apply a grade from a previous deadline or overwrite a card
   // that has since been updated on another device. Refresh and re-plan.
   if(turn.deferred?.includes(i.id)||!matches(i,latest,now)){
    defer.push(i.id);continue;
   }
   if(!i.question){remediate.push({id:i.id,reason:'unsupported',grade:null});continue;}
   // A legacy acquisition ID may have multiple reviewed lesson contexts.
   // Never grade a question that no longer matches the current exact card,
   // even when the SRS revision and deadline are unchanged.
   if(i.question.sessionId!==turn.sessionId||i.question.context!=='due'){defer.push(i.id);continue;}
   const result=engine.result(i.question,i.state);
   if(!result)return null;
   const observation={...result,id:JSON.stringify([turn.sessionId,i.question.questionId,i.id]),deadline:i.dueAt,revision:i.revision,startedAt:turn.createdAt,answeredAt:i.state.answeredAt??null,ratedAt:i.state.ratedAt??null};
   if(!validateRecallEvidence(observation))return null;
  observations.push(observation);
   if(result.qualified)pass.push({id:i.id,grade:'remembered',observationId:observation.id});
   else remediate.push({id:i.id,reason:i.repairRequired?'repair':result.support==='hint'?'hint':result.outcome==='skipped'?'skipped':result.outcome==='incorrect'?'incorrect':'self-rating',grade:'forgotten',observationId:observation.id});
  }
  return {version:1,sessionId:turn.sessionId,pass,remediate,defer,observations,remediationIds:remediate.map(x=>x.id),requiresAtomicCommit:true};
 }
 // The host passes the actual existing makeSession / duePracticeCount.
 // No new game, no invented prerequisites, no scheduling or persistence here.
 function prepareRemediation(decision,context,makeSession,duePracticeCount){
  if(!decision||decision.version!==1||!Array.isArray(decision.remediationIds)||typeof makeSession!=='function'||typeof duePracticeCount!=='function')return null;
  const ids=decision.remediationIds;
  if(ids.length>12||new Set(ids).size!==ids.length||ids.some(id=>!validId(id)))return null;
  if(!ids.length)return {session:null,workload:0};
  const session=makeSession({...context,type:'review',dueBatch:true,relatedDue:2,started:true,reviewIds:ids.slice(),origin:'#review/due'},'all',false);
  if(!session||!Array.isArray(session.activities)||!session.activities.length||session.context?.reviewIds?.length!==ids.length||!ids.every(id=>session.context.reviewIds.includes(id)))return null;
  const workload=duePracticeCount(session);
  if(!Number.isFinite(workload)||workload<=0||(ids.length>1&&workload>36))return null;
  return {session,workload};
 }
 return Object.freeze({begin,current,advance,view,finalize,reconcile,prepareRemediation});
}
