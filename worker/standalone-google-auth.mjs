import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { issueSession, sessionActive, revokeSession } from "./standalone-session-store.mjs";
// Isolated OAuth staging. No database or application API access is enabled here.
const AUTH = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN = "https://oauth2.googleapis.com/token";
const KEYS = "https://www.googleapis.com/oauth2/v3/certs";
const FLOW = "__Host-hh-oauth";
const SESSION = "__Host-hh-session";
// Persistent, revocable app session; the short OAuth flow remains 10 minutes.
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
const ISSUER = "https://accounts.google.com";
const enc = new TextEncoder(), dec = new TextDecoder("utf-8", {fatal:true});
function b64(bytes) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function unb64(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value) || value.length > 16000) throw Error("encoding");
  const bytes = Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
  if (b64(bytes)!==value) throw Error("encoding");
  return bytes;
}
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const now = () => Math.floor(Date.now()/1000);
// Same UTF-8 and HMAC-SHA256 bytes as the previous WebCrypto implementation.
// No cached session, secret, signature or account authorization.
const hmac=(secret,body)=>createHmac("sha256",enc.encode(secret)).update(body,"utf8");
async function seal(secret, claims) {
  const body=b64(enc.encode(JSON.stringify(claims)));
  return body+"."+b64(hmac(secret,body).digest());
}
async function unseal(secret, value, purpose, origin) {
  const parts=String(value||"").split(".");
  if(parts.length!==2) throw Error("cookie");
  const signature=unb64(parts[1]);
  if(signature.length!==32 || !timingSafeEqual(hmac(secret,parts[0]).digest(),signature)) throw Error("cookie");
  const c=JSON.parse(dec.decode(unb64(parts[0])));
  if(c.purpose!==purpose || c.origin!==origin || !Number.isSafeInteger(c.exp) || c.exp<=now()) throw Error("cookie claims");
  return c;
}
function cookie(req,name) {
  const values=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).filter(x=>x.startsWith(name+"="));
  if(values.length!==1) throw Error("cookie");
  return values[0].slice(name.length+1);
}
function setCookie(name,value,age) { return name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age; }
function response(status,body=null,headers={}) {
  return new Response(body===null?null:JSON.stringify(body),{status,headers:{"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","Content-Type":"application/json; charset=utf-8","X-Content-Type-Options":"nosniff",...headers}});
}
function config(env) {
  if(!env.HH_AUTH_DB || env.HH_GOOGLE_STAGING!=="1" || typeof env.HH_SESSION_SECRET!=="string" || env.HH_SESSION_SECRET.length<43 || !env.HH_GOOGLE_CLIENT_ID || !env.HH_GOOGLE_CLIENT_SECRET) return null;
  const origin=new URL(env.HH_AUTH_ORIGIN);
  if(origin.protocol!=="https:" || origin.origin!==env.HH_AUTH_ORIGIN || !origin.hostname.endsWith(".workers.dev")) return null;
  return {origin:origin.origin,clientId:env.HH_GOOGLE_CLIENT_ID,clientSecret:env.HH_GOOGLE_CLIENT_SECRET,secret:env.HH_SESSION_SECRET};
}
// Server-side single-owner binding. Never match by email or accept an owner from a request.
export function linkedOwner(subject,env) {
  if(typeof subject!=="string" || !subject || subject!==env.HH_LINKED_GOOGLE_SUB || typeof env.HH_LEGACY_OWNER!=="string" || !env.HH_LEGACY_OWNER.trim() || env.HH_LEGACY_OWNER==="guest") return null;
  return env.HH_LEGACY_OWNER;
}
// Shared portable owner derivation, never selected from client input.
export async function portableOwner(subject){
  return "google-portable-v1:"+createHash("sha256").update(enc.encode(subject)).digest("hex");
}
// Verify the cookie and active server-side session before resolving an owner.
export async function verifiedStandaloneSession(req,env) {
  const c=config(env);
  if(!c || new URL(req.url).origin!==c.origin) return null;
  let session;
  try { session=await unseal(c.secret,cookie(req,SESSION),"session",c.origin); }
  catch { return null; }
  if(session.clientId!==c.clientId || typeof session.sub!=="string" || !await sessionActive(env.HH_AUTH_DB,session.sid,session.sub,c.clientId,now())) return null;
  return {owner:linkedOwner(session.sub,env),subject:session.sub,sid:session.sid,clientId:c.clientId};
}
// Workers compatibility dates without redirect:error support can reject before
// sending a request. Manual redirect handling is fail-closed and never forwards
// credentials to a redirect destination. Both Google calls share this contract.
async function googleFetch(fetcher,url,init={}) {
  if(url!==TOKEN&&url!==KEYS)throw Error("unexpected Google endpoint");
  const res=await fetcher(url,{...init,redirect:"manual",signal:AbortSignal.timeout(10000)});
  if(res.status>=300&&res.status<400)throw Error("Google redirect refused");
  return res;
}
export async function verifyGoogleIdToken(token,clientId,nonce,fetcher=fetch) {
  if(typeof token!=="string" || token.length>24000) throw Error("token");
  const parts=token.split(".");
  if(parts.length!==3) throw Error("token");
  const header=JSON.parse(dec.decode(unb64(parts[0])));
  if(header.alg!=="RS256" || typeof header.kid!=="string" || !header.kid || header.crit!==undefined) throw Error("algorithm");
  const res=await googleFetch(fetcher,KEYS);
  if(!res.ok) throw Error("keys");
  const jwks=await res.json();
  const matches=Array.isArray(jwks.keys)?jwks.keys.filter(k=>k.kid===header.kid && k.kty==="RSA" && (!k.alg||k.alg==="RS256") && (!k.use||k.use==="sig")):[];
  if(matches.length!==1) throw Error("key");
  const key=await crypto.subtle.importKey("jwk",matches[0],{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,unb64(parts[2]),enc.encode(parts[0]+"."+parts[1]))) throw Error("signature");
  const c=JSON.parse(dec.decode(unb64(parts[1]))), t=now();
  if(![ISSUER,"accounts.google.com"].includes(c.iss) || c.aud!==clientId || (c.azp!==undefined && c.azp!==clientId) || c.nonce!==nonce ||
     !Number.isSafeInteger(c.exp) || c.exp<=t || !Number.isSafeInteger(c.iat) || c.iat>t+60 || c.iat<t-600 ||
     (c.nbf!==undefined && (!Number.isSafeInteger(c.nbf)||c.nbf>t+60)) || typeof c.sub!=="string" || !/^[A-Za-z0-9_-]{1,255}$/.test(c.sub)) throw Error("claims");
  return c.sub;
}
// Returns null for non-auth routes so the separate fail-closed guard remains authoritative.
export async function standaloneGoogleAuth(req,env,fetcher=fetch,appEntry=false) {
  const url=new URL(req.url);
  const routes=["/auth/google/start","/auth/google/callback","/auth/google/session","/auth/google/logout"];
  if(!routes.includes(url.pathname)) return null;
  let c;
  try { c=config(env); } catch { return response(503); }
  if(!c) return response(503);
  if(url.origin!==c.origin) return response(403);
  const path=url.pathname;
  // Fixed diagnostic codes only: never return or log OAuth payloads, cookies or exceptions.
  let failureStage="AUTH_START";
  try {
    if(path.endsWith("/logout")) {
      if(req.method!=="POST" || req.headers.get("origin")!==c.origin) return response(403);
      failureStage="LOGOUT_SESSION";
      const previous=await unseal(c.secret,cookie(req,SESSION),"session",c.origin);
      if(previous.clientId!==c.clientId) throw Error("session");
      // Older clients omit the header. New clients bind logout to the owner
      // whose progress they just synced, even if another tab changed cookies.
      const expected=req.headers.get("X-HH-Expected-Owner");
      if(expected!==null){
        if(typeof previous.sub!=="string"||!await sessionActive(env.HH_AUTH_DB,previous.sid,previous.sub,c.clientId,now()))throw Error("session");
        const owner=env.HH_PORTABLE_PROGRESS==="1"?await portableOwner(previous.sub):linkedOwner(previous.sub,env);
        if(!owner||owner!==expected)return response(409);
      }
      await revokeSession(env.HH_AUTH_DB,previous.sid);
      const out=response(200,{signedIn:false});
      out.headers.append("Set-Cookie",setCookie(SESSION,"",0));
      out.headers.append("Set-Cookie",setCookie(FLOW,"",0));
      return out;
    }
    if(req.method!=="GET") return response(405);
    if(path.endsWith("/start")) {
      if(req.headers.get("sec-fetch-site")==="cross-site") return response(403);
      if(/prefetch/i.test((req.headers.get("purpose")||"")+" "+(req.headers.get("sec-purpose")||""))) return response(204);
      const state=random(),nonce=random(),verifier=random();
      const challenge=b64(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(verifier))));
      const flow=await seal(c.secret,{purpose:"flow",origin:c.origin,exp:now()+600,state,nonce,verifier});
      const params=new URLSearchParams({client_id:c.clientId,redirect_uri:c.origin+"/auth/google/callback",response_type:"code",scope:"openid",state,nonce,code_challenge:challenge,code_challenge_method:"S256",prompt:"select_account"});
      return response(302,null,{"Location":AUTH+"?"+params,"Set-Cookie":setCookie(FLOW,flow,600)});
    }
    if(path.endsWith("/callback")) {
      failureStage="FLOW_COOKIE";
      const flow=await unseal(c.secret,cookie(req,FLOW),"flow",c.origin);
      failureStage="GOOGLE_DENIED";
      if(url.searchParams.has("error")) throw Error("provider denied");
      failureStage="FLOW_STATE";
      if( url.searchParams.getAll("state").length!==1 || url.searchParams.getAll("code").length!==1 || url.searchParams.get("state")!==flow.state) throw Error("state");
      const code=url.searchParams.get("code");
      if(!code || code.length>4096) throw Error("code");
      failureStage="TOKEN_EXCHANGE";
      const tokens=await googleFetch(fetcher,TOKEN,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"authorization_code",code,client_id:c.clientId,client_secret:c.clientSecret,redirect_uri:c.origin+"/auth/google/callback",code_verifier:flow.verifier})});
      if(!tokens.ok) {
        let reason;
        try { reason=(await tokens.json()).error; } catch {}
        if(reason==="invalid_client")failureStage="GOOGLE_CLIENT";
        if(reason==="invalid_grant")failureStage="GOOGLE_GRANT";
        throw Error("exchange");
      }
      failureStage="ID_TOKEN";
      const {id_token}=await tokens.json();
      const sub=await verifyGoogleIdToken(id_token,c.clientId,flow.nonce,fetcher);
      const sid=random(),expires=now()+SESSION_TTL_SECONDS;
      failureStage="SESSION_WRITE";
      await issueSession(env.HH_AUTH_DB,sid,sub,c.clientId,expires);
      failureStage="SESSION_COOKIE_WRITE";
      const session=await seal(c.secret,{purpose:"session",origin:c.origin,clientId:c.clientId,exp:expires,sub,sid});
      const out=response(303,null,{"Location":appEntry?"/":"/auth/google/session"});
      out.headers.append("Set-Cookie",setCookie(FLOW,"",0));
      out.headers.append("Set-Cookie",setCookie(SESSION,session,SESSION_TTL_SECONDS));
      return out;
    }
    failureStage="SESSION_COOKIE";
    const session=await unseal(c.secret,cookie(req,SESSION),"session",c.origin);
    failureStage="SESSION_LOOKUP";
    if(session.clientId!==c.clientId || typeof session.sub!=="string" || !await sessionActive(env.HH_AUTH_DB,session.sid,session.sub,c.clientId,now())) throw Error("session");
    // Subject is visible only to its signed-in holder; operator needs it to set the private binding.
    // Do not return the old owner or any progress. No app-level access is granted yet.
    return response(200,{signedIn:true,googleSubject:session.sub,linked:linkedOwner(session.sub,env)!==null,progressEnabled:false});
  } catch {
    const out=response(401,{signedIn:false,errorCode:failureStage});
    if(path.endsWith("/callback")) out.headers.append("Set-Cookie",setCookie(FLOW,"",0));
    return out;
  }
}

