// Recovery is a V2 operation, never a downgrade to the old writable save.
import { recordsToLegacy } from './storage-model-v2.mjs';
import { reconstructSyncBase, recordDelta } from './storage-rebase-v2.mjs';
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const integer=n=>Number.isSafeInteger(n)&&n>=0;
function fail(code){const e=new Error(code);e.code=code;return e;}
async function checksum(v){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v))))].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function sealRecovery(kind,payload){
 if(!['local','cloud'].includes(kind))throw fail('invalid-recovery-kind');
 const body=JSON.parse(JSON.stringify({format:'hh-storage-recovery',version:1,kind,payload}));
 return {...body,digest:await checksum(body)};
}
export async function openRecovery(envelope,owner){
 if(!obj(envelope)||envelope.format!=='hh-storage-recovery'||envelope.version!==1||!['local','cloud'].includes(envelope.kind)||!obj(envelope.payload))throw fail('invalid-recovery');
 const {format,version,kind,payload,digest}=envelope;
 // Freeze payload before asynchronous hashing so the verified contents are
 // exactly the contents returned even if caller mutates input during await.
 const p=JSON.parse(JSON.stringify(payload));
 if(await checksum({format,version,kind,payload:p})!==digest)throw fail('recovery-checksum');
 const a=kind==='local'?p.account:p;
 if(!obj(a)||a.owner!==owner||typeof a.generation!=='string'||!a.generation||typeof a.epoch!=='string'||!Array.isArray(p.records))throw fail('recovery-identity');
 const metadata=kind==='local'?a.metadata:{};
 const restored=recordsToLegacy({version:2,accountMetadata:metadata,records:p.records});
 if(kind==='cloud'){
  if(!integer(a.revision)||!integer(a.cursor))throw fail('invalid-recovery-revision');
 }else{
  if(!['imported','claimed'].includes(a.state)||!integer(a.localRevision)||!Array.isArray(p.outbox))throw fail('invalid-recovery-account');
  if(a.sync&&(!integer(a.sync.revision)||!integer(a.sync.cursor)))throw fail('invalid-recovery-revision');
  let sequence=0;const ids=new Set();
  for(const [i,e] of p.outbox.entries()){
   if(!obj(e)||e.owner!==owner||e.generation!==a.generation||e.epoch!==a.epoch||typeof e.mutationId!=='string'||!e.mutationId||ids.has(e.mutationId)||!integer(e.sequence)||e.sequence<=sequence||e.sequence>a.localRevision||!Array.isArray(e.puts)||!Array.isArray(e.deletes))throw fail('recovery-outbox');
   ids.add(e.mutationId);sequence=e.sequence;
   if(e.wire){
    if(i!==0||!a.sync||!eq(e.wire,{generation:a.generation,epoch:a.epoch,baseRevision:a.sync.revision,mutationId:e.mutationId,puts:e.puts,deletes:e.deletes}))throw fail('recovery-wire');
   }
  }
  if(p.outbox.length)reconstructSyncBase({records:p.records,metadata},p.outbox);
  if(p.backup&&(p.backup.owner!==owner||p.backup.generation!==a.generation||await checksum(p.backup.capture)!==p.backup.sourceDigest))throw fail('recovery-import-backup');
 }
 return {kind,payload:p,save:restored.save};
}
// For a local archive with a known cloud base, require fresh account identity
// before restoring. No import from an older reset epoch or another account.
export function recoveryCompatibility(account,current){
 if(!current||current.owner!==account.owner||current.generation!==account.generation||current.epoch!==account.epoch)throw fail('recovery-generation-changed');
 if(!account.sync||!integer(current.revision)||!integer(current.cursor)||current.revision<account.sync.revision||current.cursor<account.sync.cursor)throw fail('recovery-revision');
 if(current.revision===account.sync.revision&&current.cursor!==account.sync.cursor)throw fail('recovery-revision');
 return true;
}
// The archive is already materialized locally. Compare each verified remote
// page to its reconstructed baseline without collecting a second full save.
// Match by exact record path and contents, reject duplicates, missing records,
// cursor discontinuity, incomplete streams, and any revision/epoch change.
export async function verifyRecoveryBaseline(transport,identity,base){
 if(typeof transport?.streamSnapshot!=='function')throw fail('recovery-baseline-required');
 const remaining=new Map();
 for(const r of base){
  const k=JSON.stringify(r.path);
  if(remaining.has(k))throw fail('recovery-baseline-conflict');
  remaining.set(k,r);
 }
 let after='',complete=false;
 await transport.streamSnapshot(identity.owner,{identity,after,onPage:async page=>{
  if(complete||!Array.isArray(page.records)||page.records.length>200||page.after!==after||typeof page.next!=='string'||typeof page.complete!=='boolean'||(!page.complete&&page.next<=after))throw fail('snapshot-cursor');
  for(const r of page.records){
   const k=JSON.stringify(r.path);
   if(!remaining.has(k)||!eq(remaining.get(k),r))throw fail('recovery-baseline-conflict');
   remaining.delete(k);
  }
  after=page.next;complete=page.complete;
 }});
 if(!complete||remaining.size)throw fail('recovery-baseline-conflict');
 if(!eq(await transport.discover(identity.owner),identity))throw fail('snapshot-changed');
}
// Capability check is necessary, not proof that a release binary works.
export function rollbackCompatibility(capabilities){
 const required=['storageV2','legacyWriteFence','epochCAS','durableOutbox','largeMutation','receiptReplay'];
 const missing=required.filter(k=>capabilities?.[k]!==true);
 return {compatible:missing.length===0,missing};
}
export async function exportCloudRecovery(transport,owner){
 const snapshot=await transport.snapshot(owner);
 const envelope=await sealRecovery('cloud',snapshot);
 await openRecovery(envelope,owner);
 return envelope;
}
