import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { activeAccount, listActiveRecords, readActivePart } from "./repository";
export const dynamic = "force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(req:Request){
 const user=await getChatGPTUser();
 if(!user)return reply({},401);
 const p=new URL(req.url).searchParams;
 const stream=p.get('stream')==='1';
 const id=p.get('record'),after=p.get('after')??'',part=Number(p.get('part')??'0'),limit=Number(p.get('limit')??'50');
 if((id!==null&&!/^[a-f0-9]{64}$/.test(id))||(after&&!/^[a-f0-9]{64}$/.test(after))||!Number.isSafeInteger(part)||part<0||part>=64||!Number.isSafeInteger(limit)||limit<1||limit>(stream?200:50))return reply({version:2,error:'invalid-request'},400);
 try{
  const db=env.DB!;
  const account=await activeAccount(db,user.userId);
  if(!account)return reply({version:2,error:'migration-required'},409);
  if(p.get('discover')==='1'){
   const device=p.get('legacyDevice');
   if(device!==null&&!/^[a-f0-9-]{36}$/.test(device))return reply({version:2,error:'invalid-device'},400);
   let legacyProof=null;
   if(device){
    const source=await db.prepare("SELECT source_revision,source_epoch,source_receipts_json FROM hh_v2_migrations WHERE owner=? AND generation=? AND status='verified'").bind(user.userId,account.generation).first<{source_revision:number,source_epoch:string,source_receipts_json:string}>();
    if(source&&source.source_epoch===account.reset_epoch){
     const receipts=JSON.parse(source.source_receipts_json);
     if(typeof receipts[device]==='string')legacyProof={device,epoch:source.source_epoch,revision:source.source_revision,mutation:receipts[device]};
    }
    const current=await activeAccount(db,user.userId);
    if(!current||current.generation!==account.generation||current.revision!==account.revision||current.reset_epoch!==account.reset_epoch)return reply({version:2,error:'revision-conflict'},409);
   }
   return reply({version:2,owner:user.userId,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor,...(device?{legacyProof}:{})});
  }
  if(p.get('generation')!==account.generation)return reply({version:2,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor,error:'generation-required'},409);
  const expected=p.has('revision')?Number(p.get('revision')):undefined;
  if(expected!==undefined&&(!Number.isSafeInteger(expected)||expected<0))return reply({version:2,error:'invalid-revision'},400);
  if(expected!==undefined&&expected!==account.revision)return reply({version:2,error:'revision-conflict'},409);
  const result=id?await readActivePart(db,user.userId,account.generation,id,part):await listActiveRecords(db,user.userId,account.generation,after,limit,p.get('inline')==='1',stream);
  const current=await activeAccount(db,user.userId);
  if(!current||current.generation!==account.generation||current.reset_epoch!==account.reset_epoch||current.revision!==account.revision)return reply({version:2,error:'revision-conflict'},409);
  if(!result)return reply({version:2,error:'not-found'},404);
  return reply({version:2,owner:user.userId,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor,...result});
 }catch{return reply({version:2,error:'storage-unavailable'},503);}
}
// Incremental mutations are isolated at /api/progress/v2/sync. No reset/cutover endpoint.
