// One experimental gameplay writer per origin, including account transitions.
function fail(code){const e=new Error(code);e.code=code;return e;}
export async function acquireGameplayLock(locks=globalThis.navigator?.locks){
 if(!locks?.request)throw fail('gameplay-lock-unavailable');
 let release;
 const hold=new Promise(resolve=>{release=resolve});
 return new Promise((resolve,reject)=>{
  locks.request('hanzi-storage-v2-gameplay',{mode:'exclusive',ifAvailable:true},async lock=>{
   if(!lock){reject(fail('gameplay-lock-held'));return;}
   resolve(()=>release());
   await hold;
  }).catch(reject);
 });
}
// Authenticated reset intent is persisted BEFORE the first HTTP request.
// Retry the same request even after a lost response or a browser restart.
export async function finishAccountReset(repo,transport,view,intent){
 const {owner,generation,epoch}=view;
 if(!intent||intent.generation!==generation||intent.epoch!==epoch||intent.confirmed!==true)throw fail('reset-intent-invalid');
 let ack;
 try{ack=await transport.reset(owner,intent);}
 catch(e){
  if(e.code!=='revision-conflict')throw e;
  const remote=await transport.discover(owner);
  await repo.cancelRejectedReset(view,intent,remote,{code:e.code,intent});
  // Do not generate another reset ID or silently target the newer revision.
  throw fail('reset-conflict-cancelled');
 }
 if(ack.owner!==owner||ack.generation!==generation||ack.resetId!==intent.resetId||ack.epoch===epoch||ack.revision!==intent.baseRevision+1||ack.cursor!==0)throw fail('reset-receipt-invalid');
 if(typeof transport.streamSnapshot==='function'){
  const identity=await transport.discover(owner);
  if(identity.owner!==owner||identity.generation!==generation||identity.epoch!==ack.epoch||identity.revision<ack.revision)throw fail('reset-snapshot-changed');
  return repo.adoptResetStream(view,identity,transport,{safeToRefresh:true});
 }
 const snapshot=await transport.snapshot(owner);
 if(snapshot.owner!==owner||snapshot.generation!==generation||snapshot.epoch!==ack.epoch||snapshot.revision<ack.revision)throw fail('reset-snapshot-changed');
 return repo.adoptResetSnapshot(view,snapshot,{safeToRefresh:true});
}
export async function claimGuestAtBoot(repo,transport,target,{readGuest,confirmClaim=()=>false}={}){
 if(target.owner==='guest')throw fail('invalid-guest-claim');
 let guest=await repo.currentAccount('guest');
 if(guest?.state==='claimed')return target;
 if(!guest||guest.state==='staging'){
  const capture=await readGuest();
  if(!guest&&!Object.keys(capture.save).length)return target;
  guest=await repo.importLegacy({capture,generation:guest?.generation??'guest-'+crypto.randomUUID(),readSource:readGuest});
 }
 const source=await repo.hydrate('guest',guest.generation,guest.epoch);
 if(!Object.keys(source.save).length)return target;
 if(!await confirmClaim(target.owner))return target;
 const pending=await repo.readOutbox(target.owner,target.generation,target.epoch,{limit:1});
 if(pending.entries.length)throw fail('guest-claim-target-pending');
 const base=await repo.syncBase(target.owner,target.generation,target.epoch);
 const remote=await transport.discover(target.owner);
 if(remote.generation!==target.generation||remote.epoch!==target.epoch||remote.revision!==base.revision||remote.cursor!==base.cursor)throw fail('guest-claim-target-changed');
 const result=await repo.claimGuest(source,target,{confirmed:true,safeToRefresh:true});
 if(result.status!=='claimed')throw fail('guest-claim-conflict');
 return result.view;
}
