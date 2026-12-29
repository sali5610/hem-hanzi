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
let fixtureNow=null;
async function screen(select){
 const at=fixtureNow??r('Date.now()');
 let turn=r('smartDueDraft.turn');
 while(review.current(turn)){
  const {id,question:q}=review.current(turn),wrong=select(id,q);
  turn=review.advance(turn,q.questionId,{type:'show-options'},at);
  if(wrong){
   if(q.modality==='glyph-to-meaning'){
    const option=q.options.find(o=>!q.answer.includes(o.label.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ')));
    assert(option,'actual incorrect answer available');
    turn=review.advance(turn,q.questionId,{type:'submit',ids:[option.id]},at);
   }else turn=review.advance(turn,q.questionId,{type:'skip'},at);
   failed.push(id);
  }
  else{
   const norm=s=>q.normalize==='glyph'?s.normalize('NFC').trim():q.normalize==='pinyin'?s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):s.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
   const options=q.options.slice(),ids=q.answer.map(ans=>options.splice(options.findIndex(o=>norm(o.label)===ans),1)[0].id);
   turn=review.advance(turn,q.questionId,{type:'submit',ids},at);passed.push(id);
  }
  turn=review.advance(turn,q.questionId,{type:'rate',remembered:!wrong},at);
 }
 r('smartDueDraft.turn='+JSON.stringify(turn));
 assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true);
 assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));
 app=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true,...(fixtureNow===null?{}:{now:fixtureNow})});r=app.run;review=runtime(app);
}
await screen((id,q)=>id.startsWith('radical-')?!failed.some(x=>x.startsWith('radical-')):q.modality==='glyph-to-meaning'&&!failed.some(x=>!x.startsWith('radical-')));
assert.equal(failed.length,2,'one skipped radical and one genuinely incorrect meaning answer');
assert.equal(r('currentDueTurn()'),undefined);
assert.equal(r('queuedRecallErrors().length'),2);
assert.equal(r('queuedRecallBatch().length'),0);
assert.equal(r('queuedRecallBatch(queuedRecallErrors(),2).length'),2,'different skills no longer prevent grouping');
assert.equal(r('startQueuedRecallGame()'),false);
r("renderReview('due')");
const waitingHTML=r("$('#reviewdrawerpage').innerHTML");
assert(waitingHTML.includes('Kiểm tra 12 thẻ'));
assert(waitingHTML.includes('2/6')&&waitingHTML.includes('Đã gom ')&&waitingHTML.includes('Còn thiếu 4 thẻ'));
assert(!waitingHTML.includes('Ôn bằng game')&&!waitingHTML.includes('id="start-recall-errors"'));
assert.equal((waitingHTML.match(/class="due-review-action primary"/g)||[]).length,1);
assert(waitingHTML.includes('due-task-count">2 thẻ'),'meter counts both actual distinct forgotten cards');
assert(waitingHTML.includes('<strong>1</strong> Nhận mặt bộ thủ')&&waitingHTML.includes('<strong>1</strong> Nhớ nghĩa chữ/từ'));
assert(waitingHTML.includes('due-error-chips')&&waitingHTML.includes('aria-valuenow="2"'));
assert(!waitingHTML.includes('due-repair-stages'),'unready queue does not advertise a game');
assert(!waitingHTML.includes('Tiếp tục kiểm tra để đủ')&&!waitingHTML.includes('Thẻ nhớ không phải chơi lại.'),'replace long explanatory paragraphs with compact summaries');
assert(waitingHTML.includes('Thẻ chưa nhớ sẽ được gom để luyện lại.')&&waitingHTML.includes('Kiểm tra tiếp. Khi hết thẻ mới, có thể luyện nhóm nhỏ hơn.'));
assert(!waitingHTML.split('due-task-repair')[1].split('</section>')[0].includes('chưa có câu kiểm tra phù hợp'));
assert(!waitingHTML.includes('start-unsupported-due'));
assert(r('splitRecallCandidates(srsCappedCandidates(srsCandidateDue(),Date.now())).freshCount>0'));

// Fork the actual persisted queue, add a third mixed error, then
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
assert.equal(r('retests.screenable.length'),0,'queued cards never fall back into ordinary screening');
assert.equal(r('availableRecallRepairBatch(allErrors,retests).length'),3,'due retests cannot hide any mixed remainder');
const remainingHTML=r('dueReviewOverviewHTML({dueCount:3,count:retests.screenable.length,turn:null,split:retests,errors:allErrors,practiceBatch:availableRecallRepairBatch(allErrors,retests),batch:[]})');
assert(remainingHTML.includes('Luyện 3 thẻ quên')&&remainingHTML.includes('due-task-count">3 thẻ'));
assert(remainingHTML.includes('due-repair-stages')&&!remainingHTML.includes('Chờ gom thêm'),'ready remainder does not appear blocked by the six-card meter');
assert(r('startQueuedRecallGame(2)'));
assert.equal(r('playSession.context.reviewIds.length'),3);
assert(r("playSession.context.recallCombinedRepair&&playSession.activities[0].key==='radicals'&&playSession.activities.some(a=>a.key==='characters')"));
assert.equal(r('queuedRecallErrors().length'),0,'one shared session claims all three observed errors');
app=makeApp(firstStorage,'#review/due',null,{adaptive:true});r=app.run;review=runtime(app);
failed.splice(0,failed.length,...firstFailed);passed.splice(0,passed.length,...firstPassed);

// Finish more real screens until six distinct errors across any skills are queued.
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
assert(r("playSession.context.recallCombinedRepair&&playSession.activities.length>1"));
assert.equal(r('playSession.activities[0].key'),'radicals');
assert(r("playSession.activities.every(a=>a.plan.every(p=>p.indices.length<=12))"));
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.context.reviewIds)')).sort(),chosen.sort());
assert.equal(r('queuedRecallErrors().length'),queued.length-chosen.length,'claimed source IDs cannot repeat');
const checkpoint=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true});runtime(checkpoint);
assert.equal(checkpoint.run('currentDueTurn().id'),gameId,'combined game resumes after reload despite FSRS relearning deadlines');
checkpoint.run("renderReview('due')");
const activeHTML=checkpoint.run("$('#reviewdrawerpage').innerHTML");
assert(activeHTML.includes('Tiếp tục lượt ôn')&&!activeHTML.includes('start-recall-errors')&&!activeHTML.includes('due-repair-stages'));

assert.equal(checkpoint.run('currentDueTurn().context.reviewIds.length'),chosen.length);
assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>checkpoint.storage.get(k)).map(k=>[k,JSON.parse(checkpoint.storage.get(k))]))));
console.log('Actual staging screens: 12 real questions, two different observed errors accumulate together, '+chosen.length+' wrong-only cards form one game; reload and validator passed');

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
 var boundedPlan=makeAdaptiveDueSession(boundedRepair,true,true);`);
assert.deepEqual(JSON.parse(r("JSON.stringify(longRepair.activities.find(a=>a.key==='words').pool.map(c=>c.h))")),['大学','大学生']);
assert(r("charRepair.activities.some(a=>a.key==='radicals')&&charRepair.activities.some(a=>a.key==='assembly')&&!charRepair.activities.some(a=>a.key==='words')"));
assert(r("boundedRepair.length===12&&boundedPlan.activities.every(a=>a.plan.every(p=>p.indices.length<=12))"),'twelve accumulated targets share one session even if total practice exceeds 36');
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

// Mixed errors accumulated over real screens, including two skills for one
// word. Assemble a common session instead of repeating the full Game 1–3
// chain once for every failure modality or tiny workload-limited group.
app=makeApp(undefined,'#review/due',null,{adaptive:true});r=app.run;review=runtime(app);
r('gameStorage.runAction=fn=>fn()');r(code.slice(a,b));
const mixedWords=['你好','学生','同学','学校-8','你们','我们'];
r(`var prepareDue=(id,skill,preserve=false)=>{
 const item=book[id];if(!preserve)delete item.memorySrs;
 item.memoryLegacyDue=item.nextReviewAt=Date.now()+30*864e5;
 srsRecordItem(item,skill,[Date.now()-14*864e5,'mix-repair-'+id+'-'+skill,3,'game'],item.nextReviewAt);
 };
 prepareDue('你好','meaning');prepareDue('学生','composition');prepareDue('同学','face');
 prepareDue('学校-8','meaning');prepareDue('你们','composition');prepareDue('我们','face');prepareDue('老师','meaning');
 persist();startSmartDuePreview(['你好','学生','同学','老师'].map(reviewCardFor));`);
await screen(id=>id!=='老师');
assert.equal(r('queuedRecallErrors().length'),3);
assert.equal(r('queuedRecallBatch().length'),0);
r("renderReview('due')");
assert(r("$('#reviewdrawerpage').innerHTML.includes('3/6')"),'the count accumulates across modalities');
// Independent skills for the same card can be assessed on different
// days, but must not create a repeat ordinary screening on the same day.
fixtureNow=r('Date.now()')+864e5;
app=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true,now:fixtureNow});r=app.run;review=runtime(app);
r(`var item=book['你好'];item.memoryLegacyDue=item.nextReviewAt=Date.now()+30*864e5;
 srsRecordItem(item,'composition',[Date.now()-14*864e5,'mix-repair-second-skill',3,'game'],item.nextReviewAt);
 persist();startSmartDuePreview([reviewCardFor('你好')],['meaning-to-glyph']);`);
assert(r("smartDueDraft.turn.items[0].question.ordered"));
await screen(()=>true);
assert.equal(r('queuedRecallErrors().length'),4);
assert.equal(r('queuedRecallCards(queuedRecallErrors()).length'),3,'two skill failures are one forgotten card');
r("startSmartDuePreview(['学校-8','你们','我们'].map(reviewCardFor))");
await screen(()=>true);
assert.equal(r('queuedRecallErrors().length'),7);
assert.equal(r('queuedRecallBatch().length'),6);
r("renderReview('due')");
const mixedHTML=r("$('#reviewdrawerpage').innerHTML");
assert(mixedHTML.includes('Luyện 6 thẻ quên')&&mixedHTML.includes('7 lỗi kỹ năng trên 6 thẻ'));
assert(mixedHTML.includes('due-repair-stages')&&!mixedHTML.includes('Chờ gom thêm'));
const expectedStages=JSON.parse(r('JSON.stringify(srsCandidatePlan(queuedRecallBatch(),REVIEW_BOARD_LIMIT,true,true).activities.reduce((out,a)=>(out[a.group]=(out[a.group]||0)+a.plan.length,out),{}))'));
for(const [i,label] of ['Bộ thủ','Ghép chữ','Ghép từ'].entries()){
 assert(mixedHTML.includes('<strong>'+(i+1)+'</strong><b>'+label+'</b><span>'+expectedStages[i]+' bàn</span>'),'stage preview matches actual planned boards');
}
assert(mixedHTML.indexOf('<b>Bộ thủ</b>')<mixedHTML.indexOf('<b>Ghép chữ</b>')&&mixedHTML.indexOf('<b>Ghép chữ</b>')<mixedHTML.indexOf('<b>Ghép từ</b>'));
assert(r('startQueuedRecallGame()'));
const mixedId=r('playSession.id');
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.context.reviewIds)')).sort(),mixedWords.slice().sort());
assert.equal(r('playSession.context.recallRepairSources.length'),7);
assert.deepEqual(JSON.parse(r("JSON.stringify(playSession.context.skillTargets.find(t=>t.id==='你好').skills.sort())")),['composition','meaning']);
assert.equal(r('queuedRecallErrors().length'),0);
assert(r('duePracticeCount(playSession)>DUE_WORK_LIMIT'),'full common chain must not be cut at 36 total items');
assert(r("playSession.activities.every(a=>a.plan.every(p=>p.indices.length<=12))"));
assert.deepEqual(JSON.parse(r('JSON.stringify(playSession.activities.map(a=>a.key))')),['radicals','assembly','characters','words']);
assert(r("playSession.activities[0].pool.length===new Set(playSession.activities[0].pool.map(cardId)).size"));
assert(r("playSession.activities[0].plan.every((p,i,a)=>p.indices.every(n=>a.filter(q=>q.skill===p.skill).filter(q=>q.indices.includes(n)).length===1))"),'each shared radical is matched once per format in the whole game');
for(const h of ['学','你','们']){
 assert.equal(r("playSession.activities.find(a=>a.key==='assembly').pool.filter(c=>c.h==="+JSON.stringify(h)+").length"),1,'shared equivalent character assembly '+h);
 assert.equal(r("playSession.activities.find(a=>a.key==='characters').pool.filter(c=>c.h==="+JSON.stringify(h)+").length"),1,'shared equivalent character recognition '+h);
}
assert(r("playSession.activities.find(a=>a.key==='words').pool.every(c=>playSession.context.reviewIds.includes(cardId(c)))"),'no passed or unrelated compound is added');
assert(!r("groupAvailable(playSession,'words',0)"));
// Fork the saved mixed session and independently review one of the words.
// Removing that target must not remove the shared 学 needed by other words.
const prunedApp=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true,now:fixtureNow});runtime(prunedApp);
const prunedRun=prunedApp.run;
const sharedStudyId=r("cardId(playSession.activities.find(a=>a.key==='assembly').pool.find(c=>c.h==='学'))");
assert(prunedRun("applyFsrsDueGrade(book['学校-8'],true,'external-review-school',Date.now()+3600000,0,{modality:'glyph-to-meaning',outcome:'correct',selfRating:true})"));
prunedRun("persist();currentDueTurn()");
assert(!prunedRun("currentDueTurn().context.reviewIds.includes('学校-8')"));
assert.equal(prunedRun("currentDueTurn().context.reviewIds.length"),5);
assert(prunedRun("currentDueTurn().activities.some((a,i)=>a.key==='assembly'&&a.plan.some((p,j)=>reviewBoardCards(currentDueTurn(),i,j).some(c=>cardId(c)==="+JSON.stringify(sharedStudyId)+")))"));
assert.equal(prunedRun("queuedRecallErrors().length"),0);
let mixedPages=0,mixedReload=false;
const seenStages=new Set();
while(r("currentView==='play'")){
 seenStages.add(r('activeActivity().key'));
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
  if(!mixedReload&&r("activeActivity().key==='assembly'&&matched<total()")){
   const position=r('boardKey(playSession)'),count=r('matched');
   app=makeApp(new Map(app.storage),'#review/due',null,{adaptive:true,now:fixtureNow});r=app.run;review=runtime(app);
   assert.equal(r('currentDueTurn().id'),mixedId);
   r('go(sessionLink(currentDueTurn()))');
   assert.equal(r('boardKey(playSession)'),position);
   assert.equal(r('matched'),count);
   mixedReload=true;
  }
  if(++moves>20)throw Error('Mixed full repair board did not finish');
 }
 r("if(mode===4||mode===3)$('#continue-round').click();else{$('#show-results').onclick();$('#nextstage').onclick();}");
 if(++mixedPages>40)throw Error('Mixed common game did not finish');
}
assert(mixedReload);
assert.deepEqual([...seenStages],['radicals','assembly','characters','words']);
assert(r("getSession("+JSON.stringify(mixedId)+").finished&&!getSession("+JSON.stringify(mixedId)+").reviewClosed"));
assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>app.storage.get(k)).map(k=>[k,JSON.parse(app.storage.get(k))]))));

// Large queue: oldest anchor, then its strongest shared components; balance
// thirteen targets as 7 + 6, not 12 + 1, with no skill-type partition.
r(`var mixedBacklog=['你好','你们','学生','同学','学校-8','我们','老师','大家','谢谢','不客气','再见','王老师','请问'].map((id,i)=>({id,card:reviewCardFor(id),skill:i%2?'meaning':'composition',at:i}));
 var firstGroup=queuedRecallBatch(mixedBacklog),firstIds=new Set(firstGroup.map(e=>e.id)),secondGroup=queuedRecallBatch(mixedBacklog.filter(e=>!firstIds.has(e.id))); `);
assert.equal(r('firstGroup.length'),7);
assert.equal(r('secondGroup.length'),6);
assert.equal(r('firstGroup[0].id'),'你好');
assert.equal(r('firstGroup[1].id'),'你们','same character and radicals get priority over unrelated error modality');
assert(r('firstGroup.some(e=>e.rows[0].skill==="meaning")&&firstGroup.some(e=>e.rows[0].skill==="composition")'));
console.log('Mixed common game PASS: seven skill errors / six words, shared radicals and equivalent characters once, 12-item boards, full actual gameplay and reload, 13-card backlog balanced 7+6');

// Six radical errors of mixed face/meaning modalities can share both
// formats, without forcing a separate one-card skill game.
r(`var radicalErrors=[...lessonRadicalCards.values()].slice(0,6).map((card,i)=>({id:cardId(card),card,skill:i===5?'meaning':'face',at:i}));
 var radicalPlan=makeAdaptiveDueSession(queuedRecallBatch(radicalErrors),true,true);`);
assert.equal(r('radicalPlan.activities.length'),1);
assert(r("['face','meaning'].every(skill=>radicalPlan.activities[0].plan.filter(p=>p.skill===skill).reduce((n,p)=>n+p.indices.length,0)===6)"));
assert.equal(r('radicalPlan.context.skillTargets.reduce((n,t)=>n+t.skills.length,0)'),6,'extra radical format is practice only');

const radicalPreview=r('dueRepairStagesHTML(queuedRecallBatch(radicalErrors))');
assert(radicalPreview.includes('<strong>1</strong><b>Bộ thủ</b>')&&!radicalPreview.includes('Ghép chữ')&&!radicalPreview.includes('Ghép từ'),'radical-only group shows only its actual stage');
