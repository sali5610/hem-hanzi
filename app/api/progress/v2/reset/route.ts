// Deliberately disabled until explicitly approved migration/release.
// A client flag is not authorization to enable destructive server operations.
import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../../chatgpt-auth";
import { resetActiveProgress } from "../reset";
export const dynamic="force-dynamic";
const RESET_V2_ENABLED=false;
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 if(!RESET_V2_ENABLED)return reply({version:2,error:'reset-disabled'},503);
 const user=await getChatGPTUser();if(!user)return reply({},401);
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},403);
 try{
  const reader=req.body?.getReader();if(!reader)return reply({version:2,error:'invalid-reset'},400);
  let n=0,raw='';const decoder=new TextDecoder('utf-8',{fatal:true});
  try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>4096){await reader.cancel();return reply({version:2,error:'invalid-reset'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
  let input;try{input=JSON.parse(raw);}catch{return reply({version:2,error:'invalid-reset'},400);}
  if(input?.owner!==user.userId)return reply({version:2,error:'identity'},403);
  return reply(await resetActiveProgress(env.DB!,user.userId,input));
 }catch(e){const code=e instanceof Error?e.message:'';return ['invalid-reset','generation-changed','revision-conflict','reset-id-reused'].includes(code)?reply({version:2,error:code},code==='invalid-reset'?400:409):reply({version:2,error:'storage-unavailable'},503);}
}
