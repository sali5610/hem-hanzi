// Bounded, stateless snapshot preparation. The final stored value is still the
// original single-member hanzi-gzip-json-v1 envelope, readable by older builds.
// Each independently validated JSON fragment is compressed into a non-final,
// byte-aligned DEFLATE sequence. Signed fragments can be reused by this owner
// and epoch. Commit joins them and checks one account/revision/session CAS.
import { Buffer } from 'node:buffer';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { deflateRawSync, gunzipSync, constants, crc32 } from 'node:zlib';
import { validateTransferData, emptyTransferTarget } from './portable-progress-validation.mjs';
import { prepareSplitBase, prepareSplitChunk, appendSplit } from './prepared-split.mjs';
export const preparedHeader='X-HH-Progress-Prepared';
export const fragmentLimit=384000;
export const savedLimit=1900000, decodedLimit=12000000;
export const preparedKeys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const [cards,progress,lesson,nav]=preparedKeys;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const assert=(ok)=>{if(!ok)throw Error('prepared-invalid')};
const enc=new TextEncoder();
const bytes=s=>Buffer.from(s,'utf8');
// A prepared commit can authenticate hundreds of fragments. Native HMAC
// avoids per-proof WebCrypto promises/jobs while preserving the v1 signed
// bytes, secret and constant-time digest comparison (including old proofs).
const hmacKey=env=>{const key=enc.encode(env.HH_SESSION_SECRET);assert(key.length!==0);return key;};
const signedBytes=(owner,epoch,type,value)=>enc.encode(JSON.stringify(['hh-prepared-v1',owner,epoch,type,value]));
export async function certify(env,owner,epoch,type,value){
 const key=hmacKey(env);
 const mac=createHmac('sha256',key).update(signedBytes(owner,epoch,type,value)).digest('hex');
 return {value,mac};
}
function verify(key,owner,epoch,type,proof){
 if(!object(proof)||Object.keys(proof).length!==2||!object(proof.value)||typeof proof.mac!=='string'||!(/^[a-f0-9]{64}$/).test(proof.mac))return false;
 const expected=createHmac('sha256',key).update(signedBytes(owner,epoch,type,proof.value)).digest();
 return timingSafeEqual(expected,Buffer.from(proof.mac,'hex'));
}
export async function storedHash(payload){
 return Buffer.from(await crypto.subtle.digest('SHA-256',enc.encode(payload))).toString('hex');
}
function segment(s){
 const raw=bytes(s);
 const compressed=deflateRawSync(raw,{level:1,finishFlush:constants.Z_SYNC_FLUSH});
 return {size:raw.length,crc:crc32(raw)>>>0,deflate:compressed.toString('base64')};
}
const content=data=>JSON.stringify(data).slice(1,-1);
function fragment(kind,data){
 assert(object(data));
 let keys=[],segments=[];
 if(kind===cards||kind==='sessions'){
   const wrapped=kind===cards?{[cards]:data}:{[nav]:{version:1,coverage:{},unlocked:1,sessions:data}};
   validateTransferData(wrapped);
   keys=Object.keys(data);assert(keys.length>0);
   segments=[segment(content(data))];
 }else if(kind===nav){
   assert(object(data.sessions)&&Object.keys(data.sessions).length===0);
   validateTransferData({[nav]:data});
   const fields=Object.keys(data),i=fields.indexOf('sessions');
   const field=k=>JSON.stringify(k)+':'+JSON.stringify(data[k]);
   const before=fields.slice(0,i).map(field),after=fields.slice(i+1).map(field);
   segments=[segment('{'+(before.length?before.join(',')+',':'')+'"sessions":{'),segment('}'+(after.length?','+after.join(','):'')+'}')];
 }else{
   assert(kind===progress||kind===lesson);
   validateTransferData({[kind]:data});
   segments=[segment(JSON.stringify(data))];
 }
 return {kind,keys,segments};
}
export async function prepareFragment(env,owner,epoch,kind,data){
 let value;
 if(kind==='split-pack'){
   assert(object(data)&&Array.isArray(data.chunks)&&data.chunks.length>0&&data.chunks.length<=96);
   value={kind:'split-pack',chunks:data.chunks.map(chunk=>prepareSplitChunk(chunk,segment))};
 }else value=kind==='split-base'?prepareSplitBase(data,segment):kind==='split-chunk'?prepareSplitChunk(data,segment):fragment(kind,data);
 return certify(env,owner,epoch,'fragment',value);
}
// CRC32 concatenation in GF(2). Precompute transforms for 2^n bytes,
// then combine checksums without touching any uncompressed history.
function times(matrix,vec){
 let out=0,i=0;vec>>>=0;
 while(vec){if(vec&1)out^=matrix[i];vec>>>=1;i++;}
 return out>>>0;
}
const square=m=>Uint32Array.from(m,v=>times(m,v));
let bit=new Uint32Array(32);bit[0]=0xedb88320;
for(let i=1;i<32;i++)bit[i]=(1<<(i-1))>>>0;
const bytePowers=[square(square(square(bit)))];
for(let i=1;i<24;i++)bytePowers.push(square(bytePowers[i-1]));
function combine(a,b,n){
 let i=0;while(n){if(n&1)a=times(bytePowers[i],a);n>>>=1;i++;}
 return (a^b)>>>0;
}
// New snapshots include an advisory partition mask in the standard gzip
// comment. The compressed JSON and envelope remain fully backward compatible.
// Only server-created, authenticated prepared commits emit this marker.
const marker=mask=>Buffer.from('HH-PARTITIONS-1:'+mask+'\0','ascii');
function gzipHeader(mask){return Buffer.concat([Buffer.from([31,139,8,16,0,0,0,0,0,255]),marker(mask)])}
export function packedPartitionMask(payload){
 const stored=JSON.parse(payload);
 assert(Array.isArray(stored)&&stored.length===3&&stored[0]==='hanzi-gzip-json-v1'&&Number.isSafeInteger(stored[1])&&stored[1]>0&&stored[1]<=decodedLimit&&typeof stored[2]==='string');
 const packed=Buffer.from(stored[2],'base64');
 if(packed[0]===31&&packed[1]===139&&packed[2]===8&&packed[3]===16){
   for(let i=1;i<16;i++){const mark=marker(i);if(packed.subarray(10,10+mark.length).equals(mark))return i;}
 }
 // Legacy packed rows were JSON.stringify-ed after server validation. The
 // ASCII literal search is a conservative superset of top-level save keys.
 // A nested occurrence can only require retaining an extra known partition.
 // Native bounded inflate avoids deserializing millions of JSON properties.
 const raw=gunzipSync(packed,{maxOutputLength:decodedLimit});
 assert(raw.length===stored[1]&&raw[0]===123&&raw[raw.length-1]===125);
 let mask=0;preparedKeys.forEach((k,i)=>{if(raw.includes(bytes(JSON.stringify(k)+':')))mask|=1<<i});
 assert(mask!==0);return mask;
}
export function preparedEmpty(payload,packed){
 // A fresh account's default partitions fit well under this bound. Never
 // inflate an arbitrary large archive merely to prove a target is empty.
 try{
   let raw=payload;
   if(packed){const s=JSON.parse(payload);if(s[0]!=='hanzi-gzip-json-v1'||s[1]>32000)return false;raw=gunzipSync(Buffer.from(s[2],'base64'),{maxOutputLength:32000}).toString('utf8');}
   return bytes(raw).length<=32000&&emptyTransferTarget(JSON.parse(raw));
 }catch{return false}
}
export class PreparedCapacity extends Error{}
export async function assemblePrepared(env,owner,epoch,base,parts){
 const key=hmacKey(env);
 assert(verify(key,owner,epoch,'base',base));
 assert(Array.isArray(parts)&&parts.length>0&&parts.length<=4);
 const all=parts.flatMap(p=>Array.isArray(p?.proofs)?p.proofs:[]);
 if(all.length>512)throw new PreparedCapacity();
 // Verify before trusting any bytes, CRC, lengths or key list.
 let valid=true;
 for(const proof of all){const checked=verify(key,owner,epoch,'fragment',proof);valid=valid&&checked;}
 assert(valid);
 let mask=0,rawSize=0,rawCRC=0,compressedSize=0;const chunks=[];
 function append(s){
   assert(Number.isSafeInteger(s.size)&&s.size>=0&&Number.isSafeInteger(s.crc)&&s.crc>=0&&s.crc<=0xffffffff&&typeof s.deflate==='string');
   const b=Buffer.from(s.deflate,'base64');rawSize+=s.size;compressedSize+=b.length;
   if(rawSize>decodedLimit||compressedSize>savedLimit)throw new PreparedCapacity();
   rawCRC=combine(rawCRC,s.crc,s.size);chunks.push(b);
 }
 const literals=new Map();
 const literal=s=>{if(!literals.has(s))literals.set(s,segment(s));append(literals.get(s));}
 function map(proofs,kind){
   let first=true;const ids=new Set();
   for(let i=0;i<proofs.length;){
     const v=proofs[i].value;
     if(!first)literal(',');first=false;
     let keys;
     if(v.kind==='split-base'){
       const split=appendSplit(proofs,i,kind,append,literal);keys=split.keys;i=split.next;
     }else{assert(v.kind===kind&&v.segments.length===1&&v.keys.length>0);keys=v.keys;append(v.segments[0]);i++;}
     for(const id of keys){assert(!ids.has(id));ids.add(id)}
   }
 }
 literal('{');
 for(let i=0;i<parts.length;i++){
   const supplied=parts[i];assert(object(supplied)&&Array.isArray(supplied.proofs));
   // Expand only after the enclosing pack's HMAC has been checked.
   const p={kind:supplied.kind,proofs:supplied.proofs.flatMap(proof=>proof.value.kind==='split-pack'?proof.value.chunks.map(value=>({value})):[proof])};
   if(p.proofs.length>2048)throw new PreparedCapacity();
   const index=preparedKeys.indexOf(p.kind);assert(index>=0&&!(mask&(1<<index)));mask|=1<<index;
   if(i)literal(',');literal(JSON.stringify(p.kind)+':');
   if(p.kind===cards){literal('{');map(p.proofs,cards);literal('}');}
   else if(p.kind===nav&&p.proofs[0]?.value.kind==='split-base'){
     assert(appendSplit(p.proofs,0,nav,append,literal,proofs=>map(proofs,'sessions')).next===p.proofs.length);
   }else if(p.kind===nav){
     assert(p.proofs.length>=1&&p.proofs[0].value.kind===nav&&p.proofs[0].value.segments.length===2);
     append(p.proofs[0].value.segments[0]);map(p.proofs.slice(1),'sessions');append(p.proofs[0].value.segments[1]);
   }else if(p.proofs[0]?.value.kind==='split-base'){assert(appendSplit(p.proofs,0,p.kind,append,literal).next===p.proofs.length);}
   else{assert(p.proofs.length===1&&p.proofs[0].value.kind===p.kind&&p.proofs[0].value.segments.length===1);append(p.proofs[0].value.segments[0]);}
 }
 literal('}');
 assert((mask&base.value.mask)===base.value.mask);
 const footer=Buffer.alloc(8);footer.writeUInt32LE(rawCRC>>>0,0);footer.writeUInt32LE(rawSize>>>0,4);
 const gzip=Buffer.concat([gzipHeader(mask),...chunks,Buffer.from([3,0]),footer]);
 const payload=JSON.stringify(['hanzi-gzip-json-v1',rawSize,gzip.toString('base64')]);
 if(payload.length>savedLimit)throw new PreparedCapacity();
 return payload;
}

