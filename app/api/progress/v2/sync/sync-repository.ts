// Incremental V2 protocol. Active generation only; no account activation here.
import { activeAccount, packRecord, validateMutationGraph, RecordGraphError } from "../repository";
const SYNC_MAX_BYTES=1048576, SYNC_MAX_OPS=20;
type Wire={generation:string,epoch:string,baseRevision:number,mutationId:string,puts:any[],deletes:string[]};
class SyncFault extends Error{constructor(public code:string,public status=409){super(code);}}
const validId=(s:unknown):s is string=>typeof s==='string'&&s.length>0&&s.length<=128;
const validInt=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>=0;
async function syncHash(s:string){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function normalizedWire(x:any):Wire{
 if(!x||!validId(x.generation)||typeof x.epoch!=='string'||x.epoch.length>128||!validInt(x.baseRevision)||!validId(x.mutationId)||x.mutationId.length>64||!Array.isArray(x.puts)||!Array.isArray(x.deletes)||x.puts.length+x.deletes.length<1||x.puts.length+x.deletes.length>SYNC_MAX_OPS)throw new SyncFault('invalid-mutation',400);
 return {generation:x.generation,epoch:x.epoch,baseRevision:x.baseRevision,mutationId:x.mutationId,puts:x.puts,deletes:x.deletes};
}
export async function readSyncRequest(req:Request){
 if(!req.body)throw new SyncFault('invalid-mutation',400);
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let n=0,raw='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>SYNC_MAX_BYTES){await reader.cancel();throw new SyncFault('batch-too-large',413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}
 catch(e){if(e instanceof SyncFault)throw e;throw new SyncFault('invalid-mutation',400);}
 finally{reader.releaseLock();}
 try{return normalizedWire(JSON.parse(raw));}catch(e){if(e instanceof SyncFault)throw e;throw new SyncFault('invalid-mutation',400);}
}
async function syncReceipt(db:D1Database,owner:string,wire:Wire,requestDigest:string){
 const row=await db.prepare('SELECT response_json,epoch FROM hh_v2_receipts WHERE owner=? AND generation=? AND mutation_id=?').bind(owner,wire.generation,wire.mutationId).first<{response_json:string,epoch:string}>();
 if(!row)return null;
 const receipt=JSON.parse(row.response_json);
 if(row.epoch!==wire.epoch||receipt.requestDigest!==requestDigest)throw new SyncFault('mutation-id-reused');
 return receipt;
}
export async function applySyncMutation(db:D1Database,owner:string,input:Wire){
 const wire=normalizedWire(input),serialized=JSON.stringify(wire);
 if(new TextEncoder().encode(serialized).length>SYNC_MAX_BYTES)throw new SyncFault('batch-too-large',413);
 const {generation,epoch,baseRevision,mutationId}=wire;
 const requestDigest=await syncHash(serialized);
 const account=await activeAccount(db,owner);
 if(!account||account.generation!==generation||account.reset_epoch!==epoch)throw new SyncFault('generation-changed');
 const prior=await syncReceipt(db,owner,wire,requestDigest);if(prior)return prior;
 if(account.revision!==baseRevision)throw new SyncFault('revision-conflict');
 const ops:{id:string,path:string,record?:any,packed?:Awaited<ReturnType<typeof packRecord>>}[]=[],ids=new Set<string>();
 for(const record of wire.puts){
  let packed;try{packed=await packRecord(record);}catch{throw new SyncFault('invalid-record',400);}
  if(ids.has(packed.id))throw new SyncFault('duplicate-path',400);
  ids.add(packed.id);ops.push({id:packed.id,path:packed.path,record,packed});
 }
 for(const path of wire.deletes){
  if(typeof path!=='string'||new TextEncoder().encode(path).length>8192)throw new SyncFault('invalid-path',400);
  let parsed;try{parsed=JSON.parse(path);}catch{throw new SyncFault('invalid-path',400);}
  if(!Array.isArray(parsed)||!parsed.length||!parsed.every(p=>typeof p==='string')||JSON.stringify(parsed)!==path)throw new SyncFault('invalid-path',400);
  const id=await syncHash(path);
  if(ids.has(id))throw new SyncFault('duplicate-path',400);
  ids.add(id);ops.push({id,path});
 }
 // Immutable legacy observation records are retained. No compaction/deletion
 // until the canonical event/replay policy is integrated.
 // Batch preflight reads use revision CAS below to protect against races.
 const existing=await db.batch(ops.map(op=>db.prepare('SELECT kind,digest FROM hh_v2_records WHERE owner=? AND generation=? AND record_id=?').bind(owner,generation,op.id)));
 for(let i=0;i<ops.length;i++){
  const old=existing[i].results[0] as {kind:string,digest:string}|undefined,op=ops[i];
  if(old?.kind==='review-event'&&(!op.packed||op.packed.digest!==old.digest))throw new SyncFault('immutable-review-event');
 }
 try{await validateMutationGraph(db,owner,generation,wire.puts,wire.deletes);}catch(e){
  const current=await activeAccount(db,owner);
  if(!current||current.generation!==generation||current.reset_epoch!==epoch)throw new SyncFault('generation-changed');
  if(current.revision!==baseRevision)throw new SyncFault('revision-conflict');
  if(e instanceof RecordGraphError)throw new SyncFault(e.message,400);throw e;
 }
 const revision=baseRevision+1,cursor=account.change_cursor+ops.length;
 if(!validInt(revision)||!validInt(cursor))throw new SyncFault('counter-overflow');
 const receipt={version:2,generation,epoch,mutationId,requestDigest,revision,cursor};
 // First statement is the revision/epoch CAS fence. A failed SELECT yields
 // NULL owner and violates NOT NULL, aborting the entire D1 batch. Receipt
 // uniqueness also serializes a duplicate request racing this transaction.
 const statements=[db.prepare(`INSERT INTO hh_v2_receipts(owner,generation,mutation_id,epoch,revision,response_json)
 VALUES((SELECT owner FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='active' AND revision=? AND reset_epoch=? AND change_cursor=?),?,?,?,?,?)`).bind(owner,generation,baseRevision,epoch,account.change_cursor,generation,mutationId,epoch,revision,JSON.stringify(receipt))];
 for(const [i,op] of ops.entries()){
  statements.push(db.prepare('DELETE FROM hh_v2_records WHERE owner=? AND generation=? AND record_id=?').bind(owner,generation,op.id));
  if(op.packed){
   const p=op.packed,r=op.record,skill=r.skill??(r.kind==='skill'?r.path.at(-1):r.kind==='review-event'?r.path.at(-3):null);
   statements.push(db.prepare('INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,card_id,skill,due_at,lesson_id,event_id,bytes,digest,parts,inline_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(owner,generation,p.id,p.path,r.kind,r.cardId??null,skill??null,r.dueAt??null,r.lessonId??null,r.eventId??null,p.bytes,p.digest,p.parts.length,p.inline));
   for(const [part,data] of p.parts.entries())statements.push(db.prepare('INSERT INTO hh_v2_chunks(owner,generation,record_id,part,data_base64) VALUES(?,?,?,?,?)').bind(owner,generation,p.id,part,data));
  }
  statements.push(db.prepare('INSERT INTO hh_v2_changes(owner,generation,cursor,record_id,operation,revision) VALUES(?,?,?,?,?,?)').bind(owner,generation,account.change_cursor+i+1,op.id,op.packed?'put':'delete',revision));
 }
 statements.push(db.prepare('UPDATE hh_v2_accounts SET revision=?,change_cursor=? WHERE owner=? AND generation=?').bind(revision,cursor,owner,generation));
 if(statements.length>80)throw new SyncFault('batch-too-large',413);
 try{await db.batch(statements);return receipt;}
 catch(e){
  const current=await activeAccount(db,owner);
  if(!current||current.generation!==generation||current.reset_epoch!==epoch)throw new SyncFault('generation-changed');
  const replay=await syncReceipt(db,owner,wire,requestDigest);if(replay)return replay;
  if(current.revision!==baseRevision)throw new SyncFault('revision-conflict');
  throw e;
 }
}
export async function readSyncChanges(db:D1Database,owner:string,generation:string,epoch:string,after:number,limit:number,revision?:number){
 if(!validId(generation)||typeof epoch!=='string'||!validInt(after)||!Number.isSafeInteger(limit)||limit<1||limit>50||(revision!==undefined&&!validInt(revision)))throw new SyncFault('invalid-cursor',400);
 const a=await activeAccount(db,owner);
 if(!a||a.generation!==generation||a.reset_epoch!==epoch)throw new SyncFault('generation-changed');
 if(revision!==undefined&&a.revision!==revision)throw new SyncFault('revision-conflict');
 if(after>a.change_cursor)throw new SyncFault('invalid-cursor',400);
 const rows=(await db.prepare('SELECT cursor,record_id,operation,revision FROM hh_v2_changes WHERE owner=? AND generation=? AND cursor>? AND cursor<=? ORDER BY cursor LIMIT ?').bind(owner,generation,after,a.change_cursor,limit+1).all()).results;
 const current=await activeAccount(db,owner);
 if(!current||current.generation!==generation||current.reset_epoch!==epoch||current.revision!==a.revision)throw new SyncFault('revision-conflict');
 const changes=rows.slice(0,limit);
 if(after<a.change_cursor&&(!changes.length||changes[0].cursor!==after+1))throw new SyncFault('change-history-gap');
 return {version:2,generation,epoch,revision:a.revision,cursor:a.change_cursor,changes,next:rows.length>limit?changes.at(-1)!.cursor:null};
}
export function syncFaultResponse(e:unknown){
 return e instanceof SyncFault?{status:e.status,body:{version:2,error:e.code}}:{status:503,body:{version:2,error:'storage-unavailable'}};
}
