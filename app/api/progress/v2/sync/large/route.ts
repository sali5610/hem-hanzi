import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../../../chatgpt-auth";
import { largeMutation, readLargeRequest, largeFaultResponse } from "./large-repository";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 const user=await getChatGPTUser();if(!user)return reply({},401);
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},403);
 try{return reply(await largeMutation(env.DB!,user.userId,await readLargeRequest(req)));}
 catch(e){const f=largeFaultResponse(e);return reply(f.body,f.status);}
}
