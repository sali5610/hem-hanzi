// Synthetic Node + local D1; no real account, network OAuth, or backup.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Miniflare} from "miniflare";
import ts from "typescript";
import {issueSession,sessionTokenHash} from "../worker/standalone-session-store.mjs";
const origin="https://hanzi-test.example.workers.dev",secret="x".repeat(64),owner="legacy1",subject="subject1",clientId="synthetic-client",sid="a".repeat(43);
const mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response(null,{status:404})}}",compatibilityDate:"2026-05-15",d1Databases:{HH_AUTH_DB:"synthetic-progress"}});
try{
const db=await mf.getD1Database("HH_AUTH_DB");
for(const sql of readFileSync("db/standalone/0001-staging.sql","utf8").replace(/^--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
const env={HH_AUTH_DB:db,HH_GOOGLE_STAGING:"1",HH_AUTH_ORIGIN:origin,HH_GOOGLE_CLIENT_ID:clientId,HH_GOOGLE_CLIENT_SECRET:"synthetic",HH_SESSION_SECRET:secret,HH_LINKED_GOOGLE_SUB:subject,HH_LEGACY_OWNER:owner,HH_IMPORTED_REVISION:"7",HH_PROGRESS_STAGING:"1"};
// Load actual TypeScript codec as an in-memory JS module, no remote or fixture replacement.
const url=s=>"data:text/javascript;base64,"+Buffer.from(s).toString("base64");
const codec=url(ts.transpileModule(readFileSync("app/api/progress/save-codec.ts","utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText);
const auth=new URL("../worker/standalone-google-auth.mjs",import.meta.url).href,store=new URL("../worker/standalone-session-store.mjs",import.meta.url).href;
const progressUrl=url(readFileSync("worker/standalone-progress.mjs","utf8").replace('"./standalone-google-auth.mjs"',JSON.stringify(auth)).replace('"./standalone-session-store.mjs"',JSON.stringify(store)).replace('"../app/api/progress/save-codec"',JSON.stringify(codec)));
const {standaloneProgress}=await import(progressUrl);
const {standaloneEntry}=await import(url(readFileSync("worker/standalone-entry.mjs","utf8").replace('"./standalone-progress.mjs"',JSON.stringify(progressUrl)).replace('"./standalone-google-auth.mjs"',JSON.stringify(auth))));
const exp=Math.floor(Date.now()/1000)+3600,enc=new TextEncoder();
await issueSession(db,sid,subject,clientId,exp);
async function signed(sub=subject,id=sid,expires=exp){
 const body=Buffer.from(JSON.stringify({purpose:"session",origin,clientId,exp:expires,sub,sid:id})).toString("base64url");
 const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return "__Host-hh-session="+body+"."+Buffer.from(await crypto.subtle.sign("HMAC",key,enc.encode(body))).toString("base64url");
}
const cookie=await signed();
// Authenticated local preview never opens the D1 progress gate.
const closed={...env,HH_PROGRESS_STAGING:"0",HH_PROGRESS_WRITE_STAGING:"0"};
for(const path of ["/","/index.html"]){
  const page=await standaloneEntry(new Request(origin+path),closed);
  assert.equal(page.status,200);
  assert.match(await page.text(),/Chỉ|chỉ lưu trên thiết bị/);
  assert.equal(await standaloneEntry(new Request(origin+path,{headers:{cookie}}),closed),null);
  assert.equal((await standaloneEntry(new Request(origin+path,{method:"HEAD"}),closed)).status,200);
}
for(const path of ["/%69ndex.html","/index","//index.html","/INDEX.HTML","/pwa-shell-sw.js","/anything"]){
  for(const method of ["GET","HEAD","POST"])assert.equal((await standaloneEntry(new Request(origin+path,{method,headers:{cookie}}),closed)).status,404);
}
for(const path of ["/app.js","/assets/street.webp","/assets/mandarin/l%C3%BC3.mp3","/licenses/GPL-3.0.txt","/manifest.webmanifest"]){
  assert.equal(await standaloneEntry(new Request(origin+path),closed),null);
  assert.equal((await standaloneEntry(new Request(origin+path,{method:"POST"}),closed)).status,404);
}
assert.equal((await standaloneEntry(new Request(origin+"/"),{...closed,HH_GOOGLE_STAGING:undefined})).status,503);
assert.equal((await standaloneEntry(new Request("https://wrong.workers.dev/"),closed)).status,503);
const call=(method="GET",body,opts={})=>standaloneProgress(new Request(origin+"/api/progress",{method,headers:{"cookie":cookie,origin,"content-type":"application/json",...opts.headers},...(body?{body:JSON.stringify(body)}:{})}),opts.env||env);
assert.equal((await call()).status,503);
const preview=await call("GET",null,{env:closed});
assert.equal(preview.status,503);
assert.equal(preview.headers.get("X-HH-Preview"),"local-only");
assert.deepEqual(await preview.json(),{});
assert.equal((await call("GET",null,{env:closed,headers:{cookie:""}})).headers.get("X-HH-Preview"),null);
assert.equal((await call("POST",{},{env:closed})).status,503);
assert.equal((await call("DELETE",null,{env:closed})).status,405);
assert.equal((await db.prepare("SELECT count(*) AS n FROM player_saves").first()).n,0);
assert.equal((await standaloneEntry(new Request(origin+"/index.html",{headers:{cookie}}),env)).status,503);
const data={"hanzi-garden-v1":{好:{tier:3}},"hanzi-match-hsk-v1":{board:[1,2]},future:{keep:"原样"}}, receipts={reset:"old-epoch"};
await db.prepare("INSERT INTO player_saves VALUES(?,?,?,?)").bind(owner,7,JSON.stringify(data),JSON.stringify(receipts)).run();
assert.equal((await call("GET",null,{headers:{cookie:"","oai-authenticated-user-id":owner}})).status,401);
assert.equal((await call("GET",null,{env:{...env,HH_LINKED_GOOGLE_SUB:"other"}})).status,403);
assert.equal((await call("GET",null,{env:{...env,HH_IMPORTED_REVISION:"8"}})).status,503);
assert.equal((await call("GET",null,{env:{...env,HH_PROGRESS_STAGING:"0"}})).status,503);
assert.equal(await standaloneEntry(new Request(origin+"/index.html",{headers:{cookie}}),env),null);
assert.equal((await standaloneEntry(new Request(origin+'/pwa-shell-sw.js'),env)).status,404);
assert.equal((await standaloneEntry(new Request(origin+'/pwa-shell-sw.js',{headers:{cookie}}),env)).status,404);
assert.equal((await standaloneEntry(new Request(origin+"/index.html"),env)).status,200);
const read=await call();assert.equal(read.headers.get("X-HH-Hosting"),"standalone");assert.deepEqual(await read.json(),{owner,revision:7,data,receipts});
const body={owner,revision:7,epoch:"old-epoch",device:"12345678-1234-1234-1234-123456789abc",mutation:"m1",data:{"hanzi-garden-v1":{好:{tier:4}},"hanzi-match-hsk-v1":data["hanzi-match-hsk-v1"],future:{changed:true}}};
assert.equal((await call("POST",body)).status,503);
const writable={...env,HH_PROGRESS_WRITE_STAGING:"1"};
for(const [v,code] of [[{...body,owner:"other"},400],[{...body,revision:6},409],[{...body,epoch:"other"},409],[{...body,data:{}},400],[{...body,data:{"hanzi-garden-v1":{}}},400]])assert.equal((await call("POST",v,{env:writable})).status,code);
assert.equal((await call("POST",body,{env:writable,headers:{origin:"https://evil.invalid"}})).status,403);
assert.equal((await call("DELETE",null,{env:writable})).status,405);
assert.equal((await call("POST",body,{env:writable})).status,200);
const saved=await (await call()).json();
assert.equal(saved.revision,8);assert.equal(saved.data["hanzi-garden-v1"].好.tier,4);assert.deepEqual(saved.data.future,data.future);assert.equal(saved.receipts.reset,"old-epoch");assert.equal(saved.receipts[body.device],"m1");
assert.equal((await call("POST",body,{env:writable})).status,409);
await db.prepare("DELETE FROM hh_auth_sessions WHERE token_hash=?").bind(await sessionTokenHash(sid)).run();
assert.equal((await call()).status,401);
assert.equal((await call("POST",{...body,revision:8},{env:writable})).status,401);
console.log("Standalone authenticated entry, import gates, legacy CAS sync, unknown fields, reset protection, revocation and spoof rejection PASS.");
}finally{await mf.dispose()}
