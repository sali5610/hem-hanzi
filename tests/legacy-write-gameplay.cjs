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
