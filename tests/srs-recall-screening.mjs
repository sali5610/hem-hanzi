// FSRS due screening end to end: pick cards within the due workload budget, answer every question,
// then the remediation turn must be buildable and the commit must stage (no "Không lưu được").
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
for(const scenario of ['skip','correct','hint']){
 const app=makeApp(undefined,'#review/due',null,{adaptive:true}),r=app.run,ctx=r('this');
 r(`var now=Date.now(),day=864e5
  for(const c of hskCards.filter(c=>c.lesson<=10))book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-day}
  for(let n=1;n<=10;n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
  persist();navPersist();location.reload=()=>{};history.replaceState=()=>{}`);
 const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
 let committed=null;
 ctx.smartReviewRuntime={review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol(),engine:recallEngine,
  localCommit:{readSnapshot:()=>Object.fromEntries(keys.map(k=>[k,ctx.gameStorage.getItem(k)])),commit:async d=>{committed=d;return {status:'applied'}}}};
 r("go('#review/due');startDueTurn()");
 assert(r('!!smartDueDraft'),'screening started');
 assert(r('smartDueDraft.cards.size')>1);
 assert(r('Object.keys(navigationData.srsDaily.ids).length===smartDueDraft.cards.size&&[...smartDueDraft.cards.keys()].every(id=>navigationData.srsDaily.ids[id])'),'charge only the started screening');
 const ledger=r('JSON.stringify(navigationData.srsDaily)'),draftId=r('smartDueDraft.turn.sessionId');
 r(`var originalCandidateDue=srsCandidateDue;srsCandidateDue=(...args)=>originalCandidateDue(...args).filter(e=>!smartDueDraft.cards.has(e.id));go('#learn');startDueTurn();srsCandidateDue=originalCandidateDue`);
 assert.equal(r('smartDueDraft.turn.sessionId'),draftId,'resume the same screening');
 assert.equal(r('JSON.stringify(navigationData.srsDaily)'),ledger,'resume must not spend intake on other candidates');
 // A late-day screening is still valid when today's admission budget has been filled elsewhere.
 r(`navigationData.srsDaily={day:srsDay(now),ids:Object.fromEntries(originalCandidateDue().filter(e=>!smartDueDraft.cards.has(e.id)).slice(0,60).map(e=>[e.id,1]))};navPersist()`);
 // Reconstruct the saved screening, rather than merely reusing the heap object.
 const saved={raw:'fixture',payload:JSON.parse(r('JSON.stringify({turn:smartDueDraft.turn,selection:[],priority:smartDueDraft.priority})'))};
 ctx.smartReviewRuntime.checkpoint={read:()=>saved};
 r('smartDueDraft=null;startDueTurn()');
 assert.equal(r('smartDueDraft.turn.sessionId'),draftId,'checkpoint resumes even with a full new-day ledger');
 delete ctx.smartReviewRuntime.checkpoint;

 assert(r('[...smartDueDraft.cards.values()].length<=REVIEW_BOARD_LIMIT&&dueWorkload([...smartDueDraft.cards.values()])<=DUE_WORK_LIMIT'),'screening fits one due group');
 let guard=0;
 while(r('!!activeRecallReview().view(smartDueDraft.turn).question')&&guard++<400){
  const q=JSON.parse(r('JSON.stringify((({id,stage})=>({id,stage}))(activeRecallReview().view(smartDueDraft.turn).question))'));
  const action=q.stage==='reveal'?`{type:'rate',remembered:true}`:
   scenario==='skip'?`{type:'skip'}`:q.stage==='prompt'?`{type:'show-options'}`:
   scenario==='hint'&&!r('activeRecallReview().current(smartDueDraft.turn).state.hintUsed')&&r('!!activeRecallReview().current(smartDueDraft.turn).question.hint')?`{type:'hint'}`:
   r(`JSON.stringify({type:'submit',ids:(()=>{const q=activeRecallReview().current(smartDueDraft.turn).question;const normalize=s=>q.normalize==='glyph'?s.normalize('NFC').trim():q.normalize==='pinyin'?s.normalize('NFC').trim().toLowerCase().replace(/\\s+/g,''):s.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\\s+/g,' ');const used=new Set();return q.answer.map(answer=>{const o=q.options.find(o=>!used.has(o.id)&&normalize(o.label)===answer);if(!o)throw Error('missing option '+answer);used.add(o.id);return o.id})})()})`);
  r(`smartDueAction(${JSON.stringify(q.id)},${action},smartDueDraft)`);
 }
 assert(r('!activeRecallReview().view(smartDueDraft.turn).question'),'all questions answered');
 assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true,'commit staged instead of refused');
 assert(committed&&committed.after['hanzi-garden-v1']!==committed.before['hanzi-garden-v1'],'grades written in the commit');
}
console.log('FSRS due screening: bounded selection, no duplicate admission, resume at cap, skipped, correct and hinted answers commit');

// On a partly measured card, the overdue skill and the tier-selected
// question used to disagree. A correct early answer made stageDecision refuse.
{
 const app=makeApp(undefined,'#review/due',null,{adaptive:true}),r=app.run,ctx=r('this');
 r(`var now=Date.now(),day=864e5;
  for(const c of hskCards.filter(c=>c.lesson<=3))book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+20*day};
  for(let n=1;n<=3;n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
  persist();navPersist();location.reload=()=>{};history.replaceState=()=>{}`);
 ctx.smartReviewRuntime={review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol(),engine:recallEngine};
 const tested=JSON.parse(r(`JSON.stringify(srsEligibleEntries().filter(({card})=>!card.radical&&[...card.h].length===1&&smartReviewRuntime.engine.available({...card,senseId:cardId(card)}).includes('glyph-to-meaning')).slice(0,5).map(({card})=>cardId(card)))`));
 assert(tested.length>0,'fixture has meaning questions');
 for(const id of tested){
  r(`{const id=${JSON.stringify(id)},c=reviewCardFor(id),item=book[id];for(const skill of srsCardSkills(c))srsRecordItem(item,skill,[skill==='meaning'?now-20*day:now,'fixture-'+skill,3,'game'],item.nextReviewAt);item.nextReviewAt=now+20*day;}`);
  assert.equal(r(`JSON.stringify(srsCardStatus(book[${JSON.stringify(id)}],reviewCardFor(${JSON.stringify(id)}),now).dueSkills)`),'["meaning"]');
  const records=r(`smartDueRecords([reviewCardFor(${JSON.stringify(id)})],now)`);
  const turn=ctx.smartReviewRuntime.review.begin({sessionId:'only-meaning-'+id,records,now:r('now')});
  assert.equal(turn.items[0].question.modality,'glyph-to-meaning','screen only the overdue skill');
  const entry=turn.items[0],q=entry.question,answer=q.options.find(o=>o.label===q.answer[0]||o.label.toLocaleLowerCase('vi')===q.answer[0]);
  assert(answer);
  r(`srsAdmit([${JSON.stringify(id)}],now)`);
  const review=ctx.smartReviewRuntime.review,protocol=ctx.smartReviewRuntime.protocol,now=r('now');
  let done=review.advance(turn,q.questionId,{type:'show-options'},now);
  done=review.advance(done,q.questionId,{type:'submit',ids:[answer.id]},now);
  done=review.advance(done,q.questionId,{type:'rate',remembered:true},now);
  const decision=review.finalize(done,r(`smartDueRecords([reviewCardFor(${JSON.stringify(id)})])`),now);
  assert.equal(decision.pass.length,1);
  const staged=protocol.stageDecision({decision,bookData:r('book'),navData:r('navigationData'),projectGrade:(...args)=>r('applyFsrsDueGrade')(...args),now,activeRound:null});
  assert(staged,'correct answer to overdue skill commits even when other skills are future');
 }
}
console.log('Partial-skill screening selects the overdue skill and stages a real correct answer');
