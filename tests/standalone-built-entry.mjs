// Exercise real standalone request dispatch, built assets, local D1 and a
// synthetic signed session. No real OAuth credentials or provider calls.
import assert from "node:assert/strict";
import {readFile,stat} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {resolve,dirname,relative,sep} from "node:path";
import {gzipSync,gunzipSync} from "node:zlib";
import {Miniflare} from "miniflare";
import {issueSession} from "../worker/standalone-session-store.mjs";
const configPath=resolve("dist/server/wrangler.json"),c=JSON.parse(await readFile(configPath,"utf8"));
const assetDir=resolve(dirname(configPath),c.assets.directory);
const origin="https://preview-test.example.workers.dev",secret="x".repeat(64),clientId="synthetic-client",subject="subject1",sid="a".repeat(43);
const exp=Math.floor(Date.now()/1000)+3600;
const body=Buffer.from(JSON.stringify({purpose:"session",origin,clientId,exp,sub:subject,sid})).toString("base64url");
// Independent pre-optimization WebCrypto oracle: old cookies and persisted
// owner/token hashes must be accepted by the new runtime, without re-login.
const authEncoder=new TextEncoder();
const oldAuthKey=await crypto.subtle.importKey("raw",authEncoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
const oldMac=async value=>Buffer.from(await crypto.subtle.sign("HMAC",oldAuthKey,authEncoder.encode(value)));
const oldHash=async value=>Buffer.from(await crypto.subtle.digest("SHA-256",authEncoder.encode(value))).toString("hex");
const cookie="__Host-hh-session="+body+"."+(await oldMac(body)).toString("base64url");
const served=[];
const types={html:"text/html; charset=utf-8",js:"application/javascript",mjs:"application/javascript",css:"text/css",webp:"image/webp",mp3:"audio/mpeg",gif:"image/gif",png:"image/png",svg:"image/svg+xml"};
// File-backed ASSETS service exercises the actual generated Worker; the remote
// Cloudflare asset router is not emulated here. Configuration checks enforce
// html_handling:none separately. Deliberately return 404 on "/" so tests must
// traverse the explicit index.html mapping.
const mf=new Miniflare({modules:true,scriptPath:resolve(dirname(configPath),c.main),modulesRoot:dirname(configPath),modulesRules:[{type:"ESModule",include:["**/*.js","**/*.mjs"]}],compatibilityDate:c.compatibility_date,compatibilityFlags:c.compatibility_flags,
  bindings:{HH_GOOGLE_STAGING:"1",HH_AUTH_ORIGIN:origin,HH_GOOGLE_CLIENT_ID:clientId,HH_GOOGLE_CLIENT_SECRET:"synthetic",HH_SESSION_SECRET:secret,HH_PROGRESS_STAGING:"0",HH_PROGRESS_WRITE_STAGING:"0",HH_PORTABLE_PROGRESS:"1"},
  d1Databases:{HH_AUTH_DB:"synthetic-preview"},
  serviceBindings:{HH_STATIC:async request=>{
    const path=decodeURIComponent(new URL(request.url).pathname);
    served.push(path);
    const p=resolve(assetDir,"."+path),r=relative(assetDir,p);
    if(!r||r===".."||r.startsWith(".."+sep))return new Response(null,{status:404});
    try{if(!(await stat(p)).isFile())return new Response(null,{status:404});
      return new Response(request.method==="HEAD"?null:await readFile(p),{headers:{"Content-Type":types[p.split(".").pop()]||"application/octet-stream"}});
    }catch{return new Response(null,{status:404})}
  }}
});
try{
 const db=await mf.getD1Database("HH_AUTH_DB");
 for(const sql of readFileSync("db/standalone/0001-staging.sql","utf8").replace(/^--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 await issueSession(db,sid,subject,clientId,exp);
 const legacyTokenHash=await oldHash(sid);
 assert.equal((await db.prepare("SELECT token_hash FROM hh_auth_sessions WHERE subject=?").bind(subject).first()).token_hash,legacyTokenHash);
 const start=await mf.dispatchFetch(origin+"/auth/google/start",{redirect:"manual"});
 assert.equal(start.status,302);
 const flow=start.headers.get("set-cookie").split(";")[0].split("=")[1].split(".");
 assert.equal(flow.length,2);
 assert.equal(flow[1],(await oldMac(flow[0])).toString("base64url"));
 for(const bad of [cookie+".",cookie.slice(0,-2),cookie.replace(/\.[^.]+$/,".AA"),cookie+"; "+cookie]){
   assert.equal((await mf.dispatchFetch(origin+"/api/progress",{headers:{cookie:bad}})).status,401);
 }

 const get=(path,authenticated=true,method="GET")=>mf.dispatchFetch(origin+path,{method,headers:authenticated?{cookie}:{},redirect:"manual"});
 const guest=await get("/",false);
 assert.equal(guest.status,200);assert.match(await guest.text(),/class="google-login"/);
 const fresh=await get("/");
 assert.equal(fresh.status,200);const shell=await fresh.text();assert.match(shell,/id="app-loading"/);assert.match(shell,/<html[^>]*data-hh-hosting="standalone"/);
 const empty=await (await get("/api/progress")).json();assert.equal(empty.revision,0);assert.deepEqual(empty.data,{});
 assert.equal(empty.owner,"google-portable-v1:"+await oldHash(subject));
 assert.equal((await get("/login.css",false)).status,200);
 const archive={format:"hem-hanzi-progress",version:1,data:{"hanzi-garden-v1":{"好":{h:"好",p:"hǎo",m:"tốt",tier:1,seen:2,wrong:0,upgradeTimes:[{tier:1,at:123}]}}}};
 const upload=()=>mf.dispatchFetch(origin+"/api/progress/import",{method:"POST",headers:{cookie,origin,"content-type":"application/json"},body:JSON.stringify(archive)});
 assert.equal((await upload()).status,201);
 assert.equal((await upload()).status,409);
 for(const path of ["/","/index.html"]){
   const page=await get(path);assert.equal(page.status,200);assert.equal(page.headers.get("X-HH-Shell"),"direct-v1");assert.equal(page.headers.get("Cache-Control"),"private, no-store");
   const shell=await page.text();assert.match(shell,/id="app-loading"/);assert.match(shell,/<html[^>]*data-hh-hosting="standalone"/);
 }
 assert.equal(served.filter(p=>p==="/index.html").length,3);
 const save=await get("/api/progress");
 assert.equal(save.status,200);const saved=await save.json();assert.deepEqual(saved.data,archive.data);
 const exactRow=await db.prepare("SELECT payload FROM player_saves WHERE owner=?").bind(saved.owner).first();
 const canonical=Object.keys(saved.receipts).sort().map(k=>[k,saved.receipts[k]]);
 const legacyTag=(await oldMac("hh-progress-tag-v1\n"+JSON.stringify([saved.owner,saved.revision,canonical])+"\n"+exactRow.payload)).toString("hex");
 const oldTagRead=await mf.dispatchFetch(origin+"/api/progress",{headers:{cookie,"X-HH-Progress-Protocol":"1","X-HH-Progress-Tag":legacyTag}});
 assert.equal(oldTagRead.status,200);assert.equal(oldTagRead.headers.get("X-HH-Progress-Tag"),legacyTag);
 assert.equal((await oldTagRead.json()).unchanged,true);

 // Real built Worker, not Node stand-in: legacy gzip → signed fragments →
 // exact single-member gzip CAS. Deterministic, synthetic 2 MB history.
 const nav='hanzi-match-navigation-v1',cards='hanzi-garden-v1';
 const history=Object.fromEntries(Array.from({length:91},(_,i)=>{
   const id='s'+i;return [id,{id,context:{},activities:[{key:'words',pool:[]}],boards:{},completed:[],index:0,page:0,note:'字'.repeat(i===90?75000:6500)}];
 }));
 const large={...archive.data,[nav]:{version:1,coverage:{},unlocked:1,sessions:history}};
 const raw=Buffer.from(JSON.stringify(large));
 assert.ok(raw.length>1900000);
 await db.prepare('UPDATE player_saves SET payload=? WHERE owner=?').bind(JSON.stringify(['hanzi-gzip-json-v1',raw.length,gzipSync(raw).toString('base64')]),saved.owner).run();
 const pack=()=>mf.dispatchFetch(origin+'/api/progress',{headers:{cookie,'X-HH-Progress-Protocol':'2'}});
 const capability=await pack();assert.equal(capability.headers.get('X-HH-Progress-Prepared'),'1');
 const before=JSON.parse(gunzipSync(Buffer.from((await capability.json()).packed[2],'base64')));
 assert.deepEqual(before,large);
 large[cards]['好'].seen++;
 const identity={owner:saved.owner,epoch:saved.receipts.reset,revision:saved.revision,device:'00000000-0000-4000-8000-000000000001',mutation:'synthetic-prepared'};
 const stage=(name,body)=>mf.dispatchFetch(origin+'/api/progress',{method:'POST',headers:{cookie,origin,'content-type':'application/json','X-HH-Progress-Prepared':name},body:JSON.stringify(body)});
 // Cross-runtime compatibility: use the old v1 WebCrypto signer as an
 // independent oracle. Submit old-form proofs to the actual built Worker,
 // including non-ASCII fragment values, and verify its new signatures.
 const proofEncoder=new TextEncoder();
 const oldProofKey=await crypto.subtle.importKey('raw',proofEncoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 const oldProof=async(type,proof)=>{
   const input=proofEncoder.encode(JSON.stringify(['hh-prepared-v1',identity.owner,identity.epoch,type,proof.value]));
   const mac=Buffer.from(await crypto.subtle.sign('HMAC',oldProofKey,input)).toString('hex');
   assert.equal(proof.mac,mac,'built Worker v1 proof compatibility');
   return {value:proof.value,mac};
 };
 const sign=async(kind,data)=>{
   const r=await stage('fragment',{owner:identity.owner,epoch:identity.epoch,kind,data});
   assert.equal(r.status,200);return oldProof('fragment',(await r.json()).proof);
 };
 const started=await stage('begin',identity);assert.equal(started.status,200);
 const base=await oldProof('base',(await started.json()).proof);
 assert.equal(base.value.hash,await oldHash((await db.prepare('SELECT payload FROM player_saves WHERE owner=?').bind(saved.owner).first()).payload));
 const proofs=[await sign(nav,{...large[nav],sessions:{}})];
 for(let i=0;i<91;i+=3)proofs.push(await sign('sessions',Object.fromEntries(Object.entries(history).slice(i,i+3))));
 const parts=[{kind:cards,proofs:[await sign(cards,large[cards])]},{kind:nav,proofs}];
 const request={...identity,base,parts};
 const committed=await stage('commit',request);assert.equal(committed.status,200);
 assert.equal((await stage('commit',request)).status,409);
 const roundtrip=await (await pack()).json();
 assert.equal(roundtrip.revision,saved.revision+1);assert.equal(roundtrip.receipts[identity.device],identity.mutation);
 const decompressed=gunzipSync(Buffer.from(roundtrip.packed[2],'base64'));
 assert.equal(decompressed.toString('utf8'),JSON.stringify(large));
 assert.equal((await get('/api/progress')).status,200);
 console.log('PASS: built Worker prepared large gzip, exact roundtrip and replay CAS');
 // Exercise the actual built Worker with a single session above the
 // original 384 KB ceiling. The preceding immutable proofs remain reusable.
 const big=history.s90;big.note='🙂'.repeat(300000);
 const deepIdentity={...identity,revision:roundtrip.revision,mutation:'synthetic-deep'};
 const deepStart=await stage('begin',deepIdentity);assert.equal(deepStart.status,200);
 const deepBase=await oldProof('base',(await deepStart.json()).proof);assert.equal(deepBase.value.split,1);
 const source=readFileSync("public/cloud-save.js","utf8");
 const planner=Function('saveKeys','transferObject',source.slice(source.indexOf('function preparedSplitPlan('),source.indexOf('async function sendPreparedProgress('))+';return preparedSplitPlan')([cards,'hanzi-garden-progress-v2','hanzi-match-hsk-v1',nav],v=>v!==null&&typeof v==='object'&&!Array.isArray(v));
 const tasks=planner({kind:'sessions',data:{s90:big}});assert.ok(tasks);
 const more=[];for(const task of tasks)more.push(await sign(task.kind,task.data));
 const deepParts=[parts[0],{kind:nav,proofs:[...proofs.slice(0,-1),...more]}];
 assert.equal((await stage('commit',{...deepIdentity,base:deepBase,parts:deepParts})).status,200);
 const restored=await (await pack()).json();
 assert.equal(restored.receipts[identity.device],deepIdentity.mutation);
 assert.equal(gunzipSync(Buffer.from(restored.packed[2],'base64')).toString('utf8'),JSON.stringify(large));
 console.log('PASS: built Worker deep split single 1.2 MB session, exact restore and proof reuse');

 for(const path of ["/cloud-save.js","/save-merge.js","/fsrs-vendor.js","/style.css","/assets/hanzi-loading.gif","/assets/mandarin/l%C3%BC3.mp3"]){
   const response=await get(path);assert.equal(response.status,200,"missing "+path);assert.ok((await response.arrayBuffer()).byteLength>0);
 }
 const manifest=await get("/hh-release.json?probe=fixture",false);assert.equal(manifest.status,200);assert.equal(manifest.headers.get("Cache-Control"),"private, no-store");
 const release=await manifest.json();assert.match(release.release,/^[a-f0-9]{64}$/);assert.match(release.assets["cloud-save.js"],/^[a-f0-9]{12}$/);
 const sw=await get("/pwa-shell-sw.js");assert.equal(sw.status,200);
 assert.match(await sw.text(),/STANDALONE_OFFLINE_NAVIGATION=true/);
 assert.equal((await get("/pwa-shell-sw.js",false)).status,401);
 assert.equal((await get("/hh-offline-shell.html")).status,404);
 const offlineShell=await mf.dispatchFetch(origin+"/hh-offline-shell.html",{headers:{cookie,"X-HH-Offline-Shell":"1"}});
 assert.equal(offlineShell.status,200);
 const offlineHtml=await offlineShell.text();assert.match(offlineHtml,/<html[^>]*data-hh-hosting="standalone"/);
 assert.ok(offlineHtml.includes('name="hh-shell-release" content="'+release.release+'"'));
 assert.equal(offlineShell.headers.get("Cache-Control"),"private, no-store");
 assert.equal((await mf.dispatchFetch(origin+"/hh-offline-shell.html",{headers:{"X-HH-Offline-Shell":"1"}})).status,401);
 assert.equal((await get("/api/progress",true,"POST")).status,403);
 assert.equal((await get("/api/progress",true,"DELETE")).status,405);
 assert.equal((await db.prepare("SELECT count(*) AS n FROM player_saves").first()).n,1);
 // Corruption remains fail-closed at the API; the document contains no
 // learner data and can still display the app's recoverable sync error.
 await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind("broken-json",(await (await get("/api/progress")).json()).owner).run();
 const recoveryShell=await get("/");
 assert.equal(recoveryShell.status,200);
 assert.match(await recoveryShell.text(),/<html[^>]*data-hh-hosting="standalone"/);
 const failedRead=await get("/api/progress");
 assert.equal(failedRead.status,500);
 assert.equal(failedRead.headers.get("X-HH-Hosting"),"standalone");

 await db.prepare("DELETE FROM hh_auth_sessions WHERE token_hash=?").bind(legacyTokenHash).run();
 assert.equal((await get("/api/progress")).status,401);
 assert.equal((await get("/auth/google/session")).status,401);
 console.log("PASS: built Worker old WebCrypto cookie, owner, session hash, v1 tag, prepared hash and revocation");
 console.log("PASS: built Worker authenticated HTML, direct asset routing, scripts/audio and isolated portable import API");
}finally{await mf.dispose()}


