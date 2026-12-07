// Gated gameplay adapter: same synchronous reads, asynchronous durable commit.
// All synchronous writes in one turn are combined; no saved badge before IDB commit.
import { openProgressV2, captureLegacyWithMetadata, progressStorageError } from './storage-local-v2.mjs';
const KEYS=new Set(['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1']);
const clone=x=>JSON.parse(JSON.stringify(x));
function fault(code){const e=new Error(code);e.code=code;return e;}
export function createGameplayStorage(repo,initial,{onState=()=>{}}={}){
 let view=initial,draft=clone(initial.save),dirty=false,scheduled=false,inflight=null,failure=null,closed=false;
 const emit=()=>onState({pending:dirty||scheduled||!!inflight,error:failure,revision:view.localRevision});
 const queue=()=>{
  if(scheduled||inflight||failure||closed)return;
  scheduled=true;
  queueMicrotask(()=>{scheduled=false;flush().catch(()=>{});});
 };
 async function flush(){
  if(closed)throw fault('gameplay-storage-closed');
  if(failure)throw failure;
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
  settled,
  async retry(){if(closed)throw fault('gameplay-storage-closed');if(failure?.code==='stale-view'||failure?.code==='generation-changed'||failure?.code==='repository-closed')throw failure;failure=null;emit();return settled();},
  state(){return {pending:dirty||scheduled||!!inflight,error:failure,revision:view.localRevision};},
  async replaceVerifiedView(next){
   await settled();
   if(next.owner!==view.owner||next.generation!==view.generation||next.epoch!==view.epoch||next.localRevision<view.localRevision)throw fault('generation-changed');
   view=next;draft=clone(next.save);emit();
  },
  close(){closed=true;repo.close();}
 };
}
// This first real-gameplay integration is guest-only, local-only and
// compile-time disabled. No auth transition, live reset or cloud activation.
export async function openLocalGameplayV2({storage=localStorage,onState=()=>{},onVersionChange=()=>{}}={}){
 const owner='guest';
 if((storage.getItem('hanzi-active-player')||'guest')!==owner)throw fault('v2-authenticated-cutover-disabled');
 const repo=await openProgressV2({onVersionChange});
 try{
  const current=await repo.currentAccount(owner);
  let view;
  if(current){view=await repo.hydrate(owner,current.generation,current.epoch);}
  else{
   const readSource=()=>captureLegacyWithMetadata(storage,owner);
   const capture=await readSource();
   view=await repo.importLegacy({capture,generation:'guest-'+crypto.randomUUID(),readSource});
  }
  return createGameplayStorage(repo,view,{onState});
 }catch(e){repo.close();throw e;}
}
export {progressStorageError};
