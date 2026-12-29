import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallEngine} from '../public/active-recall.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {createSmartReview} from '../public/smart-review.js';
import {createCumulativeRecall} from '../public/cumulative-recall.js';
const read=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const cloud=read('cloud-save.js'),nav=read('navigation.js');
const createCheckpoint=new Function(cloud.slice(cloud.indexOf('function createLocalRecallCheckpoint('),cloud.indexOf('function localRecallCheckpoint('))+'\nreturn createLocalRecallCheckpoint;')();
const source=nav.slice(nav.indexOf('// Phase 4.3c'),nav.indexOf('function startDueTurn(groupIds=null)'));
async function runCheckpointTests(createCheckpoint,engine,protocol,review,cumulative,source,assert){
 const data=new Map(),prefix='hanzi-cloudflare-preview-v1:',store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 let epoch='a',enabled=true;
 const make=()=>createCheckpoint({store,scopeKey:k=>prefix+k,identity:()=>({owner:'preview',epoch}),available:()=>enabled,lock:async f=>f()});
 const card={h:'休',p:'xiū',m:'nghỉ',lesson:1},word={h:'妈妈',p:'māma',m:'mẹ',lesson:1};
 const cards=[card,word],book=Object.fromEntries(cards.map(c=>[c.h,{tier:0,nextReviewAt:1,seen:1}]));
 const navigationData={sessions:{}},now=100;
 const records=cards.map(card=>({card,tier:0,dueAt:1,revision:protocol.gradeRevision(book[card.h]),repairRequired:false}));
 const checkpoint=make(),runtime={engine,protocol,review,cumulative,checkpoint};
 const session={id:'challenge-1-2-3-all',context:{type:'challenge',ids:[1,2,3]},groupedCurriculum:true,boards:{},completed:[],activities:[{key:'characters',pool:[card]}],finished:false};
 const env={smartReviewRuntime:runtime,SRS_ACTIVE:false,book,navigationData,cardId:c=>c.senseId||c.h,currentDueTurn:()=>null,dueReviewCards:()=>cards,characterPath:()=>({tasks:[]}),playableAssemblyTask:()=>true,lessonComplete:()=>true,makeSession:()=>session,packedPositions:()=>[{index:0,page:0}],activityBoards:()=>[[card]]};
 const reload=()=>new Function(...Object.keys(env),source+"\nreturn {restoreRecallDraft};")(...Object.values(env));
 let turn=review.begin({sessionId:'due-test',records,now,rng:()=>.37});
 const q=review.current(turn).question;
 let saved=await checkpoint.write('due',null,{turn,selection:[],priority:70});
 assert.ok(saved);assert.equal(reload().restoreRecallDraft('due').turn.items[0].state.stage,'prompt');
 turn=review.advance(turn,q.questionId,{type:'show-options'},110);
 turn=review.advance(turn,q.questionId,{type:'hint'},111);
 saved=await checkpoint.write('due',saved.raw,{turn,selection:[],priority:70});
 const prior=saved.raw,afterHint=reload().restoreRecallDraft('due');
 assert.equal(afterHint.turn.items[0].state.hintUsed,true);
 assert.deepEqual(afterHint.turn.items[0].question.options,q.options);
 turn=review.advance(turn,q.questionId,{type:'submit',ids:[q.options.find(o=>o.label==='休').id]},120);
 saved=await checkpoint.write('due',saved.raw,{turn,selection:[],priority:70});
 assert.equal(await make().write('due',prior,{turn,selection:[],priority:70}),null);
 assert.equal(reload().restoreRecallDraft('due').turn.items[0].state.stage,'reveal');
 turn=review.advance(turn,q.questionId,{type:'rate',remembered:true},130);
 const q2=review.current(turn).question;
 turn=review.advance(turn,q2.questionId,{type:'show-options'},140);
 const tile=q2.options.find(o=>o.label==='妈').id;
 saved=await checkpoint.write('due',saved.raw,{turn,selection:[tile],priority:70});
 const restored=reload().restoreRecallDraft('due');
 assert.deepEqual(restored.selection,[tile]);assert.equal(restored.turn.items[0].state.stage,'done');
 assert.equal(engine.result(q,restored.turn.items[0].state).qualified,false);
 const tampered=JSON.parse(JSON.stringify(turn));tampered.items[0].question.answer=['坏'];
 saved=await checkpoint.write('due',saved.raw,{turn:tampered,selection:[tile],priority:70});
 assert.equal(reload().restoreRecallDraft('due'),null);
 saved=await checkpoint.write('due',saved.raw,{turn,selection:[tile],priority:70});
 book.休.nextReviewAt=2;const partial=reload().restoreRecallDraft('due');
 assert.deepEqual(partial.turn.deferred,['休']);assert.deepEqual(partial.selection,[tile]);assert.equal(review.current(partial.turn).id,'妈妈');book.休.nextReviewAt=1;
 navigationData.sessions['due-test']={};assert.equal(reload().restoreRecallDraft('due'),null);delete navigationData.sessions['due-test'];
 const cum=cumulative.begin({session,boards:[{index:0,page:0,cards:[card]}],studied:()=>true,now,attemptId:'cum-test',rng:()=>.37});
 const cs=await checkpoint.write('cumulative',null,{turn:cum,selection:[],context:session.context});
 assert.ok(cs);assert.equal(reload().restoreRecallDraft('cumulative').turn.sessionId,'cum-test');
 const alternate=engine.makeQuestion(card,{sessionId: cum.sessionId,questionId:'q-0',context:'cumulative',modality:'glyph-to-meaning',rng:()=>.37});
 assert.ok(alternate);
 const changed=JSON.parse(JSON.stringify(cum));changed.items[0].question=alternate;changed.items[0].state=engine.start(alternate);
 const wrongMode=await checkpoint.write('cumulative',cs.raw,{turn:changed,selection:[],context:session.context});
 assert.ok(wrongMode);assert.equal(reload().restoreRecallDraft('cumulative'),null);
 const validAgain=await checkpoint.write('cumulative',wrongMode.raw,{turn:cum,selection:[],context:session.context});
 assert.ok(validAgain);

 assert.equal(reload().restoreRecallDraft('due').turn.sessionId,'due-test');
 epoch='b';assert.equal(make().read('due').payload,null);assert.equal(reload().restoreRecallDraft('due'),null);
 enabled=false;assert.equal(await make().write('due',saved.raw,null),null);
 enabled=true;epoch='a';assert.ok(await checkpoint.write('cumulative',validAgain.raw,null));assert.equal(checkpoint.read('cumulative').payload,null);
 assert.equal(checkpoint.read('due').payload.turn.sessionId,'due-test');
 // A saved prompt must match the current lesson context even when its
 // historical acquisition ID, deadline, tier and grade revision are identical.
 const older={senseId:'part-么',h:'么',p:'me',m:'ghép với 什 để hỏi “cái gì?”',lesson:2};
 const newer={...older,m:'ghép với 怎 để hỏi cách làm: “làm thế nào?”',lesson:6};
 cards.push(older);book['part-么']={tier:0,nextReviewAt:1,seen:1};
 const aliasRecord={card:older,tier:0,dueAt:1,revision:protocol.gradeRevision(book['part-么']),repairRequired:false};
 const aliasTurn=review.begin({sessionId:'alias-due-test',records:[aliasRecord],now,rng:()=>.37});
 const aliasSaved=await checkpoint.write('due',saved.raw,{turn:aliasTurn,selection:[],priority:70});
 assert.ok(aliasSaved);
 assert.equal(reload().restoreRecallDraft('due').turn.items[0].question.prompt,'Chữ cuối của từ hai chữ hỏi “cái gì?”, đọc âm nhẹ me.');
 cards[cards.length-1]=newer;
 assert.equal(reload().restoreRecallDraft('due'),null,'same SRS identity but different exact context');
 cards[cards.length-1]=older;
 assert.equal(reload().restoreRecallDraft('due').turn.sessionId,'alias-due-test');
 return 'checkpoint storage and restore passed';
}
const review=createSmartReview(recallEngine);
console.log(await runCheckpointTests(createCheckpoint,recallEngine,createRecallCommitProtocol(),review,createCumulativeRecall(recallEngine,review),source,assert));

for(const mode of ['applied','slow','failed','stale','retry','uncertain']){
 const button={},timers=new Map(),draft={cards:new Map(),turn:{},priority:70};
 let writes=0,reloads=0,resolve;
 const decision={pass:[1,2],observations:[{outcome:'correct'},{outcome:'correct'}],remediate:[],remediationIds:[],defer:[],sessionId:'two'};
 const host={readSnapshot:()=>({'hanzi-garden-v1':'{}',nav:'{}'}),commit:()=>{
  writes++;
  if(mode==='failed')throw Error('offline');
  if(mode==='retry'&&writes===1)return {status:'retry'};
  if(mode==='uncertain')return {status:'uncertain'};
  return mode==='slow'?new Promise(done=>resolve=done):{status:'applied'};
 }};
 const runtime={accountCommit:host,review:{view:()=>({}),finalize:()=>decision,prepareRemediation:()=>({session:null,workload:0})},
  protocol:{stageDecision:()=>({book:{},navigation:{},session:{finished:true}})}};
 const page={querySelector:()=>button};
 const env={smartDueRuntime:()=>runtime,activeRecallDraft:()=>draft,activeRecallReview:()=>runtime.review,reviewDrawerKey:()=>'due',
  smartDueDraft:draft,smartDueSelection:[],smartDueRecords:()=>[],recallDueCards:()=>[],dueReviewCards:()=>[],makeSession:null,duePracticeCount:null,
  gameStorage:{},SRS_ACTIVE:false,recallCheckpointBusy:false,onRecallView:()=>mode!=='stale',NAV_KEY:'nav',book:{},navigationData:{},
  applyLegacyDueGrade:null,roundToken:'fixture',$:()=>page,herbBackLink:()=>'',
  location:{hash:'#review/due',reload:()=>reloads++},history:{replaceState:(_,__,route)=>assert.equal(route,'#review/due')},
  document:{activeElement:null,createElement:()=>({style:{},setAttribute(){},append(){},addEventListener(){}})},appKeyboardFocus:false,focusForKeyboard:()=>{},
  setTimeout:(fn,ms)=>{timers.set(ms,fn);return ms},clearTimeout:id=>timers.delete(id)};
 new Function(...Object.keys(env),source.slice(source.indexOf('function recallNeedsGame('))+'\nrenderSmartDuePreview();')(...Object.values(env));
 assert.match(page.innerHTML,/Đúng 2\/2/);
 assert.equal(button.textContent,'Hoàn tất lượt ôn');
 const click=button.onclick,pending=click();
 await click();
 assert.equal(writes,mode==='stale'?0:1);
 if(mode==='stale')continue;
 if(mode==='slow'){
  timers.get(15000)();
  assert.equal(button.disabled,false);
  button.onclick();
  resolve({status:'uncertain'});
 }
 await pending;
 if(mode==='retry'){
  assert.equal(reloads,0);assert.equal(button.textContent,'Thử lưu lại');assert.equal(button.disabled,false);
  await button.onclick();assert.equal(writes,2);assert.equal(reloads,1);continue;
 }
 if(mode==='uncertain')assert.equal(reloads,0,'uncertainty must not auto-reload into a network outage');
 if(mode==='applied'){assert.equal(reloads,1);timers.get(3000)();}
 assert.equal(button.disabled,false);
 const before=reloads;
 button.onclick();
 assert.equal(reloads,before+1);
 assert.equal(writes,1);
}
console.log('2/2 finish, stalled save/reload, failure and stale click passed');

// A delayed local checkpoint must leave the old question visible, offer
// manual recovery, and advance exactly once if the original write settles.
{
 const draft={checkpointRaw:'before'},notice={textContent:'',append(b){this.button=b}},timers=new Map();
 let resolve,reloads=0,applied=0;
 const env={smartDueRuntime:()=>({checkpoint:{write:()=>new Promise(r=>resolve=r)}}),$:()=>notice,document:{createElement:()=>({})},location:{reload:()=>reloads++},
  setTimeout:(fn,ms)=>{timers.set(ms,fn);return ms},clearTimeout:id=>timers.delete(id)};
 const run=new Function(...Object.keys(env),source.slice(source.indexOf('let recallCheckpointBusy'),source.indexOf('function restoreRecallDraft'))+';return {saveRecallCheckpoint,busy:()=>recallCheckpointBusy};')(...Object.values(env));
 run.saveRecallCheckpoint('due',draft,{},[],()=>applied++);await Promise.resolve();timers.get(8000)();
 assert.equal(applied,0);assert.equal(reloads,0);assert.equal(run.busy(),true);assert.equal(typeof notice.button.onclick,'function');
 resolve({raw:'after'});await new Promise(r=>setImmediate(r));
 assert.equal(applied,1);assert.equal(draft.checkpointRaw,'after');assert.equal(run.busy(),false);assert.equal(reloads,0);assert.equal(notice.textContent,'');
 console.log('slow checkpoint: no automatic reload; original write advances exactly once');
}

// A lock admission timeout is provably before the CAS callback. Keep the
// exact pending answer and retry it in place, rather than forcing reload.
{
 const draft={checkpointRaw:'before'},notice={textContent:'',append(b){this.button=b}},timers=new Map(),writes=[];
 let applied=0,reloads=0;
 const env={smartDueRuntime:()=>({checkpoint:{write:async(kind,expected,payload)=>{
  writes.push({kind,expected,payload});
  if(writes.length===1)throw Object.assign(Error('receipt-lock-timeout'),{name:'AbortError',lockWait:true});
  return {raw:'after'};
 }}}),$:()=>notice,document:{createElement:()=>({})},location:{reload:()=>reloads++},
 setTimeout:(fn,ms)=>{timers.set(ms,fn);return ms},clearTimeout:id=>timers.delete(id)};
 const run=new Function(...Object.keys(env),source.slice(source.indexOf('let recallCheckpointBusy'),source.indexOf('function restoreRecallDraft'))+';return {saveRecallCheckpoint,busy:()=>recallCheckpointBusy};')(...Object.values(env));
 run.saveRecallCheckpoint('due',draft,{answer:'exact'},[],()=>applied++);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(applied,0);assert.equal(run.busy(),true);assert.equal(draft.checkpointRaw,'before');
 assert.equal(notice.button.textContent,'Thử lưu lại');const click=notice.button.onclick;click();click();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(writes.length,2);assert.deepEqual(writes[0],writes[1]);
 assert.equal(applied,1);assert.equal(draft.checkpointRaw,'after');assert.equal(run.busy(),false);assert.equal(reloads,0);
 console.log('Unadmitted checkpoint lock timeout: exact in-place retry, no extra grade or reload.');
}
