import assert from "node:assert/strict";
import { Miniflare } from "miniflare";
import { readFileSync } from "node:fs";
import { standaloneGoogleAuth, verifyGoogleIdToken, linkedOwner } from "../worker/standalone-google-auth.mjs";
const origin="https://hanzi-test.example.workers.dev", env={HH_GOOGLE_STAGING:"1",HH_AUTH_ORIGIN:origin,HH_GOOGLE_CLIENT_ID:"synthetic-client",HH_GOOGLE_CLIENT_SECRET:"synthetic-only",HH_SESSION_SECRET:"x".repeat(64),HH_LINKED_GOOGLE_SUB:"subject1",HH_LEGACY_OWNER:"legacy1"};
const mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response(null,{status:404})}}",compatibilityDate:"2026-05-15",d1Databases:{HH_AUTH_DB:"synthetic-auth"}});
try {
env.HH_AUTH_DB=await mf.getD1Database("HH_AUTH_DB");
for(const sql of readFileSync("db/standalone/0001-staging.sql","utf8").replace(/^--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean))await env.HH_AUTH_DB.prepare(sql).run();
const call=(path,init={},fetcher)=>standaloneGoogleAuth(new Request(origin+path,init),env,fetcher);
const keypair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
const jwk={...await crypto.subtle.exportKey("jwk",keypair.publicKey),kid:"test-key",alg:"RS256",use:"sig"};
const b64=b=>Buffer.from(b).toString("base64url"), enc=new TextEncoder();
const t=Math.floor(Date.now()/1000);
async function jwt(claims,header={alg:"RS256",kid:"test-key"}) {
  const body=b64(JSON.stringify(header))+"."+b64(JSON.stringify(claims));
  return body+"."+b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",keypair.privateKey,enc.encode(body)));
}
const claims={iss:"https://accounts.google.com",aud:env.HH_GOOGLE_CLIENT_ID,sub:"subject1",nonce:"n",iat:t,exp:t+600};
const keys=async (url,opts)=>{assert.equal(url,"https://www.googleapis.com/oauth2/v3/certs");assert.equal(new Request(url,opts).redirect,"manual");return Response.json({keys:[jwk]})};
assert.equal(await verifyGoogleIdToken(await jwt(claims),env.HH_GOOGLE_CLIENT_ID,"n",keys),"subject1");
for(const delta of [{iss:"https://evil.invalid"},{aud:"other"},{azp:"other"},{nonce:"wrong"},{exp:t-1},{iat:t+600},{iat:t-1000},{nbf:t+600},{sub:""},{sub:"bad/owner"}]) await assert.rejects(verifyGoogleIdToken(await jwt({...claims,...delta}),env.HH_GOOGLE_CLIENT_ID,"n",keys));
await assert.rejects(verifyGoogleIdToken(await jwt(claims,{alg:"none",kid:"test-key"}),env.HH_GOOGLE_CLIENT_ID,"n",keys));
let keyRedirectCalls=0;
await assert.rejects(verifyGoogleIdToken(await jwt(claims),env.HH_GOOGLE_CLIENT_ID,"n",async(url,opts)=>{
  keyRedirectCalls++;
  assert.equal(opts.redirect,"manual");
  return new Response(JSON.stringify({keys:[jwk]}),{status:302,headers:{Location:"https://redirect.invalid/keys"}});
}),/Google redirect refused/);
assert.equal(keyRedirectCalls,1);
const good=await jwt(claims), parts=good.split(".");
await assert.rejects(verifyGoogleIdToken(parts[0]+"."+b64(JSON.stringify({...claims,sub:"other"}))+"."+parts[2],env.HH_GOOGLE_CLIENT_ID,"n",keys));
assert.equal(linkedOwner("subject1",env),"legacy1");
assert.equal(linkedOwner("subject2",env),null);
assert.equal(linkedOwner("subject1",{...env,HH_LEGACY_OWNER:"guest"}),null);
assert.equal(await call("/api/progress"),null);
assert.equal((await standaloneGoogleAuth(new Request(origin+"/auth/google/start"),{})).status,503);
assert.equal((await standaloneGoogleAuth(new Request("https://other.workers.dev/auth/google/start"),env)).status,403);
assert.equal((await call("/auth/google/session",{headers:{"oai-authenticated-user-id":"legacy1"}})).status,401);
const start=await call("/auth/google/start");
assert.equal(start.status,302);
const params=new URL(start.headers.get("location")).searchParams;
assert.equal(params.get("scope"),"openid");
assert.equal(params.get("code_challenge_method"),"S256");
assert.ok(params.get("state") && params.get("nonce"));
const flow=start.headers.getSetCookie()[0].split(";")[0];
assert.match(start.headers.getSetCookie()[0],/Secure; HttpOnly; SameSite=Lax/);
let exchanges=0;
const mock=async (url,opts)=>{
  if(url==="https://www.googleapis.com/oauth2/v3/certs")return keys(url,opts);
  assert.equal(url,"https://oauth2.googleapis.com/token");exchanges++;
  assert.equal(new Request(url,opts).redirect,"manual");
  assert.equal(opts.body.get("redirect_uri"),origin+"/auth/google/callback");
  const verifier=opts.body.get("code_verifier");
  assert.equal(b64(await crypto.subtle.digest("SHA-256",enc.encode(verifier))),params.get("code_challenge"));
  return Response.json({id_token:await jwt({...claims,nonce:params.get("nonce")})});
};
const failure=async(res,code)=>{assert.equal(res.status,401);assert.deepEqual(await res.json(),{signedIn:false,errorCode:code});};
await failure(await call("/auth/google/callback?code=fake&state=wrong",{headers:{cookie:flow}},mock),"FLOW_STATE");
await failure(await call("/auth/google/callback?code=fake&state="+params.get("state"),{},mock),"FLOW_COOKIE");
await failure(await call("/auth/google/callback?error=access_denied",{headers:{cookie:flow}},mock),"GOOGLE_DENIED");
assert.equal(exchanges,0);
const callbackPath="/auth/google/callback?code=fake&state="+params.get("state");
const cbInit={headers:{cookie:flow}};
await failure(await call(callbackPath,cbInit,async()=>Response.json({error:"invalid_client",error_description:"private detail"},{status:401})),"GOOGLE_CLIENT");
await failure(await call(callbackPath,cbInit,async()=>Response.json({error:"invalid_grant"},{status:400})),"GOOGLE_GRANT");
await failure(await call(callbackPath,cbInit,async()=>Response.json({error:"untrusted detail"},{status:400})),"TOKEN_EXCHANGE");
let tokenRedirectCalls=0;
await failure(await call(callbackPath,cbInit,async(url,opts)=>{
  tokenRedirectCalls++;
  assert.equal(url,"https://oauth2.googleapis.com/token");
  assert.equal(opts.redirect,"manual");
  return new Response(null,{status:307,headers:{Location:"https://redirect.invalid/token"}});
}),"TOKEN_EXCHANGE");
assert.equal(tokenRedirectCalls,1);
await failure(await call(callbackPath,cbInit,async()=>Response.json({id_token:"bad"})),"ID_TOKEN");
const failDb={...env,HH_AUTH_DB:{prepare(){throw Error("private DB detail")}}};
await failure(await standaloneGoogleAuth(new Request(origin+callbackPath,cbInit),failDb,mock),"SESSION_WRITE");
exchanges=0;
const callback=await call("/auth/google/callback?code=fake&state="+params.get("state"),{headers:{cookie:flow}},mock);
assert.equal(callback.status,303);assert.equal(exchanges,1);
const sessionCookie=callback.headers.getSetCookie().find(x=>x.startsWith("__Host-hh-session="));
assert.match(sessionCookie,/; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000$/);
assert.match(start.headers.getSetCookie()[0],/Max-Age=600$/);
const session=sessionCookie.split(";")[0];
const sessionClaims=JSON.parse(Buffer.from(session.slice(session.indexOf("=")+1).split(".")[0],"base64url").toString("utf8"));
const storedSession=await env.HH_AUTH_DB.prepare("SELECT expires_at FROM hh_auth_sessions WHERE subject=? AND client_id=?").bind("subject1",env.HH_GOOGLE_CLIENT_ID).first();
assert.equal(storedSession.expires_at,sessionClaims.exp,"server and signed-cookie expirations must agree");
const issuedAt=sessionClaims.exp-2592000;
assert.ok(Math.abs(issuedAt-Math.floor(Date.now()/1000))<=5,"session must last 30 days");
const realNow=Date.now;
try {
  for(const elapsed of [3601,86400,29*86400,2591999]){
    Date.now=()=> (issuedAt+elapsed)*1000;
    const resumed=await call("/auth/google/session",{headers:{cookie:session}});
    assert.equal(resumed.status,200,"resume after "+elapsed+" seconds");
    assert.equal((await resumed.json()).signedIn,true);
  }
  Date.now=()=>sessionClaims.exp*1000;
  await failure(await call("/auth/google/session",{headers:{cookie:session}}),"SESSION_COOKIE");
} finally {Date.now=realNow;}
const sessionRes=await call("/auth/google/session",{headers:{cookie:session}});
assert.deepEqual(await sessionRes.json(),{signedIn:true,googleSubject:"subject1",linked:true,progressEnabled:false});
await failure(await call("/auth/google/session",{headers:{cookie:session+"x"}}),"SESSION_COOKIE");
assert.equal((await call("/auth/google/session",{headers:{cookie:session+"; "+session}})).status,401);
assert.equal((await call("/auth/google/logout",{method:"POST",headers:{origin:"https://evil.invalid",cookie:session}})).status,403);
const mismatched=await call("/auth/google/logout",{method:"POST",headers:{origin,cookie:session,"X-HH-Expected-Owner":"wrong-owner"}});
assert.equal(mismatched.status,409);assert.equal(mismatched.headers.getSetCookie().length,0);
assert.equal((await call("/auth/google/session",{headers:{cookie:session}})).status,200);
// A linked legacy owner is not the portable account namespace.
env.HH_PORTABLE_PROGRESS="1";
const portableMismatch=await call("/auth/google/logout",{method:"POST",headers:{origin,cookie:session,"X-HH-Expected-Owner":env.HH_LEGACY_OWNER}});
assert.equal(portableMismatch.status,409);assert.equal(portableMismatch.headers.getSetCookie().length,0);
assert.equal((await call("/auth/google/session",{headers:{cookie:session}})).status,200);
delete env.HH_PORTABLE_PROGRESS;
const expectedOwner=env.HH_LEGACY_OWNER;
const logout=await call("/auth/google/logout",{method:"POST",headers:{origin,cookie:session,"X-HH-Expected-Owner":expectedOwner}});
assert.equal(logout.status,200);assert.ok(logout.headers.getSetCookie().every(x=>x.includes("Max-Age=0")));
await failure(await call("/auth/google/session",{headers:{cookie:session}}),"SESSION_LOOKUP");
assert.equal((await env.HH_AUTH_DB.prepare("SELECT COUNT(*) AS n FROM hh_auth_sessions").first()).n,0);
console.log("Synthetic Google OAuth signature, claims, PKCE, state, D1-backed session, binding, logout and replay rejection PASS.");
} finally { await mf.dispose(); }

 // Exercise the same helper under workerd, not only the Node Fetch API or mocked
 // D1. This uses a local synthetic fetcher: no real Google credentials/network.
const workerAuth=readFileSync("worker/standalone-google-auth.mjs","utf8").replace(/^import .*$/gm,"").replace(/export (async function|function)/g,"$1");
const workerSessions=readFileSync("worker/standalone-session-store.mjs","utf8").replace(/^import .*$/gm,"").replace(/export (async function|function)/g,"$1");
const runtime=new Miniflare({modules:true,compatibilityDate:"2026-05-15",compatibilityFlags:["nodejs_compat"],script:'import {createHash,createHmac,timingSafeEqual} from "node:crypto";\n'+workerSessions+"\n"+workerAuth+"\n"+`
export default {async fetch(){
  // Verify the native cookie and token hash inside workerd, with old
  // WebCrypto as an independent oracle. The redirect assertions stay intact.
  const secret="fixture-secret-猫".repeat(8), text="fixture-token-🐱";
  const claims={purpose:"session",origin:"https://runtime.invalid",exp:now()+60};
  const sealed=await seal(secret,claims);
  const [body,mac]=sealed.split(".");
  const oldKey=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  if(!await crypto.subtle.verify("HMAC",oldKey,unb64(mac),enc.encode(body)))throw Error("cookie signature");
  if(JSON.stringify(await unseal(secret,sealed,"session",claims.origin))!==JSON.stringify(claims))throw Error("cookie claims");
  const oldHash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(text))),x=>x.toString(16).padStart(2,"0")).join("");
  if(await sessionTokenHash(text)!==oldHash || await portableOwner(text)!=="google-portable-v1:"+oldHash)throw Error("hash mismatch");
  let calls=0;
  const fake=async (url,opts)=>{
    calls++;
    const request=new Request(url,opts);
    if(request.redirect!=="manual")throw Error("redirect mode");
    if(url===TOKEN){
      if(request.method!=="POST")throw Error("method");
      if(await request.text()!=="code=synthetic")throw Error("body");
    }else if(url===KEYS){
      if(request.method!=="GET")throw Error("method");
    }else throw Error("unexpected target");
    return new Response("ok");
  };
  await googleFetch(fake,TOKEN,{method:"POST",body:new URLSearchParams({code:"synthetic"})});
  await googleFetch(fake,KEYS);
  for(const endpoint of [TOKEN,KEYS]){
    let refused=false;
    try{await googleFetch(async(url,opts)=>{
      calls++;
      if(new Request(url,opts).redirect!=="manual")throw Error("redirect mode");
      return new Response(null,{status:307,headers:{Location:"https://redirect.invalid/"}});
    },endpoint)}catch(e){refused=e.message==="Google redirect refused"}
    if(!refused)throw Error("redirect not rejected");
  }
  if(calls!==4)throw Error("unexpected call count");
  return new Response("PASS");
}};
`});
try{
 const result=await runtime.dispatchFetch("https://runtime.invalid/");
 assert.equal(result.status,200);
 assert.equal(await result.text(),"PASS");
 console.log("workerd Google request construction and redirect rejection PASS");
}finally{await runtime.dispose()}
