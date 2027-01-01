import { createHmac } from "node:crypto";
import { preparedHeader, fragmentLimit, certify, storedHash, prepareFragment, packedPartitionMask, preparedEmpty, PreparedCapacity, assemblePrepared } from "./prepared-progress.mjs";
import { validatePortableArchive, validateTransferData, emptyTransferTarget } from "./portable-progress-validation.mjs";
import { sessionTokenHash } from "./standalone-session-store.mjs";
import { verifiedStandaloneSession, portableOwner } from "./standalone-google-auth.mjs";
import { encodeSavePayload, decodeSavePayloadWithJson, readSaveRequest, isSaveObject, SaveCapacityError, SAVE_STORED_LIMIT, SAVE_DECODED_LIMIT } from "../app/api/progress/save-codec";
const saveKeys=["hanzi-garden-v1","hanzi-garden-progress-v2","hanzi-match-hsk-v1","hanzi-match-navigation-v1"];
const reply=(status,body={})=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-HH-Hosting":"standalone","X-Content-Type-Options":"nosniff"}});
const progressError=(status,reason)=>{const response=reply(status);response.headers.set('X-HH-Progress-Error',reason);return response;};
const unavailable=reason=>progressError(503,reason);
// Fresh Google accounts are isolated from the legacy owner namespace and the old
// operator migration gate. Never derive an account from a filename, email or request.
export function portableProgressEnabled(env){
  return env.HH_PORTABLE_PROGRESS==="1"&&env.HH_GOOGLE_STAGING==="1"&&!!env.HH_AUTH_DB&&
    env.HH_PROGRESS_STAGING!=="1"&&env.HH_PROGRESS_WRITE_STAGING!=="1";
}
async function portableSession(req,env){
  const session=await verifiedStandaloneSession(req,env);
  if(!session)return null;
  const owner=await portableOwner(session.subject);
  return {...session,owner};
}
async function importPortable(req,env){
  if(!portableProgressEnabled(env))return unavailable('progress-gated');
  if(req.method!=="POST")return reply(405);
  if(req.headers.get("origin")!==new URL(req.url).origin||!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")||""))return reply(403);
  const session=await portableSession(req,env);
  if(!session)return reply(401);
  const db=env.HH_AUTH_DB;
  if(await db.prepare("SELECT owner FROM player_saves WHERE owner=?").bind(session.owner).first())return reply(409);
  let data;
  try{data=validatePortableArchive(await readSaveRequest(req));}
  catch(e){return reply(e instanceof SaveCapacityError?413:400);}
  let payload;
  try{payload=await encodeSavePayload(data);}catch(e){return reply(e instanceof SaveCapacityError?413:500);}
  const tokenHash=await sessionTokenHash(session.sid);
  const receipts=JSON.stringify({reset:crypto.randomUUID()});
  // Atomic, session-fenced create-only insert. Never UPDATE or REPLACE on import.
  const result=await db.prepare("INSERT INTO player_saves (owner,revision,payload,mutation) SELECT ?,1,?,? WHERE EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?) ON CONFLICT(owner) DO NOTHING").bind(session.owner,payload,receipts,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
  return reply(result.meta.changes===1?201:409);
}
// Opt-in protocol: an opaque, account-bound HMAC certifies the exact stored
// bytes, revision and receipt map. It is not a login token. Never use only a
// revision as proof of equality (operator restore or corruption could reuse it).
const protocolHeader="X-HH-Progress-Protocol",tagHeader="X-HH-Progress-Tag";
const packedHeader="X-HH-Progress-Packed";
const validTag=value=>/^[a-f0-9]{64}$/.test(value||"");
const tagEncoder=new TextEncoder();
async function progressTag(env,owner,revision,receipts,payload){
  const canonical=Object.keys(receipts).sort().map(key=>[key,receipts[key]]);
  const key=tagEncoder.encode(env.HH_SESSION_SECRET);
  if(!key.length)throw Error("progress tag secret");
  // Separate updates avoid building and UTF-8 encoding a second full save string.
  return createHmac("sha256",key).update("hh-progress-tag-v1\n"+JSON.stringify([owner,revision,canonical])+"\n","utf8").update(payload,"utf8").digest("hex");
}
// JSON validity and top-level key checks can run in SQLite rather than
// allocating a second parsed JS object on every ordinary GET. No D1 writes,
// schema change or trust in client-provided validation. Gzip/invalid rows
// still use the bounded codec below, including exact decoded byte validation.
const rawReadSql=`SELECT owner,revision,payload,mutation,length(CAST(payload AS BLOB)) AS payloadBytes,
 CASE WHEN json_valid(payload) THEN CASE WHEN json_type(payload)='object' AND (
 ${saveKeys.map(key=>`json_type(payload,'$."${key}"') IS NOT NULL`).join(' OR ')}) THEN 1 ELSE 0 END ELSE 0 END AS rawValid
 FROM player_saves WHERE owner=?`;
// Protocol 2 returns the existing storage envelope directly, without signing,
// inflating, or parsing the full payload in the CPU-limited Worker. D1 checks
// shape/size; a capable client validates the decompressed bytes before merge.
const packedReadSql=rawReadSql.replace(" FROM player_saves",`, CASE WHEN json_valid(payload) THEN CASE WHEN
 json_type(payload)='array' AND json_array_length(payload)=3 AND
 json_extract(payload,'$[0]')='hanzi-gzip-json-v1' AND json_type(payload,'$[1]')='integer' AND
 json_extract(payload,'$[1]') BETWEEN 1 AND ${SAVE_DECODED_LIMIT} AND json_type(payload,'$[2]')='text'
 THEN 1 ELSE 0 END ELSE 0 END AS packedValid FROM player_saves`);
async function standaloneProgressRow(req,env,rawRead=false,knownSession=null){
  let session,baseline,portable=false;
  if(env.HH_PORTABLE_PROGRESS==="1"){
    if(!portableProgressEnabled(env))return {error:503,reason:'progress-gated'};
    session=knownSession||await portableSession(req,env);portable=true;
    if(!session)return {error:401};
  }else{
    baseline=Number(env.HH_IMPORTED_REVISION);
    if(env.HH_PROGRESS_STAGING!=="1" || !env.HH_AUTH_DB || !/^[1-9]\d*$/.test(String(env.HH_IMPORTED_REVISION||"")) || !Number.isSafeInteger(baseline))return {error:503,reason:'progress-gated'};
    session=await verifiedStandaloneSession(req,env);
    if(!session)return {error:401};
    if(!session.owner)return {error:403};
  }
  const db=env.HH_AUTH_DB;
  const row=await db.prepare(rawRead===2?packedReadSql:rawRead?rawReadSql:"SELECT owner,revision,payload,mutation FROM player_saves WHERE owner=?").bind(session.owner).first();
  if(!row&&portable)return {session,db,row:{revision:0,payload:"{}"},receipts:{},portable};
  if(!row||!Number.isSafeInteger(row.revision)||row.revision<(portable?1:baseline))return {error:503,reason:'save-unverified'};
  const receipts=JSON.parse(row.mutation);
  if(!isSaveObject(receipts)||Object.values(receipts).some(v=>typeof v!=="string"))return {error:503,reason:'save-unverified'};
  return {session,db,row,receipts,portable};
}
export async function standaloneProgressContext(req,env){
  const context=await standaloneProgressRow(req,env);
  if(context.error)return context;
  const {row}=context;
  if(row.revision===0)return {...context,data:{},dataJson:"{}"};
  const {data,json:dataJson}=await decodeSavePayloadWithJson(row.payload);
  if(!saveKeys.some(k=>Object.hasOwn(data,k)))return {error:503,reason:'save-unverified'};
  return {...context,data,dataJson};
}
async function readProgress(req,env){
  const packed=req.headers.get(protocolHeader)==="2";
  const context=await standaloneProgressRow(req,env,packed?2:true);
  if(context.error)return context.error===503?unavailable(context.reason||'save-unverified'):reply(context.error);
  const {session,row,receipts}=context;
  if(packed){
    // No HMAC of multi-megabyte rows, decompression, JSON.parse of progress,
    // or re-encoding in this branch. Never claim an unverified compact ACK.
    const empty=row.revision===0;
    const raw=empty||row.rawValid===1;
    if(!empty&&(!Number.isSafeInteger(row.payloadBytes)||row.payloadBytes>SAVE_STORED_LIMIT||(!raw&&row.packedValid!==1)))return unavailable("save-unverified");
    const field=raw?"data":"packed";
    const body='{"owner":'+JSON.stringify(session.owner)+',"revision":'+row.revision+',"'+field+'":'+(empty?"{}":row.payload)+',"receipts":'+JSON.stringify(receipts)+'}';
    return new Response(body,{status:200,headers:{"Content-Type":"application/json","Cache-Control":"private, no-store","X-HH-Hosting":"standalone","X-Content-Type-Options":"nosniff",...(raw?{}:{[packedHeader]:"1"})}});
  }
  const protocol=req.headers.get(protocolHeader)==="1";
  let tag;
  if(protocol&&typeof row.payload==="string"&&row.payload.length<=SAVE_STORED_LIMIT){
    tag=await progressTag(env,session.owner,row.revision,receipts,row.payload);
    const known=req.headers.get(tagHeader);
    if(validTag(known)&&known===tag){
      // Only an exact previously issued tag can take this path. Authenticate
      // the current session and check receipts/revision before every response.
      const out=reply(200,{unchanged:true,owner:session.owner,revision:row.revision,receipts});
      out.headers.set(tagHeader,tag);return out;
    }
  }
  let dataJson="{}";
  if(row.revision!==0){
    if(row.rawValid===1&&row.payloadBytes<=SAVE_STORED_LIMIT)dataJson=row.payload;
    else {
      const decoded=await decodeSavePayloadWithJson(row.payload);
      if(!saveKeys.some(k=>Object.hasOwn(decoded.data,k)))return unavailable('save-unverified');
      dataJson=decoded.json;
    }
  }
  const body='{"owner":'+JSON.stringify(session.owner)+',"revision":'+row.revision+',"data":'+dataJson+',"receipts":'+JSON.stringify(receipts)+'}';
  const out=new Response(body,{status:200,headers:{"Content-Type":"application/json","Cache-Control":"private, no-store","X-HH-Hosting":"standalone","X-Content-Type-Options":"nosniff"}});
  if(tag)out.headers.set(tagHeader,tag);
  return out;
}
async function writeAck(req,env,result,owner,revision,receipts,payload,importing){
  const out=reply(result.meta.changes===1?200:409);
  // Old clients retain the exact response contract. A tag is issued only
  // after the existing session-fenced CAS acknowledges this full payload.
  if(out.ok&&!importing&&req.headers.get(protocolHeader)==="1"){
    try{out.headers.set(tagHeader,await progressTag(env,owner,revision,receipts,payload));}catch{}
  }
  return out;
}
// A delta carries complete changed cards and sessions, plus complete navigation
// metadata when navigation changes. They are independent validation units in
// validateTransferData. Never accept arbitrary SQL paths or nested field edits.
const deltaHeader="X-HH-Progress-Delta";
const fullRequired=()=>progressError(422,"full-required");
const safeMapKey=k=>k.length>0&&k.length<=256&&!/["\\\u0000-\u001f]/.test(k);
async function writeDelta(req,env){
  if(!portableProgressEnabled(env))return unavailable("progress-gated");
  const session=await portableSession(req,env);
  if(!session)return reply(401);
  let input;
  try{input=await readSaveRequest(req,req.headers.get(preparedHeader)==="1"?96000:undefined);}catch(e){return e instanceof SaveCapacityError?(req.headers.get(preparedHeader)==="1"?progressError(422,"prepared-required"):reply(413)):progressError(400,"REQUEST-JSON");}
  if(!isSaveObject(input)||input.owner!==session.owner||!Number.isSafeInteger(input.revision)||input.revision<1||
     typeof input.epoch!=="string"||typeof input.mutation!=="string"||!input.mutation||input.mutation.length>64||
     typeof input.device!=="string"||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(input.device)||
     input.portableImport!==undefined||input.data!==undefined||!isSaveObject(input.delta))return progressError(400,"REQUEST-ENVELOPE");
  const delta=input.delta;
  try{validateTransferData(delta);}catch{return progressError(400,"SAVE-PARTITIONS");}
  const [cards,,,nav]=saveKeys,paths=[],args=[];
  const path=k=>'$."'+k+'"';
  // Keep unchanged history in D1. All paths are generated from fixed fields
  // and quoted keys. Updates replace whole values, including explicit nulls.
  function overlay(base,entries){
    const fields=Object.keys(entries);
    if(!fields.length)return base;
    for(const k of fields)args.push(path(k),JSON.stringify(entries[k]));
    return 'json_set('+base+fields.map(()=>',?,json(?)').join('')+')';
  }
  const cardMap=delta[cards]||{},sessions=delta[nav]?.sessions||{};
  const keys=[...Object.keys(cardMap),...Object.keys(sessions)];
  // Compressed rows cannot be patched by SQLite. Reuse the same validated
  // entities and CAS without uploading or walking the entire history again.
  async function mergeStored(){
    if(req.headers.get(preparedHeader)==="1")return progressError(422,"prepared-required");
    const context=await standaloneProgressContext(req,env);
    if(context.error)return reply(context.error);
    const {data,row,receipts}=context;
    if(context.session.owner!==input.owner||row.revision!==input.revision||(receipts.reset||"")!==input.epoch)return reply(409);
    if(Object.keys(data).some(k=>!saveKeys.includes(k)||!isSaveObject(data[k]))||
       (data[nav]&&!isSaveObject(data[nav].sessions)))return fullRequired();
    const merged={...data,...delta};
    if(delta[cards])merged[cards]={...data[cards],...cardMap};
    if(delta[nav])merged[nav]={...delta[nav],sessions:{...data[nav]?.sessions,...sessions}};
    let payload;
    try{payload=await encodeSavePayload(merged);}catch(error){if(error instanceof SaveCapacityError)return reply(413);throw error;}
    const result=await db.prepare(`UPDATE player_saves SET payload=?,revision=revision+1,mutation=json_set(mutation,?,?)
      WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=?
      AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)`)
      .bind(payload,"$."+input.device,input.mutation,input.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
    return reply(result.meta.changes===1?200:409);
  }
  const db=env.HH_AUTH_DB,tokenHash=await sessionTokenHash(session.sid);
  if(keys.length>32||keys.some(k=>!safeMapKey(k)))return mergeStored();
  for(const k of saveKeys){
    if(!Object.hasOwn(delta,k))continue;
    const fixed=path(k);
    if(k===cards){
      paths.push("'"+fixed+"',json("+overlay("coalesce(json_extract(payload,'"+fixed+"'),'{}')",cardMap)+")");
    }else if(k===nav){
      const metadata={...delta[k],sessions:{}};
      args.push(JSON.stringify(metadata));
      const saved=overlay("coalesce(json_extract(payload,'"+fixed+".sessions'),'{}')",sessions);
      paths.push("'"+fixed+"',json_set(json(?),'$.sessions',json("+saved+"))");
    }else{
      paths.push("'"+fixed+"',json(?)");args.push(JSON.stringify(delta[k]));
    }
  }
  const now=Math.floor(Date.now()/1000);
  // One conditional statement. Validate the old container, revision, reset
  // epoch and live session. Never commit an oversized JSON row. A no-op is
  // distinguished below so a CAS conflict cannot trigger a blind retry.
  const sql=`WITH candidate AS MATERIALIZED (
    SELECT json_set(payload,${paths.join(',')}) AS next FROM player_saves
    WHERE owner=? AND revision=? AND json_valid(payload) AND json_type(payload)='object'
      AND json_valid(mutation) AND json_type(mutation)='object'
      AND NOT EXISTS(SELECT 1 FROM json_each(mutation) WHERE type!='text')
      AND EXISTS(SELECT 1 FROM json_each(payload))
      AND (json_type(payload,'$."hanzi-garden-v1"') IS NULL OR json_type(payload,'$."hanzi-garden-v1"')='object')
      AND (json_type(payload,'$."hanzi-match-navigation-v1"') IS NULL OR json_type(payload,'$."hanzi-match-navigation-v1".sessions')='object')
      AND NOT EXISTS(SELECT 1 FROM json_each(payload) WHERE key NOT IN (${saveKeys.map(k=>"'"+k+"'").join(',')}))
  ) UPDATE player_saves SET payload=(SELECT next FROM candidate),revision=revision+1,
    mutation=json_set(mutation,?,?) WHERE owner=? AND revision=?
    AND length(CAST((SELECT next FROM candidate) AS BLOB))<=${SAVE_STORED_LIMIT}
    AND COALESCE(json_extract(mutation,'$.reset'),'')=?
    AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)`;
  const result=await db.prepare(sql).bind(...args,session.owner,input.revision,"$."+input.device,input.mutation,session.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,now).run();
  if(result.meta.changes===1)return reply(200);
  const row=await db.prepare("SELECT revision,mutation FROM player_saves WHERE owner=?").bind(session.owner).first();
  if(!row||row.revision!==input.revision||(JSON.parse(row.mutation).reset||"")!==input.epoch)return reply(409);
  return mergeStored();
}
// Prepared requests never mutate a row until the final, authenticated CAS.
// Fragments are stateless and replayable; the base ticket binds exact bytes.
async function writePrepared(req,env,stage){
  if(!portableProgressEnabled(env))return unavailable("progress-gated");
  const session=await portableSession(req,env);
  if(!session)return reply(401);
  let input;
  try{input=await readSaveRequest(req,stage==="fragment"?fragmentLimit+4096:stage==="begin"?8192:2500000);}
  catch(e){return e instanceof SaveCapacityError?reply(413):progressError(400,"REQUEST-JSON");}
  if(!isSaveObject(input)||input.owner!==session.owner||typeof input.epoch!=="string"||input.epoch.length>256)return progressError(400,"REQUEST-ENVELOPE");
  if(stage==="fragment"){
    if(!isSaveObject(input.data)||typeof input.kind!=="string")return progressError(400,"REQUEST-ENVELOPE");
    try{return reply(200,{proof:await prepareFragment(env,input.owner,input.epoch,input.kind,input.data)});}
    catch(e){return e instanceof PreparedCapacity?reply(413):/^(?:invalid-transfer:|prepared-invalid)/.test(e?.message||"")?progressError(400,"PREPARE-FRAGMENT"):progressError(500,"PREPARE-INTERNAL");}
  }
  if(!Number.isSafeInteger(input.revision)||input.revision<0||typeof input.mutation!=="string"||!input.mutation||input.mutation.length>64||
     typeof input.device!=="string"||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(input.device)||
     (input.portableImport!==undefined&&input.portableImport!==true))return progressError(400,"REQUEST-ENVELOPE");
  const context=await standaloneProgressRow(req,env,2,session);
  if(context.error)return context.error===503?unavailable(context.reason||"save-unverified"):reply(context.error);
  const {db,row,receipts}=context;
  const importing=input.portableImport===true;
  if(row.revision!==input.revision||(receipts.reset||"")!==input.epoch)return reply(409);
  if(row.revision>0&&row.rawValid!==1&&row.packedValid!==1)return unavailable("save-unverified");
  if(importing&&!preparedEmpty(row.payload,row.rawValid!==1&&row.revision>0))return reply(409);
  const hash=await storedHash(row.payload);
  if(stage==="begin"){
    let mask=0;
    if(row.revision>0){
      if(row.rawValid===1){
        const fields=await db.prepare("SELECT key FROM json_each((SELECT payload FROM player_saves WHERE owner=? AND revision=?))").bind(session.owner,row.revision).all();
        if(!fields.results.length||fields.results.some(f=>!saveKeys.includes(f.key)))return unavailable("save-unverified");
        for(const f of fields.results)mask|=1<<saveKeys.indexOf(f.key);
      }else{
        try{mask=packedPartitionMask(row.payload);}catch{return unavailable("save-unverified");}
      }
    }
    const base={revision:input.revision,hash,mask,importing,split:1};
    return reply(200,{proof:await certify(env,input.owner,input.epoch,"base",base)});
  }
  const base=input.base;
  if(!isSaveObject(base?.value)||base.value.revision!==input.revision||base.value.hash!==hash||base.value.importing!==importing)return reply(409);
  let payload;
  try{payload=await assemblePrepared(env,input.owner,input.epoch,base,input.parts);}
  catch(e){return e instanceof PreparedCapacity?reply(413):progressError(400,"PREPARE-COMMIT");}
  const tokenHash=await sessionTokenHash(session.sid),now=Math.floor(Date.now()/1000);
  const nextReceipts={...receipts,[input.device]:input.mutation,...(importing?{reset:crypto.randomUUID()}:{})};
  const fence="EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)";
  let result;
  if(row.revision===0){
    result=await db.prepare("INSERT INTO player_saves (owner,revision,payload,mutation) SELECT ?,1,?,? WHERE "+fence+" ON CONFLICT(owner) DO NOTHING")
      .bind(session.owner,payload,JSON.stringify(nextReceipts),tokenHash,session.subject,session.clientId,now).run();
  }else{
    // Include exact stored bytes and receipt map in the fence as well as the
    // revision: even an operator restore that reuses a revision cannot race.
    result=await db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=? WHERE owner=? AND revision=? AND payload=? AND mutation=? AND "+fence)
      .bind(payload,JSON.stringify(nextReceipts),session.owner,input.revision,row.payload,row.mutation,tokenHash,session.subject,session.clientId,now).run();
  }
  return reply(result.meta.changes===1?200:409);
}
export async function standaloneProgress(req,env) {
  const path=new URL(req.url).pathname;
  if(path!=="/api/progress"&&path!=="/api/progress/import")return null;
  try {
    if(path==="/api/progress/import")return await importPortable(req,env);
    if(!["GET","POST"].includes(req.method))return reply(405);
    if(req.method==="POST" && (req.headers.get("origin")!==new URL(req.url).origin || !/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")||"")))return reply(403);
    // Advertise local-only test mode only on authenticated GET while both
    // migration gates are closed. No player_saves read/write is performed.
    if(env.HH_PORTABLE_PROGRESS!=="1"&&req.method==="GET"&&env.HH_AUTH_DB&&env.HH_GOOGLE_STAGING==="1"&&
       env.HH_PROGRESS_STAGING!=="1"&&env.HH_PROGRESS_WRITE_STAGING!=="1"&&
       await verifiedStandaloneSession(req,env)){
      const out=reply(503);
      out.headers.set("X-HH-Preview","local-only");
      return out;
    }
    if(req.method==="GET"){
      const out=await readProgress(req,env);
      if(out.ok&&portableProgressEnabled(env)&&req.headers.get(protocolHeader)==="2"){out.headers.set(deltaHeader,"1");out.headers.set(preparedHeader,"1");}
      return out;
    }
    const stage=req.headers.get(preparedHeader);
    if(["begin","fragment","commit"].includes(stage))return await writePrepared(req,env,stage);
    if(req.headers.get(deltaHeader)==="1")return await writeDelta(req,env);
    const context=await standaloneProgressContext(req,env);
    if(context.error)return context.error===503?unavailable(context.reason||'save-unverified'):reply(context.error);
    const {session,db,row,data,receipts,portable}=context;
    // Separate operator gate: enabling restored reads does not permit writes.
    if(!portable&&env.HH_PROGRESS_WRITE_STAGING!=="1")return unavailable('progress-gated');
    let input;
    try{input=await readSaveRequest(req)}catch(e){return e instanceof SaveCapacityError?reply(413):progressError(400,'REQUEST-JSON')}
    if(!isSaveObject(input)||input.owner!==session.owner||!Number.isSafeInteger(input.revision)||input.revision<(portable?0:1)||typeof input.epoch!=="string"||typeof input.mutation!=="string"||!input.mutation||input.mutation.length>64||typeof input.device!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(input.device)||!isSaveObject(input.data))return progressError(400,'REQUEST-ENVELOPE');
    if(input.revision!==row.revision||input.epoch!==(receipts.reset||""))return reply(409);
    const importing=portable&&input.portableImport===true;
    if(importing&&!emptyTransferTarget(data))return reply(409);
    if(!saveKeys.some(k=>Object.hasOwn(input.data,k)) || saveKeys.some(k=>Object.hasOwn(data,k)&&!Object.hasOwn(input.data,k)) || saveKeys.some(k=>Object.hasOwn(input.data,k)&&!isSaveObject(input.data[k])&&!Array.isArray(input.data[k])))return progressError(400,'SAVE-PARTITIONS');
    // Legacy browser only knows four keys. Preserve all unknown top-level fields.
    const merged={...data};
    for(const k of saveKeys)if(Object.hasOwn(input.data,k))merged[k]=input.data[k];
    if(portable){try{validateTransferData(merged)}catch(error){const reason=/^invalid-transfer:([A-Z]+)$/.exec(error?.message||'')?.[1]||'SCHEMA';return progressError(400,'PORTABLE-'+reason)}}
    let payload;
    try{payload=await encodeSavePayload(merged)}catch(e){return reply(e instanceof SaveCapacityError?413:500)}
    // Recheck revocable session in the same atomic UPDATE, not only before decoding.
    const tokenHash=await sessionTokenHash(session.sid);
    const nextReceipts={...receipts,[input.device]:input.mutation,...(importing?{reset:crypto.randomUUID()}:{})};
    if(portable&&row.revision===0){
      const result=await db.prepare("INSERT INTO player_saves (owner,revision,payload,mutation) SELECT ?,1,?,? WHERE EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?) ON CONFLICT(owner) DO NOTHING").bind(session.owner,payload,JSON.stringify(nextReceipts),tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
      return await writeAck(req,env,result,session.owner,row.revision+1,nextReceipts,payload,importing);
    }
    if(importing){
      const result=await db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=? WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=? AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)").bind(payload,JSON.stringify(nextReceipts),session.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
      return await writeAck(req,env,result,session.owner,row.revision+1,nextReceipts,payload,importing);
    }
    const result=await db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=json_set(mutation,?,?) WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=? AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)").bind(payload,"$."+input.device,input.mutation,session.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
    return await writeAck(req,env,result,session.owner,row.revision+1,nextReceipts,payload,importing);
  } catch{return reply(500)}
}

