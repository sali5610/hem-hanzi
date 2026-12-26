/* Phase 4.3b. Candidate recovery protocol, not wired to live storage. */
export function createRecallCommitProtocol(){
 const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
 const book=keys[0],nav=keys[3];
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const validText=x=>typeof x==='string'&&x.length>0;
 const validIdentity=x=>x&&validText(x.owner)&&typeof x.epoch==='string'&&validText(x.remoteRevision);
 const sameIdentity=(a,b)=>validIdentity(a)&&validIdentity(b)&&a.owner===b.owner&&a.epoch===b.epoch&&a.remoteRevision===b.remoteRevision;
 const validSnapshot=x=>x&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)&&(x[k]===null||typeof x[k]==='string'));
 const stageRank={prompt:0,choices:1,reveal:2,done:3};
 function validState(s){
  if(!s||!Object.hasOwn(stageRank,s.stage)||typeof s.hintUsed!=='boolean'||typeof s.optionsShown!=='boolean'||!Array.isArray(s.selected)||new Set(s.selected).size!==s.selected.length||s.selected.some(x=>!validText(x)))return false;
  if(s.hintUsed&&!s.optionsShown)return false;
  const time=x=>Number.isFinite(x)&&x>=0;
  if(s.answeredAt!==undefined&&(!time(s.answeredAt)||stageRank[s.stage]<2))return false;
  if(s.ratedAt!==undefined&&(!time(s.ratedAt)||s.stage!=='done'||!time(s.answeredAt)||s.ratedAt<s.answeredAt))return false;
  if(s.stage==='prompt')return !s.optionsShown&&!s.hintUsed&&s.outcome===null&&!s.selected.length&&s.selfRating===null;
  if(s.stage==='choices')return s.optionsShown&&s.outcome===null&&!s.selected.length&&s.selfRating===null;
  if(!['correct','incorrect','skipped'].includes(s.outcome))return false;
  if(s.outcome==='skipped'?s.selected.length!==0:!s.optionsShown||!s.selected.length)return false;
  return s.stage==='done'?typeof s.selfRating==='boolean':s.selfRating===null;
 }
 function mergeState(a,b){
  if(!validState(a)||!validState(b))return null;
  if(same(a,b))return a;
  const ra=stageRank[a.stage],rb=stageRank[b.stage];
  if(ra===0)return b;if(rb===0)return a;
  if(ra===1&&rb===1)return a.hintUsed?a:b;
  if(ra===1||rb===1){
   const early=ra===1?a:b,late=ra===1?b:a;
   // A concurrent hint or displayed choice must not disappear from evidence.
   if(early.hintUsed&&!late.hintUsed||early.optionsShown&&!late.optionsShown)return null;
   return late;
  }
  if(a.hintUsed!==b.hintUsed||a.optionsShown!==b.optionsShown||a.outcome!==b.outcome||!same(a.selected,b.selected))return null;
  if(a.answeredAt!==b.answeredAt)return null;
  if(ra===3&&rb===3&&(a.selfRating!==b.selfRating||a.ratedAt!==b.ratedAt))return null;
  return ra>=rb?a:b;
 }
 function immutablePlan(turn){
  if(turn?.version!==1||!validText(turn.sessionId)||!Number.isFinite(turn.createdAt)||!Array.isArray(turn.items)||!turn.items.length||turn.items.length>12||new Set(turn.items.map(i=>i.id)).size!==turn.items.length)return null;
  if(turn.deferred!==undefined&&(!Array.isArray(turn.deferred)||new Set(turn.deferred).size!==turn.deferred.length||turn.deferred.some(id=>!turn.items.some(i=>i.id===id))))return null;
  if(turn.items.some(i=>i.memoryRevision!==undefined&&(typeof i.memoryRevision!=='string'||!/^[0-9a-f]{16}$/.test(i.memoryRevision))))return null;
  if(turn.items.some(i=>!validText(i.id)||!validText(i.revision)||!Number.isFinite(i.dueAt)||!Number.isInteger(i.tier)||i.tier<0||i.tier>3||typeof i.repairRequired!=='boolean'||(i.question?i.question.cardId!==i.id||i.question.sessionId!==turn.sessionId||!validState(i.state):i.state!==null)))return null;
  return {version:turn.version,sessionId:turn.sessionId,createdAt:turn.createdAt,items:turn.items.map(({state,...i})=>i)};
 }
 function mergeCheckpoint(a,b){
  const pa=immutablePlan(a),pb=immutablePlan(b);
  if(!pa||!pb||!same(pa,pb))return {status:'conflict',reason:'plan-mismatch'};
  const items=[];
  for(let n=0;n<a.items.length;n++){
   const x=a.items[n],y=b.items[n],state=x.question?mergeState(x.state,y.state):null;
   if(x.question&&!state)return {status:'conflict',reason:'attempt-mismatch',cardId:x.id};
   items.push({...x,state});
  }
  const excluded=new Set([...(a.deferred||[]),...(b.deferred||[])]);
  return {status:'merged',turn:{...a,items,...(excluded.size?{deferred:items.filter(i=>excluded.has(i.id)).map(i=>i.id)}:{})}};
 }
 function prepareJournal({transactionId,identity,before,after}){
  if(!validText(transactionId)||!validIdentity(identity)||!validSnapshot(before)||!validSnapshot(after))return null;
  // This protocol is specific to the existing book + navigation partitions.
  // Do not silently change curriculum/audio/other account state in a screen.
  if(keys.some(k=>k!==book&&k!==nav&&before[k]!==after[k])||keys.every(k=>before[k]===after[k]))return null;
  return {version:1,transactionId,identity:{...identity},before:{...before},after:{...after}};
 }
 function inspectJournal(journal,current,identity){
  if(journal?.version!==1||!prepareJournal(journal)||!validSnapshot(current))return {status:'conflict',reason:'invalid-journal'};
  if(!sameIdentity(journal.identity,identity))return {status:'conflict',reason:'identity-or-revision-changed'};
  const writes=[];
  for(const key of keys){
   if(current[key]===journal.after[key])continue;
   if(current[key]!==journal.before[key])return {status:'conflict',reason:'partition-changed'};
   writes.push({key,before:journal.before[key],after:journal.after[key]});
  }
  if(!writes.length)return {status:'applied',writes:[]};
  // Receipt is written first, then the book, then navigation. Partial recovery
  // never recomputes grades; it reuses the exact intended partition bytes.
  return {status:keys.every(k=>current[k]===journal.before[k])?'prepared':'partial',writes};
 }
 async function applyJournal(journal,host){
  // Host must hold a same-origin exclusive lock AND an account-generation /
  // remote revision fence. This module cannot guarantee those on its own.
  if(!host||typeof host.exclusive!=='function'||typeof host.readIdentity!=='function'||typeof host.readSnapshot!=='function'||typeof host.readJournal!=='function'||typeof host.writeJournal!=='function'||typeof host.writePartition!=='function'||typeof host.clearJournal!=='function')return {status:'conflict',reason:'host-contract'};
  return host.exclusive(async()=>{
   const stored=await host.readJournal();
   if(stored&&!same(stored,journal))return {status:'conflict',reason:'different-pending-transaction'};
   let state=inspectJournal(journal,await host.readSnapshot(),await host.readIdentity());
   if(state.status==='conflict')return state;
   if(!stored){
    // Never fabricate a receipt for a partial transaction.
    if(state.status==='partial')return {status:'conflict',reason:'missing-receipt'};
    if(state.status==='applied')return {status:'applied',alreadyApplied:true};
    await host.writeJournal(journal);
   }
   for(;;){
    state=inspectJournal(journal,await host.readSnapshot(),await host.readIdentity());
    if(state.status==='conflict')return state;
    if(state.status==='applied'){
     // Clear only after the host verifies both partitions and identity.
     await host.clearJournal(journal.transactionId);
     return {status:'applied',alreadyApplied:false};
    }
    const next=state.writes[0];
    // Compare-and-write must reject concurrent changes at the host boundary.
    await host.writePartition(next,journal.identity);
    const confirmed=await host.readSnapshot();
    if(!validSnapshot(confirmed)||confirmed[next.key]!==next.after)return {status:'conflict',reason:'write-not-confirmed'};
   }
  });
 }
 // The grade revision covers legacy fields that control due decisions or
 // change as a result of grading; a later journal also fences all partitions.
 function gradeRevision(item){
  if(!item)return null;
  return JSON.stringify(['tier','nextReviewAt','lastQualifiedAt','recallSession','recallForgottenAt','wrong','needsReview','assemblyRetry','wrongRound','wrongAssemblyRound','lastDemotionRound','upgradeTimes'].map(k=>item[k]??null));
 }
 function stageDecision({decision,bookData,navData,remediationSession,projectGrade,now,activeRound}){
  if(decision?.version!==1||!validText(decision.sessionId)||!Number.isFinite(now)||typeof projectGrade!=='function'||!bookData||!navData?.sessions)return null;
  if(!['pass','remediate','defer','observations','remediationIds'].every(k=>Array.isArray(decision[k])))return null;
  const id=decision.sessionId;
  if(Object.hasOwn(navData.sessions,id))return null; // existing or already committed
  const all=[...decision.pass.map(x=>x.id),...decision.remediate.map(x=>x.id),...decision.defer];
  if(!all.length||all.length>12||all.some(x=>!validText(x))||new Set(all).size!==all.length)return null;
  if(!same(decision.remediate.map(x=>x.id),decision.remediationIds))return null;
  if(decision.remediationIds.length){
   if(!remediationSession||!remediationSession.context?.dueBatch||!same(remediationSession.context.reviewIds,decision.remediationIds)||!remediationSession.activities?.length||Object.keys(remediationSession.boards||{}).length)return null;
  }else if(remediationSession)return null;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const nextBook=clone(bookData),nextNav=clone(navData),answers={},applied=[];
  const observations=new Map(decision.observations.map(o=>[o.id,o]));
  if(observations.size!==decision.observations.length||decision.observations.length!==decision.pass.length+decision.remediate.filter(x=>x.grade!==null).length)return null;
  for(const [entries,remembered] of [[decision.pass,true],[decision.remediate,false]]){
   for(const entry of entries){
    if(!Object.hasOwn(nextBook,entry.id))return null;
    const item=nextBook[entry.id];
    if(!item||!Number.isFinite(item.nextReviewAt??0)||(item.nextReviewAt??0)>now)return null;
    if(entry.grade===null){
     if(remembered||entry.reason!=='unsupported'||entry.observationId!==undefined)return null;
     continue; // legacy games will grade the unsupported card as before
    }
    const evidence=observations.get(entry.observationId);
    if(entry.grade!==(remembered?'remembered':'forgotten')||!evidence||evidence.sessionId!==id||evidence.cardId!==entry.id||evidence.revision!==gradeRevision(item)||evidence.deadline!==(item.nextReviewAt??0)||evidence.qualified!==remembered)return null;
    const changed=projectGrade(item,remembered,id,now,activeRound,evidence);
    if(remembered&&!changed)return null; // never exempt without a successful legacy grade
    if(changed)applied.push(entry.id);
    if(!remembered)answers[entry.id]='forgotten'; // don't re-grade this screening result in the games
   }
  }
  const session=remediationSession?clone(remediationSession):{activities:[],boards:{},completed:[],index:0,page:0,context:{type:'review',dueBatch:true,relatedDue:2,started:true,ids:[],reviewIds:decision.pass.map(x=>x.id),origin:'#review/due'},finished:true};
  session.id=id;session.updated=now;session.recall={answers};
  session.screenReceipt={version:1,sessionId:id,pass:decision.pass.map(x=>x.id),remediation:decision.remediationIds.slice(),deferred:decision.defer.slice(),applied,observations:clone(decision.observations)};
  nextNav.sessions[id]=session;nextNav.lastSession=id;
  return {book:nextBook,navigation:nextNav,session,applied};
 }
 return Object.freeze({mergeCheckpoint,prepareJournal,inspectJournal,applyJournal,gradeRevision,stageDecision});
}
