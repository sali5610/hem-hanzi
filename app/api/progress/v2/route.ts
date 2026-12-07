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
  if(p.get('generation')!==account.generation)return reply({version:2,generation:account.generation,revision:account.revision,resetEpoch:account.reset_epoch,cursor:account.change_cursor,error:'generation-required'},409);
  const result=id?await readActivePart(db,user.userId,account.generation,id,part):await listActiveRecords(db,user.userId,account.generation,after,limit);
  if(!result)return reply({version:2,error:'not-found'},404);
  return reply({version:2,generation:account.generation,...result});
 }catch{return reply({version:2,error:'storage-unavailable'},503);}
}
// No V2 mutation or reset endpoint until migration and sync gates pass.
