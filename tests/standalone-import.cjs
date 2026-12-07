const assert=require("node:assert/strict"),fs=require("node:fs"),ts=require("typescript");
const {Miniflare}=require("miniflare");
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{\};\s*$/gm,"").replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,"");
const codec=compile(fs.readFileSync("app/api/progress/save-codec.ts","utf8"));
const source=compile(fs.readFileSync("worker/standalone-import.mjs","utf8").replace(/^import \{ encodeSavePayload, decodeSavePayload \}.*$/m,""));
const script=codec+"\n"+source+"\n"+'export default {async fetch(req,env){try{const {source,verified}=await req.json();return Response.json(await importLegacyBackup(env.DB,source,verified))}catch{return new Response(null,{status:409})}}}';
(async()=>{
const mf=new Miniflare({modules:true,script,compatibilityDate:"2026-05-15",compatibilityFlags:["nodejs_compat"],d1Databases:{DB:"synthetic-import"}});
try{
const db=await mf.getD1Database("DB");
for(const sql of fs.readFileSync("db/standalone/0001-staging.sql","utf8").replace(/^--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
const verified={mode:"isolated-staging",owner:"synthetic",revision:7};
const source={owner:"synthetic",revision:7,data:{"hanzi-garden-v1":{"好":{tier:3,nextReviewAt:1800000000000}},"hanzi-garden-progress-v2":{completed:[1,2]},"hanzi-match-hsk-v1":{savedBoard:["水","木"]},"hanzi-match-navigation-v1":{route:"learn"},future:{text:"中文😀 Tiếng Việt",list:[1,null,false]}},receipts:{reset:"old-epoch","device-x":"receipt"}};
const send=(s=source,v=verified)=>mf.dispatchFetch("http://localhost/import",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({source:s,verified:v})});
const row=()=>db.prepare("SELECT * FROM player_saves WHERE owner=?").bind(verified.owner).first();
for(const [s,v] of [[source,{...verified,mode:"production"}],[source,{...verified,owner:"different"}],[source,{...verified,revision:8}],[{...source,data:{}},verified],[{...source,receipts:{reset:4}},verified]])assert.equal((await send(s,v)).status,409);
assert.equal(await row(),null);
assert.deepEqual(await (await send()).json(),{status:"imported",revision:7});
const saved=await row();assert.deepEqual(JSON.parse(saved.payload),source.data);assert.deepEqual(JSON.parse(saved.mutation),source.receipts);
assert.deepEqual(await (await send()).json(),{status:"already-present",revision:7});
assert.equal((await send({...source,data:{...source.data,future:{changed:true}}})).status,409);
assert.deepEqual(await row(),saved);
await db.prepare("UPDATE player_saves SET revision=8 WHERE owner=?").bind(verified.owner).run();
assert.equal((await send()).status,409);
assert.equal((await row()).revision,8);
const large={...source,owner:"large",data:{...source.data,future:{text:"汉字".repeat(400000)}}};
const lv={...verified,owner:"large"};
assert.deepEqual(await (await send(large,lv)).json(),{status:"imported",revision:7});
const largeRow=await db.prepare("SELECT * FROM player_saves WHERE owner=?").bind("large").first();
assert.equal(JSON.parse(largeRow.payload)[0],"hanzi-gzip-json-v1");
assert.deepEqual(await (await send(large,lv)).json(),{status:"already-present",revision:7});
console.log("Local D1 backup restore, unknown fields, compressed saves, owner/revision/epoch, exact retry and no overwrite PASS.");
}finally{await mf.dispose()}
})().catch(e=>{console.error(e);process.exitCode=1});
