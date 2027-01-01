// Exact repository with an isolated IndexedDB implementation. Native browser
// lifecycle tests independently run this same format with real IndexedDB.
import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import {openProgressV2} from '../public/storage-local-v2.mjs';
import {legacyToRecords} from '../public/storage-model-v2.mjs';
import {legacyIdentityRegistry} from '../public/storage-legacy-registry.mjs';
import {recordDelta} from '../public/storage-rebase-v2.mjs';
import {makeScaleFixture} from './storage-scale-fixture.mjs';
const req=r=>new Promise((ok,bad)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
const registry=legacyIdentityRegistry(),data=makeScaleFixture({count:50,matureCards:5,matureReviews:8});
const records=legacyToRecords(data,registry,{}).records,owner='reset-fixture',generation='fixture-generation',epoch='before',nextEpoch='after';
const old={owner,generation,epoch,revision:1,cursor:0},identity={...old,epoch:nextEpoch,revision:2};
const source=()=>({owner,epoch:'',save:{},sync:{}});
const remote=structuredClone(data);remote['hanzi-garden-progress-v2'].xp=99;
const target=legacyToRecords(remote,registry,{}).records;
function transport(list,scope,interrupt=false){
 let stop=interrupt;
 return {discover:async()=>scope,streamSnapshot:async(o,{after='',onPage})=>{
  assert.equal(o,owner);
  for(let i=Number(after||0);i<list.length;i+=200){
   const end=Math.min(i+200,list.length);
   await onPage({after:i?String(i).padStart(15,'0'):'',next:String(end).padStart(15,'0'),records:list.slice(i,end),complete:end===list.length});
   if(stop&&end>=400){stop=false;throw new TypeError('interrupted');}
  }
 }};
}
const count=async(repo,scope)=>repo.run(['records'],'readonly',tx=>req(tx.objectStore('records').index('account').count([owner,scope])));
const readStage=async(repo,stage)=>repo.run(['records'],'readonly',tx=>req(tx.objectStore('records').index('account').getAll([owner,stage.storageGeneration])));
const verifyOld=async repo=>{
 assert.equal(await count(repo,generation),records.length);
 assert.equal(await repo.run(['outbox'],'readonly',tx=>req(tx.objectStore('outbox').index('sequence').count(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER])))),1);
 await assert.rejects(repo.hydrate(owner,generation,epoch),e=>e.code==='import-not-verified');
};
for(const layout of ['pages-v1','legacy-rows']){
 const name='isolated-reset-'+layout;
 let repo=await openProgressV2({name});
 let view=await repo.bootstrapStream(old,transport(records,old),{readSource:source});
 const pending=structuredClone(view.save);pending['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched=2;
 view=await repo.commitSave(view,pending,{mutationId:'old-pending',registry});
 const network=transport(target,identity,true);
 await assert.rejects(repo.adoptResetStream(view,identity,network,{safeToRefresh:true}),TypeError);
 const a=await repo.currentAccount(owner),stage=a.resetStage;
 assert.equal(a.state,'reset-staging');assert.equal(stage.layout,'pages-v1');assert.equal(stage.count,400);
 const rows=await readStage(repo,stage);
 assert(rows.length<400&&rows.every(row=>row.records.length<=200));assert.equal(rows.flatMap(row=>row.records).length,400);
 await verifyOld(repo);
 if(layout==='legacy-rows'){
  // Emulate an interrupted prior-version journal exactly, preserving
  // logical count and cursor. New code must resume that representation.
  await repo.run(['accounts','records'],'readwrite',async tx=>{
   const s=tx.objectStore('records'),account=tx.objectStore('accounts');
   for(const page of rows){
    s.delete([owner,stage.storageGeneration,page.pathKey]);
    for(const record of page.records)s.add({owner,generation:stage.storageGeneration,pathKey:JSON.stringify(record.path),kind:record.kind,cardId:record.cardId??'',record});
   }
   const {layout,...legacy}=stage;await req(account.put({...a,resetStage:legacy}));
  });
  assert.equal(await count(repo,stage.storageGeneration),400);
 }else{
  // A quota/abort during batch write must not advance the cursor, touch
  // the active records or remove old pending changes.
  const run=repo.run.bind(repo);let injected=false;
  repo.run=(names,mode,fn)=>run(names,mode,async tx=>{
   const r=await fn(tx);
   if(!injected&&mode==='readwrite'&&r?.resetStage?.count>400){injected=true;throw new DOMException('synthetic full','QuotaExceededError');}
   return r;
  });
  await assert.rejects(repo.adoptResetStream(view,identity,network,{safeToRefresh:true}),e=>e.name==='QuotaExceededError');
  repo.run=run;assert(injected);assert.equal((await repo.currentAccount(owner)).resetStage.count,400);
  await verifyOld(repo);
  // A corrupt shadow page must fail closed on publication before old data
  // is touched. Restore only this test-owned page for an exact retry.
  await repo.run(['records'],'readwrite',tx=>req(tx.objectStore('records').put({...rows[0],start:1})));
  await assert.rejects(repo.adoptResetStream(view,identity,network,{safeToRefresh:true}),e=>e.code==='snapshot-verification-failed');
  await verifyOld(repo);
  await repo.run(['records'],'readwrite',tx=>req(tx.objectStore('records').put(rows[0])));
 }
 repo.close();repo=await openProgressV2({name});
 const restored=await repo.adoptResetStream(view,identity,network,{safeToRefresh:true});
 assert.equal(restored.epoch,nextEpoch);assert.equal(JSON.stringify(restored.save),JSON.stringify(remote));
 assert.deepEqual(recordDelta(target,restored.records),{puts:[],deletes:[]});
 assert.equal((await repo.readOutbox(owner,generation,nextEpoch)).entries.length,0);
 assert.equal(await count(repo,stage.storageGeneration),0);assert.equal((await repo.currentAccount(owner)).resetGarbage,undefined);
 repo.close();repo=await openProgressV2({name});
 assert.equal(JSON.stringify((await repo.hydrate(owner,generation,nextEpoch)).save),JSON.stringify(remote));
 repo.close();console.log(layout+' PASS: '+records.length+' records, initial 400 logical / '+rows.length+' physical shadow rows; exact reopen, old outbox fence and cleanup');
}
