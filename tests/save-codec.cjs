// Real local Worker/D1 runtime, synthetic owner only. No live DB or credentials.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const {Miniflare}=require('miniflare');
const {gzipSync}=require('node:zlib');
const {randomBytes}=require('node:crypto');
const codecFile='app/api/progress/save-codec.ts';
const routeFile='app/api/progress/route.ts';
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
// The concatenated Worker fixture exposes only the default fetch handler.
// Named exports of application modules are not Worker entrypoints.
const inline=s=>compile(s).replace(/^export \{\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const codec=inline(fs.readFileSync(codecFile,'utf8'));
const routeSource=fs.readFileSync(routeFile,'utf8');
const route=inline(routeSource.replace(/^import[^\n]*\n/gm,''));
const script=codec+'\n'+route+'\n'+
'let env; async function getChatGPTUser(){return {userId:"synthetic-player"}};'+
'export default {async fetch(req,bindings){env=bindings;return ({GET,POST,DELETE})[req.method](req)}};';
const URL='http://localhost/api/progress';
const device='12345678-1234-1234-1234-123456789abc';
const owner='synthetic-player';
const bytes=s=>Buffer.byteLength(s,'utf8');
const limit=1900000;
(async()=>{
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'synthetic-codec-qa'}});
 try{
  const db=await mf.getD1Database('DB');
  await db.exec('CREATE TABLE player_saves (owner TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL, mutation TEXT NOT NULL);');
  const get=()=>mf.dispatchFetch(URL);
  const post=(revision,data,mutation='test',epoch='')=>mf.dispatchFetch(URL,{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({owner,device,revision,data,mutation,epoch})});
  const row=()=>db.prepare('SELECT * FROM player_saves WHERE owner=?').bind(owner).first();
  let response=await get();
  assert.deepEqual((await response.json()).data,{});
  // Existing raw JSON (including unfamiliar fields) still reads exactly.
  const small={'hanzi-garden-v1':{'好':{h:'好',tier:3,nextReviewAt:1800000000000}},futureField:{text:'Tiếng Việt 中文 😀'}};
  await db.prepare('INSERT INTO player_saves VALUES (?,?,?,?)').bind(owner,1,JSON.stringify(small),'{}').run();
  assert.deepEqual((await (await get()).json()).data,small);
  response=await post(1,small,'small');
  assert.equal(response.status,200);
  assert.equal((await row()).payload,JSON.stringify(small));
  // A large save with genuine four-key structure; server handles encoding,
  // while any old frontend still sees a regular JSON save object.
  const large=require('./memory-srs.cjs').fullSaveFixture;
  assert(large&&large['hanzi-match-navigation-v1']);
  assert(bytes(JSON.stringify(large))>limit);
  response=await post(2,large,'large');
  assert.equal(response.status,200);
  const compressed=await row();
  assert.equal(compressed.revision,3);
  assert(bytes(compressed.payload)<=limit);
  assert.equal(JSON.parse(compressed.payload)[0],'hanzi-gzip-json-v1');
  const cloud=await (await get()).json();
  assert.equal(cloud.revision,3);
  assert.equal(cloud.receipts[device],'large');
  assert.deepEqual(cloud.data,large);
  console.log('Local Worker/D1 codec',JSON.stringify({rawBytes:bytes(JSON.stringify(large)),storedBytes:bytes(compressed.payload)}));
  // Stale writes still use the original compare-and-swap revision.
  response=await post(2,small,'stale');
  assert.equal(response.status,409);
  assert.deepEqual(await row(),compressed);
  // Reject oversized decoded data and incompressible data without mutation.
  response=await post(3,{text:'x'.repeat(12000001)},'oversized');
  assert.equal(response.status,413);
  response=await post(3,{text:randomBytes(2100000).toString('base64')},'entropy');
  assert.equal(response.status,413);
  assert.deepEqual(await row(),compressed);
  // Unknown, corrupted or inflated envelopes cannot masquerade as empty
  // progress; return 500 and leave the stored bytes alone.
  for(const payload of [
   JSON.stringify(['unknown',10,'']),
   JSON.stringify(['hanzi-gzip-json-v1',13,'not valid base64!']),
   JSON.stringify(['hanzi-gzip-json-v1',1,gzipSync('{"large":"'+('x'.repeat(20000))+'"}').toString('base64')]),
   JSON.stringify(['hanzi-gzip-json-v1',12000001,''])
  ]){
   await db.prepare('UPDATE player_saves SET payload=? WHERE owner=?').bind(payload,owner).run();
   assert.equal((await get()).status,500);
   assert.equal((await row()).payload,payload);
  }
  await db.prepare('UPDATE player_saves SET payload=? WHERE owner=?').bind(compressed.payload,owner).run();
  // Smaller future saves can naturally return to the raw format.
  assert.equal((await post(3,small,'raw-again')).status,200);
  assert.equal((await row()).payload,JSON.stringify(small));
  // Existing reset semantics retained; stale epoch cannot restore data.
  response=await mf.dispatchFetch(URL,{method:'DELETE',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({owner})});
  assert.equal(response.status,200);
  const {epoch}=await response.json();
  assert.deepEqual((await (await get()).json()).data,{});
  assert.equal((await post(5,small,'wrong-epoch')).status,409);
  assert.equal((await post(5,small,'new-epoch',epoch)).status,200);
  console.log('Progress codec: legacy reads, large write/restore, CAS, receipts, corruption, caps, raw fallback and reset PASS in local Worker/D1.');
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
