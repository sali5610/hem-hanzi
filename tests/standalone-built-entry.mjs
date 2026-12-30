// Exercise real standalone request dispatch, built assets, local D1 and a
// synthetic signed session. No real OAuth credentials or provider calls.
import assert from "node:assert/strict";
import {readFile,stat} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {resolve,dirname,relative,sep} from "node:path";
import {createHmac} from "node:crypto";
import {Miniflare} from "miniflare";
import {issueSession} from "../worker/standalone-session-store.mjs";
const configPath=resolve("dist/server/wrangler.json"),c=JSON.parse(await readFile(configPath,"utf8"));
const assetDir=resolve(dirname(configPath),c.assets.directory);
const origin="https://preview-test.example.workers.dev",secret="x".repeat(64),clientId="synthetic-client",subject="subject1",sid="a".repeat(43);
const exp=Math.floor(Date.now()/1000)+3600;
const body=Buffer.from(JSON.stringify({purpose:"session",origin,clientId,exp,sub:subject,sid})).toString("base64url");
const cookie="__Host-hh-session="+body+"."+createHmac("sha256",secret).update(body).digest("base64url");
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
 const get=(path,authenticated=true,method="GET")=>mf.dispatchFetch(origin+path,{method,headers:authenticated?{cookie}:{},redirect:"manual"});
 const guest=await get("/",false);
 assert.equal(guest.status,200);assert.match(await guest.text(),/class="google-login"/);
 const fresh=await get("/");
 assert.equal(fresh.status,200);const shell=await fresh.text();assert.match(shell,/id="app-loading"/);assert.match(shell,/<html[^>]*data-hh-hosting="standalone"/);
 const empty=await (await get("/api/progress")).json();assert.equal(empty.revision,0);assert.deepEqual(empty.data,{});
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
 assert.equal(save.status,200);assert.deepEqual((await save.json()).data,archive.data);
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

 console.log("PASS: built Worker authenticated HTML, direct asset routing, scripts/audio and isolated portable import API");
}finally{await mf.dispose()}
