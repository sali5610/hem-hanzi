// Real staging catalogue and actual screening commit: wrong-only queue across
// separate screens, with unsupported items never silently auto-included.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const runtime=app=>{const ctx=app.run('this');ctx.smartReviewRuntime={engine:recallEngine,review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol(),localCommit:{
 readSnapshot:()=>Object.fromEntries(keys.map(k=>[k,ctx.gameStorage.getItem(k)])),
 commit:async d=>{for(const k of keys)if(d.after[k]!==null)app.storage.set(k,d.after[k]);return {status:'applied'}}
 }};ctx.location.reload=()=>{};return ctx.smartReviewRuntime.review;};
let app=makeApp(undefined,'#review/due',null,{adaptive:true});
let r=app.run;
const code=fs.readFileSync('staging-public/cloud-save.js','utf8');
const a=code.indexOf('  if(!Object.keys(book).length){'),b=code.indexOf("  if(new URLSearchParams(location.search).get('fixture')",a);
assert(a>=0&&b>a);r('gameStorage.runAction=fn=>fn()');r(code.slice(a,b));
let review=runtime(app);
assert(r('splitRecallCandidates(srsCandidateDue()).unsupported.length===0'),'all staging cards can be screened');
// Mix both types explicitly now that the first twelve all have meaning questions.
r("var due=srsCandidateDue();startSmartDuePreview([...due.filter(e=>e.card.radical).slice(0,3),...due.filter(e=>e.rows.some(row=>row.skill==='meaning')).slice(0,9)].map(e=>e.card))");
assert.equal(r('smartDueDraft.turn.items.length'),12);
assert(r('smartDueDraft.turn.items.every(i=>!!i.question)'),'no untested items in screen');
const failed=[],passed=[];
async function screen(select){
 let turn=r('smartDueDraft.turn');
 while(review.current(turn)){
  const {id,question:q}=review.current(turn),wrong=select(id,q);
  turn=review.advance(turn,q.questionId,{type:'show-options'});
  if(wrong){
   if(q.modality==='glyph-to-meaning'){
    const option=q.options.find(o=>!q.answer.includes(o.label.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ')));
    assert(option,'actual incorrect answer available');
    turn=review.advance(turn,q.questionId,{type:'submit',ids:[option.id]});
   }else turn=review.advance(turn,q.questionId,{type:'skip'});
   failed.push(id);
  }
  else{
   const norm=s=>q.normalize==='glyph'?s.normalize('NFC').trim():q.normalize==='pinyin'?s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):s.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
   const options=q.options.slice(),ids=q.answer.map(ans=>options.splice(options.findIndex(o=>norm(o.label)===ans),1)[0].id);
   turn=review.advance(turn,q.questionId,{type:'submit',ids});passed.push(id);
  }
  turn=review.advance(turn,q.questionId,{type:'rate',remembered:!wrong});
 }
 r('smartDueDraft.turn='+JSON.stringify(turn));
 assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true);
 assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));
 app=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true});r=app.run;review=runtime(app);
}
await screen((id,q)=>id.startsWith('radical-')?!failed.some(x=>x.startsWith('radical-')):q.modality==='glyph-to-meaning'&&!failed.some(x=>!x.startsWith('radical-')));
assert.equal(failed.length,2,'one skipped radical and one genuinely incorrect meaning answer');
assert.equal(r('currentDueTurn()'),undefined);
assert.equal(r('queuedRecallErrors().length'),2);
assert.equal(r('queuedRecallBatch().length'),0);
assert.equal(r('queuedRecallBatch(queuedRecallErrors(),2).length'),0);
assert.equal(r('startQueuedRecallGame()'),false);
r("renderReview('due')");
const waitingHTML=r("$('#reviewdrawerpage').innerHTML");
assert(waitingHTML.includes('Kiểm tra 12 thẻ'));
assert(waitingHTML.includes('1/6')&&waitingHTML.includes('Chờ gom thêm'));
assert(!waitingHTML.includes('Ôn bằng game')&&!waitingHTML.includes('id="start-recall-errors"'));
assert.equal((waitingHTML.match(/class="due-review-action primary"/g)||[]).length,1);
assert(waitingHTML.includes('2 thẻ đang chờ'),'total forgotten cards increases even when largest group stays 1/6');
assert(waitingHTML.includes('Nhận mặt bộ thủ · <strong>1 thẻ')&&waitingHTML.includes('Nhớ nghĩa chữ/từ · <strong>1 thẻ'));
assert(!waitingHTML.split('due-task-repair')[1].split('</section>')[0].includes('chưa có câu kiểm tra phù hợp'));
assert(!waitingHTML.includes('start-unsupported-due'));
assert(r('splitRecallCandidates(srsCappedCandidates(srsCandidateDue(),Date.now())).freshCount>0'));

// Fork the actual persisted queue, add a second compatible error, then
// make only the queued cards due again. A due retest no longer hides a
// 2-card repair option when no fresh screening candidates remain.
const firstStorage=new Map(app.storage),firstFailed=failed.slice(),firstPassed=passed.slice();
r('startSmartDuePreview(srsCandidateDue().filter(e=>e.card.radical).slice(0,1).map(e=>e.card))');
await screen(id=>id.startsWith('radical-')&&failed.filter(x=>x.startsWith('radical-')).length===1);
assert.equal(r('queuedRecallErrors().length'),3);
assert.equal(r('queuedRecallBatch().length'),0);
assert.equal(r('availableRecallRepairBatch(queuedRecallErrors(),{freshCount:1}).length'),0);
r('var later=Date.now()+86400000; Date.now=()=>later; var allErrors=queuedRecallErrors(); var errorIds=new Set(allErrors.map(e=>e.id)); var retests=splitRecallCandidates(srsCandidateDue().filter(e=>errorIds.has(e.id)))');
assert.equal(r('retests.freshCount'),0);
assert(r('retests.screenable.length>0'),'a queued card is due for rechecking');
assert.equal(r('availableRecallRepairBatch(allErrors,retests).length'),2,'due retests cannot hide the compatible remainder');
const remainingHTML=r('dueReviewOverviewHTML({dueCount:3,count:retests.screenable.length,turn:null,split:retests,errors:allErrors,practiceBatch:availableRecallRepairBatch(allErrors,retests),batch:[]})');
assert(remainingHTML.includes('Luyện 2 thẻ quên')&&remainingHTML.includes('3 thẻ đang chờ'));
assert(r('startQueuedRecallGame(2)'));
assert.equal(r('playSession.context.reviewIds.length'),2);
assert.equal(r('tiles.length'),4);
assert.equal(r('queuedRecallErrors().length'),1,'repair claims only its compatible errors');
app=makeApp(firstStorage,'#review/due',null,{adaptive:true});r=app.run;review=runtime(app);
failed.splice(0,failed.length,...firstFailed);passed.splice(0,passed.length,...firstPassed);

// Finish more real screens with only compatible radical face errors until >=6.
for(let i=0;i<6&&r('queuedRecallBatch().length')<6;i++){
 r('startDueTurn()');
 if(!r('!!smartDueDraft'))break;
 assert(r('smartDueDraft.turn.items.every(i=>!!i.question)'));
 await screen(id=>id.startsWith('radical-'));
}
const queued=JSON.parse(r('JSON.stringify(queuedRecallErrors().map(e=>e.id))'));
assert(queued.length>=6,JSON.stringify({queued,failed,passed}));
assert(queued.every(id=>failed.includes(id)&&!passed.includes(id)));
const chosen=JSON.parse(r('JSON.stringify(queuedRecallBatch().map(e=>e.id))'));
assert(chosen.length>=6&&chosen.length<=12);
r("renderReview('due')");
const readyHTML=r("$('#reviewdrawerpage').innerHTML");
assert(readyHTML.includes('Luyện '+chosen.length+' thẻ quên'));
assert(readyHTML.indexOf('due-task-repair')<readyHTML.indexOf('due-task-check'));
assert.equal((readyHTML.match(/class="due-review-action primary"/g)||[]).length,1);

assert(r('startQueuedRecallGame()'));
const gameId=r('playSession.id');
assert.equal(r('playSession.activities.length'),1);
assert.equal(r('playSession.activities[0].key'),'radicals');
assert.equal(r('tiles.length'),chosen.length*2);
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.context.reviewIds)')).sort(),chosen.sort());
assert.equal(r('queuedRecallErrors().length'),queued.length-chosen.length,'claimed source IDs cannot repeat');
const checkpoint=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true});runtime(checkpoint);
assert.equal(checkpoint.run('currentDueTurn().id'),gameId,'combined game resumes after reload despite FSRS relearning deadlines');
assert.equal(checkpoint.run('currentDueTurn().context.reviewIds.length'),chosen.length);
assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>checkpoint.storage.get(k)).map(k=>[k,JSON.parse(checkpoint.storage.get(k))]))));
console.log('Actual staging screens: 12 real questions, two different observed errors wait separately, '+chosen.length+' wrong-only cards form one game; reload and validator passed');

// FSRS summary distinguishes observed failures, unsupported and stale revisions.
const summaryDecision={observations:[{modality:'meaning-to-glyph',outcome:'incorrect',selfRating:false,cardId:'好'},{modality:'meaning-to-glyph',outcome:'correct',selfRating:true,support:'hint',cardId:'你'}],pass:[],remediate:[{id:'invalid',reason:'unsupported'}],remediationIds:['invalid'],defer:['part-么']};
const summary=r('recallSummary('+JSON.stringify(summaryDecision)+',{workload:2})');
assert(summary.includes('1 thẻ chưa nhớ')&&summary.includes('1 thẻ chưa có câu kiểm tra')&&summary.includes('1 thẻ đã đổi lịch'));

// A forgotten whole word must be reconstructed, even when all of its
// constituent radicals/characters are already owned. The original receipt
// still owns only the failed skill.
app=makeApp(undefined,'#review/due',null,{adaptive:true});r=app.run;review=runtime(app);
r('gameStorage.runAction=fn=>fn()');r(code.slice(a,b));
r(`var forgottenWord=reviewCardFor('你好'),wordItem=book[cardId(forgottenWord)];
 delete wordItem.memorySrs;wordItem.memoryLegacyDue=wordItem.nextReviewAt=Date.now()+30*864e5;
 srsRecordItem(wordItem,'meaning',[Date.now()-14*864e5,'repair-chain-meaning',3,'game'],wordItem.nextReviewAt);
 persist();startSmartDuePreview([forgottenWord]);`);
assert.equal(r("smartDueDraft.turn.items[0].question.modality"),'glyph-to-meaning');
await screen(()=>true);
assert.equal(r('queuedRecallErrors().length'),1);
assert.equal(r('availableRecallRepairBatch(queuedRecallErrors(),{freshCount:1}).length'),0);
assert.equal(r('availableRecallRepairBatch(queuedRecallErrors(),{freshCount:0}).length'),1,'a remaining word can be reconstructed without filler');
assert(r('startQueuedRecallGame(1)'));
const repairId=r('playSession.id');
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.context.skillTargets)')),[{id:'你好',skills:['meaning']}]);
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.activities.map(a=>a.key))')),['radicals','assembly','characters','words']);
assert.deepEqual(JSON.parse(r("JSON.stringify(playSession.activities.find(a=>a.key==='assembly').pool.map(c=>c.h).sort())")),['你','好']);
assert.deepEqual(JSON.parse(r("JSON.stringify(playSession.activities.find(a=>a.key==='words').pool.map(c=>c.h))")),['你好']);
assert(r("playSession.activities.find(a=>a.key==='radicals').pool.every(c=>book[cardId(c)]?.seen>0)"));
assert(r('duePracticeCount(playSession)<=DUE_WORK_LIMIT&&playSession.activities.every(a=>a.plan.every(p=>p.indices.length<=12))'));
assert(!r("groupAvailable(playSession,'words',0)"),'word construction stays locked until prerequisites complete');
const initialMemory=JSON.parse(r("JSON.stringify(Object.fromEntries(playSession.activities[0].pool.map(c=>[cardId(c),book[cardId(c)].memorySrs||null])))"));
let chainPages=0,resumedAfterGrade=false;
while(r("currentView==='play'")){
 const key=r('activeActivity().key');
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
 if(key==='radicals')for(const [id,history] of Object.entries(initialMemory)){
  assert.deepEqual(JSON.parse(r('JSON.stringify(book['+JSON.stringify(id)+'].memorySrs||null)')),history,'correct owned radical practice does not advance FSRS');
 }
 if(key==='characters'&&!resumedAfterGrade&&r("!!playSession.skillAnswers[srsAnswerKey('你好','meaning')]")){
  // The target skill is answered before the final word build. Reload here,
  // not just before the first board, to catch premature chain retirement.
  app=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true});r=app.run;review=runtime(app);
  assert.equal(r('currentDueTurn().id'),repairId);
  r('go(sessionLink(currentDueTurn()))');
  assert.equal(r('activeActivity().key'),'words');
  resumedAfterGrade=true;
 }else r("if(mode===4||mode===3)$('#continue-round').click();else{$('#show-results').onclick();$('#nextstage').onclick();}");
 if(++chainPages>30)throw Error('Full repair chain did not finish');
}
assert(resumedAfterGrade,'reload was exercised after grading the target');
assert(r("getSession("+JSON.stringify(repairId)+").finished&&!getSession("+JSON.stringify(repairId)+").reviewClosed"));
assert.equal(r('queuedRecallErrors().length'),0);
assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));

// A long compound must build the existing shorter prerequisite first;
// a single character has no made-up word stage. Bound the *full* workload.
r(`var longWord=reviewCardFor('大学生-11')||hskCards.find(c=>c.h==='大学生');
 var repairEntry=(card,skill)=>({id:cardId(card),card,rows:[{skill}],skill,at:0});
 var longRepair=srsCandidatePlan([repairEntry(longWord,'composition')],12,true);
 var charRepair=srsCandidatePlan([repairEntry(reviewCardFor('好'),'meaning')],12,true);
 var allWordErrors=uniqueCards(hskCards.filter(c=>!c.radical&&!c.support&&c.h.length>1)).slice(0,12).map(c=>repairEntry(c,'composition'));
 var boundedRepair=queuedRecallBatch(allWordErrors);
 var boundedPlan=makeAdaptiveDueSession(boundedRepair,true);`);
assert.deepEqual(JSON.parse(r("JSON.stringify(longRepair.activities.find(a=>a.key==='words').pool.map(c=>c.h))")),['大学','大学生']);
assert(r("charRepair.activities.some(a=>a.key==='radicals')&&charRepair.activities.some(a=>a.key==='assembly')&&!charRepair.activities.some(a=>a.key==='words')"));
assert(r("boundedRepair.length>0&&boundedRepair.length<=12&&(boundedRepair.length===1||duePracticeCount(boundedPlan)<=DUE_WORK_LIMIT)"));
assert(r("srsCandidatePlan([repairEntry(reviewCardFor('你好'),'composition')]).activities.every(a=>a.key==='words')"),'normal due plan is still skill-specific');
console.log('Forgotten whole-word chain: actual receipt, owned radicals, assembly, character recognition, word build, post-grade reload, workload and portable validation passed');

// The originally reported composition-only error also begins at Game 1,
 // not at the word board. Use a real new screening receipt.
r(`var secondWord=reviewCardFor('学生'),secondItem=book[cardId(secondWord)];
 delete secondItem.memorySrs;secondItem.memoryLegacyDue=secondItem.nextReviewAt=Date.now()+30*864e5;
 srsRecordItem(secondItem,'composition',[Date.now()-14*864e5,'repair-chain-composition',3,'game'],secondItem.nextReviewAt);
 persist();startSmartDuePreview([secondWord]);`);
assert(r("smartDueDraft.turn.items[0].question.ordered"));
await screen(()=>true);
assert.equal(r('queuedRecallErrors()[0].skill'),'composition');
assert(r('startQueuedRecallGame(1)'));
assert.equal(r('activeActivity().key'),'radicals');
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.activities.map(a=>a.key))')),['radicals','assembly','characters','words']);
console.log('Actual composition failure starts from radical practice, not just word building');
