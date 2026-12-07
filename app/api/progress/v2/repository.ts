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
export async function listActiveRecords(db:D1Database,owner:string,generation:string,after='',limit=50,includeInline=false,stream=false){
 if((after&&!validHash(after))||!Number.isSafeInteger(limit)||limit<1||limit>(stream?200:50))throw Error('Invalid cursor');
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


// Validate changed graph edges before the revision-CAS publication. The
// unchanged graph is trusted only after verified migration or reset.
export class RecordGraphError extends Error {constructor(){super('invalid-record-graph');}}
const graphAssert=(ok:unknown)=>{if(!ok)throw new RecordGraphError();};
const gOwn=(o:any,k:string)=>Object.prototype.hasOwnProperty.call(o,k);
const gContainers=new Set(['save-root','card-index','card','skill-index','skill','review-history','observation-index','navigation','session-index','session','board-index','override-index','coverage-index','streetStamps-index','componentPractice-index','usageMisses-index','curriculum','lesson-index']);
function graphKind(p:string[]):string{
 const [a,b,c,d,e,f]=p,n=p.length;
 if(!n)return 'save-root';
 if(a==='hanzi-garden-v1'){
  if(n===1)return 'card-index';if(n===2)return 'card';
  if(c==='memorySrs'){if(n===3)return 'skill-index';if(n===4)return 'skill';if(e==='events'){if(n===5)return 'review-history';if(n===6&&/^(0|[1-9][0-9]*)$/.test(f))return 'review-event';}if(e==='observations'){if(n===5)return 'observation-index';if(n===6)return 'review-event';}}
 }else if(a==='hanzi-garden-progress-v2'&&n===1)return 'legacy-progress';
 else if(a==='hanzi-match-hsk-v1'){
  if(n===1)return 'curriculum';if(b==='done'){if(n===2)return 'lesson-index';if(n===3)return 'lesson-progress';}
 }else if(a==='hanzi-match-navigation-v1'){
  if(n===1)return 'navigation';
  if(b==='sessions'){if(n===2)return 'session-index';if(n===3)return 'session';if(d==='boards'||d==='reviewBoardOverrides'){if(n===4)return d==='boards'?'board-index':'override-index';if(n===5)return d==='boards'?'board':'board-override';}}
  else if(['coverage','streetStamps','componentPractice','usageMisses'].includes(b)){if(n===2)return b+'-index';if(n===3)return b==='coverage'?'lesson-coverage':'practice-state';}
 }else if(n===1)return 'unknown-save-field';
 throw new RecordGraphError();
}
function graphChildren(r:any):string[]{
 graphAssert(r&&Array.isArray(r.path)&&r.path.every((x:any)=>typeof x==='string')&&r.kind===graphKind(r.path));
 const value=gOwn(r,'value'),array=gOwn(r,'arrayLength'),container=['keys','children','fields'].some(k=>gOwn(r,k));
 graphAssert(Number(value)+Number(array)+Number(container)===1);
 if(r.path[0]==='hanzi-garden-v1'&&r.path.length>=2)graphAssert(typeof r.cardId==='string'&&/^hh:(radical|character|word|legacy):/.test(r.cardId));else graphAssert(r.cardId===undefined);
 if(value){
  graphAssert(r.path.length>0&&!gOwn(r,'legacyContext'));
  if(r.kind==='review-event'&&r.path[4]==='observations'){
   const e=r.value;graphAssert(Array.isArray(e)&&e.length===4&&Number.isSafeInteger(e[0])&&e[0]>=0&&typeof e[1]==='string'&&e[1].length>0&&e[1].length<=96&&[1,3].includes(e[2])&&typeof e[3]==='string'&&e[3].length<=16&&JSON.stringify(e)===r.path[5]&&r.eventId===JSON.stringify([r.cardId,r.path[3],r.path[5]]));
  }
  if(gContainers.has(r.kind))graphAssert(r.value===null||typeof r.value!=='object'||(Array.isArray(r.value)&&r.kind!=='review-history'));
  return [];
 }
 if(array){graphAssert(r.kind==='review-history'&&Number.isSafeInteger(r.arrayLength)&&r.arrayLength>=0&&r.arrayLength<=100000&&!gOwn(r,'legacyContext'));return Array.from({length:r.arrayLength},(_,i)=>String(i));}
 graphAssert(gContainers.has(r.kind)&&r.kind!=='review-history'&&Array.isArray(r.keys)&&Array.isArray(r.children)&&Array.isArray(r.fields)&&(!gOwn(r,'legacyContext')||(r.kind==='card'&&Array.isArray(r.legacyContext))));
 const keys=new Set(r.keys),children=new Set(r.children),fields=new Set();
 graphAssert(keys.size===r.keys.length&&children.size===r.children.length&&r.keys.every((k:any)=>typeof k==='string')&&r.children.every((k:any)=>keys.has(k)));
 for(const pair of [...r.fields,...(r.legacyContext||[])]){graphAssert(Array.isArray(pair)&&pair.length===2&&keys.has(pair[0])&&!children.has(pair[0])&&!fields.has(pair[0]));fields.add(pair[0]);}
 graphAssert(fields.size+children.size===keys.size);
 for(const k of r.keys){
  let split=r.kind.endsWith('-index')||r.kind==='save-root';
  if(r.kind==='card')split=k==='memorySrs';
  if(r.kind==='skill')split=k==='events'||k==='observations';
  if(r.kind==='navigation')split=['sessions','coverage','streetStamps','componentPractice','usageMisses'].includes(k);
  if(r.kind==='session')split=['boards','reviewBoardOverrides'].includes(k);
  if(r.kind==='curriculum')split=k==='done';
  graphAssert(children.has(k)===split);
 }
 return r.children;
}
type GraphMeta={path_json:string,kind:string,card_id:string|null,record_id:string,bytes:number,digest:string,parts:number,inline_json?:string|null};
export async function validateMutationGraph(db:D1Database,owner:string,generation:string,puts:LogicalRecord[],deletes:string[]){
 const changed=new Map<string,LogicalRecord|null>(),key=(p:string[])=>JSON.stringify(p);
 for(const r of puts){graphChildren(r);const k=key(r.path);graphAssert(!changed.has(k));changed.set(k,r);}
 for(const k of deletes){let p:any;try{p=JSON.parse(k);}catch{throw new RecordGraphError();}graphAssert(Array.isArray(p)&&p.length>0&&p.every((x:any)=>typeof x==='string')&&key(p)===k&&!changed.has(k));graphKind(p);changed.set(k,null);}
 const parents=new Set<string>(['[]']);
 for(const k of changed.keys()){const p=JSON.parse(k);if(p.length)parents.add(key(p.slice(0,-1)));}
 const old=new Map<string,GraphMeta>(),before=new Map<string,any>();
 async function meta(paths:string[],full=false){
  const list=[...new Set(paths)];
  for(let i=0;i<list.length;i+=32){
   const rows=(await db.prepare("SELECT record_id,path_json,kind,card_id,bytes,digest,parts"+(full?",CASE WHEN kind IN ("+[...gContainers].map(k=>"'"+k+"'").join(",")+") THEN inline_json ELSE NULL END AS inline_json":"")+" FROM hh_v2_records WHERE owner=? AND generation=? AND path_json IN (SELECT value FROM json_each(?))").bind(owner,generation,JSON.stringify(list.slice(i,i+32))).all<GraphMeta>()).results;
   for(const row of rows)old.set(row.path_json,row);
  }
 }
 await meta([...changed.keys(),...parents],true);
 for(const [k,m] of old){
  if(!gContainers.has(m.kind))continue;
  let chunks:string[]=[];
  if(m.parts)chunks=(await db.prepare("SELECT data_base64 FROM hh_v2_chunks WHERE owner=? AND generation=? AND record_id=? ORDER BY part").bind(owner,generation,m.record_id).all<{data_base64:string}>()).results.map(x=>x.data_base64);
  before.set(k,await unpackRecord(m as Manifest,chunks));
 }
 const after=(k:string)=>changed.has(k)?changed.get(k):before.get(k);
 const needed=new Map<string,{parent:any,exists:boolean}>();
 for(const k of new Set([...changed.keys(),...parents])){
  const p=JSON.parse(k),a=after(k),b=before.get(k);
  if(k==='[]')graphAssert(a&&a.kind==='save-root');
  if(changed.has(k)&&!a)graphAssert(old.has(k));
  if(changed.has(k)&&p.length){
   const parent=after(key(p.slice(0,-1)));
   if(a){graphAssert(parent&&graphChildren(parent).includes(p.at(-1)));if(parent.cardId!==undefined)graphAssert(a.cardId===parent.cardId);}
   else graphAssert(!parent||!graphChildren(parent).includes(p.at(-1)));
  }
  if(!changed.has(k))continue;
  const kids=new Set(a?graphChildren(a):[]),oldKids=new Set(b?graphChildren(b):[]);
  // A verified unchanged edge does not need a new DB lookup. Changed
  // children are independently checked above; if parent identity changes
  // revalidate all children. Keep the enclosing revision CAS unchanged.
  const sameParent=b&&a&&b.kind===a.kind&&b.cardId===a.cardId;
  for(const child of kids)if(!sameParent||!oldKids.has(child)||changed.has(key([...p,child])))needed.set(key([...p,child]),{parent:a,exists:true});
  for(const child of oldKids)if(!kids.has(child))needed.set(key([...p,child]),{parent:null,exists:false});
 }
 await meta([...needed.keys()].filter(k=>!changed.has(k)&&!old.has(k)));
 for(const [k,n] of needed){
  const rec=changed.has(k)?changed.get(k):old.get(k);
  graphAssert(!!rec===n.exists);
  if(rec){graphAssert(rec.kind===graphKind(JSON.parse(k)));const id='path' in rec?rec.cardId:rec.card_id;if(n.parent?.cardId!==undefined)graphAssert(id===n.parent.cardId);}
 }
}
