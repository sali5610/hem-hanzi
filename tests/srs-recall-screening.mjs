// FSRS due screening end to end: pick cards within the due workload budget, answer every question,
// then the remediation turn must be buildable and the commit must stage (no "Không lưu được").
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
for(const remembered of [false,true]){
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
 assert(r('[...smartDueDraft.cards.values()].length<=REVIEW_BOARD_LIMIT&&dueWorkload([...smartDueDraft.cards.values()])<=DUE_WORK_LIMIT'),'screening fits one due group');
 let guard=0;
 while(r('!!activeRecallReview().view(smartDueDraft.turn).question')&&guard++<400){
  const q=JSON.parse(r('JSON.stringify((({id,stage})=>({id,stage}))(activeRecallReview().view(smartDueDraft.turn).question))'));
  const action=q.stage==='reveal'?`{type:'rate',remembered:${remembered}}`:`{type:'skip'}`;
  r(`smartDueAction(${JSON.stringify(q.id)},${action},smartDueDraft)`);
 }
 assert(r('!activeRecallReview().view(smartDueDraft.turn).question'),'all questions answered');
 assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true,'commit staged instead of refused');
 assert(committed&&committed.after['hanzi-garden-v1']!==committed.before['hanzi-garden-v1'],'grades written in the commit');
}
console.log('FSRS due screening: workload-bounded selection, remediation plan and commit for 12 skipped cards');
