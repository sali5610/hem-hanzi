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
assert(!r('srsDueDailyState().core.some(e=>e.id==='+JSON.stringify(first)+')'),'daily queue defers the other skills');
assert(r('srsDueDailyState().supplemental.some(e=>'+JSON.stringify([...seen])+'.includes(e.id))'),'completed core cards retain independently due supplemental questions');
reload(t+day);
assert(r('srsDueDailyState().core.some(e=>e.id==='+JSON.stringify(first)+')'),'a new calendar day admits the untested skill');
console.log('Four correct screening rounds:',seen.size,'distinct cards, no same-day repeat; untested lane remains due and returns next day.');

// One admitted card, two independent assessments, including after reload.
install();seed(3,false,30*day);
const pinyinId=r(`var example=srsEligibleEntries().find(e=>e.skills.includes('face')&&srsSupplementalQuestion(e.card,'reading'));
 var {card:c,item}=example;item.memoryInitialDue=Date.now()-864e5;
 for(const skill of [...srsCardSkills(c),'context'])srsRecordItem(item,skill,[skill==='face'?Date.now()-20*864e5:Date.now(),'fixture-'+skill,3,'game'],item.nextReviewAt);
 item.nextReviewAt=srsCardStatus(item,c).due;persist();startDueTurn();example.id`);
assert.equal((await finishScreen())[0].id,pinyinId);
assert(r("srsDueDailyState().supplemental.some(e=>e.id==="+JSON.stringify(pinyinId)+"&&e.row.skill==='reading')"));
assert(r('startSupplementalReview()'));
assert.equal(r("savedSupplementalTurn().targets[0].skill"),'reading');
assert.match(app.elements.get('#reviewdrawerpage').innerHTML,/data-recall-option/);
assert.equal(r("Object.keys(srsDailyLedger(Date.now()).ids).length"),1);
console.log('Face → reload → actual pinyin question for the same card; one daily slot.');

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
r("renderReview('due')");
assert(r("$('#reviewdrawerpage').innerHTML.includes('start-recall-errors')"));
assert(!r("$('#reviewdrawerpage').innerHTML.includes('Ôn bằng game')"));
assert(r('startQueuedRecallGame(1)'));
assert(r("playSession.activities.some(a=>a.key==='assembly')"));
assert(r("playSession.context.reviewIds.length===1&&playSession.context.reviewIds[0]==='好'"));
const repairId=r('playSession.id');
reload();assert.equal(r('currentDueTurn().id'),repairId);
r('go(sessionLink(currentDueTurn()))');
let pages=0;
while(r("currentView==='play'")){
 let moves=0;
 while(r('matched<total()')){
  r(`if(mode===4){
   const used=new Set();assemblySlots=assemblyWords[assemblyIndex].parts.map(h=>{
    const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id;
   });checkAssembly();continueAssembly();
  }else if(mode===3){
   for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));
  }else{
   const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j);
  }`);
  app.flush();r("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
  if(++moves>20)throw Error('Full repair board did not finish');
 }
 r("if(mode===4||mode===3)$('#continue-round').click();else{$('#show-results').onclick();$('#nextstage').onclick();}");
 assert(++pages<30);
}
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
r(`var now=Date.now(),fixture=srsEligibleEntries().filter(e=>srsSupplementalQuestion(e.card,'reading')).slice(0,45);
 var core=srsEligibleEntries().filter(e=>!fixture.some(f=>f.id===e.id)).slice(0,60);
 for(const e of core){e.item.nextReviewAt=now-864e5;for(const k of SRS_SUPPLEMENTAL)if(srsSupplementalQuestion(e.card,k))srsRecordItem(e.item,k,[now,'audit-'+k,3,'reading-choice'],now-864e5)}
 for(const e of fixture)srsRecordItem(e.item,'reading',[now-20*864e5,'audit-reading',3,'reading-choice'],now+30*864e5);
 var work=srsDueDailyState(now);`);
assert.equal(r('fixture.length'),45);assert.equal(r('core.length'),60);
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
assert(r('srsDueDailyState().core.some(e=>e.id==='+JSON.stringify(extraId)+')'));
assert(!r("srsDueDailyState().supplemental.some(e=>e.row.skill==='reading'&&e.id==="+JSON.stringify(extraId)+')'));
console.log('One combined 60-card cap, matching drawer/dashboard including supplemental-only, reload-safe cross-skill cooldown.');

// Cross-midnight adaptive game: one card was answered yesterday, another
// today. Updating the shared session cannot move yesterday's answer to today.
// Today's completed target must consume an intake slot even when the stored
// ledger belonged to yesterday (already-started sessions may always finish).
const midnightBefore=new Date(2026,11,26,23,59).getTime(),midnightAfter=midnightBefore+2*60000;
install(undefined,midnightBefore);seed(15,false,-day);
r(`var midnightTargets=srsDueDailyState().core.filter(e=>!e.card.radical).slice(0,2);
 var session=makeAdaptiveDueSession(midnightTargets.map(e=>({...e,rows:[{skill:'meaning'}]})));
 navigationData.sessions[session.id]=session;srsAdmit(session.context.reviewIds);
 var yesterdayId=midnightTargets[0].id,todayId=midnightTargets[1].id;
 srsRecordSessionAnswer(session,yesterdayId,'meaning',true);navPersist();`);
const gameId=r('session.id'),yesterdayId=r('yesterdayId'),todayId=r('todayId');
reload(midnightAfter);
r(`var resumed=navigationData.sessions[${JSON.stringify(gameId)}];
 srsRecordSessionAnswer(resumed,${JSON.stringify(todayId)},'meaning',true);
 resumed.updated=Date.now();persist();navPersist();`);
reload(midnightAfter);
const todayKey=r(`srsIdentity(${JSON.stringify(todayId)},book[${JSON.stringify(todayId)}])`);
const yesterdayKey=r(`srsIdentity(${JSON.stringify(yesterdayId)},book[${JSON.stringify(yesterdayId)}])`);
assert(r(`srsReviewedToday(Date.now(),srsEligibleEntries()).reviewed.has(${JSON.stringify(todayKey)})`));
assert(!r(`srsReviewedToday(Date.now(),srsEligibleEntries()).reviewed.has(${JSON.stringify(yesterdayKey)})`),'yesterday answer must not be moved by today session update');
const newIntake=()=>r('((state)=>state.cards.filter(c=>!state.charged.has(srsIdentity(cardId(c),c))).length)(srsDueDailyState())');
assert.equal(newIntake(),59,'already reviewed today reduces new intake even after midnight');
assert(r(`srsDueDailyState().charged.has(${JSON.stringify(todayKey)})`));
const data=Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]));
const cloud=fs.readFileSync('public/cloud-save.js','utf8');
const validateClient=new Function(cloud.slice(0,cloud.indexOf('\nconst store')).trim()+'\n'+cloud.slice(cloud.indexOf('const TRANSFER_LIMIT='),cloud.indexOf('function transferCurrent('))+'\nreturn validateTransferData;')();
for(const validator of [validateClient,validateTransferData]){
 assert.doesNotThrow(()=>validator(data));
 const broken=JSON.parse(JSON.stringify(data));
 const times=broken[keys[3]].sessions[gameId].skillAnsweredAt,answerKey=JSON.stringify([todayId,'meaning']);
 times[answerKey]=-1;assert.throws(()=>validator(broken),/invalid-transfer/);
 times[answerKey]=midnightAfter;times[JSON.stringify(['invalid-card','meaning'])]=midnightAfter;assert.throws(()=>validator(broken),/invalid-transfer/);
}
// Legacy answers without per-answer timestamps use real FSRS events; no
// inference from unrelated session.updated across a local-day boundary.
r(`var restored=navigationData.sessions[${JSON.stringify(gameId)}];delete restored.skillAnsweredAt;
 srsRecordItem(book[${JSON.stringify(todayId)}],'meaning',[Date.now(),restored.id+':0:0',3,'self-report'],Date.now()-864e5);
 navPersist();persist();`);
reload(midnightAfter);
assert(r(`srsReviewedToday(Date.now(),srsEligibleEntries()).reviewed.has(${JSON.stringify(todayKey)})`));
assert(!r(`srsReviewedToday(Date.now(),srsEligibleEntries()).reviewed.has(${JSON.stringify(yesterdayKey)})`));
assert.equal(newIntake(),59);
console.log('Cross-midnight answer time: yesterday stays yesterday, today consumes one intake slot; legacy event fallback survives reload.');

// Same session, independently saved answers on two devices. Preserve both
// timestamps and the most recent timestamp for a repeated answer, without
// changing the existing forgotten-wins rule.
const mergeSave=new Function(fs.readFileSync('public/save-merge.js','utf8')+'\nreturn mergeSave;')();
const navKey=keys[3],nav=JSON.parse(app.storage.get(navKey)),baseSession=nav.sessions[gameId];
const leftKey=JSON.stringify([yesterdayId,'meaning']),rightKey=JSON.stringify([todayId,'meaning']);
const left={...baseSession,updated:midnightAfter,skillAnswers:{[leftKey]:'forgotten'},skillAnsweredAt:{[leftKey]:midnightBefore}};
const right={...baseSession,updated:midnightAfter+1,skillAnswers:{[leftKey]:'remembered',[rightKey]:'remembered'},skillAnsweredAt:{[leftKey]:midnightAfter,[rightKey]:midnightAfter+1}};
const save=s=>({[navKey]:{...nav,sessions:{[gameId]:s}}});
const merged=mergeSave(save({...baseSession,skillAnswers:{},updated:midnightBefore}),save(left),save(right));
const mergedSession=merged[navKey].sessions[gameId];
assert.equal(mergedSession.skillAnswers[leftKey],'forgotten');
assert.equal(mergedSession.skillAnsweredAt[leftKey],midnightAfter);
assert.equal(mergedSession.skillAnsweredAt[rightKey],midnightAfter+1);
assert.deepEqual(mergeSave(save({...baseSession,skillAnswers:{},updated:midnightBefore}),save(right),save(left))[navKey].sessions[gameId].skillAnsweredAt,mergedSession.skillAnsweredAt);
console.log('Concurrent adaptive answers merge per skill/time; forgotten-wins retained.');

// A partially answered frozen screening survives an independent device
// grading one of its cards. The valid wrong answer is kept for the shared
// repair queue; the new day's answer is the only fresh charge today.
install(undefined,midnightBefore);seed(15,false,30*day);
r(`var screenIds=['好','你好','学生'];
 for(const id of screenIds){const c=reviewCardFor(id),item=book[id];for(const k of srsCardSkills(c))srsRecordItem(item,k,[k==='meaning'?Date.now()-20*864e5:Date.now(),'frozen-'+k,3,'game'],item.nextReviewAt);item.nextReviewAt=srsCardStatus(item,c).due;}
 persist();startSmartDuePreview(screenIds.map(reviewCardFor));`);
const frozen=r('smartDueDraft.turn');
assert.equal(frozen.items.length,3);
function answerFrozen(turn,correct,at){
 const q=review.current(turn).question;
 turn=review.advance(turn,q.questionId,{type:'show-options'},at);
 const norm=s=>q.normalize==='glyph'?s.normalize('NFC').trim():q.normalize==='pinyin'?s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):s.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
 const opts=q.options.slice();
 const ids=q.answer.map(a=>opts.splice(opts.findIndex(o=>norm(o.label)===a),1)[0].id);
 turn=review.advance(turn,q.questionId,correct?{type:'submit',ids}:{type:'skip'},at);
 return review.advance(turn,q.questionId,{type:'rate',remembered:correct},at);
}
const answered=answerFrozen(answerFrozen(frozen,true,midnightBefore),false,midnightBefore);
const saved={raw:'frozen-fixture',payload:JSON.parse(JSON.stringify({turn:answered,selection:[],priority:r('smartDueDraft.priority')}))};
const staleId=frozen.items[0].id,wrongId=frozen.items[1].id,freshId=frozen.items[2].id;
const staleKey=JSON.stringify(staleId);
r(`var stale=book[${staleKey}],revisionBefore=smartReviewRuntime.protocol.gradeRevision(stale);
 srsRecordItem(stale,'reading',[Date.now(),'other-device-reading',3,'reading-choice'],stale.nextReviewAt);persist();`);
assert(r('revisionBefore===smartReviewRuntime.protocol.gradeRevision(stale)'),'legacy revision alone cannot detect this scheduler change');
const remoteBook=r(`JSON.stringify(book[${staleKey}])`);
reload(midnightAfter);
r('this').smartReviewRuntime.checkpoint={read:()=>saved};
assert(r('startSmartDuePreview([])'));
assert.deepEqual(Array.from(r('smartDueDraft.turn.deferred')),[staleId]);
assert.equal(r('smartDueDraft.turn.sessionId'),frozen.sessionId);
assert.equal(r('smartDueDraft.turn.items[1].state.outcome'),'skipped');
assert.equal(r('smartReviewRuntime.review.current(smartDueDraft.turn).id'),freshId);
const final=answerFrozen(r('smartDueDraft.turn'),true,midnightAfter);
r('smartDueDraft.turn='+JSON.stringify(final));
assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true);
reload(midnightAfter);
const receipt=r('navigationData.sessions['+JSON.stringify(frozen.sessionId)+'].screenReceipt');
assert.deepEqual(Array.from(receipt.deferred),[staleId]);
assert.deepEqual(Array.from(receipt.pass),[freshId]);
assert.deepEqual(Array.from(receipt.remediation),[wrongId]);
assert.equal(r(`JSON.stringify(book[${staleKey}])`),remoteBook,'the independent memory update survives');
assert.equal(r('book['+JSON.stringify(wrongId)+'].lastQualifiedAt'),midnightBefore);
assert.equal(r('book['+JSON.stringify(freshId)+'].lastQualifiedAt'),midnightAfter);
assert(!r('srsReviewedToday(Date.now(),srsEligibleEntries()).reviewed.has(srsIdentity('+JSON.stringify(wrongId)+',book['+JSON.stringify(wrongId)+']))'));
assert(r('srsReviewedToday(Date.now(),srsEligibleEntries()).reviewed.has(srsIdentity('+JSON.stringify(freshId)+',book['+JSON.stringify(freshId)+']))'));
assert(r('queuedRecallErrors().some(e=>e.id==='+JSON.stringify(wrongId)+')'));
assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));
// A truncated/closed repair claimant with no actual grade must not hide
// its still-unresolved source. A real skill answer may claim it.
r(`var queued=queuedRecallErrors().find(e=>e.id===${JSON.stringify(wrongId)});
 var repair=makeAdaptiveDueSession([queued],true,true);
 var ref={source:queued.source,id:queued.id,skill:queued.skill};
 repair.context.recallRepairSources=[ref];repair.context.skillTargets=[];
 repair.finished=repair.reviewClosed=true;navigationData.sessions[repair.id]=repair;`);
assert(r('queuedRecallErrors().some(e=>e.id==='+JSON.stringify(wrongId)+')'));
r("repair.skillAnswers={[srsAnswerKey(ref.id,ref.skill)]:'forgotten'}");
assert(!r('queuedRecallErrors().some(e=>e.id==='+JSON.stringify(wrongId)+')'));
console.log('Frozen mixed screen: independent scheduler update deferred; other answers and real answer dates retained, wrong-only queue and orphan claim validated.');

// If all cards change, a receipt-only completion must preserve the book.
install(undefined,midnightBefore);seed(15,false,-day);
r("startSmartDuePreview([reviewCardFor('好')])");
const all=r('smartDueDraft.turn'),allId=all.items[0].id;
const allSaved={raw:'all-deferred',payload:JSON.parse(JSON.stringify({turn:all,selection:[],priority:r('smartDueDraft.priority')}))};
r("book['好'].tier=2;persist()");
reload(midnightAfter);
r('this').smartReviewRuntime.checkpoint={read:()=>allSaved};
assert(r('startSmartDuePreview([])'));
assert.deepEqual(Array.from(r('smartDueDraft.turn.deferred')),[allId]);
const untouched=app.storage.get(keys[0]);
assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true);
assert.equal(app.storage.get(keys[0]),untouched);
reload(midnightAfter);
const allReceipt=r('navigationData.sessions['+JSON.stringify(all.sessionId)+'].screenReceipt');
assert.equal(allReceipt.observations.length,0);
assert.deepEqual(Array.from(allReceipt.deferred),[allId]);
assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));
console.log('Fully superseded screening closes with receipt only; book byte-for-byte unchanged.');
