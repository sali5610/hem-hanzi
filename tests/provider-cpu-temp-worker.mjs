// Isolated, synthetic-only diagnostic. Never imported by production.
import {createHash,timingSafeEqual} from 'node:crypto';
import {assemblePrepared,prepareFragment,packedPartitionMask,storedHash} from '../worker/prepared-progress.mjs';
import {readSaveRequest} from '../app/api/progress/save-codec.ts';
export const fixtureEnv={HH_SESSION_SECRET:'fixture-only-秘密🐱-'.repeat(8)};
export const owner='synthetic-owner',epoch='synthetic-epoch';
export const hash=s=>createHash('sha256').update(s).digest('hex');
export default {async fetch(request,env){
  const path=new URL(request.url).pathname;
  const auth=request.headers.get('authorization')||'';
  const expected=env.QA_GUARD_HASH||'';
  if(request.method!=='POST'||!/^\/qa\/(commit40|commit100|fragment|legacy|marked)\/\d+$/.test(path)||
    !Number.isFinite(Number(env.QA_EXPIRES))||Date.now()>=Number(env.QA_EXPIRES)||
    !/^[a-f0-9]{64}$/.test(expected)||!timingSafeEqual(Buffer.from(hash(auth),'hex'),Buffer.from(expected,'hex')))
    return new Response(null,{status:404});
  try {
    const body=await readSaveRequest(request,2_000_000);
    const kind=path.split('/')[2];
    if(kind.startsWith('commit'))return Response.json({payload:await assemblePrepared(fixtureEnv,owner,epoch,body.base,body.parts)});
    if(kind==='fragment')return Response.json(await prepareFragment(fixtureEnv,owner,epoch,body.kind,body.data));
    return Response.json({mask:packedPartitionMask(body.payload),hash:await storedHash(body.payload)});
  }catch{return new Response(null,{status:400})}
}};
