// Gated gameplay adapter: same synchronous reads, asynchronous durable commit.
// All synchronous writes in one turn are combined; no saved badge before IDB commit.
import { openProgressV2, captureLegacyWithMetadata, progressStorageError } from './storage-local-v2.mjs';
import { createSyncTransport, syncWithRebase } from './storage-sync-v2.mjs';
const KEYS=new Set(['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1']);
const clone=x=>JSON.parse(JSON.stringify(x));
function fault(code){const e=new Error(code);e.code=code;return e;}
export function createGameplayStorage(repo,initial,{onState=()=>{},transport=null}={}){
 let view=initial,draft=clone(initial.save),dirty=false,scheduled=false,inflight=null,failure=null,closed=false,network=null,actionDepth=0;
 const emit=()=>onState({pending:dirty||scheduled||!!inflight,error:failure,revision:view.localRevision});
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
   if(!transport)return {status:'local-only'};
   if(network)return network;
   const canReload=()=>safeToRefresh()&&!dirty&&!inflight&&!scheduled&&!failure&&!closed;
   const job=(async()=>{
    const start=await settled(),{owner,generation,epoch}=start;
    const remote=await transport.discover(owner);
    if(closed)throw fault('gameplay-storage-closed');
    if(remote.generation!==generation||remote.epoch!==epoch)return {status:canReload()?'refresh-required':'deferred-reset'};
    const result=await syncWithRebase(repo,transport,start,{safeToRefresh:false});
    if(result.status==='deferred')return {status:canReload()?'refresh-required':'deferred'};
    await settled();
    const b=await repo.syncBase(owner,generation,epoch),r=await transport.discover(owner);
    if(r.generation!==generation||r.epoch!==epoch)return {status:canReload()?'refresh-required':'deferred-reset'};
    if(r.revision<b.revision||r.cursor<b.cursor)throw fault('remote-revision-regressed');
    if(r.revision>b.revision)return {status:canReload()?'refresh-required':'deferred'};
    const pending=(await repo.readOutbox(owner,generation,epoch,{limit:1})).entries.length;
    return {status:pending||dirty||inflight||scheduled?'pending':'synced'};
   })();
   network=job;
   try{return await job;}finally{network=null;}
  },
  async retry(){if(closed)throw fault('gameplay-storage-closed');if(failure?.code==='stale-view'||failure?.code==='generation-changed'||failure?.code==='repository-closed'||failure?.code==='gameplay-action-failed')throw failure;failure=null;emit();return settled();},
  state(){return {pending:dirty||scheduled||!!inflight,error:failure,revision:view.localRevision};},
  async replaceVerifiedView(next){
   await settled();
   if(next.owner!==view.owner||next.generation!==view.generation||next.epoch!==view.epoch||next.localRevision<view.localRevision)throw fault('generation-changed');
   view=next;draft=clone(next.save);emit();
  },
  close(){closed=true;repo.close();}
 };
}
// Incoming records may be installed only before gameplay scripts run.
export async function prepareAccountGameplay(repo,transport,{owner,readSource,device}){
 const current=await repo.currentAccount(owner);
 let identity;
 try{identity=await transport.discover(owner);}
 catch(e){
  if(!(e instanceof TypeError)||!current||current.state!=='imported')throw e;
  await repo.syncBase(owner,current.generation,current.epoch);
  return repo.hydrate(owner,current.generation,current.epoch);
 }
 if(identity.owner!==owner)throw fault('snapshot-identity');
 if(!current){
  const snapshot=await transport.snapshot(owner,{legacyDevice:device});
  if(snapshot.owner!==owner||snapshot.generation!==identity.generation||snapshot.epoch!==identity.epoch)throw fault('generation-changed');
  const capture=await readSource();
  if(!Object.keys(capture.save).length&&!Object.keys(capture.sync).length&&(!capture.epoch||capture.epoch===snapshot.epoch))return repo.bootstrapSnapshot(snapshot,{readSource});
  const result=await repo.reconcileLegacy(snapshot,{readSource,device});
  if(result.status!=='reconciled')throw fault('legacy-reconciliation-required');
  return result.view;
 }
 if(current.state!=='imported'||current.generation!==identity.generation)throw fault('generation-changed');
 let view=await repo.hydrate(owner,current.generation,current.epoch);
 if(current.epoch!==identity.epoch){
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
export async function openLocalGameplayV2({storage=localStorage,onState=()=>{},onVersionChange=()=>{},transport=createSyncTransport(),device}={}){
 const owner=storage.getItem('hanzi-active-player')||'guest';
 const repo=await openProgressV2({onVersionChange});
 try{
  const readSource=()=>captureLegacyWithMetadata(storage,owner);
  if(owner!=='guest'){
   const view=await prepareAccountGameplay(repo,transport,{owner,readSource,device});
   return createGameplayStorage(repo,view,{onState,transport});
  }
  const current=await repo.currentAccount(owner);
  const view=current?await repo.hydrate(owner,current.generation,current.epoch):await repo.importLegacy({capture:await readSource(),generation:'guest-'+crypto.randomUUID(),readSource});
  return createGameplayStorage(repo,view,{onState});
 }catch(e){repo.close();throw e;}
}
export {progressStorageError};
