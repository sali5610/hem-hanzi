// FSRS due screening end to end: pick cards within the due workload budget, answer every question,
// then the remediation turn must be buildable and the commit must stage (no "Không lưu được").
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';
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

 assert(r('smartDueDraft.cards.size<=REVIEW_BOARD_LIMIT&&duePracticeCount({context:{adaptiveSrs:1},activities:srsCandidatePlan([...smartDueDraft.cards.keys()].map(id=>{const card=reviewCardFor(id);return {id,card,rows:srsRepairRows(card,srsCardStatus(book[id],card,Date.now()).rows.filter(r=>srsCardStatus(book[id],card,Date.now()).dueSkills.includes(r.skill)))}})).activities})<=DUE_WORK_LIMIT'),'screening fits one due group');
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

// Targeted remediation: use the real bank, FSRS planner, grade protocol and
// persisted app snapshots. A passed constituent must not reappear as a game
// prerequisite for a failed compound; an actual assembly repair stays separate.
for(const scenario of ['all-correct','mixed','repair','unsupported','hint','singleton-recognition']){
 const app=makeApp(undefined,'#review/due',null,{adaptive:true}),r=app.run,ctx=r('this');
 const specs=scenario==='mixed'?[['好','meaning'],['你好','composition']]:
              scenario==='repair'||scenario==='singleton-recognition'?[['好','meaning']]:
              scenario==='unsupported'?[['你好','face']]:
              scenario==='hint'?[['好','assembly']]:[['好','meaning'],['你好','composition']];
 r(`var now=Date.now(),day=864e5;
  for(const c of [...hskCards,...lessonRadicalCards.values()])book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+30*day};
  for(let n=1;n<=15;n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
  var specs=${JSON.stringify(specs)};
  for(const [id,skill] of specs){const c=reviewCardFor(id),item=book[id];for(const k of srsCardSkills(c))srsRecordItem(item,k,[k===skill?now-20*day:now,'targeted-'+k,3,'game'],item.nextReviewAt);item.nextReviewAt=srsCardStatus(item,c,now).due;}
  if(${scenario==='repair'})book['好'].assemblyRetry=true;
  persist();navPersist();location.reload=()=>{};`);
 const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
 let committed,route;
 ctx.location.reload=()=>{};
 ctx.history.replaceState=(_s,_t,url)=>{route=url;};
 ctx.smartReviewRuntime={review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol(),engine:recallEngine,
  localCommit:{readSnapshot:()=>Object.fromEntries(keys.map(k=>[k,ctx.gameStorage.getItem(k)])),
   commit:async d=>{committed=d;return {status:'applied'}}}};
 // Unsupported word-face checks use the adaptive fallback; include a second
 // supported target so the mixed screening genuinely has a fallback item.
 if(scenario==='unsupported')r(`specs.push(['好','meaning']);const c=reviewCardFor('好'),item=book['好'];for(const k of srsCardSkills(c))srsRecordItem(item,k,[k==='meaning'?now-20*day:now,'targeted-'+k,3,'game'],item.nextReviewAt);item.nextReviewAt=srsCardStatus(item,c,now).due;persist();`);
 assert(r('startSmartDuePreview(specs.map(([id])=>reviewCardFor(id)))'));
 const id=r('smartDueDraft.turn.sessionId');
 const review=ctx.smartReviewRuntime.review;
 let turn=r('smartDueDraft.turn');
 while(review.current(turn)){
  const entry=review.current(turn),q=entry.question;
  turn=review.advance(turn,q.questionId,{type:'show-options'});
  if(scenario==='hint'){
   assert(q.hint,'structure question has a hint');
   turn=review.advance(turn,q.questionId,{type:'hint'});
  }
  const norm=s=>q.normalize==='glyph'?s.normalize('NFC').trim():q.normalize==='pinyin'?s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,''):s.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
  const remaining=q.options.slice(),ids=q.answer.map(answer=>remaining.splice(remaining.findIndex(o=>norm(o.label)===answer),1)[0].id);
  if(scenario==='mixed'&&entry.id==='你好'||scenario==='singleton-recognition')ids[0]=remaining[0].id;
  turn=review.advance(turn,q.questionId,{type:'submit',ids});
  turn=review.advance(turn,q.questionId,{type:'rate',remembered:true});
 }
 r('smartDueDraft.turn='+JSON.stringify(turn));
 assert.equal(await r('commitSmartDuePreview(smartDueDraft)'),true,scenario+' commits');
 const afterBook=JSON.parse(committed.after[keys[0]]),afterNav=JSON.parse(committed.after[keys[3]]),session=afterNav.sessions[id];
 assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>committed.after[k]!==null).map(k=>[k,JSON.parse(committed.after[k])]))),scenario+' server accepts receipt and adaptive plan');
 const pages=session.activities.flatMap(a=>a.plan?.flatMap(p=>p.indices.map(i=>[a.pool[i].senseId||a.pool[i].h,p.skill]))||[]);
 const expected=scenario==='mixed'?[['你好','composition']]:scenario==='repair'||scenario==='hint'?[['好','assembly']]:scenario==='unsupported'?[['你好','face']]:scenario==='singleton-recognition'?[['好','meaning']]:[];
 assert.deepEqual(pages,expected,scenario+' only the failed or unresolved skill; no learned constituent boards');
 assert.equal(session.finished,scenario==='all-correct'||scenario==='singleton-recognition');
 if(scenario==='all-correct'){
  assert.equal(route,'#review/due');assert.equal(session.screenReceipt.pass.length,2);
 }else if(scenario==='mixed'){
  assert.equal(route,'#play/'+id);assert.equal(session.screenReceipt.pass[0],'好');
 }else if(scenario==='repair'){
  assert.equal(route,'#review/due','correct recognition does not launch another game automatically');
  assert.equal(afterBook['好'].assemblyRetry,true,'actual repair still pending');
  assert.equal(afterBook['好'].memorySrs.meaning.events.at(-1)[2],3,'independent recognition is not a lapse');
 }
 // Real serialized reload: the failed skill was just rated Again, so FSRS
 // can schedule it in the future. The immediate repair remains resumable.
 const storage=new Map(app.storage);
 for(const key of keys)storage.set(key,committed.after[key]);
 const restored=makeApp(storage,'#review/due',null,{adaptive:true}),rr=restored.run;
 if(scenario==='singleton-recognition'){
  assert.equal(route,'#review/due','do not open a trivial one-pair board');
  assert.equal(session.context.recallDeferredRecognition,true);
  assert(session.reviewClosed&&Object.values(session.boards).every(b=>b.reviewSkipped),'explicitly skipped game, not a grade');
  assert.equal(rr('currentDueTurn()'),undefined,'deferred recognition does not block the next screening');
  assert.equal(afterBook['好'].memorySrs.meaning.events.at(-1)[2],1,'lapse is retained');
  rr('Date.now=()=>'+(Date.now()+864e5));
  assert(rr("srsCandidateDue().some(e=>e.id==='好'&&e.rows.some(row=>row.skill==='meaning'))"),'deferred skill returns at its actual next appointment');
 }else if(scenario==='all-correct')assert.equal(rr('currentDueTurn()'),undefined);
 else{
  assert.equal(rr('currentDueTurn()?.id'),id,scenario+' keeps immediate repair after reload');
  assert.equal(rr('JSON.stringify(currentDueTurn().context.skillTargets)'),JSON.stringify(expected.map(([id,skill])=>({id,skills:[skill]}))));
  assert.equal(rr('duePracticeCount(currentDueTurn())'),1,'count actual planned skill tasks, not dual formats');
  // Start the real game. A restart must retain the saved board position and
  // skill, not fall back to the full legacy path.
  rr('startDueTurn();savePlayState()');
  assert.equal(rr('srsSessionSkill()'),expected[0][1]);
  const snap=makeApp(restored.storage,'#review/due',null,{adaptive:true});
  assert.equal(snap.run('currentDueTurn()?.id'),id);
  assert.equal(snap.run('currentDueTurn().activities.length'),1);
  const play=snap.run;play('startDueTurn()');
  const learnedBefore=play("JSON.stringify(book['好'])");
  if(scenario==='mixed'){
   // A later independent successful review supersedes only this skill.
   const other=makeApp(storage,'#review/due',null,{adaptive:true});
   other.run(`Date.now=()=>${Date.now()+864e5};const item=book['你好'];srsRecordItem(item,'composition',[Date.now(),'external-repair',3,'game'],item.nextReviewAt);srsApplyRewardProjection(item,3,Date.now());persist()`);
   assert.equal(other.run('currentDueTurn()'),undefined,'new independent review closes superseded repair');
   play("for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)))");
  }else if(scenario==='repair'||scenario==='hint'){
   play(`{const used=new Set();assemblySlots=assemblyWords[assemblyIndex].parts.map(h=>{const piece=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(piece.id);return piece.id});checkAssembly();continueAssembly()}`);
  }else play('pick(0);pick(1)');
  snap.flush();play("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
  assert.equal(play('playSession.finished'),true,scenario+' only one game is needed');
  if(scenario==='mixed')assert.equal(play("JSON.stringify(book['好'])"),learnedBefore,'passed constituent not graded by compound repair');
  if(scenario==='repair')assert.equal(play("book['好'].assemblyRetry"),false,'actual independent assembly clears repair');
  const final=makeApp(snap.storage,'#review/due',null,{adaptive:true});
  assert.equal(final.run('currentDueTurn()'),undefined,'finished game is not replayed after restart');
  assert.doesNotThrow(()=>validateTransferData(Object.fromEntries(keys.filter(k=>snap.storage.get(k)).map(k=>[k,JSON.parse(snap.storage.get(k))]))),scenario+' finished adaptive receipt passes server validation');
  if(scenario==='mixed'){
   const navKey=keys[3];
   play(`navigationData.sessions[${JSON.stringify(id)}].updated=Date.now()-2*864e5;navPersist()`);
   const before=Object.fromEntries(keys.filter(k=>snap.storage.get(k)).map(k=>[k,JSON.parse(snap.storage.get(k))]));
   assert(play('compactFinishedSessions()'),'finished adaptive rendering snapshots compact');
   const after=Object.fromEntries(keys.filter(k=>snap.storage.get(k)).map(k=>[k,JSON.parse(snap.storage.get(k))]));
   const compacted=after[navKey].sessions[id];
   assert(compacted.compacted&&Object.values(compacted.boards).every(b=>b.complete&&!b.tiles));
   for(const k of ['activities','screenReceipt','skillAnswers','skillFailures','context','completed'])assert.deepEqual(compacted[k],before[navKey].sessions[id][k],k+' preserved');
   assert.deepEqual(after[keys[0]],before[keys[0]],'every card and FSRS event preserved');
   assert(JSON.stringify(after).length<JSON.stringify(before).length);
   assert.doesNotThrow(()=>validateTransferData(after));
   const merge=vm.runInNewContext(fs.readFileSync('public/save-merge.js','utf8')+'\nmergeSave');
   // Concurrent changes outside the immutable plan require the board merge.
   const other=JSON.parse(JSON.stringify(before));other[navKey].sessions[id].updated++;
   for(const result of [merge({},after,other),merge({},other,after)]){
    assert(result[navKey].sessions[id].compacted,'old client does not restore big tile cache');
    assert.doesNotThrow(()=>validateTransferData(result));
   }
  }

 }
}
console.log('Targeted screening remediation: all pass, mixed compound, independent assembly repair, unsupported, hint and serialized resume');


// A large due drawer shares one candidate scan and keeps the same daily
// selection; the invisible legacy garden must not rebuild hundreds of images.
{
 const app=makeApp(undefined,'#review/due',null,{adaptive:true}),r=app.run;
 r(`var now=Date.now();
 for(const c of hskCards)book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-864e5};
 for(const l of hskLessons){lessonState.done[l.id]={0:true,1:true,2:true};navigationData.coverage[l.id]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(l.id,a.key)]))}
 persist();navPersist();var expectedDue=dueReviewCards(reviewableCards()).length,expectedNext=nextDueCards().length;
 var originalCandidateScan=srsCandidateDue,scans=0;srsCandidateDue=(...args)=>{scans++;return originalCandidateScan(...args)};
 var start=Date.now();renderReview('due');var elapsed=Date.now()-start;
 `);
 assert.equal(r('scans'),1,'one due candidate scan per drawer render');
 assert(r("$('#reviewdrawerpage').innerHTML.includes('Còn '+expectedDue+' từ đến hạn chưa ôn')"));
 assert(r("$('#reviewdrawerpage').innerHTML.includes('· '+expectedNext+' từ ·')"));
 r(`var pile=$('#cardpile');pile.getClientRects=()=>[];pile.innerHTML='unchanged';updateGarden()`);
 assert.equal(r("pile.innerHTML"),'unchanged','hidden legacy image pile not rebuilt');
 console.log('Full HSK1 due drawer: one candidate scan, same group and daily count; hidden image pile skipped; render '+r('elapsed')+' ms in VM');
}

// With acquired prerequisites and twelve single-skill due cards, screen all twelve.
// The obsolete curriculum budget can reject this group although it needs just twelve moves.
{
 const app=makeApp(undefined,'#review/due',null,{adaptive:true}),r=app.run;
 r(`var fixture=hskCards.filter(c=>!c.radical&&c.h.length>1&&!c.support&&!wordPrerequisites(c).length).slice(0,50);
 fixture=uniqueCards(fixture).slice(0,12);
 for(const c of [...hskCards,...lessonRadicalCards.values()])book[cardId(c)]={...c,seen:3,tier:1,nextReviewAt:Date.now()+864e5};
 var candidates=fixture.map(card=>({id:cardId(card),card,rows:[{skill:'composition'}]}));
 var picked=srsBoundedDueCandidates(candidates);`);
 assert.equal(r('picked.length'),12,'actual workload packs twelve due targets');
 assert.equal(r('duePracticeCount({context:{adaptiveSrs:1},activities:srsCandidatePlan(picked).activities})'),12);
 assert(r("srsCandidatePlan(picked).activities.every(a=>a.key==='words')"),'owned parts are pieces, not relearning targets');
 console.log('Twelve compound targets fit a single actual-skill group');
}
