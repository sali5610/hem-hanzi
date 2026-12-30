// Synthetic Node + local D1; no real account, network OAuth, or backup.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Miniflare} from "miniflare";
import ts from "typescript";
import {gzipSync} from "node:zlib";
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
const progressUrl=url(readFileSync("worker/standalone-progress.mjs","utf8").replace('"./standalone-google-auth.mjs"',JSON.stringify(auth)).replace('"./standalone-session-store.mjs"',JSON.stringify(store)).replace('"../app/api/progress/save-codec"',JSON.stringify(codec)).replace('"./portable-progress-validation.mjs"',JSON.stringify(new URL("../worker/portable-progress-validation.mjs",import.meta.url).href)).replace('"./prepared-progress.mjs"',JSON.stringify(new URL("../worker/prepared-progress.mjs",import.meta.url).href)));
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
const missing=await call();assert.equal(missing.status,503);assert.equal(missing.headers.get('X-HH-Progress-Error'),'save-unverified');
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
// The read route preserves the exact, already validated JSON text instead
// of serializing a complete save again, including large compressed records.
const protocol={"X-HH-Progress-Protocol":"1"};
const taggedRead=await call("GET",null,{headers:protocol});
const tag=taggedRead.headers.get("X-HH-Progress-Tag");
assert.match(tag,/^[a-f0-9]{64}$/);assert.deepEqual(await taggedRead.json(),{owner,revision:7,data,receipts});
const known={...protocol,"X-HH-Progress-Tag":tag};
const unchanged=await call("GET",null,{headers:known});assert.equal(unchanged.headers.get("X-HH-Progress-Tag"),tag);
assert.deepEqual(await unchanged.json(),{unchanged:true,owner,revision:7,receipts});
assert.equal((await call("GET",null,{headers:{...known,cookie:""}})).status,401);
assert.equal((await call("GET",null,{headers:known,env:{...env,HH_IMPORTED_REVISION:"8"}})).status,503);
assert.deepEqual(await (await call("GET",null,{headers:{"X-HH-Progress-Tag":tag}})).json(),{owner,revision:7,data,receipts},"old protocol stays full");
const pretty=JSON.stringify(data,null,2);
await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(pretty,owner).run();
const modifiedSameRevision=await call("GET",null,{headers:known});
assert.notEqual(modifiedSameRevision.headers.get("X-HH-Progress-Tag"),tag);
assert.deepEqual(await modifiedSameRevision.json(),{owner,revision:7,data,receipts},"same revision different bytes is not unchanged");
const rawRead=await call();const rawBody=await rawRead.text();
assert.ok(rawBody.includes('"data":'+pretty));assert.deepEqual(JSON.parse(rawBody),{owner,revision:7,data,receipts});
const large={...data,future:{unicode:'中文 Tiếng Việt '.repeat(160000)}};
const largeJson=JSON.stringify(large);
const compressed=JSON.stringify(["hanzi-gzip-json-v1",Buffer.byteLength(largeJson),gzipSync(largeJson).toString("base64")]);
await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(compressed,owner).run();
const largeRead=await call("GET",null,{headers:protocol});assert.equal(largeRead.status,200);assert.deepEqual((await largeRead.json()).data,large);
const largeTag=largeRead.headers.get("X-HH-Progress-Tag");assert.match(largeTag,/^[a-f0-9]{64}$/);
const cachedLarge=await call("GET",null,{headers:{...protocol,"X-HH-Progress-Tag":largeTag}});
const small=await cachedLarge.text();assert.ok(small.length<500);assert.deepEqual(JSON.parse(small),{unchanged:true,owner,revision:7,receipts});
// Protocol 2 never inflates or hashes the full stored save in the Worker.
const packedProtocol={"X-HH-Progress-Protocol":"2"};
const nativeInflate=globalThis.DecompressionStream;
try{
 globalThis.DecompressionStream=class {constructor(){throw Error("Worker must not inflate protocol 2");}};
 const wire=await call("GET",null,{headers:packedProtocol});
 assert.equal(wire.status,200);assert.equal(wire.headers.get("X-HH-Progress-Packed"),"1");
 assert.equal(wire.headers.get("X-HH-Progress-Tag"),null);
 const wireBody=await wire.text();assert.ok(wireBody.length<largeJson.length/10);
 assert.deepEqual(JSON.parse(wireBody),{owner,revision:7,packed:JSON.parse(compressed),receipts});
 assert.equal((await call("GET",null,{headers:{...packedProtocol,cookie:""}})).status,401);
 assert.equal((await call("GET",null,{headers:packedProtocol,env:{...env,HH_IMPORTED_REVISION:"8"}})).status,503);
 // A malformed storage envelope is rejected at the D1 shape gate. A gzip
 // with structurally valid but damaged compressed bytes stays opaque and
 // must be rejected by the browser, never installed as a data object.
 await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(JSON.stringify(["hanzi-gzip-json-v1",12000001,"AAAA"]),owner).run();
 assert.equal((await call("GET",null,{headers:packedProtocol})).status,503);
 await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(JSON.stringify(["hanzi-gzip-json-v1",10,"AAAA"]),owner).run();
 assert.equal((await call("GET",null,{headers:packedProtocol})).headers.get("X-HH-Progress-Packed"),"1");
 await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(pretty,owner).run();
 const rawV2=await call("GET",null,{headers:{...packedProtocol,"X-HH-Progress-Tag":largeTag}});
 assert.deepEqual(await rawV2.json(),{owner,revision:7,data,receipts});assert.equal(rawV2.headers.get("X-HH-Progress-Tag"),null);
}finally{globalThis.DecompressionStream=nativeInflate;}
// A changed gzip envelope or broken raw row cannot reuse a verified tag.
await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(JSON.stringify(["hanzi-gzip-json-v1",10,"bad"]),owner).run();
assert.equal((await call("GET",null,{headers:{...protocol,"X-HH-Progress-Tag":largeTag}})).status,500);
await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind("broken-json",owner).run();
assert.equal((await call()).status,500);
await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(JSON.stringify(data),owner).run();
const body={owner,revision:7,epoch:"old-epoch",device:"12345678-1234-1234-1234-123456789abc",mutation:"m1",data:{"hanzi-garden-v1":{好:{tier:4}},"hanzi-match-hsk-v1":data["hanzi-match-hsk-v1"],future:{changed:true}}};
const gatedWrite=await call("POST",body);assert.equal(gatedWrite.status,503);assert.equal(gatedWrite.headers.get('X-HH-Progress-Error'),'progress-gated');
const writable={...env,HH_PROGRESS_WRITE_STAGING:"1"};
for(const [v,code] of [[{...body,owner:"other"},400],[{...body,revision:6},409],[{...body,epoch:"other"},409],[{...body,data:{}},400],[{...body,data:{"hanzi-garden-v1":{}}},400]])assert.equal((await call("POST",v,{env:writable})).status,code);
assert.equal((await call("POST",body,{env:writable,headers:{origin:"https://evil.invalid"}})).status,403);
assert.equal((await call("DELETE",null,{env:writable})).status,405);
const ack=await call("POST",body,{env:writable,headers:protocol});assert.equal(ack.status,200);
const ackTag=ack.headers.get("X-HH-Progress-Tag");assert.match(ackTag,/^[a-f0-9]{64}$/);
const ackRead=await call("GET",null,{headers:{...protocol,"X-HH-Progress-Tag":ackTag}});assert.equal(ackRead.status,200);
assert.deepEqual(await ackRead.json(),{unchanged:true,owner,revision:8,receipts:{reset:"old-epoch",[body.device]:"m1"}});
const saved=await (await call()).json();
assert.equal(saved.revision,8);assert.equal(saved.data["hanzi-garden-v1"].好.tier,4);assert.deepEqual(saved.data.future,data.future);assert.equal(saved.receipts.reset,"old-epoch");assert.equal(saved.receipts[body.device],"m1");
assert.equal((await call("POST",body,{env:writable})).status,409);
// Portable import creates a distinct account even when a legacy row exists.
const portable={...closed,HH_PORTABLE_PROGRESS:"1"};
const validData={"hanzi-garden-v1":{"好":{h:"好",p:"hǎo",m:"tốt",tier:1,upgradeTimes:[{tier:1,at:123}],seen:4,wrong:0}}};
const archive={format:"hem-hanzi-progress",version:1,data:validData};
const requestImport=(body=archive,headers={},config=portable)=>standaloneProgress(new Request(origin+"/api/progress/import",{method:"POST",headers:{cookie,origin,"content-type":"application/json",...headers},body:JSON.stringify(body)}),config);
// Portable HTML must not load the save row, even when a large saved
// history would otherwise require decompression on every Recall reload.
let shellSaveReads=0;
const shellDb={prepare(sql){
 if(sql.includes("player_saves")){shellSaveReads++;throw Error("unexpected shell progress read")}
 return db.prepare(sql);
}};
for(const path of ["/","/index.html"])assert.equal(await standaloneEntry(new Request(origin+path,{headers:{cookie}}),{...portable,HH_AUTH_DB:shellDb}),null);
assert.equal(shellSaveReads,0);
assert.equal(await standaloneEntry(new Request(origin+"/",{headers:{cookie}}),portable),null);
const login=await standaloneEntry(new Request(origin+"/"),portable);
assert.match(await login.text(),/class="google-login"/);
const fresh=await (await call("GET",null,{env:portable})).json();
assert.equal(fresh.revision,0);assert.deepEqual(fresh.data,{});
assert.equal((await db.prepare("SELECT count(*) AS n FROM player_saves").first()).n,1);
assert.equal((await requestImport(archive,{cookie:""})).status,401);
assert.equal((await requestImport(archive,{origin:"https://evil.invalid"})).status,403);
assert.equal((await requestImport(archive,{},closed)).status,503);
assert.equal((await requestImport(archive,{}, {...portable,HH_PROGRESS_STAGING:"1"})).status,503);
assert.equal((await requestImport({...archive,owner:"legacy1"})).status,400);
assert.equal((await requestImport({...archive,data:{"hanzi-garden-v1":{"好":{h:"<img>",p:"hǎo",m:"tốt"}}}})).status,400);
assert.equal((await db.prepare("SELECT count(*) AS n FROM player_saves").first()).n,1);
const results=await Promise.all([requestImport(),requestImport()]);
assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);
const imported=await (await call("GET",null,{env:portable})).json();
assert.match(imported.owner,/^google-portable-v1:[a-f0-9]{64}$/);
assert.equal(imported.revision,1);assert.deepEqual(imported.data,validData);
assert.equal(await standaloneEntry(new Request(origin+"/",{headers:{cookie}}),portable),null);
assert.equal((await requestImport()).status,409);
const update={owner:imported.owner,revision:1,epoch:imported.receipts.reset,device:body.device,mutation:"portable-1",data:{"hanzi-garden-v1":{"好":{...validData["hanzi-garden-v1"]["好"],seen:5}}}};
assert.equal((await call("POST",{...update,owner},{env:portable})).status,400);
assert.equal((await call("POST",{...update,epoch:"wrong"},{env:portable})).status,409);
// Invalid writes report fixed categories without exposing saved values or
// weakening the portable import schema. Rejected writes leave revision intact.
for(const [bad,reason] of [
 [{...update,device:'bad-device'},'REQUEST-ENVELOPE'],
 [{...update,data:{}},'SAVE-PARTITIONS'],
 [{...update,data:{...update.data,'hanzi-match-navigation-v1':{version:1,coverage:{},sessions:{bad:{id:'bad'}},unlocked:1}}},'PORTABLE-SESSION'],
 [{...update,data:{'hanzi-garden-v1':{'好':{h:'<img>',p:'hǎo',m:'tốt'}}}},'PORTABLE-VALUE'],
 [{...update,data:{'hanzi-garden-v1':{'好':{h:'好',p:'hǎo',m:'tốt',tier:9}}}},'PORTABLE-CARD']
]){
 const res=await call('POST',bad,{env:portable});assert.equal(res.status,400);
 assert.equal(res.headers.get('X-HH-Progress-Error'),reason);
 assert.deepEqual(await res.json(),{});
 assert.equal((await (await call('GET',null,{env:portable})).json()).revision,1);
}
const event=[123,'round-1',3,'assembly'];
update.data["hanzi-garden-v1"]["好"].memorySrs={assembly:{base:null,events:[],observations:{[JSON.stringify(event)]:event}}};
const invalid=structuredClone(update);invalid.data["hanzi-garden-v1"]["好"].memorySrs.assembly.observations[JSON.stringify([123,'forged-round',3,'assembly'])]=event;
const rejection=await call("POST",invalid,{env:portable});assert.equal(rejection.status,400);assert.equal(rejection.headers.get('X-HH-Progress-Error'),'PORTABLE-VALUE');
assert.equal((await call("POST",update,{env:portable})).status,200);
assert.deepEqual((await (await call("GET",null,{env:portable})).json()).data["hanzi-garden-v1"]["好"].memorySrs.assembly.observations,{[JSON.stringify(event)]:event});
assert.equal((await call("POST",update,{env:portable})).status,409);
assert.equal((await (await call("GET",null,{env:portable})).json()).data["hanzi-garden-v1"]["好"].seen,5);
assert.deepEqual(await (await call()).json(),saved);
const otherSid="b".repeat(43),otherSubject="subject2";
await issueSession(db,otherSid,otherSubject,clientId,exp);
const otherCookie=await signed(otherSubject,otherSid);
const empty=await (await call("GET",null,{env:portable,headers:{cookie:otherCookie}})).json();
assert.equal(empty.revision,0);assert.deepEqual(empty.data,{});
const settings={"hanzi-garden-progress-v2":{current:0,completed:{},routeVersion:3,sound:false,audioPreferences:{musicEnabled:false,music:0.4,effects:0,speech:0.8}}};
const initial={owner:empty.owner,revision:0,epoch:"",device:body.device,mutation:"first-settings",data:settings};
const first=await Promise.all([call("POST",initial,{env:portable,headers:{cookie:otherCookie}}),call("POST",initial,{env:portable,headers:{cookie:otherCookie}})]);
assert.deepEqual(first.map(r=>r.status).sort(),[200,409]);
const staged=await (await call("GET",null,{env:portable,headers:{cookie:otherCookie}})).json();
assert.deepEqual(staged.data,settings);
const importBody={...initial,revision:1,mutation:"manual-import",portableImport:true,data:{...settings,...validData}};
assert.equal((await call("POST",importBody,{env:portable,headers:{cookie:otherCookie}})).status,200);
assert.equal((await call("POST",{...importBody,revision:2},{env:portable,headers:{cookie:otherCookie}})).status,409);
assert.equal((await requestImport(archive,{cookie:otherCookie})).status,409);
const other=await (await call("GET",null,{env:portable,headers:{cookie:otherCookie}})).json();
assert.notEqual(other.owner,imported.owner);
const foreignTag=await call("GET",null,{env:portable,headers:{cookie:otherCookie,...known}});assert.equal(foreignTag.status,200);assert.notEqual(foreignTag.headers.get("X-HH-Progress-Tag"),tag);assert.equal((await foreignTag.json()).owner,other.owner);assert.deepEqual(other.data,{...settings,...validData});assert.ok(other.receipts.reset);
assert.equal((await call("POST",update,{env:portable,headers:{cookie:otherCookie}})).status,400);
// Isolated portable account with a long history. Actual D1 JSON mutations,
// no storage fixture or production changes outside this disposable database.
{
 const h={cookie:otherCookie,...packedProtocol,"X-HH-Progress-Delta":"1"};
 const navKey="hanzi-match-navigation-v1",bookKey="hanzi-garden-v1";
 const session=id=>({id,context:{},activities:[{key:"words",pool:[]}],boards:{},completed:[],index:0,page:0});
 const history=Object.fromEntries(Array.from({length:700},(_,i)=>['s'+i,{...session('s'+i),note:'字'.repeat(400)}]));
 const initialData={...other.data,[navKey]:{version:1,coverage:{},unlocked:1,sessions:history,old:true}};
 const original=JSON.stringify(initialData);
 assert(Buffer.byteLength(original)>900000);
 await db.prepare("UPDATE player_saves SET payload=? WHERE owner=?").bind(original,other.owner).run();
 const get=async()=>await call('GET',null,{env:portable,headers:h});
 assert.equal((await get()).headers.get("X-HH-Progress-Delta"),'1');
 const delta={[bookKey]:{'书.本':{h:'书',p:'shū',m:'sách',seen:1}},[navKey]:{version:1,coverage:{a:1},sessions:{s1:{...session('s1'),note:null},s700:session('s700')},unlocked:2}};
 const request={owner:other.owner,revision:other.revision,epoch:other.receipts.reset,mutation:'delta-id',device:body.device,delta};
 const expected={...initialData,[bookKey]:{...initialData[bookKey],...delta[bookKey]},[navKey]:{...delta[navKey],sessions:{...history,...delta[navKey].sessions}}};
 const source=readFileSync("public/cloud-save.js","utf8");
 const makeDelta=Function("saveKeys","transferObject",source.slice(source.indexOf("function preservesOrder("),source.indexOf("function progressWriteRequest("))+";return progressDelta")(
   [bookKey,"hanzi-garden-progress-v2","hanzi-match-hsk-v1",navKey],v=>v!==null&&typeof v==="object"&&!Array.isArray(v));
 request.delta=makeDelta(initialData,expected);
 assert.deepEqual(request.delta,delta);
 assert.equal(makeDelta(expected,initialData),null);
 assert.equal(makeDelta({[bookKey]:{a:{},b:{}}},{[bookKey]:{b:{},a:{}}}),null);
 console.log("Synthetic history bytes / delta request bytes",Buffer.byteLength(original),Buffer.byteLength(JSON.stringify(request)));
 assert(Buffer.byteLength(JSON.stringify(request))<1500);
 const send=(input,headers=h)=>call('POST',input,{env:portable,headers});
 assert.equal((await send(request,{...h,cookie:''})).status,401);
 assert.equal((await send({...request,owner:owner})).status,400);
 assert.equal((await send({...request,epoch:'wrong'})).status,409);
 assert.equal((await send({...request,delta:{[bookKey]:{bad:{h:'<img>',p:'p',m:'m'}}}})).status,400);
 assert.equal((await send({...request,delta:{[navKey]:{...delta[navKey],sessions:{bad:{id:'bad'}}}}})).status,400);
 const pair=await Promise.all([send(request),send(request)]);
 assert.deepEqual(pair.map(x=>x.status).sort(),[200,409]);
 const verified=await (await get()).json();
 assert.equal(verified.revision,other.revision+1);assert.equal(verified.receipts[body.device],'delta-id');
 assert.ok(JSON.stringify(verified.data)===JSON.stringify(expected),'exact journal order and unchanged history');
 const big={...request,revision:verified.revision,delta:{[bookKey]:{big:{h:'大',p:'dà',m:'a'.repeat(1100000)}}}};
 assert.equal((await send(big)).status,200);
 const packed=await get();
 assert.equal(packed.headers.get("X-HH-Progress-Delta"),'1');
 assert.equal(packed.headers.get("X-HH-Progress-Packed"),'1');
 const patch={...request,revision:verified.revision+1,mutation:'packed-update',delta:{[bookKey]:{'书.本':{...delta[bookKey]['书.本'],seen:2}}}};
 assert.equal((await send(patch)).status,200);
 assert.equal((await send(patch)).status,409);
 const after=await (await call('GET',null,{env:portable,headers:{cookie:otherCookie}})).json();
 assert.equal(after.revision,verified.revision+2);
 assert.equal(after.data[bookKey].big.m.length,1100000);
 assert.equal(after.data[bookKey]['书.本'].seen,2);
 assert.equal(Object.keys(after.data[navKey].sessions).length,701);
 // New clients must never fall back to full-history inflate/validation.
 const preparedHeader='X-HH-Progress-Prepared';
 assert.equal((await get()).headers.get(preparedHeader),'1');
 const newerDelta={...patch,revision:after.revision,mutation:'newer-delta'};
 const declined=await send(newerDelta,{...h,[preparedHeader]:'1'});
 assert.equal(declined.status,422);assert.equal(declined.headers.get('X-HH-Progress-Error'),'prepared-required');
 const stage=(name,input,headers={})=>call('POST',input,{env:portable,headers:{cookie:otherCookie,[preparedHeader]:name,...headers}});
 const id={owner:other.owner,revision:after.revision,epoch:after.receipts.reset,device:body.device,mutation:'prepared-write'};
 const data=structuredClone(after.data);
 // Delete an entry and reorder top-level/nav keys; the old delta cannot
 // express this. Include a realistically large indivisible session.
 delete data[bookKey].big;
 delete data[navKey].sessions.s0;
 data[navKey].sessions.long={...session('long'),note:'字'.repeat(75000)};
 data[navKey]={sessions:data[navKey].sessions,...Object.fromEntries(Object.entries(data[navKey]).filter(([k])=>k!=='sessions'))};
 const ordered=Object.fromEntries(Object.entries(data).reverse());
 const base=(await (await stage('begin',id)).json()).proof;
 assert.equal(base.value.revision,after.revision);
 const parts=[];
 const fragment=async(kind,data)=>{
   const response=await stage('fragment',{owner:id.owner,epoch:id.epoch,kind,data});
   assert.equal(response.status,200);
   return (await response.json()).proof;
 };
 for(const [kind,value] of Object.entries(ordered)){
   const proofs=[];
   if(kind===bookKey||kind===navKey){
     if(kind===navKey)proofs.push(await fragment(kind,{...value,sessions:{}}));
     const entries=Object.entries(kind===bookKey?value:value.sessions);
     for(let i=0;i<entries.length;i+=40){
       const part=Object.fromEntries(entries.slice(i,i+40));
       proofs.push(await fragment(kind===navKey?'sessions':kind,part));
     }
   }else proofs.push(await fragment(kind,value));
   parts.push({kind,proofs});
 }
 const requestPrepared={...id,base,parts};
 const pristine=await (await get()).json();assert.equal(pristine.revision,id.revision);
 const forged=structuredClone(requestPrepared);forged.parts[0].proofs[0].value.segments[0].deflate='AA==';
 assert.equal((await stage('commit',forged)).status,400);
 const duplicated=structuredClone(requestPrepared);
 const navPart=duplicated.parts.find(p=>p.kind===navKey);
 navPart.proofs.push(navPart.proofs[1]);
 assert.equal((await stage('commit',duplicated)).status,400);
 const omitted={...requestPrepared,parts:parts.filter(p=>p.kind!==navKey)};
 assert.equal((await stage('commit',omitted)).status,400);
 assert.equal((await stage('commit',requestPrepared,{cookie:''})).status,401);
 assert.equal((await stage('fragment',{owner:id.owner,epoch:id.epoch,kind:bookKey,data:{bad:{h:'<img>',m:'m',p:'p'}}})).status,400);
 const winners=await Promise.all([stage('commit',requestPrepared),stage('commit',requestPrepared)]);
 assert.deepEqual(winners.map(r=>r.status).sort(),[200,409]);
 const saved=await (await get()).json();
 assert.equal(saved.revision,id.revision+1);assert.equal(saved.receipts[body.device],id.mutation);
 assert.ok(JSON.stringify((await (await call('GET',null,{env:portable,headers:{cookie:otherCookie}})).json()).data)===JSON.stringify(ordered),'legacy client reads exact prepared gzip JSON');
 assert.equal((await stage('commit',requestPrepared)).status,409);
 // Signed fragments may be reused across revisions, never across epochs.
 const id2={...id,revision:id.revision+1,mutation:'prepared-reuse'};
 const base2=(await (await stage('begin',id2)).json()).proof;
 assert.equal(base2.value.mask,base.value.mask);
 assert.equal((await stage('commit',{...id2,base:base2,parts})).status,200);
 assert.equal((await stage('begin',{...id2,revision:id2.revision+1,portableImport:true})).status,409);
 console.log('Prepared snapshot: legacy packed base, bounded fragments, exact order, delete/reorder, signed proof tamper, duplicate/missing partitions, CAS/replay, revocation, backwards-compatible gzip PASS');

}
// Fresh and existing empty accounts both use the prepared import path.
for(const initialRevision of [0,1]){
 const sub='prepared-fresh-'+initialRevision,token=String(initialRevision+2).repeat(43);
 await issueSession(db,token,sub,clientId,exp);
 const authCookie=await signed(sub,token),headers={cookie:authCookie};
 const fresh=await (await call('GET',null,{env:portable,headers})).json();
 assert.equal(fresh.revision,0);
 if(initialRevision)assert.equal((await call('POST',{owner:fresh.owner,epoch:'',revision:0,device:body.device,mutation:'settings-only',data:settings},{env:portable,headers})).status,200);
 const id={owner:fresh.owner,epoch:'',revision:initialRevision,device:body.device,mutation:'prepared-import',portableImport:true};
 const stage=(name,input)=>call('POST',input,{env:portable,headers:{...headers,'X-HH-Progress-Prepared':name}});
 const begin=await stage('begin',id);assert.equal(begin.status,200);const base=(await begin.json()).proof;
 const data={...settings,...validData},parts=[];
 for(const [kind,value] of Object.entries(data)){
   const response=await stage('fragment',{owner:id.owner,epoch:id.epoch,kind,data:value});
   assert.equal(response.status,200);parts.push({kind,proofs:[(await response.json()).proof]});
 }
 assert.equal((await stage('commit',{...id,base,parts})).status,200);
 const after=await (await call('GET',null,{env:portable,headers})).json();
 assert.equal(after.revision,initialRevision+1);assert.equal(after.receipts[id.device],id.mutation);assert.ok(after.receipts.reset);
 assert.deepEqual(after.data,data);
 assert.equal((await stage('begin',{...id,revision:after.revision,epoch:after.receipts.reset})).status,409);
}
// Deep split protocol: use the production browser planner, not a handwritten
// happy-path fixture. Exercise a single session > 1 MB, one huge board,
// large nav/card/preferences/lesson partitions, exact ordering and bad chunks.
{
 const sub='deep-split',token='z'.repeat(43);
 await issueSession(db,token,sub,clientId,exp);
 const headers={cookie:await signed(sub,token)};
 const fresh=await (await call('GET',null,{env:portable,headers})).json();
 const id={owner:fresh.owner,epoch:'',revision:0,device:body.device,mutation:'deep-split'};
 const stage=(name,input)=>call('POST',input,{env:portable,headers:{...headers,'X-HH-Progress-Prepared':name}});
 const begin=await stage('begin',id);assert.equal(begin.status,200);
 const base=(await begin.json()).proof;assert.equal(base.value.split,1);
 const [book,settingsKey,lessonKey,nav]=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
 const src=readFileSync('public/cloud-save.js','utf8');
 const plan=Function('saveKeys','transferObject',src.slice(src.indexOf('function preparedSplitPlan('),src.indexOf('async function sendPreparedProgress('))+';return preparedSplitPlan')([book,settingsKey,lessonKey,nav],v=>v!==null&&typeof v==='object'&&!Array.isArray(v));
 const entries=Object.fromEntries(Array.from({length:220},(_,i)=>['entry'+i,{note:'字'.repeat(400)}]));
 const board={tiles:Array.from({length:700},(_,i)=>({id:i,note:'字'.repeat(400)})),selected:[],roundHits:[],roundHinted:[],activeWords:[],assemblyWords:[],assemblyPieces:[],assemblySlots:[]};
 const big={id:'large',context:{},activities:[{key:'words',pool:Array.from({length:200},(_,i)=>({id:i,note:'字'.repeat(450)}))}],boards:{first:board},completed:[1],index:0,page:0,note:'🙂'.repeat(70000)};
 const data={[book]:{x:{h:'一',p:'yī',m:'một',memorySrs:{history:entries}}},[settingsKey]:{completed:entries},[lessonKey]:{done:{lesson:entries}},[nav]:{coverage:entries,version:1,sessions:{large:big},unlocked:1,lastSession:'large'}};
 assert(Buffer.byteLength(JSON.stringify(big))>1000000);
 async function sign(part){
   const response=await stage('fragment',{owner:id.owner,epoch:id.epoch,...part});
   assert.equal(response.status,200,part.kind+' '+response.headers.get('X-HH-Progress-Error'));
   return (await response.json()).proof;
 }
 async function signedPlan(kind,data){
   const tasks=plan({kind,data});assert.ok(tasks,kind);assert(tasks.every(t=>Buffer.byteLength(JSON.stringify(t))<384000));
   const proofs=[];for(const task of tasks)proofs.push(await sign(task));return proofs;
 }
 const parts=[];
 for(const [kind,value] of Object.entries(data)){
   const proofs=await signedPlan(kind,kind===nav?{...value,sessions:{}}:value);
   if(kind===nav)proofs.push(...await signedPlan('sessions',value.sessions));
   parts.push({kind,proofs});
 }
 const request={...id,base,parts};
 const missing=structuredClone(request);missing.parts[0].proofs.pop();
 assert.equal((await stage('commit',missing)).status,400);
 const reordered=structuredClone(request),p=reordered.parts[0].proofs;assert(p.length>2);[p[1],p[2]]=[p[2],p[1]];
 assert.equal((await stage('commit',reordered)).status,400);
 const forged=structuredClone(request);forged.parts[0].proofs[1].value.kind='split-base';
 assert.equal((await stage('commit',forged)).status,400);
 // A protected receipt cannot be replaced by a generic signed subtree.
 const forbidden=await stage('fragment',{owner:id.owner,epoch:id.epoch,kind:'split-base',data:{unit:'sessions',id:'large',shell:{...big,boards:{},activities:[{key:'words',pool:[]}],note:'ok',screenReceipt:null},holes:[{path:['screenReceipt'],type:'object',count:1,total:1}]}});
 assert.equal(forbidden.status,400);
 // Individually safe string pieces are not safe when they form a scheme
 // across boundaries (including arbitrary whitespace).
 const textPieces=['java','script'+ ' '.repeat(100),':bad'];
 const hole={path:['note'],type:'string',count:textPieces.length,total:textPieces.join('').length};
 const evil=[await sign({kind:'split-base',data:{unit:book,id:'fake',shell:{h:'一',p:'yī',m:'một',note:null},holes:[hole]}})];
 let offset=0;
 for(const value of textPieces){evil.push(await sign({kind:'split-chunk',data:{unit:book,id:'fake',path:hole.path,type:'string',offset,value}}));offset+=value.length;}
 assert.equal((await stage('commit',{...id,base,parts:[{kind:book,proofs:evil}]})).status,400);
 assert.equal((await (await call('GET',null,{env:portable,headers})).json()).revision,0);
 assert.equal((await stage('commit',request)).status,200);
 const after=await (await call('GET',null,{env:portable,headers})).json();
 assert.equal(after.revision,1);assert.equal(JSON.stringify(after.data),JSON.stringify(data));
 console.log('Deep split: large single session, board, card & all other partitions, exact UTF-8/order, missing/reordered/tampered chunks and cross-boundary unsafe string PASS',Buffer.byteLength(JSON.stringify(data)));
}
await db.prepare("DELETE FROM hh_auth_sessions WHERE token_hash=?").bind(await sessionTokenHash(sid)).run();
assert.equal((await call("GET",null,{env:portable})).status,401);
assert.equal((await requestImport()).status,401);
assert.equal((await call()).status,401);
assert.equal((await call("POST",{...body,revision:8},{env:writable})).status,401);
console.log("Standalone authenticated entry, import gates, legacy CAS sync, unknown fields, reset protection, revocation and spoof rejection PASS.");
}finally{await mf.dispose()}
