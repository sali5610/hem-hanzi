// Internal derived index. Never used as authority for gameplay; no public
// endpoint or live initializer. Cache completeness is explicit.
import { activeAccount, unpackRecord } from './repository';
import { recordsToLegacy } from '../../../../public/storage-model-v2.mjs';
import { legacyIdentityRegistry } from '../../../../public/storage-legacy-registry.mjs';
import { projectMeasuredSkills } from './due-projection.mjs';
const DUE_ALGORITHM='fsrs-6/ts-fsrs@5.4.1/alias-v1';
const sameDueAccount=(a,b)=>a&&b&&a.generation===b.generation&&a.reset_epoch===b.reset_epoch&&a.revision===b.revision;
async function dueScope(db,owner){
 const a=await activeAccount(db,owner);if(!a)throw Error('migration-required');return a;
}
export async function initializeDueIndex(db,owner){
 const a=await dueScope(db,owner),g=a.generation;
 const existing=await db.prepare('SELECT epoch,algorithm FROM hh_v2_due_meta WHERE owner=? AND generation=?').bind(owner,g).first();
 if(existing){
  if(existing.epoch!==a.reset_epoch||existing.algorithm!==DUE_ALGORITHM)throw Error('due-index-incompatible');
  return;
 }
 await db.batch([
  db.prepare("INSERT INTO hh_v2_due_meta(owner,generation,epoch,algorithm) VALUES((SELECT owner FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='active' AND revision=? AND reset_epoch=?),?,?,?)").bind(owner,g,a.revision,a.reset_epoch,g,a.reset_epoch,DUE_ALGORITHM),
  db.prepare("INSERT OR IGNORE INTO hh_v2_due_dirty SELECT DISTINCT owner,generation,card_id FROM hh_v2_records WHERE owner=? AND generation=? AND card_id IS NOT NULL").bind(owner,g)
 ]);
}
// Process bounded groups of dirty senses with one indexed manifest query
// and one atomic revision-fenced publication. Single-card callers retain
// the old return shape. The cache is disposable, observations are not.
export async function refreshDueIndex(db,owner,{limit=1}={}){
 if(!Number.isSafeInteger(limit)||limit<1||limit>16)throw Error('invalid-due-limit');
 const a=await dueScope(db,owner),g=a.generation;
 const meta=await db.prepare('SELECT epoch,algorithm FROM hh_v2_due_meta WHERE owner=? AND generation=?').bind(owner,g).first();
 if(!meta||meta.epoch!==a.reset_epoch||meta.algorithm!==DUE_ALGORITHM)throw Error('due-index-not-initialized');
 const dirty=(await db.prepare('SELECT card_id FROM hh_v2_due_dirty WHERE owner=? AND generation=? ORDER BY card_id LIMIT ?').bind(owner,g,limit).all()).results.map(r=>r.card_id);
 if(!dirty.length)return {status:'clean'};
 const manifests=(await db.prepare("SELECT * FROM hh_v2_records WHERE owner=? AND generation=? AND card_id IN (SELECT value FROM json_each(?)) ORDER BY card_id,record_id LIMIT 10001").bind(owner,g,JSON.stringify(dirty)).all()).results;
 if(manifests.length>10000)throw Error('due-history-too-large');
 const byId=new Map(dirty.map(id=>[id,[]]));
 // Preflight the complete group BEFORE any chunk reads. A group that is
 // too large can fall back to a single card without spending the first
 // group's chunk-query budget or decoding a discarded prefix.
 let chunked=0,bytes=0;
 for(const m of manifests){
  bytes+=m.bytes;if(bytes>16000000)throw Error('due-history-too-large');
  if(m.parts&&++chunked>20)throw Error('due-history-too-large');
 }
 for(const m of manifests){
  const chunks=m.parts?(await db.prepare('SELECT data_base64 FROM hh_v2_chunks WHERE owner=? AND generation=? AND record_id=? ORDER BY part').bind(owner,g,m.record_id).all()).results.map(c=>c.data_base64):[];
  const r=await unpackRecord(m,chunks);
  if(r.cardId!==m.card_id||!byId.has(r.cardId))throw Error('due-card-identity');
  byId.get(r.cardId).push(r);
 }
 const book='hanzi-garden-v1',registry=legacyIdentityRegistry();
 const container=(path,kind,keys)=>({path,kind,keys,children:keys,fields:[]});
 const rows=[];
 for(const [id,records] of byId){
  const ids=records.filter(r=>r.kind==='card').map(r=>r.path[1]);
  const save=recordsToLegacy({version:2,accountMetadata:{},records:[container([],'save-root',[book]),container([book],'card-index',ids),...records]}).save;
  for(const legacyId of ids)if(registry.resolve(legacyId,save[book][legacyId])!==id)throw Error('due-card-identity');
  for(const p of projectMeasuredSkills(Object.values(save[book])))rows.push({id,...p});
 }
 // First statement provides a NOT NULL revision/epoch CAS, all remaining
 // writes are set-based and atomic. No partial cache can become ready.
 const idsJson=JSON.stringify(dirty);
 const statements=[
  db.prepare("INSERT INTO hh_v2_due_dirty(owner,generation,card_id) VALUES((SELECT owner FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='active' AND revision=? AND reset_epoch=?),?,?) ON CONFLICT(owner,generation,card_id) DO NOTHING").bind(owner,g,a.revision,a.reset_epoch,g,dirty[0]),
  db.prepare('DELETE FROM hh_v2_due_cache WHERE owner=? AND generation=? AND card_id IN (SELECT value FROM json_each(?))').bind(owner,g,idsJson),
  db.prepare("INSERT INTO hh_v2_due_cache(owner,generation,card_id,skill,due_at,state_json,conflict) SELECT ?,?,json_extract(value,'$.id'),json_extract(value,'$.skill'),json_extract(value,'$.dueAt'),json_extract(value,'$.stateJson'),json_extract(value,'$.conflict') FROM json_each(?)").bind(owner,g,JSON.stringify(rows.map(p=>({id:p.id,skill:p.skill,dueAt:p.dueAt,stateJson:JSON.stringify(p.state),conflict:Number(p.conflict)})))),
  db.prepare('DELETE FROM hh_v2_due_dirty WHERE owner=? AND generation=? AND card_id IN (SELECT value FROM json_each(?))').bind(owner,g,idsJson)
 ];
 await db.batch(statements);
 return limit===1?{status:'indexed',cardId:dirty[0],skills:rows.length}:{status:'indexed',cards:dirty.length,skills:rows.length};
}
// Bounded lazy maintenance for future trusted caller. Missing/dirty cache
// does not affect gameplay. Do not register a production background job.
export async function maintainDueIndex(db,owner,{limit=16}={}){
 await initializeDueIndex(db,owner);
 try{return await refreshDueIndex(db,owner,{limit});}
 catch(e){if(e.message==='due-history-too-large'&&limit>1)return refreshDueIndex(db,owner,{limit:1});throw e;}
}
// One bounded maintenance tick for an internal QA/operator caller.
// Only already-initialized dirty accounts participate; initialization can
// scan a large collection and requires its own quota/admission decision.
// The caller persists nextAfter across ticks. No cron, no public endpoint,
// no production binding, no learner-data writes.
export async function runDueMaintenanceStep(db,{after='',limit=16}={}){
 if(typeof after!=='string'||after.length>512||!Number.isSafeInteger(limit)||limit<1||limit>16)throw Error('invalid-due-limit');
 const row=await db.prepare("SELECT d.owner FROM hh_v2_due_dirty d JOIN hh_v2_accounts a ON a.owner=d.owner AND a.generation=d.generation JOIN hh_v2_due_meta m ON m.owner=d.owner AND m.generation=d.generation WHERE d.owner>? AND a.state='active' AND a.reset_epoch=m.epoch AND m.algorithm=? ORDER BY d.owner LIMIT 1").bind(after,DUE_ALGORITHM).first();
 if(!row)return {status:'end',nextAfter:''};
 // A poisoned or concurrently changed owner must not starve other owners.
 // Failure is explicit; the dirty index remains incomplete and retryable.
 try{
  const result=await maintainDueIndex(db,row.owner,{limit});
  return {status:result.status,nextAfter:row.owner,result};
 }catch(e){return {status:'blocked',nextAfter:row.owner,error:e.message};}
}
export async function readMeasuredDue(db,owner,{now,limit=50}={}){
 if(!Number.isSafeInteger(now)||!Number.isSafeInteger(limit)||limit<1||limit>100)throw Error('invalid-due-query');
 const a=await dueScope(db,owner),g=a.generation;
 const ready=await db.prepare("SELECT 1 AS ready FROM hh_v2_due_meta m WHERE owner=? AND generation=? AND epoch=? AND algorithm=? AND NOT EXISTS(SELECT 1 FROM hh_v2_due_dirty d WHERE d.owner=m.owner AND d.generation=m.generation)").bind(owner,g,a.reset_epoch,DUE_ALGORITHM).first();
 if(!ready)return {status:'incomplete',rows:[]};
 const rows=(await db.prepare('SELECT card_id,skill,due_at,state_json,conflict FROM hh_v2_due_cache WHERE owner=? AND generation=? AND due_at<=? ORDER BY due_at,card_id,skill LIMIT ?').bind(owner,g,now,limit).all()).results;
 if(!sameDueAccount(a,await dueScope(db,owner)))throw Error('revision-conflict');
 return {status:'ready',revision:a.revision,epoch:a.reset_epoch,rows};
}
