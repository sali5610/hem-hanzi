const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {IDBFactory,IDBObjectStore}=require('fake-indexeddb');
const {webcrypto}=require('node:crypto');
const {cloudSaveBeforeBoot}=require('./cloud-save-source.cjs');
const boot=fs.readFileSync('public/cloud-save.js','utf8');
const source=cloudSaveBeforeBoot(boot);
const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1','recall-checkpoint-v1:due','recall-checkpoint-v1:cumulative'];
const scoped=k=>'hanzi-user:player:'+k,marker='!HH-LEGACY-IDB1:';
const json=JSON.stringify;
function fixture({large=false,repeat=100000}={}){
 const values=[json({hanzi:{seen:3}}),json({xp:10}),json({current:1}),json({version:1,history:large?'中文𠮷🐱 Tiếng Việt '.repeat(repeat):'seed',count:0}),json({version:1,kind:'due',payload:{answer:2}}),null];
 const memory=new Map([['hanzi-active-player','player'],['hanzi-device','fixture-device'],[scoped('reset-epoch'),'epoch'],['hanzi-user:other:'+keys[0],'unrelated']]);
 values.forEach((v,i)=>{if(v!==null)memory.set(scoped(keys[i]),v)});
 const db=new IDBFactory(),locks=new Map();let setFailure=null,removeFailure=null,maxPhysical=Infinity,largeWrites=0;
 const storage={getItem:k=>memory.get(k)??null,setItem(k,v){v=String(v);if(setFailure?.(k,v))throw new DOMException('forced marker failure','QuotaExceededError');if(v.length>maxPhysical){largeWrites++;throw new DOMException('full localStorage','QuotaExceededError');}memory.set(k,v);},removeItem(k){if(removeFailure?.(k))throw Error('interrupted cleanup');memory.delete(k);}};
 const navigator={onLine:true,locks:{request(name,_,fn){const task=(locks.get(name)||Promise.resolve()).catch(()=>{}).then(fn);locks.set(name,task);return task;}}};
 function app(selectedSource=source){
  let reloads=0;const ui={},ctx={console,Blob,File,AbortController,DOMException,crypto:webcrypto,indexedDB:db,navigator,localStorage:storage,location:{hash:'#collection',reload(){reloads++}},document:{documentElement:{dataset:{hhHosting:'standalone'}},querySelector:s=>s==='dialog[open]'?null:(ui[s]??={dataset:{}}),getElementById:k=>(ui[k]??={dataset:{}})},setTimeout:()=>1,clearTimeout(){}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync('public/save-merge.js','utf8'),ctx);
  vm.runInContext(selectedSource+'\nappReady=true;activeEpoch="epoch";',ctx);
  return {ctx,run:s=>vm.runInContext(s,ctx),ui,reloads:()=>reloads,values:()=>keys.map(k=>vm.runInContext('store.getItem(scoped('+json(k)+'))',ctx)),activate:async()=>{await vm.runInContext('activateLegacyIDB("player")',ctx);vm.runInContext('captureLegacyView()',ctx);}};
 }
 return {app,memory,values,storage,db,failSet:fn=>setFailure=fn,failRemove:fn=>removeFailure=fn,cap:n=>maxPhysical=n,largeWrites:()=>largeWrites};
}
function plain(v){return JSON.parse(JSON.stringify(v));}
let completed=false;process.once('beforeExit',()=>{if(!completed){console.error('IDB suite did not complete');process.exitCode=1;}});
(async()=>{
 // Large legacy snapshot migrates despite all further large Web Storage writes
 // being refused. Every logical byte, both checkpoints and other owner survive.
 {
  const f=fixture({large:true,repeat:10000}),a=f.app();f.cap(1000);
  await a.activate();assert.deepEqual(a.values(),f.values);
  assert.equal([...f.memory.values()].filter(v=>v.startsWith(marker)).length,1);
  assert.equal(f.memory.get('hanzi-user:other:'+keys[0]),'unrelated');
  assert.equal(a.run('legacyIDB.manifest.rev'),1);
  let puts=0;const original=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(v,k){if(String(k).startsWith('hanzi-legacy-durable-v1:'))puts++;return original.call(this,v,k)};
  try{
   // Simulate actual grouped gameplay writes (two partitions per action).
   // A large history remains the same except its final counter, so no
   // existing large chunks should be rewritten.
   for(let i=1;i<=100;i++){
    a.run(`gameStorage.runAction(()=>{gameStorage.setItem(saveKeys[1],JSON.stringify({xp:${10+i}}));const n=JSON.parse(gameStorage.getItem(saveKeys[3]));n.count=${i};gameStorage.setItem(saveKeys[3],JSON.stringify(n));})`);
    await a.run('settleLegacyIDB()');
    assert.equal(a.run('legacyIDBPending()'),false);
   }
  }finally{IDBObjectStore.prototype.put=original;}
  assert.equal(puts,300,'two small changed chunks plus one manifest per action');
  assert.equal(f.largeWrites(),0,'no large progress writes even attempted');
  const result=a.values();assert.equal(JSON.parse(result[1]).xp,110);
  const next=f.app();await next.activate();assert.deepEqual(next.values(),result);
  assert.equal(next.run('legacyIDB.manifest.rev'),101);
  assert.equal(await next.run('checkLegacyIDBCurrent()'),true);
  // A failed transaction after earlier put requests must not partially commit.
  let fail=true;IDBObjectStore.prototype.put=function(v,k){if(fail&&String(k).endsWith(':manifest'))throw new DOMException('IDB full','QuotaExceededError');return original.call(this,v,k)};
  try{
   next.run('gameStorage.runAction(()=>{gameStorage.setItem(saveKeys[1],JSON.stringify({xp:111}));gameStorage.setItem(saveKeys[2],JSON.stringify({current:2}));})');
   await assert.rejects(next.run('settleLegacyIDB()'),e=>e.name==='QuotaExceededError');
   assert.equal(next.run('gameStorage.fenced'),true);
   assert.equal(next.run('legacyIDBPending()'),true);
   const rescue=plain(next.run('JSON.parse(legacyRecoveryArchive())'));
   assert.equal(JSON.parse(rescue.partitions[keys[1]]).xp,111);
   assert.equal(rescue.partitions[keys[4]],f.values[4]);
   assert.equal(JSON.parse(rescue.durable[keys[1]]).xp,110);
   const cold=f.app();await cold.activate();assert.deepEqual(cold.values(),result,'aborted transaction leaves prior complete version');
   fail=false;await next.run('retryLegacyIDBFailure()');
   assert.equal(next.reloads(),1);assert.equal(next.run('legacyIDB.manifest.rev'),102);
   const restored=f.app();await restored.activate();assert.equal(JSON.parse(restored.values()[1]).xp,111);assert.equal(JSON.parse(restored.values()[2]).current,2);
  }finally{IDBObjectStore.prototype.put=original;}
 }
 // Explicit reclamation tries the original transaction first, reclaims
 // at most one batch on real quota, then commits that very mutation exactly once.
 for(const mode of ['reclaim','already-free','no-media','still-full','worker-failed','stale']){
  const f=fixture(),a=f.app();await a.activate();
  let fail=true,calls=0;
  a.ctx.MessageChannel=require('node:worker_threads').MessageChannel;
  a.ctx.navigator.serviceWorker={controller:{postMessage(data,ports){
   if(data.type!=='hh-reclaim-optional-media')return;
   calls++;if(mode==='reclaim')fail=false;ports[0].postMessage(mode==='worker-failed'?{result:'failed'}:{result:'reclaimed',removed:mode==='no-media'?0:1,bytes:mode==='no-media'?0:1048576});ports[0].close();
  }}};
  const original=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(v,k){if(fail&&String(k).endsWith(':manifest'))throw new DOMException('full','QuotaExceededError');return original.call(this,v,k)};
  try{
   a.run('gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:35})))');
   await assert.rejects(a.run('settleLegacyIDB()'),e=>e.name==='QuotaExceededError');
   assert.equal(a.ui['app-loading-reclaim'].hidden,false);
   if(mode==='already-free')fail=false;
   if(mode==='stale'){f.memory.set(scoped('reset-epoch'),'new-epoch');}
   await a.run('retryLegacyIDBFailure(true)');
   assert.equal(calls,['reclaim','no-media','still-full','worker-failed'].includes(mode)?1:0);
   assert.equal(a.reloads(),mode==='reclaim'||mode==='already-free'?1:0);
   if(mode==='reclaim'){assert.ok(Number(f.memory.get('hanzi-media-recovery-pause-v1'))>Date.now());assert.equal(a.run('legacyIDB.manifest.rev'),2);}
   if(['no-media','still-full','worker-failed','stale'].includes(mode))assert.equal(a.run('gameStorage.fenced'),true);
   if(['no-media','still-full','worker-failed'].includes(mode))assert.equal(JSON.parse(JSON.parse(a.run('legacyRecoveryArchive()')).partitions[keys[1]]).xp,35);
   const b=f.app();
   if(mode!=='stale'){await b.activate();assert.equal(JSON.parse(b.values()[1]).xp,mode==='reclaim'||mode==='already-free'?35:10);}
  }finally{IDBObjectStore.prototype.put=original;}
 }
 // Failure after IDB preparation but before marker, and after marker but
 // before cleanup, must both reopen a byte-exact copy without losing data.
 for(const stage of ['marker','cleanup']){
  const f=fixture(),a=f.app();
  if(stage==='marker')f.failSet((_,v)=>v.startsWith(marker));else f.failRemove(k=>k===scoped(keys[0]));
  await assert.rejects(a.activate());
  if(stage==='marker')assert.deepEqual(keys.map(k=>f.memory.get(scoped(k))??null),f.values);
  f.failSet(null);f.failRemove(null);
  const b=f.app();await b.activate();assert.deepEqual(b.values(),f.values);assert.equal(b.run('legacyIDB.manifest.rev'),1);
 }
 // Unmarked, packed legacy data migrates losslessly (including Unicode).
 {
  const f=fixture({large:true}),a=f.app();
  const v=f.values[3];a.ctx.input=v;const packed=a.run('packLocalText(input)');
  assert.ok(packed?.startsWith('!HH-LOCAL-LZ1:'));f.memory.set(scoped(keys[3]),packed);
  await a.activate();assert.deepEqual(a.values(),f.values);
 }
 // Concurrent documents read same revision; only one wins. Retry cannot
 // overwrite the winner; the losing draft remains available to rescue.
 {
  const f=fixture(),a=f.app(),b=f.app();await a.activate();await b.activate();
  a.run('gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:11})))');
  await a.run('settleLegacyIDB()');
  b.run('gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:99})))');
  await assert.rejects(b.run('settleLegacyIDB()'),/legacy-idb-stale/);
  assert.equal(b.run('gameStorage.fenced'),true);
  await b.run('retryLegacyIDBFailure()');assert.equal(b.reloads(),0);
  assert.equal(JSON.parse(b.values()[1]).xp,99);
  const cold=f.app();await cold.activate();assert.equal(JSON.parse(cold.values()[1]).xp,11);
 }
 // Physical legacy writes after migration are never deleted or silently merged.
 {
  const f=fixture(),a=f.app();await a.activate();
  const k=scoped(keys[1]);assert.notEqual(a.run('legacyIDB.markerKey'),k);
  f.memory.set(k,json({xp:99}));const b=f.app();await assert.rejects(b.activate(),/legacy-idb-stale/);assert.equal(f.memory.get(k),json({xp:99}));
 }
 // The real account checkpoint API only acknowledges after durable CAS.
 {
  const f=fixture(),a=f.app();await a.activate();
  a.run('onlineOwner=scope;const checkpoint=accountRecallCheckpoint({owner:scope,epoch:activeEpoch})');
  a.ctx.raw=f.values[4];
  const result=await a.run('checkpoint.write("due",raw,{answer:3})');
  assert.equal(result.payload.answer,3);
  const b=f.app();await b.activate();assert.equal(JSON.parse(b.values()[4]).payload.answer,3);
  b.run('onlineOwner=scope;const checkpoint=accountRecallCheckpoint({owner:scope,epoch:activeEpoch})');
  assert.equal((await b.run('checkpoint.write("cumulative",null,{answer:4})')).payload.answer,4);
  b.ctx.raw=b.values()[4];assert.equal((await b.run('checkpoint.write("due",raw,null)')).raw,null);
  const cold=f.app();await cold.activate();assert.equal(cold.values()[4],null);assert.equal(JSON.parse(cold.values()[5]).payload.answer,4);
 }
 // Missing marker with changed legacy source is not mistaken for a fresh user.
 {
  const f=fixture(),a=f.app();await a.activate();
  f.memory.delete(a.run('legacyIDB.markerKey'));const b=f.app();await assert.rejects(b.activate(),/legacy-idb-stale/);
 }
 // An intact IDB + verified admission repairs a lost pointer, but never
 // overwrites an independently edited physical partition.
 {
  const f=fixture(),a=f.app();await a.activate();
  a.run('onlineOwner=scope;rememberOfflineAdmission();gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:25})))');
  await a.run('settleLegacyIDB()');
  const expected=a.values(),pointer=a.run('legacyIDB.markerKey'),token=a.run('legacyIDB.manifest.token'),rev=a.run('legacyIDB.manifest.rev');
  assert.equal(f.memory.get(scoped('legacy-idb-sentinel-v1')),token);
  f.memory.delete(pointer);
  const b=f.app();await b.activate();assert.deepEqual(b.values(),expected);assert.equal(b.run('legacyIDB.manifest.rev'),rev);assert.equal(f.memory.get(pointer),marker+token);
  f.memory.delete(pointer);f.memory.set(scoped(keys[1]),json({xp:99}));
  const c=f.app();await assert.rejects(c.activate(),/legacy-idb-stale/);assert.equal(f.memory.get(scoped(keys[1])),json({xp:99}));
 }
 // Sentinel survives loss of the pointer and database; do not create an
 // empty record or accept a different migration token.
 {
  const f=fixture(),a=f.app();await a.activate();a.run('onlineOwner=scope;rememberOfflineAdmission()');
  const pointer=a.run('legacyIDB.markerKey');f.memory.delete(pointer);
  const b=f.app();b.ctx.indexedDB=new IDBFactory();await assert.rejects(b.activate(),/legacy-idb-invalid/);
  const c=f.app();f.memory.set(scoped('legacy-idb-sentinel-v1'),'different');await assert.rejects(c.activate(),/legacy-idb-invalid/);
 }
 // Real IDB refusal before migration leaves every raw original unchanged.
 {
  const f=fixture(),a=f.app(),original=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(v,k){if(String(k).endsWith(':manifest'))throw new DOMException('IDB full','QuotaExceededError');return original.call(this,v,k)};
  try{await a.activate();assert.equal(a.run('legacyIDB'),null);assert.deepEqual(a.values(),f.values);}
  finally{IDBObjectStore.prototype.put=original;}
  await a.activate();assert.deepEqual(a.values(),f.values);
 }
 // Marked account cannot fall back onto empty Web Storage if IDB is absent.
 {
  const f=fixture(),a=f.app();await a.activate();
  const b=f.app();b.ctx.indexedDB=undefined;await assert.rejects(b.activate(),/legacy-idb-unavailable/);
 }
 // Exercise the exact deterministic build transform used for the emergency
 // rollback, not a runtime flag or a mocked reader.
 const {rollbackBootSource}=await import('../scripts/prepare-legacy-idb-rollback.mjs');
 const pausedBoot=rollbackBootSource(boot),pausedSource=cloudSaveBeforeBoot(pausedBoot);
 assert.equal(pausedBoot.replace('const legacyIDBMigrationEnabled=false;','const legacyIDBMigrationEnabled=true;'),boot);
 assert.throws(()=>rollbackBootSource(pausedBoot),/Unexpected legacy IDB source/);
 assert.throws(()=>rollbackBootSource(boot.replace('const legacyIDBReadVersions=[1];','const legacyIDBReadVersions=[];')),/Unexpected legacy IDB source/);
 // Release-pair gate must reject mislabeled or tampered rollback bundles.
 {
  const {checkReleasePair}=await import('../scripts/check-legacy-idb-release-pair.mjs');
  const {createHash}=require('node:crypto'),{tmpdir}=require('node:os'),path=require('node:path');
  const tmp=fs.mkdtempSync(path.join(tmpdir(),'hh-pair-'));
  const main=path.join(tmp,'main'),fallback=path.join(tmp,'rollback');fs.mkdirSync(main);fs.mkdirSync(fallback);
  const bundle=(dir,code,release)=>{
   const digest=createHash('sha256').update(code).digest('hex').slice(0,12);
   const manifest={release,assets:{'cloud-save.js':digest,'app.js':'abc123'},legacyStorageReaders:[1]};
   fs.writeFileSync(path.join(dir,'cloud-save.js'),code);
   fs.writeFileSync(path.join(dir,'hh-offline-shell.html'),'<meta content="'+release+'"><script src="cloud-save.js?v='+digest+'"></script>');
   fs.writeFileSync(path.join(dir,'hh-release.json'),json(manifest));
   return manifest;
  };
  try{
   bundle(main,boot,'a'.repeat(64));const intact=bundle(fallback,pausedBoot,'b'.repeat(64));
   assert.deepEqual(checkReleasePair(main,fallback),{primary:'a'.repeat(64),rollback:'b'.repeat(64)});
   for(const change of [{legacyStorageReaders:[]},{release:'a'.repeat(64)},{assets:{...intact.assets,'cloud-save.js':'wrong'}},{assets:{...intact.assets,'app.js':'changed'}}]){
    fs.writeFileSync(path.join(fallback,'hh-release.json'),json({...intact,...change}));
    assert.throws(()=>checkReleasePair(main,fallback));
   }
   bundle(fallback,pausedBoot+'\n// unrelated change','b'.repeat(64));
   assert.throws(()=>checkReleasePair(main,fallback),/fallback source must differ only/);
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
 }

 // Fresh accounts retain the exact legacy bytes, including the packed codec;
 // they can continue saving and later upgrade to the normal migration build.
 for(const packed of [false,true]){
  const f=fixture({large:packed,repeat:10000}),a=f.app(pausedSource);
  if(packed){a.ctx.input=f.values[3];const encoded=a.run('packLocalText(input)');assert.ok(encoded?.startsWith('!HH-LOCAL-LZ1:'));f.memory.set(scoped(keys[3]),encoded);}
  const before=new Map(f.memory);
  await a.activate();
  assert.equal(a.run('legacyIDB'),null);
  assert.equal((await a.run('readLegacyIDB(scope)')).manifest,null);
  assert.deepEqual(a.values(),f.values);
  assert.deepEqual(f.memory,before,'no physical migration or marker');
  a.run('gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:70})))');
  const reopened=f.app(pausedSource);await reopened.activate();assert.equal(JSON.parse(reopened.values()[1]).xp,70);
  assert.equal(reopened.run('legacyIDB'),null);
  const beforeUpgrade=reopened.values();const upgraded=f.app();await upgraded.activate();assert.deepEqual(upgraded.values(),beforeUpgrade);
 }
 // Already migrated users can restore all six partitions, continue the
 // same CAS revision, and later re-upgrade without changing identity/token.
 {
  const f=fixture({large:true,repeat:10000}),a=f.app();await a.activate();
  a.run('gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:81})))');await a.run('settleLegacyIDB()');
  const before=a.values(),token=a.run('legacyIDB.manifest.token'),rev=a.run('legacyIDB.manifest.rev');
  const b=f.app(pausedSource);await b.activate();assert.deepEqual(b.values(),before);
  assert.equal(b.run('legacyIDB.manifest.token'),token);
  assert.equal(b.run('legacyIDB.manifest.rev'),rev);
  b.run('gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:82})))');await b.run('settleLegacyIDB()');
  const cold=f.app(pausedSource);await cold.activate();assert.deepEqual(cold.values(),b.values());
  const upgraded=f.app();await upgraded.activate();assert.deepEqual(upgraded.values(),cold.values());
  assert.equal(upgraded.run('legacyIDB.manifest.rev'),rev+1);
  assert.equal(upgraded.run('legacyIDB.manifest.token'),token);
  // Never turn the pause into permission to erase an independently changed
  // raw source, or to initialize empty progress after IDB/marker loss.
  f.memory.delete(upgraded.run('legacyIDB.markerKey'));
  const invalid=f.app(pausedSource);invalid.ctx.indexedDB=new IDBFactory();
  await assert.rejects(invalid.activate(),/legacy-idb-invalid/);
 }
 // A manifest prepared by the normal build MUST finish its interrupted
 // migration even when the rollback build pauses creation of new records.
 for(const stage of ['marker','cleanup']){
  const f=fixture(),a=f.app();
  if(stage==='marker')f.failSet((_,v)=>v.startsWith(marker));else f.failRemove(k=>k===scoped(keys[0]));
  await assert.rejects(a.activate());f.failSet(null);f.failRemove(null);
  const b=f.app(pausedSource);await b.activate();assert.deepEqual(b.values(),f.values);
  assert.equal(b.run('legacyIDB.manifest.rev'),1);
 }
 // Loss of a pointer is repairable only with the existing admission and
 // intact manifest. A paused client still enforces that same boundary.
 {
  const f=fixture(),a=f.app();await a.activate();
  a.run('onlineOwner=scope;rememberOfflineAdmission();gameStorage.runAction(()=>gameStorage.setItem(saveKeys[1],JSON.stringify({xp:83})))');
  await a.run('settleLegacyIDB()');const expected=a.values(),pointer=a.run('legacyIDB.markerKey');
  f.memory.delete(pointer);
  const b=f.app(pausedSource);await b.activate();assert.deepEqual(b.values(),expected);
  f.memory.set(scoped(keys[1]),json({xp:99}));
  const c=f.app(pausedSource);await assert.rejects(c.activate(),/legacy-idb-stale/);
  assert.equal(f.memory.get(scoped(keys[1])),json({xp:99}));
 }
 console.log('legacy-idb: migration, 100 grouped saves, chunk budget, quota abort, retry, reopen, two-document CAS, packed source, recovery archive, missing marker and deterministic compatible rollback PASS');
 completed=true;
})().catch(e=>{console.error(e);process.exitCode=1;});
