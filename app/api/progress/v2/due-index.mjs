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
// One canonical sense per invocation. Bounded read and fail closed on an
// oversized history; no evidence deletion and no partial due publication.
export async function refreshDueIndex(db,owner){
 const a=await dueScope(db,owner),g=a.generation;
 const meta=await db.prepare('SELECT epoch,algorithm FROM hh_v2_due_meta WHERE owner=? AND generation=?').bind(owner,g).first();
 if(!meta||meta.epoch!==a.reset_epoch||meta.algorithm!==DUE_ALGORITHM)throw Error('due-index-not-initialized');
 const dirty=await db.prepare('SELECT card_id FROM hh_v2_due_dirty WHERE owner=? AND generation=? ORDER BY card_id LIMIT 1').bind(owner,g).first();
 if(!dirty)return {status:'clean'};
 const id=dirty.card_id;
 const manifests=(await db.prepare("SELECT * FROM hh_v2_records WHERE owner=? AND generation=? AND card_id=? ORDER BY record_id LIMIT 10001").bind(owner,g,id).all()).results;
 if(manifests.length>10000)throw Error('due-history-too-large');
 const records=[];
 let chunked=0,bytes=0;
 for(const m of manifests){
  bytes+=m.bytes;if(bytes>16000000)throw Error('due-history-too-large');
  if(m.parts&&++chunked>20)throw Error('due-history-too-large');
  const chunks=m.parts?(await db.prepare('SELECT data_base64 FROM hh_v2_chunks WHERE owner=? AND generation=? AND record_id=? ORDER BY part').bind(owner,g,m.record_id).all()).results.map(c=>c.data_base64):[];
  const r=await unpackRecord(m,chunks);
  if(r.cardId!==id)throw Error('due-card-identity');
  records.push(r);
 }
 const ids=records.filter(r=>r.kind==='card').map(r=>r.path[1]);
 const book='hanzi-garden-v1';
 const container=(path,kind,keys)=>({path,kind,keys,children:keys,fields:[]});
 const save=recordsToLegacy({version:2,accountMetadata:{},records:[container([],'save-root',[book]),container([book],'card-index',ids),...records]}).save;
 const registry=legacyIdentityRegistry();
 for(const legacyId of ids)if(registry.resolve(legacyId,save[book][legacyId])!==id)throw Error('due-card-identity');
 const projected=projectMeasuredSkills(Object.values(save[book]));
 // CAS via a NOT NULL owner in a temporary dirty row. It is deleted in
 // the same transaction, and a stale revision aborts the whole batch.
 const statements=[
  db.prepare("INSERT INTO hh_v2_due_dirty(owner,generation,card_id) VALUES((SELECT owner FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='active' AND revision=? AND reset_epoch=?),?,?) ON CONFLICT(owner,generation,card_id) DO NOTHING").bind(owner,g,a.revision,a.reset_epoch,g,id),
  db.prepare('DELETE FROM hh_v2_due_cache WHERE owner=? AND generation=? AND card_id=?').bind(owner,g,id)
 ];
 for(const p of projected)statements.push(db.prepare('INSERT INTO hh_v2_due_cache VALUES(?,?,?,?,?,?,?)').bind(owner,g,id,p.skill,p.dueAt,JSON.stringify(p.state),Number(p.conflict)));
 statements.push(db.prepare('DELETE FROM hh_v2_due_dirty WHERE owner=? AND generation=? AND card_id=?').bind(owner,g,id));
 await db.batch(statements);
 return {status:'indexed',cardId:id,skills:projected.length};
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
