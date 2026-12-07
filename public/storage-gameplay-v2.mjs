// Gated gameplay adapter: same synchronous reads, asynchronous durable commit.
// All synchronous writes in one turn are combined; no saved badge before IDB commit.
import { openProgressV2, captureLegacyWithMetadata, progressStorageError } from './storage-local-v2.mjs';
import { createSyncTransport, syncWithRebase } from './storage-sync-v2.mjs';
import { acquireGameplayLock, finishAccountReset, claimGuestAtBoot } from './storage-lifecycle-v2.mjs';
const KEYS=new Set(['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1']);
const clone=x=>JSON.parse(JSON.stringify(x));
function fault(code){const e=new Error(code);e.code=code;return e;}
export function createGameplayStorage(repo,initial,{onState=()=>{},transport=null,releaseLock=()=>{}}={}){
 let view=initial,draft=clone(initial.save),dirty=false,scheduled=false,inflight=null,failure=null,closed=false,network=null,actionDepth=0,resetting=false;
 const emit=()=>onState({pending:dirty||scheduled||!!inflight||resetting,error:failure,revision:view.localRevision});
 const queue=()=>{
  if(scheduled||inflight||failure||closed||actionDepth)return;
  scheduled=true;
  queueMicrotask(()=>{scheduled=false;flush().catch(()=>{});});
 };
 async function flush(){
  if(closed)throw fault('gameplay-storage-closed');
  if(failure)throw failure;
  if(actionDepth)throw fault('gameplay-action-active');
  if(inflight)return inflight;
  if(!dirty){emit();return view;}
  const next=clone(draft);dirty=false;
  const job=(async()=>{
   try{view=await repo.commitSave(view,next);return view;}
   catch(e){dirty=true;failure=e;throw e;}
   finally{inflight=null;emit();if(dirty&&!failure)queue();}
  })();
  inflight=job;emit();
  return job;
 }
 async function settled(){
  while(scheduled||inflight||dirty){
   if(failure)throw failure;
   await flush();
   // A scheduled microtask can still be outstanding after a direct flush.
   await Promise.resolve();
  }
  if(failure)throw failure;
  return view;
 }
 return {
  getItem(key){if(!KEYS.has(key))throw fault('unsupported-save-key');return Object.prototype.hasOwnProperty.call(draft,key)?JSON.stringify(draft[key]):null;},
  setItem(key,raw){
   if(closed)throw fault('gameplay-storage-closed');
   if(resetting)throw fault('reset-pending');
   if(failure?.code==='generation-changed')throw failure;
   if(!KEYS.has(key))throw fault('unsupported-save-key');
   // Preserve latest in-memory draft even if a prior write failed. UI is
   // blocked by the caller on failure; explicit retry must save all changes.
   const value=JSON.parse(raw);
   if(Object.prototype.hasOwnProperty.call(draft,key)&&JSON.stringify(draft[key])===JSON.stringify(value))return;
   draft[key]=value;dirty=true;queue();emit();
  },
  // Synchronous action boundary: group reward, grade and checkpoint. An
  // exception may have mutated game globals, so fail closed and require reload.
  runAction(action,checkpoint){
   if(closed)throw fault('gameplay-storage-closed');
   if(failure)throw failure;
   if(resetting)throw fault('reset-pending');
   if(actionDepth)return action();
   const prior=clone(draft),wasDirty=dirty;
   actionDepth++;
   try{
    const result=action();
    if(result&&typeof result.then==='function')throw fault('async-gameplay-action');
    checkpoint();
    return result;
   }catch(e){
    draft=prior;dirty=wasDirty;failure=fault('gameplay-action-failed');
    failure.cause=e;emit();throw e;
   }finally{actionDepth--;if(dirty&&!failure)queue();emit();}
  },
  settled,
  // Upload only durable changes while the game is running. No hot install.
  async syncCloud({safeToRefresh=()=>false}={}){
   if(resetting)return {status:'reset-pending'};
   if(closed)throw fault('gameplay-storage-closed');
   if(failure?.code==='generation-changed')return {status:'deferred-reset'};
   if(!transport)return {status:'local-only'};
   if(network)return network;
   const canReload=()=>safeToRefresh()&&!dirty&&!inflight&&!scheduled&&!failure&&!closed;
   const fence=()=>{failure=fault('generation-changed');emit();return {status:'deferred-reset'};};
   const job=(async()=>{
    const start=await settled(),{owner,generation,epoch}=start;
    const remote=await transport.discover(owner);
    if(closed)throw fault('gameplay-storage-closed');
    if(remote.generation!==generation||remote.epoch!==epoch)return fence();
    const result=await syncWithRebase(repo,transport,start,{safeToRefresh:false});
    if(result.status==='deferred')return {status:canReload()?'refresh-required':'deferred'};
    await settled();
    const b=await repo.syncBase(owner,generation,epoch),r=await transport.discover(owner);
    if(r.generation!==generation||r.epoch!==epoch)return fence();
    if(r.revision<b.revision||r.cursor<b.cursor)throw fault('remote-revision-regressed');
    if(r.revision>b.revision)return {status:canReload()?'refresh-required':'deferred'};
    const pending=(await repo.readOutbox(owner,generation,epoch,{limit:1})).entries.length;
    return {status:pending||dirty||inflight||scheduled?'pending':'synced'};
   })();
   // Every concurrent caller must share the *handled* promise, not the
   // raw request. Otherwise only the first caller fences on a 401 while
   // a second caller observes an unhandled rejection during sign-out.
   const handled=job.catch(e=>{
    if(e.code==='generation-changed'||e.code==='snapshot-identity'||e.code==='sync-http-401')return fence();
    if(e.code==='sync-network-unavailable')return {status:'offline'};
    throw e;
   }).finally(()=>{if(network===handled)network=null;});
   network=handled;
   return handled;
  },
  async resetAccount({confirmed=false,safeToRefresh=false}={}){
   if(!confirmed||!safeToRefresh||(!transport&&view.owner!=='guest'))throw fault('invalid-reset');
   if(resetting)throw fault('reset-pending');
   resetting=true;emit();
   try{
    if(network)await network;
    const current=await settled();
    if(current.owner==='guest')await repo.rotateGuest(current,{reason:'reset',confirmed,safeToRefresh});
    else{
     const remote=await transport.discover(current.owner);
     const intent=await repo.beginAccountReset(current,{confirmed,remote});
     await finishAccountReset(repo,transport,current,intent);
    }
    // The live globals still refer to the old generation. Require reload.
    failure=fault('generation-changed');
    return {status:'reset'};
   }catch(e){failure=fault('reset-recovery-required');failure.cause=e;throw e;}
   finally{resetting=false;emit();}
  },
  async retry(){if(closed)throw fault('gameplay-storage-closed');if(failure?.code==='stale-view'||failure?.code==='generation-changed'||failure?.code==='repository-closed'||failure?.code==='gameplay-action-failed'||failure?.code==='reset-recovery-required')throw failure;failure=null;emit();return settled();},
  state(){return {pending:dirty||scheduled||!!inflight||resetting,error:failure,revision:view.localRevision,closed};},
  async replaceVerifiedView(next){
   await settled();
   if(next.owner!==view.owner||next.generation!==view.generation||next.epoch!==view.epoch||next.localRevision<view.localRevision)throw fault('generation-changed');
   view=next;draft=clone(next.save);emit();
  },
  close(){if(closed)return;closed=true;repo.close();releaseLock();}
 };
}
// Incoming records may be installed only before gameplay scripts run.
export async function prepareAccountGameplay(repo,transport,{owner,readSource,device}){
 const current=await repo.currentAccount(owner);
 let identity;
 try{identity=await transport.discover(owner);}
 catch(e){
  if(!(e instanceof TypeError)||!current||current.state!=='imported'||current.pendingReset)throw e;
  await repo.syncBase(owner,current.generation,current.epoch);
  return repo.hydrate(owner,current.generation,current.epoch);
 }
 if(identity.owner!==owner)throw fault('snapshot-identity');
 if(current?.state==='imported'&&current.resetGarbage&&current.generation===identity.generation&&current.epoch===identity.epoch)await repo.cleanupResetGarbage(owner,{maxBatches:4});
 if((!current||current.state==='staging'&&current.stream)&&typeof transport.streamSnapshot==='function'){
  const capture=await readSource();
  if(!Object.keys(capture.save).length&&!Object.keys(capture.sync).length&&(!capture.epoch||capture.epoch===identity.epoch))return repo.bootstrapStream(identity,transport,{readSource});
 }
 if((!current||current.state==='staging'&&current.reconcileFetch)&&typeof transport.discoverLegacy==='function'&&typeof transport.streamSnapshot==='function'){
  const result=await repo.reconcileLegacyStream(identity,transport,{readSource,device});
  if(result.status!=='reconciled')throw fault('legacy-reconciliation-required');
  return result.view;
 }
 // Resume only recognized unpublished staging. The repository rechecks
 // exact source and snapshot digests before publishing; changed data stays staged.
 if(!current||current.state==='staging'&&(current.reconcileSource||current.snapshotDigest)&&!current.stream){
  const snapshot=await transport.snapshot(owner,{legacyDevice:device});
  if(snapshot.owner!==owner||snapshot.generation!==identity.generation||snapshot.epoch!==identity.epoch)throw fault('generation-changed');
  const capture=await readSource();
  if(!Object.keys(capture.save).length&&!Object.keys(capture.sync).length&&(!capture.epoch||capture.epoch===snapshot.epoch))return repo.bootstrapSnapshot(snapshot,{readSource});
  const result=await repo.reconcileLegacy(snapshot,{readSource,device});
  if(result.status!=='reconciled')throw fault('legacy-reconciliation-required');
  return result.view;
 }
 if(!['imported','reset-staging'].includes(current.state)||current.generation!==identity.generation)throw fault('generation-changed');
 if(current.state==='reset-staging'){
  const old={owner,generation:current.generation,epoch:current.epoch,localRevision:current.localRevision};
  if(current.pendingReset)return finishAccountReset(repo,transport,old,current.pendingReset);
  if(identity.epoch===old.epoch||typeof transport.streamSnapshot!=='function')throw fault('reset-recovery-required');
  return repo.adoptResetStream(old,identity,transport,{safeToRefresh:true});
 }
 let view=await repo.hydrate(owner,current.generation,current.epoch);
 if(current.pendingReset)return finishAccountReset(repo,transport,view,current.pendingReset);
 if(current.epoch!==identity.epoch){
  if(typeof transport.streamSnapshot==='function')return repo.adoptResetStream(view,identity,transport,{safeToRefresh:true});
  const snapshot=await transport.snapshot(owner);
  if(snapshot.owner!==owner||snapshot.generation!==identity.generation||snapshot.epoch!==identity.epoch)throw fault('generation-changed');
  return repo.adoptResetSnapshot(view,snapshot,{safeToRefresh:true});
 }
 for(let i=0;i<8;i++){
  const b=await repo.syncBase(owner,view.generation,view.epoch);
  try{
   const result=await syncWithRebase(repo,transport,view,{safeToRefresh:true});
   if(result.status==='conflict')throw fault('sync-conflict');
   if(result.status==='rebased'){view=result.view;continue;}
   if(result.status==='acknowledged')continue;
   if(result.status==='empty'){
    const delta=await transport.pull(view,b);
    if(delta.revision===b.revision&&delta.cursor===b.cursor)return view;
    return repo.applyRemoteDelta(view,delta,{safeToRefresh:true});
   }
   throw fault('sync-deferred');
  }catch(e){if(e instanceof TypeError)return view;throw e;}
 }
 return view;
}
export async function openLocalGameplayV2({storage=localStorage,onState=()=>{},onVersionChange=()=>{},transport=createSyncTransport(),device,confirmClaim=()=>false,locks=globalThis.navigator?.locks}={}){
 const releaseLock=await acquireGameplayLock(locks);
 let repo;
 try{
  repo=await openProgressV2({onVersionChange});
  let owner=storage.getItem('hanzi-active-player')||'guest',verified=false;
  // A guest must not silently become a different authenticated account
  // without the server's identity response. Explicit unauthorized != offline.
  try{
   const remote=await transport.discover();
   if(typeof remote.owner!=='string'||!remote.owner||remote.owner==='guest')throw fault('snapshot-identity');
   owner=remote.owner;verified=true;
  }catch(e){
   if(e.code==='sync-http-401'){owner='guest';}
   else if(!(e instanceof TypeError))throw e;
  }
  const readSource=()=>captureLegacyWithMetadata(storage,owner);
  if(owner!=='guest'){
   let view=await prepareAccountGameplay(repo,transport,{owner,readSource,device});
   if(verified)view=await claimGuestAtBoot(repo,transport,view,{readGuest:()=>captureLegacyWithMetadata(storage,'guest'),confirmClaim});
   storage.setItem('hanzi-active-player',owner);
   return createGameplayStorage(repo,view,{onState,transport,releaseLock});
  }
  const current=await repo.currentAccount(owner);
  const view=current?.state==='claimed'
   ?await repo.rotateGuest(current,{reason:'claimed',safeToRefresh:true})
   :current?.state==='imported'?await repo.hydrate(owner,current.generation,current.epoch):await repo.importLegacy({capture:await readSource(),generation:current?.generation??'guest-'+crypto.randomUUID(),readSource});
  storage.setItem('hanzi-active-player',owner);
  return createGameplayStorage(repo,view,{onState,releaseLock});
 }catch(e){repo?.close();releaseLock();throw e;}
}
export {progressStorageError};
