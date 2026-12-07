// Bounded upload and staged set-based publication. No partial active writes.
import { activeAccount, packRecord, validateMutationGraph, RecordGraphError } from "../../repository";
const LARGE_BYTES=16777216,LARGE_OPS=512,UPLOAD_PART=262144;
const lenc=new TextEncoder();
const lhash=async(b:Uint8Array)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer))].map(x=>x.toString(16).padStart(2,'0')).join('');
const lhex=(v:any)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const lint=(v:any)=>Number.isSafeInteger(v)&&v>=0;
class LargeFault extends Error{constructor(public code:string,public status=409){super(code);}}
type Header={generation:string,mutationId:string,epoch:string,baseRevision:number,requestDigest:string,bytes:number,partCount:number,opCount:number};
type Stage={mutation_id:string,epoch:string,base_revision:number,request_digest:string,bytes:number,part_count:number,op_count:number,next_op:number};
function header(x:any):Header{
 if(!x||typeof x.generation!=='string'||!x.generation||x.generation.length>128||typeof x.mutationId!=='string'||!x.mutationId||x.mutationId.length>64||typeof x.epoch!=='string'||x.epoch.length>128||!lint(x.baseRevision)||!lhex(x.requestDigest)||!lint(x.bytes)||x.bytes<1||x.bytes>LARGE_BYTES||x.partCount!==Math.ceil(x.bytes/UPLOAD_PART)||!lint(x.opCount)||x.opCount<1||x.opCount>LARGE_OPS)throw new LargeFault('invalid-upload',400);
 return {generation:x.generation,mutationId:x.mutationId,epoch:x.epoch,baseRevision:x.baseRevision,requestDigest:x.requestDigest,bytes:x.bytes,partCount:x.partCount,opCount:x.opCount};
}
function sameStage(s:Stage,h:Header){return s.mutation_id===h.mutationId&&s.epoch===h.epoch&&s.base_revision===h.baseRevision&&s.request_digest===h.requestDigest&&s.bytes===h.bytes&&s.part_count===h.partCount&&s.op_count===h.opCount;}
const args=(owner:string,h:Header)=>[owner,h.generation,h.mutationId] as const;
async function stage(db:D1Database,owner:string,h:Header){return db.prepare("SELECT * FROM hh_v2_uploads WHERE owner=? AND generation=?").bind(owner,h.generation).first<Stage>();}
async function context(db:D1Database,owner:string,h:Header){
 const a=await activeAccount(db,owner);
 if(!a||a.generation!==h.generation||a.reset_epoch!==h.epoch)throw new LargeFault('generation-changed');
 const r=await db.prepare("SELECT epoch,response_json FROM hh_v2_receipts WHERE owner=? AND generation=? AND mutation_id=?").bind(...args(owner,h)).first<{epoch:string,response_json:string}>();
 if(r){const receipt=JSON.parse(r.response_json);if(r.epoch!==h.epoch||receipt.requestDigest!==h.requestDigest||receipt.revision!==h.baseRevision+1)throw new LargeFault('mutation-id-reused');return {a,receipt};}
 if(a.revision!==h.baseRevision)throw new LargeFault('revision-conflict');
 return {a,receipt:null};
}
async function requiredStage(db:D1Database,owner:string,h:Header){
 const s=await stage(db,owner,h);if(!s||!sameStage(s,h))throw new LargeFault('upload-missing-or-conflict');return s;
}
function state(s:Stage,received:number){return {version:2,status:'staging',received,nextOp:s.next_op};}
async function countParts(db:D1Database,owner:string,h:Header){return (await db.prepare("SELECT count(*) n FROM hh_v2_upload_parts WHERE owner=? AND generation=? AND mutation_id=?").bind(...args(owner,h)).first<{n:number}>())!.n;}
async function begin(db:D1Database,owner:string,h:Header){
 // At most one incomplete upload per owner/generation. Remove only a stale
 // upload whose revision/epoch can no longer publish.
 await db.batch([
  db.prepare("DELETE FROM hh_v2_uploads WHERE owner=? AND generation=? AND NOT EXISTS(SELECT 1 FROM hh_v2_accounts a WHERE a.owner=hh_v2_uploads.owner AND a.generation=hh_v2_uploads.generation AND a.state='active' AND a.revision=hh_v2_uploads.base_revision AND a.reset_epoch=hh_v2_uploads.epoch)").bind(owner,h.generation),
  db.prepare("INSERT INTO hh_v2_uploads(owner,generation,mutation_id,epoch,base_revision,request_digest,bytes,part_count,op_count) SELECT owner,generation,?,?,?,?,?,?,? FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='active' AND revision=? AND reset_epoch=? ON CONFLICT(owner,generation) DO NOTHING").bind(h.mutationId,h.epoch,h.baseRevision,h.requestDigest,h.bytes,h.partCount,h.opCount,owner,h.generation,h.baseRevision,h.epoch)
 ]);
 const check=await context(db,owner,h);if(check.receipt)return check.receipt;
 const s=await stage(db,owner,h);if(!s||!sameStage(s,h))throw new LargeFault('upload-busy');
 const rows=(await db.prepare("SELECT ordinal FROM hh_v2_upload_parts WHERE owner=? AND generation=? AND mutation_id=? ORDER BY ordinal").bind(...args(owner,h)).all<{ordinal:number}>()).results;
 return {...state(s,rows.length),ordinals:rows.map(r=>r.ordinal)};
}
async function uploadPart(db:D1Database,owner:string,h:Header,input:any){
 const s=await requiredStage(db,owner,h),i=input.ordinal,data=input.data;
 if(!lint(i)||i>=h.partCount||typeof data!=='string'||data.length>349528)throw new LargeFault('invalid-part',400);
 let bytes;try{bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));}catch{throw new LargeFault('invalid-part',400);}
 if(bytes.length!==Math.min(UPLOAD_PART,h.bytes-i*UPLOAD_PART))throw new LargeFault('invalid-part-length',400);
 // Guard active revision and immutable upload identity within the insert.
 await db.prepare("INSERT INTO hh_v2_upload_parts(owner,generation,mutation_id,ordinal,data_base64) SELECT u.owner,u.generation,u.mutation_id,?,? FROM hh_v2_uploads u JOIN hh_v2_accounts a USING(owner,generation) WHERE u.owner=? AND u.generation=? AND u.mutation_id=? AND u.request_digest=? AND a.state='active' AND a.revision=u.base_revision AND a.reset_epoch=u.epoch ON CONFLICT DO NOTHING").bind(i,data,...args(owner,h),h.requestDigest).run();
 const check=await context(db,owner,h);if(check.receipt)return check.receipt;
 const stored=await db.prepare("SELECT data_base64 FROM hh_v2_upload_parts WHERE owner=? AND generation=? AND mutation_id=? AND ordinal=?").bind(...args(owner,h),i).first<{data_base64:string}>();
 if(!stored||stored.data_base64!==data)throw new LargeFault('part-conflict');
 return state(s,await countParts(db,owner,h));
}
async function loadWire(db:D1Database,owner:string,h:Header){
 const bytes=new Uint8Array(h.bytes);let offset=0,ordinal=0;
 while(ordinal<h.partCount){
  const rows=(await db.prepare("SELECT ordinal,data_base64 FROM hh_v2_upload_parts WHERE owner=? AND generation=? AND mutation_id=? AND ordinal>=? ORDER BY ordinal LIMIT 8").bind(...args(owner,h),ordinal).all<{ordinal:number,data_base64:string}>()).results;
  if(!rows.length)throw new LargeFault('upload-incomplete');
  for(const r of rows){
   if(r.ordinal!==ordinal)throw new LargeFault('upload-incomplete');
   const b=Uint8Array.from(atob(r.data_base64),c=>c.charCodeAt(0));if(b.length!==Math.min(UPLOAD_PART,h.bytes-offset))throw new LargeFault('part-corrupt');bytes.set(b,offset);offset+=b.length;ordinal++;
  }
 }
 if(offset!==h.bytes||await lhash(bytes)!==h.requestDigest)throw new LargeFault('upload-checksum');
 let w:any;try{w=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw new LargeFault('invalid-mutation',400);}
 if(w.generation!==h.generation||w.epoch!==h.epoch||w.baseRevision!==h.baseRevision||w.mutationId!==h.mutationId||!Array.isArray(w.puts)||!Array.isArray(w.deletes)||w.puts.length+w.deletes.length!==h.opCount||JSON.stringify({generation:w.generation,epoch:w.epoch,baseRevision:w.baseRevision,mutationId:w.mutationId,puts:w.puts,deletes:w.deletes})!==new TextDecoder().decode(bytes))throw new LargeFault('invalid-mutation',400);
 return w;
}
async function prepare(db:D1Database,owner:string,h:Header){
 const s=await requiredStage(db,owner,h);
 if(s.next_op===h.opCount)return state(s,h.partCount);
 const w=await loadWire(db,owner,h),statements:D1PreparedStatement[]=[];let next=s.next_op;
 // Each preparation transaction stays below the statement budget even for
 // an individual 12 MB record. Publication remains separate and atomic.
 while(next<h.opCount&&next<s.next_op+20){
  const put=next<w.puts.length,r=put?w.puts[next]:null;
  let p:Awaited<ReturnType<typeof packRecord>>|null=null,path:string,id:string;
  if(put){try{p=await packRecord(r);}catch{throw new LargeFault('invalid-record',400);}path=p.path;id=p.id;}
  else{
   path=w.deletes[next-w.puts.length];let parsed;
   if(typeof path!=='string'||lenc.encode(path).length>8192)throw new LargeFault('invalid-path',400);
   try{parsed=JSON.parse(path);}catch{throw new LargeFault('invalid-path',400);}
   if(!Array.isArray(parsed)||!parsed.length||!parsed.every(x=>typeof x==='string')||JSON.stringify(parsed)!==path)throw new LargeFault('invalid-path',400);
   id=await lhash(lenc.encode(path));
  }
  if(statements.length+1+(p?.parts.length??0)>60)break;
  const skill=put?(r.skill??(r.kind==='skill'?r.path.at(-1):r.kind==='review-event'?r.path.at(-3):null)):null;
  statements.push(db.prepare("INSERT INTO hh_v2_upload_ops(owner,generation,mutation_id,ordinal,record_id,path_json,operation,kind,card_id,skill,due_at,lesson_id,event_id,bytes,digest,parts,inline_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(...args(owner,h),next,id,path,put?'put':'delete',r?.kind??null,r?.cardId??null,skill??null,r?.dueAt??null,r?.lessonId??null,r?.eventId??null,p?.bytes??null,p?.digest??null,p?.parts.length??null,p?.inline??null));
  if(p)for(const [part,data] of p.parts.entries())statements.push(db.prepare("INSERT INTO hh_v2_upload_chunks(owner,generation,mutation_id,ordinal,part,data_base64) VALUES(?,?,?,?,?,?)").bind(...args(owner,h),next,part,data));
  next++;
 }
 if(next===s.next_op)throw new LargeFault('prepare-limit',413);
 // NOT NULL guard on cursor update fails and rolls back if another request
 // prepared this slice, discarded the upload, or advanced/reset the account.
 statements.unshift(db.prepare("UPDATE hh_v2_uploads SET next_op=CASE WHEN next_op=? AND request_digest=? AND EXISTS(SELECT 1 FROM hh_v2_accounts a WHERE a.owner=hh_v2_uploads.owner AND a.generation=hh_v2_uploads.generation AND a.state='active' AND a.revision=hh_v2_uploads.base_revision AND a.reset_epoch=hh_v2_uploads.epoch) THEN ? ELSE NULL END WHERE owner=? AND generation=? AND mutation_id=?").bind(s.next_op,h.requestDigest,next,...args(owner,h)));
 try{await db.batch(statements);}
 catch(e){const c=await context(db,owner,h);if(c.receipt)return c.receipt;const latest=await requiredStage(db,owner,h);if(latest.next_op>s.next_op)return state(latest,h.partCount);throw e;}
 return state({...s,next_op:next},h.partCount);
}
async function publish(db:D1Database,owner:string,h:Header){
 const c=await context(db,owner,h);if(c.receipt)return c.receipt;
 const s=await requiredStage(db,owner,h);
 if(s.next_op!==h.opCount)throw new LargeFault('upload-not-prepared');
 const revision=h.baseRevision+1,cursor=c.a.change_cursor+h.opCount;
 if(!lint(revision)||!lint(cursor))throw new LargeFault('counter-overflow');
 const receipt={version:2,generation:h.generation,epoch:h.epoch,mutationId:h.mutationId,requestDigest:h.requestDigest,revision,cursor};
 const immutable="EXISTS(SELECT 1 FROM hh_v2_upload_ops o JOIN hh_v2_records r USING(owner,generation,record_id) WHERE o.owner=? AND o.generation=? AND o.mutation_id=? AND r.kind='review-event' AND (o.operation='delete' OR o.digest<>r.digest))";
 if(await db.prepare("SELECT 1 WHERE "+immutable).bind(...args(owner,h)).first())throw new LargeFault('immutable-review-event');
 const wire=await loadWire(db,owner,h);
 try{await validateMutationGraph(db,owner,h.generation,wire.puts,wire.deletes);}catch(e){
  const after=await context(db,owner,h);if(after.receipt)return after.receipt;
  if(e instanceof RecordGraphError)throw new LargeFault(e.message,400);throw e;
 }
 const guard="(SELECT a.owner FROM hh_v2_accounts a JOIN hh_v2_uploads u USING(owner,generation) WHERE a.owner=? AND a.generation=? AND a.state='active' AND a.revision=? AND a.reset_epoch=? AND a.change_cursor=? AND u.mutation_id=? AND u.request_digest=? AND u.next_op=u.op_count AND u.op_count=? AND (SELECT count(*) FROM hh_v2_upload_ops o WHERE o.owner=u.owner AND o.generation=u.generation AND o.mutation_id=u.mutation_id)=u.op_count AND NOT "+immutable+")";
 const cols="owner,generation,record_id,path_json,kind,card_id,skill,due_at,lesson_id,event_id,bytes,digest,parts,inline_json";
 const statements=[
  db.prepare("INSERT INTO hh_v2_receipts(owner,generation,mutation_id,epoch,revision,response_json) VALUES("+guard+",?,?,?,?,?)").bind(owner,h.generation,h.baseRevision,h.epoch,c.a.change_cursor,h.mutationId,h.requestDigest,h.opCount,...args(owner,h),h.generation,h.mutationId,h.epoch,revision,JSON.stringify(receipt)),
  db.prepare("DELETE FROM hh_v2_records WHERE owner=? AND generation=? AND record_id IN(SELECT record_id FROM hh_v2_upload_ops WHERE owner=? AND generation=? AND mutation_id=?)").bind(owner,h.generation,...args(owner,h)),
  db.prepare("INSERT INTO hh_v2_records("+cols+") SELECT "+cols+" FROM hh_v2_upload_ops WHERE owner=? AND generation=? AND mutation_id=? AND operation='put'").bind(...args(owner,h)),
  db.prepare("INSERT INTO hh_v2_chunks(owner,generation,record_id,part,data_base64) SELECT c.owner,c.generation,o.record_id,c.part,c.data_base64 FROM hh_v2_upload_chunks c JOIN hh_v2_upload_ops o USING(owner,generation,mutation_id,ordinal) WHERE c.owner=? AND c.generation=? AND c.mutation_id=?").bind(...args(owner,h)),
  db.prepare("INSERT INTO hh_v2_changes(owner,generation,cursor,record_id,operation,revision) SELECT owner,generation,?+ordinal+1,record_id,operation,? FROM hh_v2_upload_ops WHERE owner=? AND generation=? AND mutation_id=?").bind(c.a.change_cursor,revision,...args(owner,h)),
  db.prepare("UPDATE hh_v2_accounts SET revision=?,change_cursor=? WHERE owner=? AND generation=?").bind(revision,cursor,owner,h.generation),
  db.prepare("DELETE FROM hh_v2_uploads WHERE owner=? AND generation=? AND mutation_id=?").bind(...args(owner,h))
 ];
 try{await db.batch(statements);return receipt;}
 catch(e){const after=await context(db,owner,h);if(after.receipt)return after.receipt;throw e;}
}
export async function largeMutation(db:D1Database,owner:string,input:any){
 const h=header(input),c=await context(db,owner,h);if(c.receipt)return c.receipt;
 switch(input.action){
  case 'begin':return begin(db,owner,h);
  case 'part':return uploadPart(db,owner,h,input);
  case 'prepare':return prepare(db,owner,h);
  case 'publish':return publish(db,owner,h);
  // Explicit abandon only matching upload; no progress records touched.
  case 'abandon':await db.prepare("DELETE FROM hh_v2_uploads WHERE owner=? AND generation=? AND mutation_id=? AND request_digest=? AND epoch=? AND base_revision=?").bind(...args(owner,h),h.requestDigest,h.epoch,h.baseRevision).run();return {version:2,status:'abandoned'};
  default:throw new LargeFault('invalid-action',400);
 }
}
export async function readLargeRequest(req:Request){
 if(!req.body)throw new LargeFault('invalid-upload',400);
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,raw='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>400000){await reader.cancel();throw new LargeFault('part-too-large',413);}raw+=decoder.decode(value,{stream:true});}return JSON.parse(raw+decoder.decode());}
 catch(e){if(e instanceof LargeFault)throw e;throw new LargeFault('invalid-upload',400);}
 finally{reader.releaseLock();}
}
export function largeFaultResponse(e:unknown){return e instanceof LargeFault?{status:e.status,body:{version:2,error:e.code}}:{status:503,body:{version:2,error:'storage-unavailable'}};}
