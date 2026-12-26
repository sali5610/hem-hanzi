// Conservative three-way merge for V2 legacy projection. No guessed evidence.
import { recordsToLegacy, legacyToRecords } from './storage-model-v2.mjs';
import { legacyIdentityRegistry } from './storage-legacy-registry.mjs';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const key=r=>JSON.stringify(r.path);
function fault(code){const e=new Error(code);e.code=code;return e;}
export function recordDelta(before,after){
 const a=new Map(before.map(r=>[key(r),r])),b=new Map(after.map(r=>[key(r),r]));
 return {puts:after.filter(r=>!eq(a.get(key(r)),r)),deletes:[...a.keys()].filter(k=>!b.has(k))};
}
export function applyRecordDelta(records,delta){
 const map=new Map(records.map(r=>[key(r),r]));
 for(const k of delta.deletes)map.delete(k);
 for(const r of delta.puts)map.set(key(r),r);
 return [...map.values()];
}
export function reconstructSyncBase(view,entries){
 let records=view.records;
 for(const entry of [...entries].reverse()){
  if(!entry.inverse||!Array.isArray(entry.inverse.puts)||!Array.isArray(entry.inverse.deletes))throw fault('missing-inverse');
  const before=applyRecordDelta(records,entry.inverse);
  const forward=applyRecordDelta(before,entry);
  if(recordDelta(forward,records).puts.length||recordDelta(forward,records).deletes.length)throw fault('outbox-corrupt');
  records=before;
 }
 recordsToLegacy({version:2,accountMetadata:view.metadata,records});
 return records;
}
// Disjoint changes merge. Unknown divergent values, deletes versus edits,
// and divergent boards/skill histories are not guessed or last-writer-wins.
// Legacy aggregate counters lack event identities; concurrent increments are
// unresolved even when both devices report the same value.
// Only a shared, unchanged legacy baseline can be replayed safely. Union
// append-only observations; never choose a conflicting checkpoint or mutate
// an existing observation. Board/skill rating precedence is in FSRS replay.
function mergeRetainedSkill(base,local,remote){
 if(!obj(local)||!obj(remote)||(!local.observations&&!remote.observations))return null;
 const rest=h=>{const {observations,...other}=h||{base:null,events:[]};return other;};
 if(!eq(rest(base),rest(local))||!eq(rest(local),rest(remote)))return null;
 const b=base?.observations||{},l=local.observations||{},r=remote.observations||{};
 if(!obj(b)||!obj(l)||!obj(r))return null;
 for(const k of Object.keys(b))if(!own(l,k)||!own(r,k)||!eq(l[k],b[k])||!eq(r[k],b[k]))return null;
 const observations={};
 for(const k of [...new Set([...Object.keys(l),...Object.keys(r)])].sort()){
  if(own(l,k)&&own(r,k)&&!eq(l[k],r[k]))return null;
  const e=own(l,k)?l[k]:r[k];
  if(!Array.isArray(e)||e.length!==4||JSON.stringify(e)!==k)return null;
  Object.defineProperty(observations,k,{value:copy(e),enumerable:true,writable:true,configurable:true});
 }
 return {...copy(rest(local)),observations};
}
export function mergeSaveV2(base,local,remote){
 const conflicts=[];
 function visit(b,l,r,p){
  if(eq(l,b))return copy(r);
  if(eq(r,b))return copy(l);
  // Legacy aggregate counters have no event ID. Equal increments might be the
  // same board on two devices; never silently sum or deduplicate them.
  const counter=p[0]==='hanzi-garden-progress-v2'&&p.length===2&&['xp','seen','wrong','cleanRounds'].includes(p[1]);
  if(counter){conflicts.push({path:p,reason:'counter-evidence-required'});return copy(l);}
  const session=p[0]==='hanzi-match-navigation-v1'&&p[1]==='sessions'&&p.length===3;
  const supplemental=p[0]==='hanzi-match-navigation-v1'&&p[1]==='supplementalTurn'&&p.length===2;
  const skill=p[0]==='hanzi-garden-v1'&&p[2]==='memorySrs'&&p.length===4;
  if(skill){const retained=mergeRetainedSkill(b,l,r);if(retained)return retained;}
  // Entire session is atomic: board, override, position and pending grade
  // must stay associated. Entire skill is atomic until canonical event IDs.
  if(session||skill||supplemental){if(eq(l,r))return copy(l);conflicts.push({path:p,reason:session?'session-diverged':supplemental?'supplemental-turn-diverged':'skill-evidence-diverged'});return copy(l);}
  if(obj(l)&&obj(r)&&(obj(b)||b===undefined)){
   const out={};
   // Preserve the current remote container order, then append local-only
   // keys. An older partial ancestor must not reorder remote-only siblings
   // or generate an otherwise unnecessary container mutation.
   for(const k of new Set([...Object.keys(r),...Object.keys(l),...Object.keys(b||{})])){
    const v=visit(b&&own(b,k)?b[k]:undefined,own(l,k)?l[k]:undefined,own(r,k)?r[k]:undefined,[...p,k]);
    if(v!==undefined)Object.defineProperty(out,k,{value:v,enumerable:true,writable:true,configurable:true});
   }
   return out;
  }
  if(eq(l,r))return copy(l);
  conflicts.push({path:p,reason:'divergent-value'});return copy(l);
 }
 const save=visit(base,local,remote,[]);
 return {save,conflicts};
}
export function planRebase(view,entries,delta){
 const baseline=reconstructSyncBase(view,entries);
 const remote=applyRecordDelta(baseline,delta);
 const restore=records=>recordsToLegacy({version:2,accountMetadata:view.metadata,records}).save;
 const b=restore(baseline),r=restore(remote),result=mergeSaveV2(b,view.save,r);
 if(result.conflicts.length)return {conflicts:result.conflicts};
 const records=legacyToRecords(result.save,legacyIdentityRegistry(),view.metadata).records;
 const patch=recordDelta(remote,records);
 // Preserve old review evidence exactly, including array position, until
 // stable event identity is available. Do not produce an unpushable rebase.
 const remoteIndex=new Map(remote.map(x=>[key(x),x]));
 for(const k of patch.deletes)if(remoteIndex.get(k)?.kind==='review-event')return {conflicts:[{path:JSON.parse(k),reason:'immutable-review-event'}]};
 for(const rec of patch.puts){const old=remoteIndex.get(key(rec));if(old?.kind==='review-event'&&!eq(old,rec))return {conflicts:[{path:rec.path,reason:'immutable-review-event'}]};}
 return {conflicts:[],records,save:result.save,patch,inverse:recordDelta(records,remote)};
}
