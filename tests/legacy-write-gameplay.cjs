const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const prefix='hanzi-user:guest:';
const partitions=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const nav=prefix+partitions[3],progressKey=prefix+partitions[1];
const make=(storage=new Map(),hash='#learn')=>makeApp(storage,hash,null,{legacyStorage:true});
const raw=app=>partitions.map(k=>app.storage.get(prefix+k));
function openActivity(run,activity){
 run("navigationData.coverage[1]={};");
 run(`for(const def of ACTIVITY_DEFS){if(def.key===${JSON.stringify(activity)})break;navigationData.coverage[1][def.key]=targetsFor(1,def.key)}`);
 run(`{const s=makeSession(lessonContext(1));navigationData.sessions[s.id]=s;for(let i=0;i<s.activities.length&&s.activities[i].key!==${JSON.stringify(activity)};i++){for(let p=0;p<activityPages(s.activities[i],s);p++)s.boards[i+':'+p]={complete:true}}}`);
 run(`startLesson(1,${JSON.stringify(activity)})`);
}
for(const activity of ['radicals','assembly','words']){
 let app=make(),run=app.run;
 if(activity==='radicals')run('startLesson(1);pick(0)');
 else openActivity(run,activity);
 assert.equal(run('currentView'),'play',activity);
 assert.equal(run('activeActivity().key'),activity);
 if(activity==='assembly'){
  // Place all pieces via real action handlers so the checkpoint is durable.
  run(`{const used=new Set();for(const [i,h] of assemblyWords[assemblyIndex].parts.entries()){const piece=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(piece.id);chosenPiece=piece.id;placeAssembly(i)}}`);
 }
 if(activity==='words')run(`{const parts=wordTiles(activeWords[wordIndex]);for(const h of parts.slice(0,-1))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)))}`);
 const before=raw(app),token=run('roundToken'),count=run('matched');
 app.setFailureKey(nav);
 const solve=activity==='assembly'?'checkAssembly()':activity==='words'?"pick(tiles.findIndex((t,i)=>t.text===wordTiles(activeWords[wordIndex]).at(-1)&&!selected.includes(i)))":"pick(tiles.findIndex((t,i)=>i!==selected[0]&&t.key===tiles[selected[0]].key))";
 assert.throws(()=>run(solve),/fixture quota/,activity);
 assert.deepEqual(raw(app),before,activity+' restores all four previous partitions');
 assert.equal(run('gameStorage.fenced'),true);
 const afterFailure=run('matched');run('restartBoard()');assert.equal(run('matched'),afterFailure);
 app.setFailureKey(null);run('retryLegacyFailure()');
 assert.equal(app.reloads(),1);
 assert.equal(run('gameStorage.fenced'),true,'the old document remains fenced until reload');
 const afterRetry=raw(app);
 run("gameStorage.runAction(()=>{throw Error('old document must not accept actions')})");
 assert.deepEqual(raw(app),afterRetry,activity+' pending reload cannot change durable writes');
 const durableBook=JSON.parse(app.storage.get(prefix+partitions[0]));
 const hash=run('location.hash');
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('gameStorage.fenced'),false,'reopened document clears the reload fence');
 assert.equal(run('roundToken'),token);
 assert.equal(run('matched'),count+1,activity+' exactly one solved item after retry and reload');
 const restoredBook=JSON.parse(run('JSON.stringify(book)'));
 for(const [id,item] of Object.entries(durableBook))assert.equal(restoredBook[id]?.seen,item.seen,activity+' no duplicate acquisition '+id);
 console.log('Legacy write failure and recovery:',activity,'PASS');
}
// Direct persist outside a board also groups book and progress writes.
{
 const app=make(),run=app.run,before=raw(app);
 run("book['foundation-fixture']={h:'测',p:'cè',m:'synthetic',seen:1};progress.current=(progress.current||0)+1");
 app.setFailureKey(progressKey);
 assert.throws(()=>run('persist()'),/fixture quota/);
 assert.deepEqual(raw(app),before);
 app.setFailureKey(null);run('retryLegacyFailure()');
 assert.equal(app.reloads(),1);
 assert.equal(JSON.parse(app.storage.get(prefix+partitions[0]))['foundation-fixture'].seen,1);
 console.log('Legacy direct persist grouped retry PASS');
}

// Cold reopen, with a later clock, must preserve a partially played board
// including its original modification timestamp and exact tile ordering.
for(const activity of ['radicals','assembly','characters','words']){
 const app=makeApp(new Map(),'#learn',null,{legacyStorage:true,now:1000}),run=app.run;
 if(activity==='radicals')run('startLesson(1)');
 else openActivity(run,activity);
 if(activity==='assembly')run('chosenPiece=assemblyPieces[0].id;placeAssembly(0)');
 else run('pick(0)');
 const saved=JSON.parse(run('JSON.stringify(playSession)'));
 const reopened=makeApp(app.storage,run('location.hash'),null,{legacyStorage:true,now:3000});
 const restored=JSON.parse(reopened.run('JSON.stringify(playSession)'));
 assert.deepEqual(restored,saved,activity+' cold reopen preserves exact session, board and timestamp');
 console.log('Legacy cold reopen without new progress:',activity,'PASS');
}
// A later no-op lifecycle checkpoint must not beat a newer real action from
// another device. Exercise the actual legacy navigation and merge functions.
for(const activity of ['radicals','assembly','characters','words']){
 const app=make(),run=app.run;
 run('Date.now=()=>1000');
 if(activity==='radicals')run('startLesson(1);pick(0)');
 else openActivity(run,activity);
 assert.equal(run('activeActivity().key'),activity);
 const session=run('playSession.id');
 const key=run('boardKey()');
 const base=JSON.parse(run('JSON.stringify(navigationData)'));
 const stamp=base.sessions[session].updated;
 run('Date.now=()=>3000;checkpointOnDeparture();checkpointOnDeparture()');
 const local=JSON.parse(run('JSON.stringify(navigationData)'));
 assert.equal(local.sessions[session].updated,stamp,activity+' unchanged lifecycle stamp');
 assert.deepEqual(local.sessions[session].boards[key],base.sessions[session].boards[key]);
 const remote=JSON.parse(JSON.stringify(base));
 remote.sessions[session].updated=2000;
 remote.sessions[session].boards[key].tries++;
 const k=partitions[3];
 const result=JSON.parse(run('JSON.stringify(mergeSave('+JSON.stringify({[k]:base})+','+JSON.stringify({[k]:local})+','+JSON.stringify({[k]:remote})+'))'));
 assert.deepEqual(result[k].sessions[session],remote.sessions[session],activity+' remote real edit survives');
 // A real checkpoint change still receives the new timestamp.
 run("tries++;savePlayState()");
 assert.equal(run('playSession.updated'),3000);
 console.log('No-op lifecycle checkpoint preserves merge ordering:',activity,'PASS');
}
{
 const app=make(),run=app.run;
 run('startLesson(1);pick(0)');app.setFailureKey(nav);
 assert.throws(()=>run('pick(tiles.findIndex((t,i)=>i!==selected[0]&&t.key===tiles[selected[0]].key))'),/fixture quota/);
 run('standaloneHosting=true;resumeCachedPage({persisted:true})');
 assert.equal(app.reloads(),0,'bfcache must keep failed draft alive');
 assert.equal(run('gameStorage.fenced'),true);
 app.setFailureKey(null);run('retryLegacyFailure()');assert.equal(app.reloads(),1);
 console.log('bfcache recovery keeps pending legacy draft PASS');
}


// A cross-device grade of another due target must not erase an already
// solved match awaiting its explicit recall grade. If the pending target
// itself was resolved elsewhere, it must still be pruned without regrading.
for(const externalOwn of [false,true]){
 let app=make(),run=app.run;
 run(`{const cs=[...lessonRadicalCards.values()].slice(0,5),now=Date.now();
  for(const c of cs)book[cardId(c)]={...c,seen:2,tier:0,memoryVersion:1,upgradeTimes:[],lastQualifiedAt:now-86400000,nextReviewAt:now-1};
  navigationData.coverage[1]={radicals:cs.map(c=>c.h)};persist();
  const s=makeSession({type:'review',dueBatch:true,relatedDue:2,started:true,ids:[],reviewIds:cs.map(cardId),origin:'#review/due'});
  setPackedStart(s);s.id='due-fixture';navigationData.sessions[s.id]=s;navPersist();go(sessionLink(s));
 }`);
 const own=run(`(()=>{const i=tiles.findIndex(t=>!t.done),id=cardId(tiles[i].d);pick(i);pick(tiles.findIndex((t,j)=>j!==i&&t.key===tiles[i].key));settleTransition();return id})()`);
 const external=externalOwn?own:run(`playSession.context.reviewIds.find(id=>id!==${JSON.stringify(own)}&&tiles.some(t=>cardId(t.d)===id))`);
 assert.ok(external);
 assert.equal(run('playSession.pendingGrade'),own);
 const token=run('roundToken');
 // Inject the exact persisted fields of an external recall; no production data.
 run(`go('#learn');Object.assign(book[${JSON.stringify(external)}],{nextReviewAt:Date.now()+86400000,needsReview:false,assemblyRetry:false,recallSession:'review-mistakes'});persist()`);
 const before=run('JSON.stringify(book)');
 app=make(app.storage,'#play/due-fixture');run=app.run;
 assert.equal(run('JSON.stringify(book)'),before,'cold reopen must not record another attempt');
 if(externalOwn){
  assert.equal(run('playSession.pendingGrade'),undefined);
  assert.equal(run(`playSession.context.reviewIds.includes(${JSON.stringify(own)})`),false);
  assert.equal(run(`tiles.some(t=>cardId(t.d)===${JSON.stringify(own)})`),false);
 }else{
  assert.equal(run('playSession.pendingGrade'),own);
  assert.equal(run('roundToken'),token);
  assert.equal(run('matched'),1);
  assert.equal(run("$('#detail').open"),true);
  run("$('#grade-yes').onclick()");
  assert.equal(run(`playSession.recall.answers[${JSON.stringify(own)}]`),'remembered');
  assert.equal(run('playSession.pendingGrade'),undefined);
  assert.equal(run(`playSession.context.reviewIds.includes(${JSON.stringify(external)})`),false);
  assert.equal(run(`tiles.some(t=>[${JSON.stringify(own)},${JSON.stringify(external)}].includes(cardId(t.d)))`),false);
  assert.ok(run('Object.values(playSession.reviewReplacedBoards).flat().some(b=>b.matched===1)'));
  const graded=run('JSON.stringify(book)');
  app=make(app.storage,run('location.hash'));run=app.run;
  assert.equal(run('JSON.stringify(book)'),graded,'acknowledged grade is not replayed on second reopen');
 }
}
console.log('Due checkpoint: retained pending grade survives external resolution; resolved pending target is pruned PASS');


// Exercise pending match checkpoints across each public study/review route,
// using the real scoped legacy storage rather than an unscoped test save.
for(const context of ['lesson','challenge','mix','manual','due','mistakes']){
 let app=make(),run=app.run;
 if(context==='lesson')run('startLesson(1)');
 else if(context==='challenge')run("startContext({type:'challenge',ids:[1,2,3],origin:'#learn'})");
 else{
  run(`{const c=hskCards.find(d=>d.h==='好'&&!d.support);
   book[cardId(c)]={...c,seen:2,tier:1,memoryVersion:1,lastQualifiedAt:Date.now()-86400000,nextReviewAt:Date.now()-1,needsReview:true,upgradeTimes:[]};
   navigationData.coverage[1]={characters:['好']};persist();
  }`);
  if(context==='due')run("go('#review/due');startDueTurn(['好'])");
  else if(context==='mix')run("startContext({type:'mix',ids:[1],origin:'#review'})");
  else run(`startContext({type:'review',ids:[],reviewIds:['好'],origin:'#review',${context==='mistakes'?"drawer:'mistakes'":"selection:true"}},'characters')`);
 }
 assert.equal(run('currentView'),'play',context);
 run("pick(0);pick(tiles.findIndex((t,i)=>i!==selected[0]&&t.key===tiles[selected[0]].key))");
 const token=run('roundToken'),id=run('playSession.id'),hash=run('location.hash');
 const savedBook=run('JSON.stringify(book)'),savedXp=run('progress.xp');
 assert.equal(run('queuedTransition.kind'),'match');
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('matched'),1,context);
 assert.equal(run('roundToken'),token);
 assert.equal(run('JSON.stringify(book)'),savedBook);
 assert.equal(run('progress.xp'),savedXp);
 assert.equal(run("$('#detail').open"),true);
 run("go(playSession.context.origin)");
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('playSession.id'),id);
 assert.equal(run('roundToken'),token);
 assert.equal(run('matched'),1);
 assert.equal(run('JSON.stringify(book)'),savedBook);
 assert.equal(run("$('#detail').open"),true);
 if(run('!!playSession.pendingGrade'))run("$('#grade-yes').onclick()");
 else run("$('#continue').onclick()");
 assert.equal(run('!!playSession.pendingGrade'),false);
 assert.equal(run('!!pendingMatchPreview'),false);
 const after=run('JSON.stringify(book)');
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('JSON.stringify(book)'),after,context+' no duplicate grade after acknowledgement');
 console.log('Pending match lifecycle:',context,'PASS');
}
// Wrong response before the animation timer and a used hint restore exactly
// once, without another record or refunding the consumed hint.
{
 let app=make(),run=app.run;
 run('startLesson(1);pick(0);pick(tiles.findIndex(t=>t.key!==tiles[0].key))');
 const hash=run('location.hash'),token=run('roundToken'),before=run('JSON.stringify(book)'),tries=run('tries');
 assert.equal(run('queuedTransition.kind'),'wrong');
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('roundToken'),token);assert.equal(run('tries'),tries);
 assert.equal(run('selected.length'),0);assert.equal(run('locked'),false);
 assert.equal(run('JSON.stringify(book)'),before);
 run("$('#hint').onclick()");app.flush();
 const hintState=run('JSON.stringify(captureBoard())'),hintBook=run('JSON.stringify(book)');
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('JSON.stringify(captureBoard())'),hintState);
 assert.equal(run('JSON.stringify(book)'),hintBook);
}
// A successful assembly still on the explanation screen is not complete
// until its card is acknowledged, even when it was the last task.
{
 let app=make(),run=app.run;
 openActivity(run,'assembly');
 run(`{const used=new Set();for(const [i,h] of assemblyWords[assemblyIndex].parts.entries()){
  const piece=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(piece.id);chosenPiece=piece.id;placeAssembly(i)
 }checkAssembly()}`);
 const hash=run('location.hash'),token=run('roundToken'),book=run('JSON.stringify(book)'),slots=run('JSON.stringify(assemblySlots)');
 assert.equal(run('assemblyRevealed'),true);
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('assemblyRevealed'),true);assert.equal(run('roundToken'),token);
 assert.equal(run('matched'),1);assert.equal(run('JSON.stringify(assemblySlots)'),slots);
 assert.equal(run('JSON.stringify(book)'),book);
 run("continueAssembly();if($('#detail').open)$('#continue').onclick()");
 assert.equal(run('assemblyRevealed'),false);
 assert.equal(run('JSON.stringify(book)'),book);
}
// Complete both recognition formats in a single-card manual review, then
// reload the final result. No replay of its reward or recall history.
{
 let app=make(),run=app.run;
 run(`{const c=hskCards.find(d=>d.h==='好'&&!d.support);book[cardId(c)]={...c,seen:2,tier:1,memoryVersion:1,lastQualifiedAt:Date.now()-86400000,nextReviewAt:Date.now()-1,needsReview:true,upgradeTimes:[]};
 navigationData.coverage[1]={characters:['好']};persist();startContext({type:'review',ids:[],reviewIds:['好'],origin:'#review',selection:true},'characters')}`);
 for(let i=0;i<2;i++){
  run("pick(0);pick(tiles.findIndex((t,j)=>j!==selected[0]&&t.key===tiles[selected[0]].key));settleTransition();$('#grade-yes').onclick()");
  if(i===0)run("$('#nextstage').onclick()");
 }
 assert.equal(run('playSession.finished'),true);
 const hash=run('location.hash'),saved=run('JSON.stringify(book)'),token=run('roundToken');
 app=make(app.storage,hash);run=app.run;
 assert.equal(run('playSession.finished'),true);assert.equal(run('roundToken'),token);
 assert.equal(run('JSON.stringify(book)'),saved);
 assert.equal(run('!!playSession.pendingGrade'),false);
}
console.log('Wrong/hint, assembly explanation and final review result checkpoints PASS');

// Real gameplay handlers under a realistic byte cap, not an unconditional
// mocked exception. Use only synthetic fixture history and preserve every bit.
for(const activity of ['radicals','assembly','characters','words']){
 const options={legacyStorage:true,standaloneStorage:true,now:1000};
 let app=makeApp(new Map(),'#learn',null,options),run=app.run;
 if(activity==='radicals')run('startLesson(1)');else openActivity(run,activity);
 const rawNav='hanzi-user:quota-fixture-owner:hanzi-match-navigation-v1';
 run("navigationData.reading=Object.fromEntries(Array.from({length:1500},(_,i)=>['fixture-'+i,{at:1000,hints:['Giải nghĩa chữ Hán','𠮷'],answer:'synthetic'}]));navPersist()");
 assert(app.storage.get(rawNav).length>32768);
 const size=()=>[...app.storage].reduce((n,[k,v])=>n+2*(k.length+v.length),0);
 app.setQuotaBudget(size()-1000);
 run('offlineMode=true');
 if(activity==='assembly')run('chosenPiece=assemblyPieces[0].id;placeAssembly(0)');
 else run('pick(tiles.findIndex(t=>!t.done))');
 assert(app.quotaFailures()>0,activity+' must hit the actual quota boundary');
 assert(app.storage.get(rawNav).startsWith('!HH-LOCAL-LZ1:'),activity+' compact representation');
 assert.equal(run('gameStorage.fenced'),false);
 const expected=run('JSON.stringify(playSession)'),reading=run('JSON.stringify(navigationData.reading)');
 const restored=makeApp(app.storage,run('location.hash'),null,{...options,now:3000});
 assert.equal(restored.run('JSON.stringify(playSession)'),expected,activity+' exact board after cold reopen');
 assert.equal(restored.run('JSON.stringify(navigationData.reading)'),reading,activity+' exact history after cold reopen');
 console.log('Real gameplay quota boundary and exact cold reopen:',activity,'PASS');
}
