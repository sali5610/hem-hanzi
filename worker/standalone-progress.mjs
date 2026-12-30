import { validatePortableArchive, validateTransferData, emptyTransferTarget } from "./portable-progress-validation.mjs";
import { sessionTokenHash } from "./standalone-session-store.mjs";
import { verifiedStandaloneSession, portableOwner } from "./standalone-google-auth.mjs";
import { encodeSavePayload, decodeSavePayloadWithJson, readSaveRequest, isSaveObject, SaveCapacityError } from "../app/api/progress/save-codec";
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
export async function standaloneProgressContext(req,env){
  if(env.HH_PORTABLE_PROGRESS==="1"){
    if(!portableProgressEnabled(env))return {error:503,reason:'progress-gated'};
    const session=await portableSession(req,env);
    if(!session)return {error:401};
    const db=env.HH_AUTH_DB;
    const row=await db.prepare("SELECT owner,revision,payload,mutation FROM player_saves WHERE owner=?").bind(session.owner).first();
    if(!row)return {session,db,row:{revision:0},data:{},dataJson:"{}",receipts:{},portable:true};
    if(!Number.isSafeInteger(row.revision)||row.revision<1)return {error:503,reason:'save-unverified'};
    const {data,json:dataJson}=await decodeSavePayloadWithJson(row.payload),receipts=JSON.parse(row.mutation);
    if(!saveKeys.some(k=>Object.hasOwn(data,k))||!isSaveObject(receipts)||Object.values(receipts).some(v=>typeof v!=="string"))return {error:503,reason:'save-unverified'};
    return {session,db,row,data,dataJson,receipts,portable:true};
  }
  const baseline=Number(env.HH_IMPORTED_REVISION);
  if(env.HH_PROGRESS_STAGING!=="1" || !env.HH_AUTH_DB || !/^[1-9]\d*$/.test(String(env.HH_IMPORTED_REVISION||"")) || !Number.isSafeInteger(baseline))return {error:503,reason:'progress-gated'};
  const session=await verifiedStandaloneSession(req,env);
  if(!session)return {error:401};
  if(!session.owner)return {error:403};
  const db=env.HH_AUTH_DB;
  const row=await db.prepare("SELECT owner,revision,payload,mutation FROM player_saves WHERE owner=?").bind(session.owner).first();
  if(!row || !Number.isSafeInteger(row.revision) || row.revision<baseline)return {error:503,reason:'save-unverified'};
  const {data,json:dataJson}=await decodeSavePayloadWithJson(row.payload),receipts=JSON.parse(row.mutation);
  if(!saveKeys.some(k=>Object.hasOwn(data,k)) || !isSaveObject(receipts) || Object.values(receipts).some(v=>typeof v!=="string"))return {error:503,reason:'save-unverified'};
  return {session,db,row,data,dataJson,receipts};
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
    const context=await standaloneProgressContext(req,env);
    if(context.error)return context.error===503?unavailable(context.reason||'save-unverified'):reply(context.error);
    const {session,db,row,data,dataJson,receipts,portable}=context;
    if(req.method==="GET"){
      // The codec already validated dataJson as a bounded JSON object and
      // the context verified its partitions, revision, owner and receipts.
      // Reuse that exact JSON text instead of re-serializing the whole save.
      const body='{"owner":'+JSON.stringify(session.owner)+',"revision":'+row.revision+',"data":'+dataJson+',"receipts":'+JSON.stringify(receipts)+'}';
      return new Response(body,{status:200,headers:{"Content-Type":"application/json","Cache-Control":"private, no-store","X-HH-Hosting":"standalone","X-Content-Type-Options":"nosniff"}});
    }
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
      return reply(result.meta.changes===1?200:409);
    }
    if(importing){
      const result=await db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=? WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=? AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)").bind(payload,JSON.stringify(nextReceipts),session.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
      return reply(result.meta.changes===1?200:409);
    }
    const result=await db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=json_set(mutation,?,?) WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=? AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)").bind(payload,"$."+input.device,input.mutation,session.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
    return reply(result.meta.changes===1?200:409);
  } catch{return reply(500)}
}
