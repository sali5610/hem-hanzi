import { sessionTokenHash } from "./standalone-session-store.mjs";
import { verifiedStandaloneSession } from "./standalone-google-auth.mjs";
import { encodeSavePayload, decodeSavePayload, readSaveRequest, isSaveObject, SaveCapacityError } from "../app/api/progress/save-codec";
const saveKeys=["hanzi-garden-v1","hanzi-garden-progress-v2","hanzi-match-hsk-v1","hanzi-match-navigation-v1"];
const reply=(status,body={})=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-HH-Hosting":"standalone","X-Content-Type-Options":"nosniff"}});
export async function standaloneProgressContext(req,env){
  const baseline=Number(env.HH_IMPORTED_REVISION);
  if(env.HH_PROGRESS_STAGING!=="1" || !env.HH_AUTH_DB || !/^[1-9]\d*$/.test(String(env.HH_IMPORTED_REVISION||"")) || !Number.isSafeInteger(baseline))return {error:503};
  const session=await verifiedStandaloneSession(req,env);
  if(!session)return {error:401};
  if(!session.owner)return {error:403};
  const db=env.HH_AUTH_DB;
  const row=await db.prepare("SELECT owner,revision,payload,mutation FROM player_saves WHERE owner=?").bind(session.owner).first();
  if(!row || !Number.isSafeInteger(row.revision) || row.revision<baseline)return {error:503};
  const data=await decodeSavePayload(row.payload),receipts=JSON.parse(row.mutation);
  if(!saveKeys.some(k=>Object.hasOwn(data,k)) || !isSaveObject(receipts) || Object.values(receipts).some(v=>typeof v!=="string"))return {error:503};
  return {session,db,row,data,receipts};
}
export async function standaloneProgress(req,env) {
  if(new URL(req.url).pathname!=="/api/progress")return null;
  try {
    if(!["GET","POST"].includes(req.method))return reply(405);
    if(req.method==="POST" && (req.headers.get("origin")!==new URL(req.url).origin || !/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")||"")))return reply(403);
    // Advertise local-only test mode only on authenticated GET while both
    // migration gates are closed. No player_saves read/write is performed.
    if(req.method==="GET"&&env.HH_AUTH_DB&&env.HH_GOOGLE_STAGING==="1"&&
       env.HH_PROGRESS_STAGING!=="1"&&env.HH_PROGRESS_WRITE_STAGING!=="1"&&
       await verifiedStandaloneSession(req,env)){
      const out=reply(503);
      out.headers.set("X-HH-Preview","local-only");
      return out;
    }
    const context=await standaloneProgressContext(req,env);
    if(context.error)return reply(context.error);
    const {session,db,row,data,receipts}=context;
    if(req.method==="GET")return reply(200,{owner:session.owner,revision:row.revision,data,receipts});
    // Separate operator gate: enabling restored reads does not permit writes.
    if(env.HH_PROGRESS_WRITE_STAGING!=="1")return reply(503);
    let input;
    try{input=await readSaveRequest(req)}catch(e){return reply(e instanceof SaveCapacityError?413:400)}
    if(!isSaveObject(input)||input.owner!==session.owner||!Number.isSafeInteger(input.revision)||input.revision<1||typeof input.epoch!=="string"||typeof input.mutation!=="string"||!input.mutation||input.mutation.length>64||typeof input.device!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(input.device)||!isSaveObject(input.data))return reply(400);
    if(input.revision!==row.revision||input.epoch!==(receipts.reset||""))return reply(409);
    if(!saveKeys.some(k=>Object.hasOwn(input.data,k)) || saveKeys.some(k=>Object.hasOwn(data,k)&&!Object.hasOwn(input.data,k)) || saveKeys.some(k=>Object.hasOwn(input.data,k)&&!isSaveObject(input.data[k])&&!Array.isArray(input.data[k])))return reply(400);
    // Legacy browser only knows four keys. Preserve all unknown top-level fields.
    const merged={...data};
    for(const k of saveKeys)if(Object.hasOwn(input.data,k))merged[k]=input.data[k];
    let payload;
    try{payload=await encodeSavePayload(merged)}catch(e){return reply(e instanceof SaveCapacityError?413:500)}
    // Recheck revocable session in the same atomic UPDATE, not only before decoding.
    const tokenHash=await sessionTokenHash(session.sid);
    const result=await db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=json_set(mutation,?,?) WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=? AND EXISTS(SELECT 1 FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?)").bind(payload,"$."+input.device,input.mutation,session.owner,input.revision,input.epoch,tokenHash,session.subject,session.clientId,Math.floor(Date.now()/1000)).run();
    return reply(result.meta.changes===1?200:409);
  } catch{return reply(500)}
}
