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
 assert.equal(run('gameStorage.fenced'),false);
 const durableBook=JSON.parse(app.storage.get(prefix+partitions[0]));
 const hash=run('location.hash');
 app=make(app.storage,hash);run=app.run;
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
