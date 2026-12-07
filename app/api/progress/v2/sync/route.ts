import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { applySyncMutation, readSyncChanges, readSyncRequest, syncFaultResponse } from "./sync-repository";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 const user=await getChatGPTUser();if(!user)return reply({},401);
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},403);
 try{return reply(await applySyncMutation(env.DB!,user.userId,await readSyncRequest(req)));}
 catch(e){const f=syncFaultResponse(e);return reply(f.body,f.status);}
}
export async function GET(req:Request){
 const user=await getChatGPTUser();if(!user)return reply({},401);
 const p=new URL(req.url).searchParams;
 try{return reply(await readSyncChanges(env.DB!,user.userId,p.get('generation')??'',p.get('epoch')??'',Number(p.get('after')??'0'),Number(p.get('limit')??'50'),p.has('revision')?Number(p.get('revision')):undefined));}
 catch(e){const f=syncFaultResponse(e);return reply(f.body,f.status);}
}
