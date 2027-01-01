// IndexedDB V2 repository. Not selected by live gameplay until sync integration passes.
const STREAM_WRITE_RECORDS=4000,STREAM_WRITE_BYTES=8*1024*1024;
import { legacyToRecords, recordsToLegacy } from './storage-model-v2.mjs';
import { legacyIdentityRegistry } from './storage-legacy-registry.mjs';
import { recordDelta, reconstructSyncBase, planRebase } from './storage-rebase-v2.mjs';
import { planLegacyReconciliation, planGuestClaim } from './storage-reconcile-v2.mjs';
import { sealRecovery, openRecovery, recoveryCompatibility, verifyRecoveryBaseline } from './storage-recovery-v2.mjs';
const SAVE_KEYS=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const STORES=['accounts','records','outbox','imports'];
const NAME='hanzi-progress-v2';
const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
const txDone=tx=>new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new DOMException('Transaction aborted','AbortError'));tx.onerror=()=>{};});
const pathKey=r=>JSON.stringify(r.path);
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const clone=v=>JSON.parse(JSON.stringify(v));
function fail(code,message=code){const e=new Error(message);e.code=code;return e;}
function identity(owner,generation){
 if(typeof owner!=='string'||!owner||owner.length>512||typeof generation!=='string'||!generation||generation.length>128)throw fail('invalid-account');
}
function safeParse(raw){
 try{return JSON.parse(raw);}catch{throw fail('invalid-legacy-json');}
}
async function digest(value){
 const b=new TextEncoder().encode(JSON.stringify(value));
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function schema(db,tx){
 if(!db.objectStoreNames.contains('accounts'))db.createObjectStore('accounts',{keyPath:'owner'});
 if(!db.objectStoreNames.contains('records')){
  const s=db.createObjectStore('records',{keyPath:['owner','generation','pathKey']});
  s.createIndex('account',['owner','generation']);
  s.createIndex('kind',['owner','generation','kind']);
  s.createIndex('card',['owner','generation','cardId']);
 }
 if(!db.objectStoreNames.contains('outbox')){
  const s=db.createObjectStore('outbox',{keyPath:['owner','generation','mutationId']});
  s.createIndex('sequence',['owner','generation','sequence'],{unique:true});
 }
 if(!db.objectStoreNames.contains('imports'))db.createObjectStore('imports',{keyPath:['owner','generation']});
}
export async function openProgressV2({name=NAME,version=1,onBlocked=()=>{},onVersionChange=()=>{},factory=globalThis.indexedDB}={}){
 if(!factory)throw fail('indexeddb-unavailable');
 return new Promise((resolve,reject)=>{
  const request=factory.open(name,version);let blocked=false;
  request.onupgradeneeded=()=>schema(request.result,request.transaction);
  request.onblocked=()=>{blocked=true;try{onBlocked();}finally{reject(fail('upgrade-blocked'));}};
  request.onerror=()=>reject(request.error||fail('open-failed'));
  request.onsuccess=()=>{
   const db=request.result;
   if(blocked){db.close();return;}
   if(STORES.some(s=>!db.objectStoreNames.contains(s))){db.close();reject(fail('schema-missing'));return;}
   const api=new ProgressRepository(db);
   db.onversionchange=()=>{api.close();onVersionChange();};
   db.onclose=()=>{api.closed=true;};
   resolve(api);
  };
 });
}
// Capture only the explicit owner. Never infer owner from the active-player key.
// Unscoped old keys can be imported only into guest; conflicting sources fail closed.
export function captureLegacyLocal(storage,owner,existingSyncMetadata={}){
 if(typeof owner!=='string'||!owner)throw fail('invalid-account');
 if(!plain(existingSyncMetadata))throw fail('invalid-sync-metadata');
 const prefix='hanzi-user:'+owner+':',raw={},save={};
 // Legacy incoming install and baseline may not have committed together.
 // Never stage or publish a V2 migration from an unresolved recovery source.
 // Do not remove or reinterpret the recovery record in this read-only path.
 if(storage.getItem(prefix+'incoming-install-v1')!==null||own(existingSyncMetadata,'incoming-install-v1'))throw fail('legacy-incoming-recovery-required');
 const legacyFlag=storage.getItem('hanzi-legacy-imported');
 for(const k of SAVE_KEYS){
  const scoped=storage.getItem(prefix+k),unscoped=owner==='guest'&&legacyFlag!=='1'?storage.getItem(k):null;
  if(scoped!==null&&unscoped!==null&&!exact(safeParse(scoped),safeParse(unscoped)))throw fail('legacy-source-conflict');
  raw[k]={scoped,unscoped};
  const chosen=scoped??unscoped;
  if(chosen!==null)Object.defineProperty(save,k,{value:safeParse(chosen),enumerable:true,writable:true,configurable:true});
 }
 const sync={};
 for(const k of ['baseline','pending']){
  const old=storage.getItem(prefix+k);
  // Existing cloud-save prefers localStorage metadata, then its metadata IDB.
  raw[k]=old;
  if(old!==null)sync[k]=safeParse(old);
  else if(own(existingSyncMetadata,k))sync[k]=clone(existingSyncMetadata[k]);
 }
 const epoch=storage.getItem(prefix+'reset-epoch')??'';
 return {owner,epoch,raw,save,sync,legacyFlag:owner==='guest'?legacyFlag:null};
}
export async function captureLegacyWithMetadata(storage,owner,{factory=globalThis.indexedDB}={}){
 // Read existing metadata DB without creating it if databases() can confirm absence.
 // Otherwise open read-only, abort creation on upgrade and treat absent DB as empty.
 const metadata=await new Promise((resolve,reject)=>{
  if(!factory){reject(fail('indexeddb-unavailable'));return;}
  const r=factory.open('hanzi-sync-metadata');let absent=false;
  r.onupgradeneeded=()=>{absent=true;r.transaction.abort();};
  r.onblocked=()=>reject(fail('legacy-metadata-blocked'));
  r.onerror=()=>absent?resolve({}):reject(r.error||fail('legacy-metadata-read'));
  r.onsuccess=async()=>{
   const db=r.result;
   try{
    if(!db.objectStoreNames.contains('metadata'))throw fail('legacy-metadata-schema');
    const tx=db.transaction('metadata','readonly'),done=txDone(tx),store=tx.objectStore('metadata');
    const keys=['baseline','pending','incoming-install-v1'];
    const entries=await Promise.all(keys.map(k=>req(store.get('hanzi-user:'+owner+':'+k))));
    await done;const value={};keys.forEach((k,i)=>{if(entries[i]!==undefined)value[k]=entries[i];});resolve(value);
   }catch(e){reject(e);}finally{db.close();}
  };
 });
 return captureLegacyLocal(storage,owner,metadata);
}
function row(owner,generation,record){
 return {owner,generation,pathKey:pathKey(record),kind:record.kind,cardId:record.cardId??'',record};
}
// Reset-only journal format, not a new active-record schema. Each page holds
// up to 200 records / ~512 KiB (an already-bounded individual large record
// may occupy its own page). Cursor and all pages commit together. At publish,
// require contiguous page starts, record count and the normal full graph
// reconstruction/duplicate/orphan checks before touching active records.
const RESET_PAGE_RECORDS=200,RESET_PAGE_BYTES=512*1024;
const resetPageKey=start=>'reset-page:'+String(start).padStart(15,'0');
function writeResetPages(store,owner,generation,start,records){
 let page=[],bytes=0,pos=start;
 const flush=()=>{
  if(!page.length)return;
  store.add({owner,generation,pathKey:resetPageKey(pos),kind:'reset-page',start:pos,records:page});
  pos+=page.length;page=[];bytes=0;
 };
 for(const record of records){
  const size=JSON.stringify(record).length*3;
  if(page.length&&(page.length>=RESET_PAGE_RECORDS||bytes+size>RESET_PAGE_BYTES))flush();
  page.push(record);bytes+=size;
 }
 flush();
}
function readResetPages(rows,expected){
 const records=[];
 for(const page of rows){
  if(page.kind!=='reset-page'||page.start!==records.length||page.pathKey!==resetPageKey(page.start)||!Array.isArray(page.records)||page.records.length<1||page.records.length>RESET_PAGE_RECORDS)throw fail('snapshot-verification-failed');
  for(const r of page.records)records.push(r);
  if(records.length>expected)throw fail('snapshot-verification-failed');
 }
 if(records.length!==expected)throw fail('snapshot-verification-failed');
 return records;
}
function accountCheck(account,generation,epoch){
 if(!account||account.generation!==generation||account.epoch!==epoch)throw fail('generation-changed');
}
class ProgressRepository{
 constructor(db){this.db=db;this.closed=false;}
 close(){this.closed=true;this.db.close();}
 transaction(names,mode){
  if(this.closed)throw fail('repository-closed');
  // strict durability where supported, fallback for engines lacking the option.
  if(mode==='readwrite'){try{return this.db.transaction(names,mode,{durability:'strict'});}catch(e){if(e.name!=='TypeError'&&!(e instanceof TypeError))throw e;}}
  return this.db.transaction(names,mode);
 }
 async run(names,mode,fn){
  const tx=this.transaction(names,mode),done=txDone(tx);done.catch(()=>{});
  // Record the first native request failure without preventing its default
  // abort. Later requests in the same transaction can report AbortError.
  let firstError;
  tx.addEventListener('error',event=>{const e=event.target?.error;if(e&&e.name!=='AbortError'&&!firstError)firstError=e;});
  try{const result=await fn(tx);await done;return result;}
  catch(error){try{tx.abort();}catch{}await done.catch(()=>{});throw error?.name==='AbortError'&&firstError?firstError:error;}
 }
 async currentAccount(owner){
  if(typeof owner!=='string'||!owner)throw fail('invalid-account');
  return this.run(['accounts'],'readonly',tx=>req(tx.objectStore('accounts').get(owner)));
 }
 async importLegacy({capture,generation,registry=legacyIdentityRegistry(),readSource}){
  const {owner,epoch,save,sync}=capture;
  identity(owner,generation);
  if(typeof epoch!=='string'||!plain(save)||!plain(sync)||typeof readSource!=='function')throw fail('invalid-import');
  const frozen=clone(capture),sourceDigest=await digest(frozen);
  const bundle=legacyToRecords(frozen.save,registry,{legacySync:frozen.sync});
  if(!exact(recordsToLegacy(bundle).save,frozen.save))throw fail('lossy-import');
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  const account={owner,generation,epoch,localRevision:0,state:'staging',sourceDigest,metadata:bundle.accountMetadata};
  await this.run(['accounts','records','imports'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),existing=await req(accounts.get(owner));
   if(existing){
    accountCheck(existing,generation,epoch);
    if(existing.sourceDigest!==sourceDigest)throw fail('legacy-source-changed');
    return;
   }
   const records=tx.objectStore('records'),imports=tx.objectStore('imports');
   await req(accounts.add(account));
   // Issue all requests synchronously in the transaction task. No network/crypto awaits here.
   await Promise.all([req(imports.add({owner,generation,sourceDigest,capture:frozen})),...bundle.records.map(r=>req(records.add(row(owner,generation,r))))]);
  });
  // A source can change after the transaction. Do not report verified import in that case.
  // The original and staged copy remain intact for explicit reconciliation.
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  await this.run(['accounts','records'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),existing=await req(accounts.get(owner));
   accountCheck(existing,generation,epoch);
   if(existing.sourceDigest!==sourceDigest)throw fail('legacy-source-changed');
   if(existing.state==='imported')return;
   if(existing.state!=='staging'||existing.localRevision!==0)throw fail('import-verification-failed');
   const rows=await req(tx.objectStore('records').index('account').getAll([owner,generation]));
   const restored=recordsToLegacy({version:2,accountMetadata:existing.metadata,records:rows.map(r=>r.record)});
   if(!exact(restored.save,frozen.save)||!exact(restored.accountMetadata,bundle.accountMetadata))throw fail('import-verification-failed');
   await req(accounts.put({...existing,state:'imported'}));
  });
  return this.hydrate(owner,generation,epoch);
 }
 async hydrate(owner,generation,epoch){
  identity(owner,generation);
  return this.run(['accounts','records'],'readonly',async tx=>{
   const account=await req(tx.objectStore('accounts').get(owner));accountCheck(account,generation,epoch);
   if(account.state!=='imported')throw fail('import-not-verified');
   const rows=await req(tx.objectStore('records').index('account').getAll([owner,generation]));
   const records=rows.map(r=>{if(r.pathKey!==pathKey(r.record)||r.kind!==r.record.kind)throw fail('record-corrupt');return r.record;});
   const {save,accountMetadata}=recordsToLegacy({version:2,accountMetadata:account.metadata,records});
   return {owner,generation,epoch,localRevision:account.localRevision,metadata:accountMetadata,records,save};
  });
 }
 // Bootstrap an authenticated new device only if it has no legacy progress or
 // pending metadata for that owner. Guest data is not implicitly claimed.
 // Stream a verified snapshot into durable bounded staging transactions.
 // No legacy import, guest claim, or live writes can use the staging view.
 async bootstrapStream(identity,transport,{readSource}={}){
  const {owner,generation,epoch,revision,cursor}=identity;
  if(owner==='guest'||typeof readSource!=='function'||!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(cursor)||cursor<0)throw fail('invalid-snapshot');
  const source=await readSource();
  if(source.owner!==owner||Object.keys(source.save).length||Object.keys(source.sync).length||(source.epoch&&source.epoch!==epoch))throw fail('legacy-reconciliation-required');
  const sourceDigest=await digest(source);
  const scope={owner,generation,epoch,revision,cursor,sourceDigest};
  const matches=a=>a?.state==='staging'&&!a.stream?.discarding&&exact(a.stream?.scope,scope)&&a.localRevision===0;
  // An obsolete stream has never been playable or writable. Only discard
  // that unpublished staging generation, never a verified local account,
  // legacy source, or any queued learning. Cleanup is itself resumable.
  const prior=await this.currentAccount(owner);
  if(prior?.state==='staging'&&prior.stream&&!matches(prior)){
   if(prior.localRevision!==0||prior.stream.scope?.owner!==owner||prior.sourceDigest!==sourceDigest||prior.stream.scope.sourceDigest!==sourceDigest)throw fail('snapshot-stage-changed');
   if(!exact(await transport.discover(owner),identity)||await digest(await readSource())!==sourceDigest)throw fail('snapshot-changed');
   let done=false;
   while(!done){
    done=await this.run(['accounts','records','outbox','imports'],'readwrite',async tx=>{
     const accounts=tx.objectStore('accounts'),old=await req(accounts.get(owner));
     if(!old||old.state!=='staging'||old.localRevision!==0||old.generation!==prior.generation||old.epoch!==prior.epoch||old.sourceDigest!==sourceDigest||!exact(old.stream?.scope,prior.stream.scope))throw fail('stale-view');
     const pending=await req(tx.objectStore('outbox').index('sequence').count(IDBKeyRange.bound([owner,old.generation,0],[owner,old.generation,Number.MAX_SAFE_INTEGER])));
     if(pending||await req(tx.objectStore('imports').get([owner,old.generation])))throw fail('snapshot-stage-has-local-data');
     const records=tx.objectStore('records'),keys=await req(records.index('account').getAllKeys([owner,old.generation],1000));
     await Promise.all(keys.map(k=>req(records.delete(k))));
     if(keys.length){await req(accounts.put({...old,stream:{...old.stream,discarding:true}}));return false;}
     await req(accounts.delete(owner));return true;
    });
   }
  }
  let a=await this.run(['accounts'],'readwrite',async tx=>{
   const s=tx.objectStore('accounts'),old=await req(s.get(owner));
   if(old){
    if(!matches(old))throw fail('snapshot-stage-changed');
    return old;
   }
   const fresh={owner,generation,epoch,state:'staging',localRevision:0,metadata:{},sourceDigest,sync:{revision,cursor},stream:{scope,after:'',count:0,complete:false}};
   await req(s.add(fresh));return fresh;
  });
  // Reopening a finished-but-unpublished stage still verifies the remote
  // revision. If it changed, preserve staging and fail closed.
  if(!a.stream.complete){
   // Network pages stay bounded to 200; amortize the strict-durable
   // IndexedDB transaction over up to twenty verified pages. Flush on
   // interruption as well, so a successful prefix is still resumable.
   let buffer=[],bufferBytes=0,last=a.stream.after,complete=false,writeFailed=false;
   const flush=async()=>{
    if(!buffer.length&&!complete)return;
    try{
     a=await this.run(['accounts','records'],'readwrite',async tx=>{
      const accounts=tx.objectStore('accounts'),current=await req(accounts.get(owner));
      if(!matches(current)||!exact(current.stream,a.stream))throw fail('stale-view');
      const s=tx.objectStore('records');
      // Queue the native add requests without one JS promise/callback per row.
      // Unhandled IDB request errors abort this strict transaction by default;
      // the account cursor is in the SAME transaction and run awaits completion.
      // A synchronous add failure also aborts through run's catch.
      for(const r of buffer)s.add(row(owner,generation,r));
      const next={...current,stream:{scope,after:last,count:current.stream.count+buffer.length,complete}};
      await req(accounts.put(next));return next;
     });
     buffer=[];bufferBytes=0;
    }catch(e){writeFailed=true;throw e;}
   };
   try{
    await transport.streamSnapshot(owner,{identity,after:a.stream.after,onPage:async page=>{
     if(complete||!Array.isArray(page.records)||page.records.length>200||page.after!==last||typeof page.next!=='string'||typeof page.complete!=='boolean'||(!page.complete&&page.next<=page.after))throw fail('snapshot-cursor');
     const size=page.records.reduce((n,r)=>n+JSON.stringify(r).length*3,0);
     if(buffer.length&&(buffer.length+page.records.length>STREAM_WRITE_RECORDS||bufferBytes+size>STREAM_WRITE_BYTES))await flush();
     buffer.push(...page.records);bufferBytes+=size;last=page.next;complete=page.complete;
     if(complete||buffer.length>=STREAM_WRITE_RECORDS||bufferBytes>=STREAM_WRITE_BYTES)await flush();
    }});
    if(!complete)throw fail('snapshot-incomplete');
   }catch(e){if(!writeFailed&&buffer.length)await flush();throw e;}
  }
  const end=await transport.discover(owner);
  if(!exact(end,identity)||!a.stream.complete)throw fail('snapshot-changed');
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  // Single full reconstruction at final publication, no second full getAll
  // or duplicate record comparison. Earlier pages were verified and each
  // cursor advance committed atomically with its records.
  return this.run(['accounts','records'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),current=await req(accounts.get(owner));
   if(!matches(current)||!exact(current.stream,a.stream))throw fail('stale-view');
   const rows=await req(tx.objectStore('records').index('account').getAll([owner,generation]));
   if(rows.length!==a.stream.count)throw fail('snapshot-verification-failed');
   const records=rows.map(r=>{if(r.pathKey!==pathKey(r.record)||r.kind!==r.record.kind)throw fail('record-corrupt');return r.record;});
   const {save}=recordsToLegacy({version:2,accountMetadata:{},records});
   const {stream,...published}=current;
   await req(accounts.put({...published,state:'imported'}));
   return {owner,generation,epoch,localRevision:0,metadata:{},records,save};
  });
 }
 async bootstrapSnapshot(snapshot,{readSource}={}){
  const {owner,generation,epoch,revision,cursor,records}=snapshot;
  identity(owner,generation);
  if(owner==='guest'||typeof epoch!=='string'||!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(cursor)||cursor<0||!Array.isArray(records)||typeof readSource!=='function')throw fail('invalid-snapshot');
  const restored=recordsToLegacy({version:2,accountMetadata:{},records});
  const frozen=clone(snapshot),snapshotDigest=await digest(frozen);
  const source=await readSource();
  if(source.owner!==owner||Object.keys(source.save).length||Object.keys(source.sync).length||(source.epoch&&source.epoch!==epoch))throw fail('legacy-reconciliation-required');
  const sourceDigest=await digest(source);
  await this.run(['accounts','records'],'readwrite',async tx=>{
   const a=tx.objectStore('accounts'),old=await req(a.get(owner));
   if(old){
    accountCheck(old,generation,epoch);
    if(old.snapshotDigest!==snapshotDigest||old.sourceDigest!==sourceDigest||old.localRevision!==0||!['staging','imported'].includes(old.state))throw fail('bootstrap-existing-account');
    return;
   }
   await req(a.add({owner,generation,epoch,localRevision:0,state:'staging',snapshotDigest,sourceDigest,metadata:{},sync:{revision,cursor}}));
   const s=tx.objectStore('records');await Promise.all(records.map(r=>req(s.add(row(owner,generation,r)))));
  });
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  await this.run(['accounts','records'],'readwrite',async tx=>{
   const s=tx.objectStore('accounts'),a=await req(s.get(owner));accountCheck(a,generation,epoch);
   if(a.localRevision!==0||a.snapshotDigest!==snapshotDigest||a.sourceDigest!==sourceDigest)throw fail('stale-view');
   const rows=await req(tx.objectStore('records').index('account').getAll([owner,generation]));
   const actual=rows.map(r=>r.record);
   const d=recordDelta(records,actual);if(d.puts.length||d.deletes.length||!exact(recordsToLegacy({version:2,accountMetadata:{},records:actual}).save,restored.save))throw fail('snapshot-verification-failed');
   await req(s.put({...a,state:'imported'}));
  });
  return this.hydrate(owner,generation,epoch);
 }
 // Only a freshly verified remote snapshot of a different epoch may replace
 // local state. Old queued writes and receipts cannot cross the reset fence.
 // Caller must stop gameplay before this transaction; no automatic live caller.
 // Freeze a confirmed account reset in the same account record. Normal
 // gameplay writes cannot overtake it; the exact request survives restart.
 async beginAccountReset(view,{confirmed=false,remote,resetId=crypto.randomUUID()}={}){
  if(!confirmed||view.owner==='guest')throw fail('invalid-reset');
  const {owner,generation,epoch,localRevision}=view;
  if(!remote||remote.owner!==owner||remote.generation!==generation||remote.epoch!==epoch||!Number.isSafeInteger(remote.revision)||typeof resetId!=='string'||!resetId||resetId.length>64)throw fail('generation-changed');
  return this.run(['accounts'],'readwrite',async tx=>{
   const s=tx.objectStore('accounts'),a=await req(s.get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||a.localRevision!==localRevision||!a.sync)throw fail('stale-view');
   if(a.pendingReset)return a.pendingReset;
   if(a.sync.revision!==remote.revision||a.sync.cursor!==remote.cursor)throw fail('revision-conflict');
   const pendingReset={generation,epoch,baseRevision:remote.revision,resetId,confirmed:true};
   await req(s.put({...a,pendingReset}));return pendingReset;
  });
 }
 // A claimed guest is immutable. Start another generation without importing
 // the retained legacy source again. Preserve the old claim and records.
 async rotateGuest(view,{confirmed=false,safeToRefresh=false,reason,generation='guest-'+crypto.randomUUID(),epoch=crypto.randomUUID()}={}){
  if(!safeToRefresh||view.owner!=='guest'||!['claimed','reset'].includes(reason)||(reason==='reset'&&!confirmed))throw fail('invalid-guest-rotation');
  identity('guest',generation);
  if(generation===view.generation||typeof epoch!=='string'||!epoch||epoch===view.epoch)throw fail('invalid-guest-rotation');
  const root=legacyToRecords({},legacyIdentityRegistry(),{});
  await this.run(['accounts','records','outbox','imports'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),old=await req(accounts.get('guest'));
   accountCheck(old,view.generation,view.epoch);
   if(old.localRevision!==view.localRevision||old.state!==(reason==='claimed'?'claimed':'imported'))throw fail('stale-view');
   const s=tx.objectStore('records'),out=tx.objectStore('outbox'),imports=tx.objectStore('imports');
   if(await req(s.index('account').count(['guest',generation]))||await req(imports.get(['guest',generation]))||await req(out.index('sequence').count(IDBKeyRange.bound(['guest',generation,0],['guest',generation,Number.MAX_SAFE_INTEGER]))))throw fail('generation-exists');
   if(reason==='claimed'){
    const backup=await req(imports.get(['guest',old.generation]));
    // Retired metadata is separate from the original checksummed capture.
    await req(imports.put({...backup,owner:'guest',generation:old.generation,retiredAccount:old}));
   }else{
    const keys=await req(s.index('account').getAllKeys(['guest',old.generation]));
    const queue=await req(out.index('sequence').getAllKeys(IDBKeyRange.bound(['guest',old.generation,0],['guest',old.generation,Number.MAX_SAFE_INTEGER])));
    await Promise.all([...keys.map(k=>req(s.delete(k))),...queue.map(k=>req(out.delete(k))),req(imports.delete(['guest',old.generation]))]);
   }
   await Promise.all(root.records.map(r=>req(s.add(row('guest',generation,r)))));
   await req(accounts.put({owner:'guest',generation,epoch,localRevision:0,state:'imported',metadata:{},legacyImportClosed:true}));
  });
  return this.hydrate('guest',generation,epoch);
 }
 // A rejected reset may be cancelled only with a definite server CAS conflict
 // and a fresh same-epoch revision that has advanced beyond the frozen request.
 async cancelRejectedReset(view,intent,remote,rejection){
  const {owner,generation,epoch,localRevision}=view;
  if(rejection?.code!=='revision-conflict'||!exact(rejection.intent,intent)||remote?.owner!==owner||remote.generation!==generation||remote.epoch!==epoch||!Number.isSafeInteger(remote.revision)||remote.revision<=intent.baseRevision)throw fail('reset-rejection-proof-required');
  await this.run(['accounts'],'readwrite',async tx=>{
   const s=tx.objectStore('accounts'),a=await req(s.get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||a.localRevision!==localRevision||!exact(a.pendingReset,intent))throw fail('stale-view');
   const {pendingReset,...next}=a;await req(s.put(next));
  });
  return view;
 }
 // Verified remote epoch staging. Use an isolated physical record scope,
 // never expose it to gameplay, and preserve the old epoch until publication.
 // Private shadow cleanup after verified atomic publication. A failed
 // cleanup cannot invalidate the published epoch or touch active records.
 async cleanupResetGarbage(owner,{maxBatches=Number.MAX_SAFE_INTEGER}={}){
  if(typeof owner!=='string'||!owner||!Number.isSafeInteger(maxBatches)||maxBatches<1)throw fail('invalid-cleanup');
  for(let i=0;i<maxBatches;i++){
   let done;
   try{
    done=await this.run(['accounts','records'],'readwrite',async tx=>{
     const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner)),g=a?.resetGarbage;
     if(!g)return true;
     if(a.state!=='imported'||typeof g!=='string'||!g.startsWith('reset-stage-')||g===a.generation)throw fail('invalid-reset-cleanup');
     const s=tx.objectStore('records'),keys=await req(s.index('account').getAllKeys([owner,g],STREAM_WRITE_RECORDS));
     for(const k of keys)s.delete(k);
     if(keys.length<STREAM_WRITE_RECORDS){const {resetGarbage,...clean}=a;await req(accounts.put(clean));return true;}
     return false;
    });
   }catch(e){if(e.name==='QuotaExceededError'||e.name==='AbortError')return false;throw e;}
   if(done)return true;
  }
  return false;
 }
 async adoptResetStream(view,identity,transport,{safeToRefresh=false}={}){
  if(!safeToRefresh)throw fail('gameplay-active');
  const {owner,generation,epoch,localRevision}=view;
  if(owner==='guest'||identity.owner!==owner||identity.generation!==generation||typeof identity.epoch!=='string'||!identity.epoch||identity.epoch===epoch||!Number.isSafeInteger(identity.revision)||identity.revision<0||!Number.isSafeInteger(identity.cursor)||identity.cursor<0||typeof transport.streamSnapshot!=='function')throw fail('invalid-reset-snapshot');
  const scope={owner,generation,epoch:identity.epoch,revision:identity.revision,cursor:identity.cursor};
  const same=r=>r&&Object.keys(scope).every(k=>r[k]===scope[k]);
  const oldMatches=a=>a?.owner===owner&&a.generation===generation&&a.epoch===epoch&&a.localRevision===localRevision&&a.sync&&scope.revision>a.sync.revision;
  const matches=a=>oldMatches(a)&&a.state==='reset-staging'&&exact(a.resetStage?.scope,scope)&&!a.resetStage.discarding;
  if(!same(await transport.discover(owner)))throw fail('snapshot-changed');
  const prior=await this.currentAccount(owner);
  if(prior?.resetGarbage&&!await this.cleanupResetGarbage(owner))throw fail('reset-cleanup-pending');
  if(prior?.state==='reset-staging'&&!matches(prior)){
   if(!oldMatches(prior)||!prior.resetStage?.storageGeneration||prior.resetStage.storageGeneration===generation)throw fail('stale-view');
   let done=false;
   while(!done)done=await this.run(['accounts','records'],'readwrite',async tx=>{
    const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
    if(!oldMatches(a)||a.state!=='reset-staging'||a.resetStage.storageGeneration!==prior.resetStage.storageGeneration||!exact(a.resetStage.scope,prior.resetStage.scope))throw fail('stale-view');
    const s=tx.objectStore('records'),keys=await req(s.index('account').getAllKeys([owner,a.resetStage.storageGeneration],1000));
    for(const k of keys)s.delete(k);
    // Keep the old epoch fenced even if cleanup finishes before restart.
    await req(accounts.put({...a,resetStage:{...a.resetStage,discarding:true}}));
    return !keys.length;
   });
  }
  let stage=await this.run(['accounts','records'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
   if(!oldMatches(a))throw fail('stale-view');
   if(matches(a))return a;
   if(a.state!=='imported'&&!(a.state==='reset-staging'&&a.resetStage.discarding&&a.resetStage.storageGeneration===prior?.resetStage?.storageGeneration))throw fail('stale-view');
   const s=tx.objectStore('records');
   if(a.resetStage&&await req(s.index('account').count([owner,a.resetStage.storageGeneration])))throw fail('stale-view');
   const storageGeneration='reset-stage-'+crypto.randomUUID();
   if(await req(s.index('account').count([owner,storageGeneration])))throw fail('generation-exists');
   const next={...a,state:'reset-staging',resetStage:{scope,storageGeneration,layout:'pages-v1',after:'',count:0,complete:false}};
   await req(accounts.put(next));return next;
  });
  if(stage.resetStage.layout!==undefined&&stage.resetStage.layout!=='pages-v1')throw fail('invalid-reset-stage-layout');
  if(!stage.resetStage.complete){
   let buffer=[],bytes=0,last=stage.resetStage.after,complete=false,writeFailed=false;
   const flush=async()=>{
    if(!buffer.length&&!complete)return;
    try{
     stage=await this.run(['accounts','records'],'readwrite',async tx=>{
      const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
      if(!matches(a)||!exact(a.resetStage,stage.resetStage))throw fail('stale-view');
      const s=tx.objectStore('records');
      // Packed private pages avoid creating/indexing 147k duplicate shadow
      // rows during reset. An older interrupted row-layout stage resumes
      // unchanged; no migration of the active scope or outbox.
      if(a.resetStage.layout==='pages-v1')writeResetPages(s,owner,a.resetStage.storageGeneration,a.resetStage.count,buffer);
      else for(const r of buffer)s.add(row(owner,a.resetStage.storageGeneration,r));
      const next={...a,resetStage:{...a.resetStage,after:last,count:a.resetStage.count+buffer.length,complete}};
      await req(accounts.put(next));return next;
     });buffer=[];bytes=0;
    }catch(e){writeFailed=true;throw e;}
   };
   try{
    await transport.streamSnapshot(owner,{identity,after:last,onPage:async page=>{
     if(complete||!Array.isArray(page.records)||page.records.length>200||page.after!==last||typeof page.next!=='string'||typeof page.complete!=='boolean'||(page.records.length&&page.next<=last)||(!page.records.length&&(!page.complete||page.next!==last)))throw fail('snapshot-cursor');
     const size=page.records.reduce((n,r)=>n+JSON.stringify(r).length*3,0);
     if(buffer.length&&(buffer.length+page.records.length>STREAM_WRITE_RECORDS||bytes+size>STREAM_WRITE_BYTES))await flush();
     buffer.push(...page.records);bytes+=size;last=page.next;complete=page.complete;
     if(complete||buffer.length>=STREAM_WRITE_RECORDS||bytes>=STREAM_WRITE_BYTES)await flush();
    }});
    if(!complete)throw fail('snapshot-incomplete');
   }catch(e){if(!writeFailed&&buffer.length)await flush();throw e;}
  }
  if(!same(await transport.discover(owner))||!stage.resetStage.complete)throw fail('snapshot-changed');
  // Preserve the active scope for pinned V2 compatibility. Publish only
  // the verified delta atomically with epoch and outbox. Clean the private
  // shadow separately in bounded transactions.
  const published=await this.run(['accounts','records','outbox','imports'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
   if(!matches(a)||!exact(a.resetStage,stage.resetStage))throw fail('stale-view');
   const s=tx.objectStore('records'),out=tx.objectStore('outbox');
   const rows=await req(s.index('account').getAll([owner,a.resetStage.storageGeneration]));
   const records=a.resetStage.layout==='pages-v1'?readResetPages(rows,a.resetStage.count):rows.map(r=>{if(r.pathKey!==pathKey(r.record)||r.kind!==r.record.kind)throw fail('record-corrupt');return r.record;});
   if(records.length!==a.resetStage.count)throw fail('snapshot-verification-failed');
   const {save}=recordsToLegacy({version:2,accountMetadata:{},records});
   const oldRows=await req(s.index('account').getAll([owner,generation]));
   const old=oldRows.map(r=>{if(r.pathKey!==pathKey(r.record)||r.kind!==r.record.kind)throw fail('record-corrupt');return r.record;});
   const patch=recordDelta(old,records);
   const outKeys=await req(out.index('sequence').getAllKeys(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER])));
   for(const k of patch.deletes)s.delete([owner,generation,k]);
   for(const r of patch.puts)s.put(row(owner,generation,r));
   for(const k of outKeys)out.delete(k);
   tx.objectStore('imports').delete([owner,generation]);
   await req(accounts.put({owner,generation,epoch:scope.epoch,localRevision:localRevision+1,state:'imported',metadata:{},sync:{revision:scope.revision,cursor:scope.cursor},resetGarbage:a.resetStage.storageGeneration}));
   return {owner,generation,epoch:scope.epoch,localRevision:localRevision+1,metadata:{},records,save};
  });
  await this.cleanupResetGarbage(owner);
  return published;
 }
 async adoptResetSnapshot(view,snapshot,{safeToRefresh=false}={}){
  if(!safeToRefresh)throw fail('gameplay-active');
  const {owner,generation,epoch,localRevision}=view;
  if(snapshot.owner!==owner||snapshot.generation!==generation||typeof snapshot.epoch!=='string'||!snapshot.epoch||snapshot.epoch===epoch||!Number.isSafeInteger(snapshot.revision)||!Number.isSafeInteger(snapshot.cursor)||snapshot.cursor<0||!Array.isArray(snapshot.records))throw fail('invalid-reset-snapshot');
  const next=clone(snapshot),restored=recordsToLegacy({version:2,accountMetadata:{},records:next.records});
  if((await this.currentAccount(owner))?.resetGarbage&&!await this.cleanupResetGarbage(owner))throw fail('reset-cleanup-pending');
  await this.run(['accounts','records','outbox','imports'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||a.localRevision!==localRevision||!a.sync||next.revision<=a.sync.revision)throw fail('stale-view');
   const s=tx.objectStore('records'),out=tx.objectStore('outbox');
   const recordKeys=await req(s.index('account').getAllKeys([owner,generation]));
   const outKeys=await req(out.index('sequence').getAllKeys(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER])));
   await Promise.all([...recordKeys.map(k=>req(s.delete(k))),...outKeys.map(k=>req(out.delete(k))),req(tx.objectStore('imports').delete([owner,generation]))]);
   await Promise.all(next.records.map(r=>req(s.add(row(owner,generation,r)))));
   await req(accounts.put({owner,generation,epoch:next.epoch,localRevision:localRevision+1,state:'imported',metadata:{},sync:{revision:next.revision,cursor:next.cursor}}));
  });
  return {...view,epoch:next.epoch,localRevision:localRevision+1,metadata:{},records:next.records,save:restored.save};
 }
 // A legacy device may have a small local delta against a very large
 // migrated cloud account. Stream the remote baseline into the unpublished
 // generation, then apply only the verified bounded reconciliation patch.
 async reconcileLegacyStream(identity,transport,{readSource,device,mutationId=crypto.randomUUID()}={}){
  const {owner,generation,epoch,revision,cursor}=identity;
  if(owner==='guest'||typeof readSource!=='function'||!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(cursor)||cursor<0||typeof transport.discoverLegacy!=='function'||typeof transport.streamSnapshot!=='function'||typeof mutationId!=='string'||!mutationId||mutationId.length>64)throw fail('invalid-reconciliation');
  const capture=clone(await readSource()),sourceDigest=await digest(capture);
  if(capture.owner!==owner||capture.epoch!==epoch)throw fail('legacy-reconciliation-required');
  const info=await transport.discoverLegacy(owner,device);
  if(!Object.keys(identity).every(k=>info[k]===identity[k]))throw fail('snapshot-changed');
  const scope={owner,generation,epoch,revision,cursor,sourceDigest,legacyProof:info.legacyProof??null};
  const matches=a=>a?.state==='staging'&&a.localRevision===0&&a.owner===owner&&a.generation===generation&&a.epoch===epoch&&exact(a.reconcileFetch?.scope,scope);
  let stage=await this.run(['accounts','records','imports','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner)),s=tx.objectStore('records'),imports=tx.objectStore('imports');
   const count=await req(s.index('account').count([owner,generation]));
   if(await req(tx.objectStore('outbox').index('sequence').count(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]))))throw fail('reconciliation-existing-account');
   if(a){
    if(!matches(a)||count!==a.reconcileFetch.count)throw fail('reconciliation-existing-account');
    const b=await req(imports.get([owner,generation]));
    if(!b||b.sourceDigest!==sourceDigest||!exact(b.capture,capture))throw fail('reconciliation-verification');
    return a;
   }
   if(count||await req(imports.get([owner,generation])))throw fail('reconciliation-existing-account');
   const next={owner,generation,epoch,state:'staging',localRevision:0,metadata:{},sourceDigest,sync:{revision,cursor},reconcileFetch:{scope,after:'',count:0,complete:false}};
   await req(accounts.add(next));await req(imports.add({owner,generation,sourceDigest,capture}));return next;
  });
  if(!stage.reconcileFetch.complete){
   let buffer=[],bytes=0,last=stage.reconcileFetch.after,complete=false,writeFailed=false;
   const flush=async()=>{
    if(!buffer.length&&!complete)return;
    try{
     stage=await this.run(['accounts','records'],'readwrite',async tx=>{
      const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
      if(!matches(a)||!exact(a.reconcileFetch,stage.reconcileFetch))throw fail('stale-view');
      const s=tx.objectStore('records');for(const r of buffer)s.add(row(owner,generation,r));
      const next={...a,reconcileFetch:{scope,after:last,count:a.reconcileFetch.count+buffer.length,complete}};
      await req(accounts.put(next));return next;
     });buffer=[];bytes=0;
    }catch(e){writeFailed=true;throw e;}
   };
   try{
    await transport.streamSnapshot(owner,{identity,after:last,onPage:async page=>{
     if(complete||!Array.isArray(page.records)||page.records.length>200||page.after!==last||typeof page.next!=='string'||typeof page.complete!=='boolean'||(page.records.length&&page.next<=last)||(!page.records.length&&(!page.complete||page.next!==last)))throw fail('snapshot-cursor');
     const size=page.records.reduce((n,r)=>n+JSON.stringify(r).length*3,0);
     if(buffer.length&&(buffer.length+page.records.length>STREAM_WRITE_RECORDS||bytes+size>STREAM_WRITE_BYTES))await flush();
     buffer.push(...page.records);bytes+=size;last=page.next;complete=page.complete;
     if(complete||buffer.length>=STREAM_WRITE_RECORDS||bytes>=STREAM_WRITE_BYTES)await flush();
    }});
    if(!complete)throw fail('snapshot-incomplete');
   }catch(e){if(!writeFailed&&buffer.length)await flush();throw e;}
  }
  const records=await this.run(['accounts','records'],'readonly',async tx=>{
   const a=await req(tx.objectStore('accounts').get(owner));
   if(!matches(a)||!exact(a.reconcileFetch,stage.reconcileFetch)||!a.reconcileFetch.complete)throw fail('stale-view');
   const rows=await req(tx.objectStore('records').index('account').getAll([owner,generation]));
   if(rows.length!==a.reconcileFetch.count)throw fail('reconciliation-verification');
   return rows.map(r=>{if(r.pathKey!==pathKey(r.record)||r.kind!==r.record.kind)throw fail('record-corrupt');return r.record;});
  });
  const plan=planLegacyReconciliation(capture,{owner,generation,epoch,revision,cursor,records,legacyProof:scope.legacyProof},device);
  if(plan.conflicts.length)return {status:'conflict',conflicts:plan.conflicts};
  const patch=plan.patch,changed=patch.puts.length+patch.deletes.length>0;
  const wire={generation,epoch,baseRevision:revision,mutationId,puts:patch.puts,deletes:patch.deletes};
  if(patch.puts.length+patch.deletes.length>512||new TextEncoder().encode(JSON.stringify(wire)).length>16777216)throw fail('batch-too-large');
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  if(!exact(await transport.discoverLegacy(owner,device),info))throw fail('snapshot-changed');
  // No network or crypto awaits in the publication transaction. Compare
  // the staged baseline, apply only the atomic patch, publish outbox once.
  await this.run(['accounts','records','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
   if(!matches(a)||!exact(a.reconcileFetch,stage.reconcileFetch))throw fail('stale-view');
   const s=tx.objectStore('records'),actual=(await req(s.index('account').getAll([owner,generation]))).map(r=>r.record);
   const diff=recordDelta(records,actual);
   if(actual.length!==records.length||diff.puts.length||diff.deletes.length)throw fail('reconciliation-verification');
   for(const k of patch.deletes)s.delete([owner,generation,k]);
   for(const r of patch.puts)s.put(row(owner,generation,r));
   if(changed)await req(tx.objectStore('outbox').add({owner,generation,epoch,mutationId,sequence:1,baseLocalRevision:0,puts:patch.puts,deletes:patch.deletes,inverse:plan.inverse}));
   const {reconcileFetch,...published}=a;
   await req(accounts.put({...published,state:'imported',localRevision:changed?1:0}));
  });
  return {status:'reconciled',view:{owner,generation,epoch,localRevision:changed?1:0,metadata:{},records:plan.records,save:plan.save}};
 }
 // Reconcile captured legacy progress with the verified remote revision before
 // publishing any local V2 account. Existing IDB imports remain untouched.
 async reconcileLegacy(snapshot,{readSource,device,mutationId=crypto.randomUUID()}={}){
  const {owner,generation,epoch,revision,cursor}=snapshot;
  identity(owner,generation);
  if(owner==='guest'||typeof epoch!=='string'||!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(cursor)||cursor<0||typeof readSource!=='function'||typeof mutationId!=='string'||!mutationId||mutationId.length>64)throw fail('invalid-reconciliation');
  const capture=clone(await readSource()),sourceDigest=await digest(capture),snapshotDigest=await digest(snapshot);
  const plan=planLegacyReconciliation(capture,snapshot,device);
  if(plan.conflicts.length)return {status:'conflict',conflicts:plan.conflicts};
  const patch=plan.patch,changed=patch.puts.length+patch.deletes.length>0;
  const wire={generation,epoch,baseRevision:revision,mutationId,puts:patch.puts,deletes:patch.deletes};
  if(patch.puts.length+patch.deletes.length>512||new TextEncoder().encode(JSON.stringify(wire)).length>16777216)throw fail('batch-too-large');
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  // Freeze the exact legacy source and plan identity before writing any
  // records. Publish the merged view/outbox only after every batch verifies.
  const matches=a=>a?.state==='staging'&&a.generation===generation&&a.epoch===epoch&&a.localRevision===0&&a.reconcileSource===sourceDigest&&a.reconcileSnapshot===snapshotDigest;
  let stage=await this.run(['accounts','records','imports','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),old=await req(accounts.get(owner));
   const s=tx.objectStore('records'),imports=tx.objectStore('imports');
   const n=await req(s.index('account').count([owner,generation]));
   const pending=await req(tx.objectStore('outbox').index('sequence').count(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER])));
   if(pending)throw fail('reconciliation-existing-account');
   if(old){
    accountCheck(old,generation,epoch);
    if(!matches(old))throw fail('reconciliation-existing-account');
    const backup=await req(imports.get([owner,generation]));
    if(!backup||backup.sourceDigest!==sourceDigest||!exact(backup.capture,capture))throw fail('reconciliation-verification');
    // An earlier client staged every record in one atomic transaction.
    const count=old.reconcileCount??plan.records.length;
    if(!Number.isSafeInteger(count)||count<0||count>plan.records.length||n!==count)throw fail('reconciliation-verification');
    if(old.reconcileCount===undefined){const next={...old,reconcileCount:count};await req(accounts.put(next));return next;}
    return old;
   }
   if(n||await req(imports.get([owner,generation])))throw fail('reconciliation-existing-account');
   const fresh={owner,generation,epoch,localRevision:0,state:'staging',metadata:{},sourceDigest,reconcileSource:sourceDigest,reconcileSnapshot:snapshotDigest,reconcileCount:0,sync:{revision,cursor}};
   await req(accounts.add(fresh));await req(imports.add({owner,generation,sourceDigest,capture}));return fresh;
  });
  while(stage.reconcileCount<plan.records.length){
   const first=stage.reconcileCount;let last=first,bytes=0;
   while(last<plan.records.length&&last-first<STREAM_WRITE_RECORDS){
    const size=JSON.stringify(plan.records[last]).length*3;
    if(last>first&&bytes+size>STREAM_WRITE_BYTES)break;
    bytes+=size;last++;
   }
   stage=await this.run(['accounts','records'],'readwrite',async tx=>{
    const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
    if(!matches(a)||a.reconcileCount!==first)throw fail('stale-view');
    const s=tx.objectStore('records');
    for(let i=first;i<last;i++)s.add(row(owner,generation,plan.records[i]));
    const next={...a,reconcileCount:last};await req(accounts.put(next));return next;
   });
  }
  if(await digest(await readSource())!==sourceDigest)throw fail('legacy-source-changed');
  await this.run(['accounts','records','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));accountCheck(a,generation,epoch);
   if(!matches(a)||a.reconcileCount!==plan.records.length)throw fail('stale-view');
   const actual=(await req(tx.objectStore('records').index('account').getAll([owner,generation]))).map(r=>r.record);
   const diff=recordDelta(plan.records,actual);
   if(diff.puts.length||diff.deletes.length||!exact(recordsToLegacy({version:2,accountMetadata:{},records:actual}).save,plan.save))throw fail('reconciliation-verification');
   if(changed)await req(tx.objectStore('outbox').add({owner,generation,epoch,mutationId,sequence:1,baseLocalRevision:0,puts:patch.puts,deletes:patch.deletes,inverse:plan.inverse}));
   const {reconcileCount,...published}=a;
   await req(accounts.put({...published,state:'imported',localRevision:changed?1:0}));
  });
  return {status:'reconciled',view:await this.hydrate(owner,generation,epoch)};
 }
 // Explicit first-sign-in guest claim. Freeze the guest account in the same
 // transaction that publishes target progress and its outbox. Original guest
 // records remain recoverable, but cannot be claimed by another account.
 async claimGuest(guest,target,{confirmed=false,safeToRefresh=false,mutationId=crypto.randomUUID()}={}){
  if(!confirmed||!safeToRefresh)throw fail('claim-confirmation-required');
  if(guest.owner!=='guest'||target.owner==='guest'||typeof mutationId!=='string'||!mutationId||mutationId.length>64)throw fail('invalid-guest-claim');
  const {owner,generation,epoch,localRevision}=target;
  const plan=planGuestClaim(guest,target);
  if(plan.conflicts.length)return {status:'conflict',conflicts:plan.conflicts};
  const patch=plan.patch,changed=patch.puts.length+patch.deletes.length>0,nextRevision=localRevision+1;
  if(patch.puts.length+patch.deletes.length>512||new TextEncoder().encode(JSON.stringify({generation,epoch,baseRevision:0,mutationId,puts:patch.puts,deletes:patch.deletes})).length>16777216)throw fail('batch-too-large');
  await this.run(['accounts','records','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner)),g=await req(accounts.get('guest'));
   accountCheck(a,generation,epoch);accountCheck(g,guest.generation,guest.epoch);
   if(g.state==='claimed')throw fail('guest-already-claimed');
   if(g.state!=='imported'||g.localRevision!==guest.localRevision||a.state!=='imported'||!a.sync||a.localRevision!==localRevision)throw fail('stale-view');
   const out=tx.objectStore('outbox');
   const pending=await req(out.index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]),1));
   if(pending.length)throw fail('pending-local-changes');
   const records=tx.objectStore('records');
   await Promise.all([...patch.puts.map(r=>req(records.put(row(owner,generation,r)))),...patch.deletes.map(k=>req(records.delete([owner,generation,k])))]);
   if(changed)await req(out.add({owner,generation,epoch,mutationId,sequence:nextRevision,baseLocalRevision:localRevision,puts:patch.puts,deletes:patch.deletes,inverse:plan.inverse}));
   await req(accounts.put({...a,localRevision:nextRevision}));
   await req(accounts.put({...g,state:'claimed',claim:{owner,generation,epoch,mutationId,localRevision:nextRevision}}));
  });
  return {status:'claimed',view:await this.hydrate(owner,generation,epoch)};
 }
 // Capture records, account metadata, exact frozen requests and import backup
 // from one read-only transaction. No save data is logged or sent elsewhere.
 async exportRecovery(owner,generation,epoch){
  const payload=await this.run(['accounts','records','outbox','imports'],'readonly',async tx=>{
   let account=await req(tx.objectStore('accounts').get(owner));
   if(owner==='guest'&&account?.generation!==generation){
    const retired=await req(tx.objectStore('imports').get([owner,generation]));
    account=retired?.retiredAccount;
   }
   accountCheck(account,generation,epoch);
   if(!['imported','claimed'].includes(account.state))throw fail('import-not-verified');
   const records=(await req(tx.objectStore('records').index('account').getAll([owner,generation]))).map(r=>r.record);
   const outbox=await req(tx.objectStore('outbox').index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER])));
   const backup=await req(tx.objectStore('imports').get([owner,generation]));
   const cleanBackup=backup?.capture?{owner:backup.owner,generation:backup.generation,sourceDigest:backup.sourceDigest,capture:backup.capture}:null;
   const {resetGarbage,...cleanAccount}=account;
   return {account:cleanAccount,records,outbox,backup:cleanBackup};
  });
  const archive=await sealRecovery('local',payload);await openRecovery(archive,owner);return archive;
 }
 // Restore only to an empty owner scope, with fresh remote identity checked.
 // Never replace an existing account or automatically replay a frozen request.
 async restoreRecovery(archive,{owner,current,transport,confirmed=false}={}){
  if(!confirmed)throw fail('recovery-confirmation-required');
  const recoveryDigest=archive?.digest;
  const opened=await openRecovery(archive,owner);
  if(opened.kind!=='local')throw fail('recovery-local-required');
  const {account,records,outbox,backup}=opened.payload;
  if(account.state!=='imported'||owner==='guest')throw fail('recovery-account-not-restorable');
  // When restoring from a large archive, verify against a streamed live
  // baseline instead of requiring a second materialized cloud snapshot.
  // Never accept a caller-provided identity in place of fresh discovery
  // when the transport path is requested.
  if(transport){
   current=await transport.discover(owner);
   recoveryCompatibility(account,current);
   if(current.revision===account.sync.revision){
    const base=reconstructSyncBase({records,metadata:account.metadata},outbox);
    await verifyRecoveryBaseline(transport,current,base);
   }
   const end=await transport.discover(owner);
   if(!exact(end,current))throw fail('snapshot-changed');
  }else recoveryCompatibility(account,current);
  if(!transport&&current.revision===account.sync.revision&&Array.isArray(current.records)){
   const base=reconstructSyncBase({records,metadata:account.metadata},outbox);
   const d=recordDelta(base,current.records);
   if(d.puts.length||d.deletes.length)throw fail('recovery-baseline-conflict');
  }else if(!transport&&current.revision===account.sync.revision)throw fail('recovery-baseline-required');
  // Publish only after every archive record is staged. A crash/quota error
  // leaves a non-playable owner scope which can resume with the exact archive.
  // Do not replace existing or different staged accounts.
  const matches=a=>a?.state==='staging'&&a.owner===owner&&a.generation===account.generation&&a.epoch===account.epoch&&a.localRevision===0&&a.recoveryStage?.digest===recoveryDigest&&Number.isSafeInteger(a.recoveryStage.count)&&a.recoveryStage.count>=0&&a.recoveryStage.count<=records.length;
  let stage=await this.run(['accounts','records','outbox','imports'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),s=tx.objectStore('records'),o=tx.objectStore('outbox'),imports=tx.objectStore('imports');
   const old=await req(accounts.get(owner));
   if(old&&!matches(old))throw fail('recovery-existing-account');
   const count=await req(s.index('account').count([owner,account.generation]));
   if(count!==(old?.recoveryStage.count??0)||(await req(o.index('sequence').count(IDBKeyRange.bound([owner,account.generation,0],[owner,account.generation,Number.MAX_SAFE_INTEGER]))))||await req(imports.get([owner,account.generation])))throw fail('recovery-existing-account');
   if(old)return old;
   const fresh={owner,generation:account.generation,epoch:account.epoch,state:'staging',localRevision:0,metadata:{},recoveryStage:{digest:recoveryDigest,count:0}};
   await req(accounts.add(fresh));return fresh;
  });
  while(stage.recoveryStage.count<records.length){
   const first=stage.recoveryStage.count;
   let end=first,bytes=0;
   while(end<records.length&&end-first<STREAM_WRITE_RECORDS){
    const size=JSON.stringify(records[end]).length*3;
    if(end>first&&bytes+size>STREAM_WRITE_BYTES)break;
    bytes+=size;end++;
   }
   stage=await this.run(['accounts','records'],'readwrite',async tx=>{
    const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));
    if(!matches(a)||a.recoveryStage.count!==first)throw fail('stale-view');
    const s=tx.objectStore('records');
    for(let i=first;i<end;i++)s.add(row(owner,account.generation,records[i]));
    const next={...a,recoveryStage:{digest:recoveryDigest,count:end}};
    await req(accounts.put(next));return next;
   });
  }
  // Recheck remote identity after the potentially long staging process.
  // If it moved, retain the unpublished exact archive for explicit retry.
  if(transport&&!exact(await transport.discover(owner),current))throw fail('snapshot-changed');
  await this.run(['accounts','records','outbox','imports'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),s=tx.objectStore('records'),o=tx.objectStore('outbox'),imports=tx.objectStore('imports');
   const a=await req(accounts.get(owner));
   if(!matches(a)||a.recoveryStage.count!==records.length)throw fail('stale-view');
   const rows=await req(s.index('account').getAll([owner,account.generation]));
   const actual=rows.map(r=>{if(r.pathKey!==pathKey(r.record)||r.kind!==r.record.kind)throw fail('record-corrupt');return r.record;});
   const d=recordDelta(records,actual);
   if(d.puts.length||d.deletes.length||actual.length!==records.length)throw fail('recovery-verification');
   if((await req(o.index('sequence').count(IDBKeyRange.bound([owner,account.generation,0],[owner,account.generation,Number.MAX_SAFE_INTEGER]))))||await req(imports.get([owner,account.generation])))throw fail('recovery-existing-account');
   await Promise.all([...outbox.map(e=>req(o.add(e))),...(backup?[req(imports.add(backup))]:[]),req(accounts.put(account))]);
  });
  return {owner,generation:account.generation,epoch:account.epoch,localRevision:account.localRevision,metadata:account.metadata,records,save:opened.save};
 }
 async importBackup(owner,generation){
  identity(owner,generation);
  const backup=await this.run(['imports'],'readonly',tx=>req(tx.objectStore('imports').get([owner,generation])));
  if(!backup||await digest(backup.capture)!==backup.sourceDigest)throw fail('import-backup-corrupt');
  return backup;
 }
 // Full-save compatibility adapter for Phase 5 wiring; only changed logical records
 // and a durable outbox entry are persisted. No acknowledgement until tx completes.
 async commitSave(view,nextSave,{mutationId=crypto.randomUUID(),registry=legacyIdentityRegistry()}={}){
  const {owner,generation,epoch,localRevision}=view;
  identity(owner,generation);
  if(!Number.isSafeInteger(localRevision)||localRevision<0||typeof mutationId!=='string'||!mutationId||mutationId.length>64||!plain(nextSave))throw fail('invalid-mutation');
  const keys=Object.keys(nextSave),changedKeys=new Set([...Object.keys(view.save),...keys].filter(k=>own(view.save,k)!==own(nextSave,k)||!exact(view.save[k],nextSave[k])));
  const partial=Object.fromEntries(keys.filter(k=>changedKeys.has(k)).map(k=>[k,nextSave[k]]));
  const projected=legacyToRecords(clone(partial),registry,view.metadata);
  if(!exact(recordsToLegacy(projected).save,partial))throw fail('lossy-mutation');
  const root={path:[],kind:'save-root',keys,children:keys,fields:[]};
  const touched=view.records.filter(r=>!r.path.length||changedKeys.has(r.path[0]));
  const replacement=[root,...projected.records.filter(r=>r.path.length)];
  const {puts,deletes}=recordDelta(touched,replacement),inverse=recordDelta(replacement,touched);
  const next={records:[root,...view.records.filter(r=>r.path.length&&!changedKeys.has(r.path[0])),...replacement.slice(1)]};
  const nextRevision=localRevision+1;
  const result=await this.run(['accounts','records','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),account=await req(accounts.get(owner));accountCheck(account,generation,epoch);
   if(account.state!=='imported')throw fail('import-not-verified');
   if(account.pendingReset)throw fail('reset-pending');
   if(account.localRevision!==localRevision)throw fail('stale-view');
   if(!puts.length&&!deletes.length)return false;
   const records=tx.objectStore('records'),outbox=tx.objectStore('outbox');
   await Promise.all([
    ...puts.map(r=>req(records.put(row(owner,generation,r)))),
    ...deletes.map(k=>req(records.delete([owner,generation,k]))),
    req(outbox.add({owner,generation,epoch,mutationId,sequence:nextRevision,baseLocalRevision:localRevision,puts,deletes,inverse})),
    req(accounts.put({...account,localRevision:nextRevision}))
   ]);
   return true;
  });
  return {owner,generation,epoch,localRevision:result?nextRevision:localRevision,metadata:clone(view.metadata),records:next.records,save:clone(nextSave),mutationId:result?mutationId:null};
 }
 // Initial baseline is bound only after a clean local record set has been
 // compared against the verified remote snapshot. No blind revision adoption.
 async bindSyncBase(view,remote){
  const {owner,generation,epoch,localRevision}=view;
  if(remote.generation!==generation||remote.epoch!==epoch||!Number.isSafeInteger(remote.revision)||remote.revision<0||!Number.isSafeInteger(remote.cursor)||remote.cursor<0)throw fail('generation-changed');
  const ordered=rs=>rs.map(r=>[pathKey(r),JSON.stringify(r)]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  if(!exact(ordered(view.records),ordered(remote.records)))throw fail('baseline-conflict');
  return this.run(['accounts','outbox'],'readwrite',async tx=>{
   const s=tx.objectStore('accounts'),a=await req(s.get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||a.localRevision!==localRevision)throw fail('stale-view');
   const pending=await req(tx.objectStore('outbox').index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]),1));
   if(pending.length)throw fail('pending-local-changes');
   if(a.sync&&(a.sync.revision!==remote.revision||a.sync.cursor!==remote.cursor))throw fail('baseline-already-bound');
   await req(s.put({...a,sync:{revision:remote.revision,cursor:remote.cursor}}));
  });
 }
 async prepareSyncMutation(owner,generation,epoch){
  return this.run(['accounts','outbox'],'readwrite',async tx=>{
   const a=await req(tx.objectStore('accounts').get(owner));accountCheck(a,generation,epoch);if(a.pendingReset)throw fail('reset-pending');
   if(a.state!=='imported'||!a.sync)throw fail('sync-base-required');
   const out=tx.objectStore('outbox'),entries=await req(out.index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]),1));
   const entry=entries[0];if(!entry)return null;
   if(entry.epoch!==epoch)throw fail('generation-changed');
   if(entry.wire)return entry.wire;
   const wire={generation,epoch,baseRevision:a.sync.revision,mutationId:entry.mutationId,puts:entry.puts,deletes:entry.deletes};
   if(wire.puts.length+wire.deletes.length>512||new TextEncoder().encode(JSON.stringify(wire)).length>16777216)throw fail('batch-too-large');
   await req(out.put({...entry,wire}));
   return wire;
  });
 }
 async acknowledgeSyncMutation(owner,wire,receipt){
  const {generation,epoch,mutationId,baseRevision}=wire;
  if(receipt?.version!==2||receipt.generation!==generation||receipt.epoch!==epoch||receipt.mutationId!==mutationId||receipt.requestDigest!==await digest(wire)||receipt.revision!==baseRevision+1||!Number.isSafeInteger(receipt.cursor))throw fail('invalid-receipt');
  return this.run(['accounts','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));accountCheck(a,generation,epoch);
   if(a.state==='reset-staging')throw fail('reset-pending');
   const out=tx.objectStore('outbox'),entry=await req(out.get([owner,generation,mutationId]));
   if(!entry)return false; // delayed duplicate ack cannot remove any later mutation
   if(!exact(entry.wire,wire)||a.sync?.revision!==baseRevision||receipt.cursor!==a.sync.cursor+wire.puts.length+wire.deletes.length)throw fail('invalid-receipt');
   await Promise.all([req(out.delete([owner,generation,mutationId])),req(accounts.put({...a,sync:{revision:receipt.revision,cursor:receipt.cursor}}))]);
   return true;
  });
 }
 async syncBase(owner,generation,epoch){
  return this.run(['accounts'],'readonly',async tx=>{
   const a=await req(tx.objectStore('accounts').get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||!a.sync)throw fail('sync-base-required');
   return a.sync;
  });
 }
 // Apply verified remote delta only when caller declares gameplay safe and the
 // outbox is empty. A conflict never silently replaces a pending checkpoint.
 async applyRemoteDelta(view,delta,{safeToRefresh=false}={}){
  const {owner,generation,epoch,localRevision}=view;
  if(!safeToRefresh)throw fail('gameplay-active');
  if(delta.generation!==generation||delta.epoch!==epoch||!Number.isSafeInteger(delta.revision)||!Number.isSafeInteger(delta.cursor))throw fail('generation-changed');
  const map=new Map(view.records.map(r=>[pathKey(r),r]));
  for(const key of delta.deletes)map.delete(key);
  for(const record of delta.puts)map.set(pathKey(record),record);
  const records=[...map.values()];
  const restored=recordsToLegacy({version:2,accountMetadata:view.metadata,records});
  await this.run(['accounts','records','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||a.localRevision!==localRevision||!a.sync||a.sync.revision!==delta.baseRevision||a.sync.cursor!==delta.baseCursor||delta.revision<a.sync.revision||delta.cursor<a.sync.cursor)throw fail('stale-view');
   const pending=await req(tx.objectStore('outbox').index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]),1));
   if(pending.length)throw fail('pending-local-changes');
   const s=tx.objectStore('records');
   await Promise.all([...delta.deletes.map(k=>req(s.delete([owner,generation,k]))),...delta.puts.map(r=>req(s.put(row(owner,generation,r)))),req(accounts.put({...a,localRevision:localRevision+1,sync:{revision:delta.revision,cursor:delta.cursor}}))]);
  });
  return {...view,localRevision:localRevision+1,records,save:restored.save};
 }
 // A definite server CAS rejection is required before replacing a frozen wire.
 // Never infer non-commit from a timeout. All queued changes stay durable on failure.
 async rebaseContext(view){
  const {owner,generation,epoch,localRevision}=view;
  return this.run(['accounts','outbox'],'readonly',async tx=>{
   const a=await req(tx.objectStore('accounts').get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||!a.sync||a.localRevision!==localRevision)throw fail('stale-view');
   const entries=await req(tx.objectStore('outbox').index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]),101));
   if(!entries.length||entries.length>100||entries.some(e=>e.epoch!==epoch))throw fail('rebase-outbox-limit');
   return {base:a.sync,entries,records:reconstructSyncBase(view,entries)};
  });
 }
 async rebaseRejected(view,context,delta,rejection,{safeToRefresh=false,mutationId=crypto.randomUUID()}={}){
  if(!safeToRefresh)throw fail('gameplay-active');
  const {owner,generation,epoch,localRevision}=view,{base,entries}=context,head=entries[0];
  if(!head?.wire||rejection?.code!=='revision-conflict'||!exact(rejection.wire,head.wire)||head.wire.baseRevision!==base.revision||delta.generation!==generation||delta.epoch!==epoch||delta.baseRevision!==base.revision||delta.baseCursor!==base.cursor||delta.revision<=base.revision||delta.cursor<=base.cursor)throw fail('rebase-proof-required');
  if(typeof mutationId!=='string'||!mutationId||mutationId.length>64||entries.some(e=>e.mutationId===mutationId))throw fail('invalid-mutation');
  const plan=planRebase(view,entries,delta);
  if(plan.conflicts.length)return {status:'conflict',conflicts:plan.conflicts}; // no writes
  const nextRevision=localRevision+1,patch=plan.patch;
  const wire={generation,epoch,baseRevision:delta.revision,mutationId,puts:patch.puts,deletes:patch.deletes};
  if(patch.puts.length+patch.deletes.length>512||new TextEncoder().encode(JSON.stringify(wire)).length>16777216)throw fail('batch-too-large');
  const localPatch=recordDelta(view.records,plan.records);
  await this.run(['accounts','records','outbox'],'readwrite',async tx=>{
   const accounts=tx.objectStore('accounts'),a=await req(accounts.get(owner));accountCheck(a,generation,epoch);
   if(a.state!=='imported'||a.localRevision!==localRevision||!exact(a.sync,base))throw fail('stale-view');
   const out=tx.objectStore('outbox'),current=await req(out.index('sequence').getAll(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER]),101));
   if(!exact(current,entries))throw fail('stale-view');
   const records=tx.objectStore('records');
   await Promise.all([...localPatch.puts.map(r=>req(records.put(row(owner,generation,r)))),...localPatch.deletes.map(k=>req(records.delete([owner,generation,k]))),...entries.map(e=>req(out.delete([owner,generation,e.mutationId])))]);
   if(patch.puts.length||patch.deletes.length)await req(out.add({owner,generation,epoch,mutationId,sequence:nextRevision,baseLocalRevision:localRevision,puts:patch.puts,deletes:patch.deletes,inverse:plan.inverse}));
   await req(accounts.put({...a,localRevision:nextRevision,sync:{revision:delta.revision,cursor:delta.cursor}}));
  });
  return {status:'rebased',view:{...view,localRevision:nextRevision,records:plan.records,save:plan.save}};
 }
 async readOutbox(owner,generation,epoch,{after=0,limit=20}={}){
  identity(owner,generation);
  if(!Number.isSafeInteger(after)||after<0||!Number.isSafeInteger(limit)||limit<1||limit>50)throw fail('invalid-cursor');
  return this.run(['accounts','outbox'],'readonly',async tx=>{
   const account=await req(tx.objectStore('accounts').get(owner));accountCheck(account,generation,epoch);
   if(account.state!=='imported')throw fail('import-not-verified');
   const range=IDBKeyRange.bound([owner,generation,after],[owner,generation,Number.MAX_SAFE_INTEGER],true,false);
   const rows=await req(tx.objectStore('outbox').index('sequence').getAll(range,limit+1));
   if(rows.some(r=>r.epoch!==epoch))throw fail('outbox-epoch-mismatch');
   const entries=rows.slice(0,limit);
   return {entries,next:rows.length>limit?entries.at(-1).sequence:null};
  });
 }
}
export async function requestStoragePersistence(storage=globalThis.navigator?.storage){
 let persisted=null,estimate=null;
 try{if(storage?.persisted)persisted=await storage.persisted();if(persisted===false&&storage?.persist)persisted=await storage.persist();}catch{}
 try{if(storage?.estimate)estimate=await storage.estimate();}catch{}
 return {persisted,estimate};
}
export function progressStorageError(error){
 if(error?.name==='QuotaExceededError')return 'Bộ nhớ thiết bị đã đầy · Thay đổi mới chưa được lưu';
 if(error?.code==='stale-view'||error?.code==='generation-changed')return 'Tiến độ đã thay đổi ở phiên khác · Mở lại trước khi tiếp tục';
 if(error?.code==='legacy-incoming-recovery-required')return 'Bản lưu cũ chưa hoàn tất phục hồi · Không chuyển đổi tiến độ';
 if(error?.code==='gameplay-lock-unavailable')return 'Trình duyệt chưa hỗ trợ khóa lưu tiến độ an toàn';
 if(error?.code==='upgrade-blocked')return 'Đóng các tab Hẻm Hanzi khác rồi mở lại';
 return 'Không lưu được tiến độ · Bản đã lưu trước đó vẫn được giữ';
}
