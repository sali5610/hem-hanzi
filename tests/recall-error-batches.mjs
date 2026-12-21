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
assert(r('splitRecallCandidates(srsCandidateDue()).unsupported.length>=8'),'real staging fixture includes unsupported cards');
r('startDueTurn()');
assert.equal(r('smartDueDraft.turn.items.length'),12);
assert(r('smartDueDraft.turn.items.every(i=>!!i.question)'),'no untested items in screen');
const failed=[],passed=[];
async function screen(select){
 let turn=r('smartDueDraft.turn');
 while(review.current(turn)){
  const {id,question:q}=review.current(turn),wrong=select(id,q);
  turn=review.advance(turn,q.questionId,{type:'show-options'});
  if(wrong){turn=review.advance(turn,q.questionId,{type:'skip'});failed.push(id);}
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
await screen(id=>id.startsWith('radical-')&&failed.length===0);
assert.equal(failed.length,1);
assert.equal(r('currentDueTurn()'),undefined);
assert.equal(r('queuedRecallErrors().length'),1);
assert.equal(r('queuedRecallBatch().length'),0);
assert.equal(r('queuedRecallBatch(queuedRecallErrors(),2).length'),0);
assert.equal(r('startQueuedRecallGame()'),false);
r("renderReview('due')");
const waitingHTML=r("$('#reviewdrawerpage').innerHTML");
assert(waitingHTML.includes('Kiểm tra 12 thẻ'));
assert(waitingHTML.includes('1/6')&&waitingHTML.includes('Chờ gom thêm'));
assert(waitingHTML.includes('Ôn bằng game')&&!waitingHTML.includes('id="start-recall-errors"'));
assert.equal((waitingHTML.match(/class="due-review-action primary"/g)||[]).length,1);
assert(!waitingHTML.includes('chưa có câu kiểm tra phù hợp'));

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
console.log('Actual staging screens: 12 real questions, one mistake waits, '+chosen.length+' wrong-only cards form one game; reload and validator passed');

// FSRS summary distinguishes observed failures, unsupported and stale revisions.
const summaryDecision={observations:[{modality:'meaning-to-glyph',outcome:'incorrect',selfRating:false,cardId:'好'},{modality:'meaning-to-glyph',outcome:'correct',selfRating:true,support:'hint',cardId:'你'}],pass:[],remediate:[{id:'invalid',reason:'unsupported'}],remediationIds:['invalid'],defer:['part-么']};
const summary=r('recallSummary('+JSON.stringify(summaryDecision)+',{workload:2})');
assert(summary.includes('1 thẻ chưa nhớ')&&summary.includes('1 thẻ chưa có câu kiểm tra')&&summary.includes('1 thẻ đã đổi lịch'));
