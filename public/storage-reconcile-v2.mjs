// Legacy reconciliation and guest-claim planning. Never infer a missing receipt.
import { recordsToLegacy, legacyToRecords } from './storage-model-v2.mjs';
import { legacyIdentityRegistry } from './storage-legacy-registry.mjs';
import { mergeSaveV2, recordDelta } from './storage-rebase-v2.mjs';
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const key=r=>JSON.stringify(r.path);
const conflict=reason=>({conflicts:[{path:[],reason}]});
function project(base,save,metadata){
 const records=legacyToRecords(save,legacyIdentityRegistry(),metadata).records;
 const patch=recordDelta(base,records),old=new Map(base.map(r=>[key(r),r]));
 for(const k of patch.deletes)if(old.get(k)?.kind==='review-event')return conflict('immutable-review-event');
 for(const r of patch.puts){const prior=old.get(key(r));if(prior?.kind==='review-event'&&!eq(prior,r))return conflict('immutable-review-event');}
 return {conflicts:[],save,records,patch,inverse:recordDelta(records,base)};
}
export function planLegacyReconciliation(capture,snapshot,device){
 if(!capture||!snapshot||capture.owner!==snapshot.owner||capture.owner==='guest'||capture.epoch!==snapshot.epoch)return conflict('legacy-epoch-or-owner');
 if(!obj(capture.save)||!obj(capture.sync)||!Array.isArray(snapshot.records))return conflict('invalid-legacy');
 const remote=recordsToLegacy({version:2,accountMetadata:{},records:snapshot.records}).save;
 let base=capture.sync.baseline;
 const pending=capture.sync.pending;
 if(pending!==undefined&&pending!==null){
  const proof=snapshot.legacyProof;
  if(!obj(pending)||typeof pending.id!=='string'||!obj(pending.local)||!proof||typeof device!=='string'||proof.device!==device||proof.epoch!==snapshot.epoch||proof.mutation!==pending.id||!Number.isSafeInteger(proof.revision)||proof.revision<1||proof.revision>snapshot.revision)return conflict('legacy-pending-unproven');
  // Old sync stored the exact local snapshot submitted in this receipt.
  // Only changes since this acknowledged local snapshot remain to upload.
  base=pending.local;
 }
 if(base!==undefined&&!obj(base))return conflict('invalid-legacy-baseline');
 if(base===undefined){
  // No common ancestor: only an actually empty side is unambiguous.
  // Equality is insufficient for aggregate counters without evidence.
  if(Object.keys(capture.save).length&&Object.keys(remote).length)return conflict('legacy-baseline-required');
  base={};
 }
 const result=mergeSaveV2(base,capture.save,remote);
 if(result.conflicts.length)return {conflicts:result.conflicts};
 return project(snapshot.records,result.save,{});
}
export function planGuestClaim(guest,target){
 if(!guest||guest.owner!=='guest'||!target||target.owner==='guest'||!obj(guest.save)||!obj(target.save))return conflict('invalid-guest-claim');
 const result=mergeSaveV2({},guest.save,target.save);
 if(result.conflicts.length)return {conflicts:result.conflicts};
 return project(target.records,result.save,target.metadata);
}
