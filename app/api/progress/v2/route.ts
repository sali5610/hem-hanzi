import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { activeAccount, listActiveRecords, readActivePart } from "./repository";
export const dynamic = "force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(req:Request){
 const user=await getChatGPTUser();
 if(!user)return reply({},401);
 const p=new URL(req.url).searchParams;
 const id=p.get('record'),after=p.get('after')??'',part=Number(p.get('part')??'0'),limit=Number(p.get('limit')??'50');
 if((id!==null&&!/^[a-f0-9]{64}$/.test(id))||(after&&!/^[a-f0-9]{64}$/.test(after))||!Number.isSafeInteger(part)||part<0||part>=64||!Number.isSafeInteger(limit)||limit<1||limit>50)return reply({version:2,error:'invalid-request'},400);
 try{
  const db=env.DB!;
  const account=await activeAccount(db,user.userId);
  if(!account)return reply({version:2,error:'migration-required'},409);
  if(p.get('discover')==='1')return reply({version:2,owner:user.userId,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor});
  if(p.get('generation')!==account.generation)return reply({version:2,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor,error:'generation-required'},409);
  const expected=p.has('revision')?Number(p.get('revision')):undefined;
  if(expected!==undefined&&(!Number.isSafeInteger(expected)||expected<0))return reply({version:2,error:'invalid-revision'},400);
  if(expected!==undefined&&expected!==account.revision)return reply({version:2,error:'revision-conflict'},409);
  const result=id?await readActivePart(db,user.userId,account.generation,id,part):await listActiveRecords(db,user.userId,account.generation,after,limit,p.get('inline')==='1');
  const current=await activeAccount(db,user.userId);
  if(!current||current.generation!==account.generation||current.reset_epoch!==account.reset_epoch||current.revision!==account.revision)return reply({version:2,error:'revision-conflict'},409);
  if(!result)return reply({version:2,error:'not-found'},404);
  return reply({version:2,owner:user.userId,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor,...result});
 }catch{return reply({version:2,error:'storage-unavailable'},503);}
}
// Incremental mutations are isolated at /api/progress/v2/sync. No reset/cutover endpoint.
