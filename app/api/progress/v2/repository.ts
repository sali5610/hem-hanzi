// Storage V2 local foundation; this module never creates or activates a real account.
const INLINE_LIMIT=98304, CHUNK_BYTES=262144, RECORD_LIMIT=12000000;
const encoder=new TextEncoder();
type LogicalRecord={path:string[],kind:string,cardId?:string,lessonId?:string,skill?:string,dueAt?:number,eventId?:string,[key:string]:unknown};
type Manifest={record_id:string,path_json:string,kind:string,card_id:string|null,skill:string|null,due_at:number|null,lesson_id:string|null,event_id:string|null,bytes:number,digest:string,parts:number,inline_json?:string|null};
type Account={generation:string,state:string,revision:number,reset_epoch:string,change_cursor:number};
const validHash=(s:string)=>/^[a-f0-9]{64}$/.test(s);
async function hash(bytes:Uint8Array){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer))].map(b=>b.toString(16).padStart(2,'0')).join('');}
function base64(bytes:Uint8Array){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);}
function unbase64(s:string){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
export async function packRecord(record:LogicalRecord){
 if(!record||!Array.isArray(record.path)||!record.path.every(p=>typeof p==='string')||typeof record.kind!=='string'||!record.kind||record.kind.length>80)throw Error('Invalid logical record');
 const path=JSON.stringify(record.path);
 if(encoder.encode(path).length>8192)throw Error('Record path too long');
 for(const k of ['cardId','lessonId','skill','eventId'] as const)if(record[k]!==undefined&&(typeof record[k]!=='string'||record[k]!.length>8192))throw Error('Invalid indexed identity');
 if(record.dueAt!==undefined&&!Number.isSafeInteger(record.dueAt))throw Error('Invalid due date');
 const raw=JSON.stringify(record),bytes=encoder.encode(raw);
 if(bytes.length>RECORD_LIMIT)throw Error('Logical record exceeds bounded size');
 const id=await hash(encoder.encode(path)),digest=await hash(bytes),parts:string[]=[];
 if(bytes.length>INLINE_LIMIT)for(let i=0;i<bytes.length;i+=CHUNK_BYTES)parts.push(base64(bytes.subarray(i,i+CHUNK_BYTES)));
 return {id,path,digest,bytes:bytes.length,inline:parts.length?null:raw,parts};
}
export async function unpackRecord(m:Manifest,chunks:string[]){
 if(!validHash(m.record_id)||!validHash(m.digest)||!Number.isSafeInteger(m.bytes)||m.bytes<1||m.bytes>RECORD_LIMIT||m.parts!==chunks.length||chunks.length>64)throw Error('Invalid manifest');
 let bytes:Uint8Array;
 if(m.parts===0){if(typeof m.inline_json!=='string')throw Error('Missing inline');bytes=encoder.encode(m.inline_json);}
 else{
  if(m.inline_json!=null)throw Error('Unexpected inline data');
  bytes=new Uint8Array(m.bytes);let offset=0;
  for(const [i,chunk] of chunks.entries()){const p=unbase64(chunk);if(!p.length||p.length>CHUNK_BYTES||(i<chunks.length-1&&p.length!==CHUNK_BYTES)||offset+p.length>bytes.length)throw Error('Invalid chunk');bytes.set(p,offset);offset+=p.length;}
  if(offset!==bytes.length)throw Error('Incomplete record');
 }
 if(bytes.length!==m.bytes||await hash(bytes)!==m.digest)throw Error('Record checksum mismatch');
 const r=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 if(JSON.stringify(r.path)!==m.path_json||await hash(encoder.encode(m.path_json))!==m.record_id||r.kind!==m.kind)throw Error('Record identity mismatch');
 return r;
}
// Atomic staged-only insert. Duplicate path and inactive staging generation fail closed.
export async function writeStagedRecord(db:D1Database,owner:string,generation:string,record:LogicalRecord){
 const p=await packRecord(record);
 const skill=record.skill??(record.kind==='skill'?record.path.at(-1):record.kind==='review-event'?record.path.at(-3):null);
 const statements=[db.prepare(`INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,card_id,skill,due_at,lesson_id,event_id,bytes,digest,parts,inline_json)
 VALUES((SELECT owner FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='staging'),?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(owner,generation,generation,p.id,p.path,record.kind,record.cardId??null,skill??null,record.dueAt??null,record.lessonId??null,record.eventId??null,p.bytes,p.digest,p.parts.length,p.inline)];
 for(const [i,part] of p.parts.entries())statements.push(db.prepare('INSERT INTO hh_v2_chunks(owner,generation,record_id,part,data_base64) VALUES(?,?,?,?,?)').bind(owner,generation,p.id,i,part));
 await db.batch(statements);
 return p.id;
}
export async function activeAccount(db:D1Database,owner:string){
 return db.prepare("SELECT generation,state,revision,reset_epoch,change_cursor FROM hh_v2_accounts WHERE owner=? AND state='active'").bind(owner).first<Account>();
}
const visible=" EXISTS(SELECT 1 FROM hh_v2_accounts a WHERE a.owner=r.owner AND a.generation=r.generation AND a.state='active')";
const columns='r.record_id,r.path_json,r.kind,r.card_id,r.skill,r.due_at,r.lesson_id,r.event_id,r.bytes,r.digest,r.parts';
export async function listActiveRecords(db:D1Database,owner:string,generation:string,after='',limit=50,includeInline=false){
 if((after&&!validHash(after))||!Number.isSafeInteger(limit)||limit<1||limit>50)throw Error('Invalid cursor');
 const res=await db.prepare(`SELECT ${columns}${includeInline?',CASE WHEN r.bytes<=8192 THEN r.inline_json ELSE NULL END AS inline_json':''} FROM hh_v2_records r WHERE r.owner=? AND r.generation=? AND r.record_id>? AND ${visible} ORDER BY r.record_id LIMIT ?`).bind(owner,generation,after,limit+1).all<Manifest>();
 const records=res.results.slice(0,limit);
 return {records,next:res.results.length>limit?records.at(-1)!.record_id:null};
}
export async function readActivePart(db:D1Database,owner:string,generation:string,id:string,part:number){
 if(!validHash(id)||!Number.isSafeInteger(part)||part<0||part>=64)throw Error('Invalid part');
 const manifest=await db.prepare(`SELECT ${columns},r.inline_json FROM hh_v2_records r WHERE r.owner=? AND r.generation=? AND r.record_id=? AND ${visible}`).bind(owner,generation,id).first<Manifest>();
 if(!manifest)return null;
 if(manifest.parts===0)return part===0?{manifest,encoding:'json',data:manifest.inline_json}:null;
 if(part>=manifest.parts)return null;
 const chunk=await db.prepare(`SELECT c.data_base64 FROM hh_v2_chunks c JOIN hh_v2_records r USING(owner,generation,record_id) WHERE r.owner=? AND r.generation=? AND r.record_id=? AND c.part=? AND ${visible}`).bind(owner,generation,id,part).first<{data_base64:string}>();
 return chunk?{manifest,encoding:'base64',data:chunk.data_base64}:null;
}
