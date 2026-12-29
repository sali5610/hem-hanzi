import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createCumulativeRecall} from '../public/cumulative-recall.js';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');

// Real catalogue + makeSession + dependency planner, not synthetic boards.
function runPlannerAcceptance(app,engine,review,cumulative,assert){
 const run=app.run,groups=[],clone=x=>JSON.parse(JSON.stringify(x));
 function finish(turn,api,wrongFirst=false,wrongIds=[]){
  let n=0;
  while(api.current(turn)){
   const q=api.current(turn).question;
   turn=api.advance(turn,q.questionId,{type:'show-options'},110);
   const remaining=q.options.slice(),norm=x=>q.modality==='glyph-to-reading'?x.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):q.modality==='meaning-to-glyph'?x.normalize('NFC').trim():x.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
   const ids=q.answer.map(label=>remaining.splice(remaining.findIndex(o=>norm(o.label)===label),1)[0].id);
   if((wrongFirst&&n===0)||wrongIds.includes(api.current(turn).id))ids[0]=remaining[0].id;
   turn=api.advance(turn,q.questionId,{type:'submit',ids},120);
   turn=api.advance(turn,q.questionId,{type:'rate',remembered:true},130);
   assert.ok(++n<=12,'bounded screening');
  }
  return turn;
 }
 const navData={version:1,coverage:{},sessions:{},unlocked:16,lastSession:null,streetStamps:{}};
 // Legacy dense boards must retain their original layout. For a new
 // challenge without any fully assessable board, partition only one board
 // within its existing batch, preserving both matching formats and all cards.
 const minimumEligible=new Map([[1,1],[4,1],[7,1],[10,1],[13,1]]);
 const beforeBook=run('JSON.stringify(book)');
 for(const start of [1,4,7,10,13]){
  const initial=JSON.parse(run(`(()=>{const session=makeSession({type:'challenge',ids:[${start},${start+1},${start+2}],origin:'#learn'});return JSON.stringify({session,boards:cumulativeRecallBoards(session),positions:packedPositions(session)})})()`));
  const canScreen=c=>initial.session.context.ids.includes(c.lesson)&&!c.radical&&!c.componentOnly&&[...c.h].length===1&&engine.available(c).includes('meaning-to-glyph');
  const signature=c=>JSON.stringify([c.senseId||c.h,c.lesson,c.p,c.m]);
  const eligibleIds=initial.boards.flatMap(b=>b.cards.filter(canScreen).map(signature));
  const {session,boards,positions,restored,unchanged,oldBoards,locations}=JSON.parse(run(`(()=>{
   const old=${JSON.stringify(initial.session)},session=JSON.parse(JSON.stringify(old));
   const eligible=c=>${JSON.stringify(eligibleIds)}.includes(JSON.stringify([cardId(c),c.lesson,c.p,c.m]));
   prepareCumulativeRecallBoard(session,eligible);
   const groups=groupsForSession(session);
   const locations=[...groups.locations].every(([n,pos])=>n.deps.every(d=>groups.locations.get(d).batch<=pos.batch));
   const before=cumulativeRecallBoards(old),after=cumulativeRecallBoards(session);
   const restored=cumulativeRecallBoards(makeSession(session.context));
   const answered={...old,boards:{'0:0':{complete:true}}};
   const unchanged=!prepareCumulativeRecallBoard(answered,eligible);
   return JSON.stringify({session,boards:after,positions:packedPositions(session),restored,unchanged,oldBoards:before,locations});
  })()`));
  assert.deepEqual(oldBoards,initial.boards,'previous saved plan stays fixed');
  assert.deepEqual(restored,boards,'stored split reconstructs exactly');
  assert.ok(unchanged&&locations,'started games and dependencies protected');
  assert.deepEqual(boards.flatMap(b=>b.cards.map(signature)).sort(),initial.boards.flatMap(b=>b.cards.map(signature)).sort());
  for(const b of boards)assert.ok(b.cards.length>=2&&b.cards.length<=12&&new Set(b.cards.map(c=>c.h)).size===b.cards.length);
  const split=session.context.cumulativeSplit;
  assert.equal(!!split,!initial.boards.some(b=>b.cards.length&&b.cards.every(canScreen)));
  assert.equal(boards.length,initial.boards.length+(split?1:0));
  const before=JSON.stringify([session,navData]);
  assert.ok(boards.length>0);
  const eligible=boards.filter(b=>b.cards.length&&b.cards.every(c=>session.context.ids.includes(c.lesson)&&!c.radical&&!c.componentOnly&&[...c.h].length===1&&engine.available(c).includes('meaning-to-glyph')));
  const begin=(attemptId,studied=()=>true)=>cumulative.begin({session,boards,studied,now:100,attemptId,rng:()=>.37});
  assert.ok(eligible.length>=minimumEligible.get(start),'reviewed cumulative coverage '+start);
  const turn=begin('group-'+start);
  assert.equal(!!turn,eligible.length>0,'whole-board eligibility '+start);
  assert.equal(begin('not-studied-'+start,()=>false),null);
  const drafts=[session];
  if(turn){
   assert.deepEqual(turn.cardIds,eligible[0].cards.map(c=>c.senseId||c.h));
   assert.deepEqual(turn.position,{index:eligible[0].index,page:eligible[0].page});
  }
  // Exercise every eligible actual board, not merely the first candidate.
  for(const board of eligible){
   const cardIds=board.cards.map(c=>c.senseId||c.h),studied=c=>cardIds.includes(c.senseId||c.h);
   const choose=id=>begin(id,studied);
   const turn=choose('board-'+start+'-'+board.page);
   assert.ok(turn,'eligible board produces canonical questions');
   assert.deepEqual(turn.cardIds,cardIds);
   assert.deepEqual(turn.position,{index:board.index,page:board.page});
   assert.equal(begin('partial-'+start+'-'+board.page,c=>studied(c)&&(c.senseId||c.h)!==cardIds[0]),null,'partial studied board must remain');
   for(const item of turn.items){
    assert.equal(item.question.modality,'meaning-to-glyph');
    assert.equal(item.question.context,'cumulative');
    assert.equal(item.question.ordered,false);
    assert.equal(item.question.repairRequired,false);
    assert.ok(!/\p{Script=Han}/u.test(item.question.prompt),'no answer glyph in prompt');
   }
   const selectStart=draft=>Object.assign(draft,JSON.parse(run(`(()=>{const s=${JSON.stringify(draft)};setPackedStart(s);return JSON.stringify({index:s.index,page:s.page})})()`)));
   for(const wrong of [false,true]){
    const result=cumulative.stage({turn:finish(choose('attempt-'+start+'-'+board.page+'-'+wrong),cumulative,wrong),session,boards,navData,now:140,selectStart});
    assert.ok(result);assert.equal(result.replaced,!wrong);assert.equal(result.session.finished,false);
    assert.doesNotThrow(()=>validateTransferData({'hanzi-match-navigation-v1':result.navigation}));
    assert.deepEqual(result.session.completed,[]);assert.deepEqual(result.navigation.streetStamps,{});
    assert.equal(Object.keys(result.session.boards).length,wrong?0:1);
    const pos=turn.position,key=pos.index+':'+pos.page;
    if(!wrong)assert.deepEqual(result.session.boards[key],{complete:true,recallSubstituted:true});
    assert.equal(result.session.screenReceipt.observations.length,turn.cardIds.length);
    const restored=JSON.parse(run(`(()=>{const s=${JSON.stringify(result.session)};reconcileCumulativeMarker(s);return JSON.stringify(s)})()`));
    assert.deepEqual(restored.boards,result.session.boards);
    if(!wrong){
     const invalid=clone(restored);invalid.screenReceipt.cardIds[0]='different';
     assert.equal(run(`(()=>{const s=${JSON.stringify(invalid)};reconcileCumulativeMarker(s);return !!s.boards[${JSON.stringify(key)}]})()`),false);
    }
    drafts.push(result.session);
   }
  }
  // Real unlock sequence; board-complete flags are simulated, not browser gameplay.
  for(const draft of drafts){
   const trace=JSON.parse(run(`(()=>{const s=${JSON.stringify(draft)},visited=[];let p;while(p=packedNextPosition(s)){if(visited.length>${positions.length})throw Error('loop');if(!groupAvailable(s,s.activities[p.index].key,p.page))throw Error('locked board');const k=p.index+':'+p.page;visited.push(k);s.boards[k]={complete:true}}return JSON.stringify({visited,completed:Object.keys(s.boards),expected:packedPositions(s).map(p=>p.index+':'+p.page)})})()`));
   assert.equal(new Set(trace.visited).size,trace.visited.length);
   assert.deepEqual(trace.completed.slice().sort(),trace.expected.slice().sort());
   const marker=draft.screenReceipt?.replaced?draft.screenReceipt.position:null;
   assert.equal(trace.visited.length,positions.length-(marker?1:0));
   if(marker){assert.ok(!trace.visited.includes(marker.index+':'+marker.page));assert.ok(trace.visited.includes(marker.index+':'+(marker.page+1)));}
  }
  assert.equal(JSON.stringify([session,navData]),before);
  groups.push({start,positions:positions.length,characterTextBoards:boards.length,eligibleBoards:eligible.length,selected:turn?.cardIds||[]});
 }
 assert.equal(run('JSON.stringify(book)'),beforeBook);
 const records=JSON.parse(run(`(()=>JSON.stringify(['好','你','多'].map(id=>{const card=cardFor(id);if(!card)throw Error('missing '+id);return {card:{...card,senseId:id},tier:0,dueAt:1,revision:'fixture-'+id}})))()`));
 assert.ok(engine.available(records[0].card).length>0);
 assert.ok(engine.available(records[1].card).length>0);
 assert.ok(engine.available(records[2].card).length>0);
 const ordered=[records[1],records[0],records[2]];
 const turn=review.begin({sessionId:'mixed-real',records:ordered,now:100,rng:()=>.37});
 assert.ok(turn);
 const decision=review.finalize(finish(turn,review,true,['多']),ordered,140);
 assert.ok(decision);assert.deepEqual(decision.pass.map(x=>x.id),['好']);
 assert.deepEqual(decision.remediationIds,['你','多']);assert.equal(decision.remediate[1].grade,'forgotten');
 const actualMakeSession=(context,only,legacy)=>JSON.parse(run(`JSON.stringify(makeSession(${JSON.stringify(context)},${JSON.stringify(only)},${JSON.stringify(legacy)}))`));
 const remediation=review.prepareRemediation(decision,{ids:[]},actualMakeSession,session=>run(`duePracticeCount(${JSON.stringify(session)})`));
 assert.ok(remediation&&remediation.workload<=36,'real due workload');
 assert.deepEqual(remediation.session.context.reviewIds,['你','多']);
 const targets=remediation.session.activities.flatMap(a=>a.pool.map(c=>c.senseId||c.h));
 assert.ok(targets.includes('你')&&targets.includes('多'));
 assert.equal(run('JSON.stringify(book)'),beforeBook);
 // Real legacy context resolution: preserve SRS ID and grade, but select the
 // saved lesson's exact card, not the last duplicate in the catalogue.
 const contexts=JSON.parse(run(`(()=>{const ids=['part-么','part-儿','part-子','part-好'],out=[];
  for(const card of hskCards.filter(c=>ids.includes(cardId(c)))){
   const id=cardId(card),old=book[id],done=lessonState.done[card.lesson];
   try{
    book[id]={...card,tier:0,nextReviewAt:1,seen:1};lessonState.done[card.lesson]={0:true};
    const due=dueReviewCards().find(c=>cardId(c)===id);
    out.push({expected:{id,h:card.h,p:card.p,m:card.m,lesson:card.lesson},due});
   }finally{
    if(old===undefined)delete book[id];else book[id]=old;
    if(done===undefined)delete lessonState.done[card.lesson];else lessonState.done[card.lesson]=done;
   }
  }return JSON.stringify(out)})()`));
 assert.equal(contexts.length,10);
 for(const {expected,due} of contexts){
  assert.ok(due,'saved lesson context actually due');
  assert.deepEqual({id:due.senseId||due.h,h:due.h,p:due.p,m:due.m,lesson:due.lesson},expected);
  const records=[{card:due,tier:0,dueAt:1,revision:'legacy-context'}];
  const turn=review.begin({sessionId:'context-'+expected.id+'-'+expected.lesson,records,now:100,rng:()=>.37});
  assert.ok(turn?.items[0].question,'real due context playable');
  const decision=review.finalize(finish(turn,review),records,140);
  assert.deepEqual(decision.pass.map(x=>x.id),[expected.id],'same existing acquisition key');
 }
 assert.equal(run('JSON.stringify(book)'),beforeBook);
 return {groups,legacyContexts:contexts.length,due:{targets:decision.remediationIds,pass:decision.pass.map(x=>x.id),workload:remediation.workload,activities:remediation.session.activities.map(a=>a.key)}};
}
console.log('Real curriculum planner acceptance',runPlannerAcceptance(makeApp(),recallEngine,createSmartReview(recallEngine),createCumulativeRecall(recallEngine,createSmartReview(recallEngine)),assert));
