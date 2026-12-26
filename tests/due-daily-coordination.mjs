// Regression for the 26/12 due-flow audit. Exact production catalogue,
// pinned FSRS, real question/commit/game handlers, persisted mock snapshots.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
const day=864e5,t=Date.UTC(2026,11,26,4),keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
let app,r,review,now=t;
function install(storage,at=t){
 now=at;app=makeApp(storage,'#review/due',null,{adaptive:true,now});r=app.run;
 r(fs.readFileSync('public/context-data.js','utf8'));
 const c=r('this');review=createSmartReview(recallEngine);
 c.smartReviewRuntime={engine:recallEngine,review,protocol:createRecallCommitProtocol(),localCommit:{
  readSnapshot:()=>Object.fromEntries(keys.map(k=>[k,c.gameStorage.getItem(k)])),
  commit:async d=>{for(const k of keys)if(d.after[k]!==null)app.storage.set(k,d.after[k]);return {status:'applied'}}
 }};
 c.location.reload=()=>{};r('gameStorage.runAction=fn=>fn()');
}
const reload=(at=now)=>install(new Map(app.storage),at);
function seed(n=3,includeRadicals=false,delta=-day){
 r(`for(let n=1;n<=${n};n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
 for(const c of ${includeRadicals?'[...hskCards,...lessonRadicalCards.values()]':'hskCards.filter(c=>!c.support)'} .filter(c=>c.lesson<=${n}||c.radical))book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:Date.now()+${delta}};
 persist();navPersist();`);
}
async function finishScreen(fail=false){
 let turn=r('smartDueDraft.turn');
 assert(turn?.items.length);
 const items=turn.items.map(i=>({id:i.id,face:r('srsDailyFace(reviewCardFor('+JSON.stringify(i.id)+'))'),skill:r('recallFsrsSkill')({modality:i.question.modality,question:i.question})}));
 while(review.current(turn)){
  const {question:q}=review.current(turn);
  turn=review.advance(turn,q.questionId,{type:'show-options'},now);
  if(fail)turn=review.advance(turn,q.questionId,{type:'skip'},now);
  else{
   const norm=s=>q.normalize==='glyph'?s.normalize('NFC').trim():q.normalize==='pinyin'?s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):s.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
   const opts=q.options.slice(),ids=q.answer.map(a=>opts.splice(opts.findIndex(o=>norm(o.label)===a),1)[0].id);
   turn=review.advance(turn,q.questionId,{type:'submit',ids},now);
  }
  turn=review.advance(turn,q.questionId,{type:'rate',remembered:!fail},now);
 }
 r('smartDueDraft.turn='+JSON.stringify(turn));
 assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true);
 assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));
 reload();return items;
}
// Old baseline repeated 17 of 31 questions over four consecutive rounds
// although all answers were correct. Ensure no repeat anywhere that day.
install();seed();
const seen=new Set(),seenFaces=new Set();
let rounds=0,first;
for(;rounds<4;rounds++){
 r('startDueTurn()');assert(r('!!smartDueDraft'));
 const items=await finishScreen();
 first??=items[0].id;
 for(const i of items){assert(!seen.has(i.id),'same card repeated: '+i.id);assert(!seenFaces.has(i.face),'same visible spelling repeated: '+i.face);seen.add(i.id);seenFaces.add(i.face);}
}
assert(rounds===4&&seen.size>14);
assert(r('srsCandidateDue().some(e=>e.id==='+JSON.stringify(first)+')'),'untested skills stay truly due');
assert(!r('srsDueDailyState().cards.some(c=>cardId(c)==='+JSON.stringify(first)+')'),'daily queue defers the other skills');
assert(r('srsDueDailyState().deferred>0'));
reload(t+day);
assert(r('srsDueDailyState().core.some(e=>e.id==='+JSON.stringify(first)+')'),'a new calendar day admits the untested skill');
console.log('Four correct screening rounds:',seen.size,'distinct cards, no same-day repeat; untested lane remains due and returns next day.');

// A frozen old assembly-choice screen is allowed to commit, but an open
// independent assembly repair must appear as an actual game immediately,
// never another structure question, even if the user was correct.
install();seed(3,true,30*day);
r(`var target=reviewCardFor('好'),item=book['好'];
 for(const skill of srsCardSkills(target))srsRecordItem(item,skill,[skill==='assembly'?Date.now()-20*864e5:Date.now(),'fixture-'+skill,3,'game'],item.nextReviewAt);
 item.nextReviewAt=srsCardStatus(item,target).due;item.assemblyRetry=true;persist();
 startSmartDuePreview([target]);`); // emulate a screen created before the new dispatch policy
assert.equal(r('smartDueDraft.turn.items[0].question.modality'),'structure');
const prior=r("JSON.stringify(book['好'].memorySrs.assembly)");
await finishScreen();
assert.equal(r("JSON.stringify(book['好'].memorySrs.assembly)"),prior,'correct choice does not fake actual repair');
assert.equal(r('queuedRecallErrors().length'),0);
assert(r("srsDueDailyState().repairs.some(e=>e.id==='好')"));
assert(!r("srsDueDailyState().core.some(e=>e.id==='好')"));
r('startDueTurn()');assert(!r('smartDueDraft'));
assert(r('startDirectDueTurn()'));
assert.equal(r('activeActivity().key'),'assembly');
assert(r("playSession.context.reviewIds.length===1&&playSession.context.reviewIds[0]==='好'"));
const repairId=r('playSession.id');
reload();assert.equal(r('currentDueTurn().id'),repairId);
r('go(sessionLink(currentDueTurn()))');
r(`const used=new Set();assemblySlots=assemblyWords[assemblyIndex].parts.map(h=>{const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id;});checkAssembly();continueAssembly();`);
app.flush();r("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
r("$('#continue-round').click()");
assert(!r("book['好'].assemblyRetry"),'independent successful assembly resolves the flag');
assert(!r("srsDueDailyState().cards.some(c=>cardId(c)==='好')"),'repair cannot send the card straight back to another round');
assert(r("srsFold(book['好'].memorySrs.assembly)[0]>Date.now()"));
console.log('Old correct structure screen → real independent assembly game → reload → flag cleared, no repeated card.');

// Again remains a real 10-minute FSRS appointment, but no ordinary screen
// is created from a waiting receipt even after it becomes due.
install();seed(3,true,30*day);
r(`var c=reviewCardFor('你好'),item=book['你好'];
 srsRecordItem(item,'meaning',[Date.now()-20*864e5,'due-fixture',3,'game'],item.nextReviewAt);item.nextReviewAt=srsCardStatus(item,c).due;persist();startDueTurn();`);
await finishScreen(true);
assert.equal(r('queuedRecallErrors().length'),1);
reload(t+11*60000);
assert(r("srsCandidateDue().some(e=>e.id==='你好')"));
assert(!r("srsDueDailyState().core.some(e=>e.id==='你好')"));
assert.equal(r("splitRecallCandidates(srsCandidateDue()).screenable.filter(e=>e.id==='你好').length"),0);
assert.equal(r('availableRecallRepairBatch(queuedRecallErrors(),{freshCount:0}).length'),1);
console.log('Failed skill after its 10-minute due time stays in the repair queue, not screening.');
// A single radical cannot form a meaningful matching board. Do not strand
// it forever or manufacture filler; expose an explicit next-day recheck of
// its failed skill once all other screening opportunities are exhausted.
install();seed(3,true,30*day);
r(`var only=srsEligibleEntries().find(e=>e.card.radical&&smartDueRuntime().engine.available({...e.card,senseId:e.id}).includes('meaning-to-glyph'));
 srsRecordItem(only.item,'face',[Date.now()-20*864e5,'radical-due',3,'game'],only.item.nextReviewAt);only.item.nextReviewAt=srsCardStatus(only.item,only.card).due;persist();startDueTurn();`);
const lone=(await finishScreen(true))[0];
assert.equal(lone.skill,'face');assert.equal(r('queuedRecallErrors().length'),1);
reload(t+11*60000);assert(!r('startSingleRadicalRetry()'),'no same-day automatic or explicit recheck');
reload(t+day);assert(r('startSingleRadicalRetry()'),'next-day dedicated recheck is available');
assert.equal(r('smartDueDraft.turn.items[0].id'),lone.id);
assert.equal(r('smartDueDraft.turn.items[0].question.modality'),'meaning-to-glyph');
await finishScreen();assert.equal(r('queuedRecallErrors().length'),0);
assert(!r('startSingleRadicalRetry()'),'resolved radical does not reappear');
console.log('Lone radical: waits today, explicit next-day actual-skill recheck, successful answer clears queue.');

// Unified count across 60 core + 45 supplemental due cards. The header,
// dashboard and both selectors use the same daily admission pool.
install();seed(15,false,30*day);
r(`var now=Date.now(),fixture=srsEligibleEntries().filter(e=>srsSupplementalQuestion(e.card,'reading'));
 var core=srsEligibleEntries().filter(e=>!fixture.some(f=>f.id===e.id)).slice(0,60);
 for(const e of core){e.item.nextReviewAt=now-864e5;for(const k of SRS_SUPPLEMENTAL)if(srsSupplementalQuestion(e.card,k))srsRecordItem(e.item,k,[now,'audit-'+k,3,'reading-choice'],now-864e5)}
 for(const e of fixture)srsRecordItem(e.item,'reading',[now-20*864e5,'audit-reading',3,'reading-choice'],now+30*864e5);
 var work=srsDueDailyState(now);`);
assert(r('fixture.length>=40'));
assert.equal(r('work.cards.length'),60);
assert.equal(r('work.core.length+work.supplemental.length'),60);
assert.equal(r('work.deferred'),r('fixture.length'));
assert.equal(r('dueReviewCards().length'),60);
r("renderReview('due')");
assert.match(app.elements.get('#reviewdrawerpage').innerHTML,/<strong>60<\/strong> thẻ có thể ôn hôm nay/);
assert.match(r('dailyRewards()'),/Đến hẹn ôn<\/dt><dd>60<\/dd>/);
// When there are only supplemental lanes, both surfaces see the same count.
r('for(const e of core)e.item.nextReviewAt=now+30*864e5');
const n=r('srsDueDailyState().supplemental.length');
assert(n>=40);assert.equal(r('dueReviewCards().length'),n);
assert.match(r('dailyRewards()'),new RegExp('Đến hẹn ôn</dt><dd>'+n+'</dd>'));
r("renderReview('due')");
assert.match(app.elements.get('#reviewdrawerpage').innerHTML,new RegExp('<strong>'+n+'</strong> thẻ có thể ôn hôm nay'));
// Answer one real supplemental question while another core lane is due;
// reloading must not offer any remaining ordinary skill on that card today.
r(`var entry=fixture[0],id=entry.id,card=entry.card;entry.item.nextReviewAt=now-864e5;
 var q=srsSupplementalQuestion(card,'reading');var target={id,skill:'reading',variant:0,question:q,token:'extra-'+now+'-audit'};
 var outcome=srsSupplementalRecord(target,q.answer,now);`);
assert(r('outcome.correct'));assert(r('srsCandidateDue().some(e=>e.id===id)'));
const extraId=r('id');reload();
assert(!r('srsDueDailyState().cards.some(c=>cardId(c)==='+JSON.stringify(extraId)+')'));
console.log('One combined 60-card cap, matching drawer/dashboard including supplemental-only, reload-safe cross-skill cooldown.');
