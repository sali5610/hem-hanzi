const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const {Miniflare}=require('miniflare');
const read=p=>fs.readFileSync(p,'utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const inline=p=>compile(read(p).replace(/^import[^\n]*\n/gm,''));
const script=[
 inline('public/storage-identity-hsk1.mjs'),inline('public/storage-model-v2.mjs'),inline('public/storage-legacy-catalog.mjs'),inline('public/storage-legacy-registry.mjs'),
 compile(read('app/api/progress/save-codec.ts').replace(/\bencoder\b/g,'codecEncoder')),inline('app/api/progress/v2/repository.ts'),inline('app/api/progress/v2/migration.ts'),inline('app/api/progress/route.ts'),
 `let env,testOwner;async function getChatGPTUser(){return testOwner?{userId:testOwner}:null;}
 export default {async fetch(req,bindings){
 env=bindings;testOwner=req.headers.get('x-test-owner');const p=new URL(req.url).pathname;
 if(p==='/legacy')return ({GET,POST,DELETE})[req.method](req);
 try{
 const {owner,generation,data}=await req.json();
 if(p==='/encode')return Response.json(await encodeSavePayload(data));
 if(p==='/budget')return Response.json(await inspectMigrationBudget(env.DB,owner,data));
 if(p==='/begin')return Response.json(await beginMigration(env.DB,owner,generation));
 if(p==='/step')return Response.json(await advanceMigration(env.DB,owner,generation,3));
 if(p==='/activate'){await activateVerifiedMigration(env.DB,owner,generation);return Response.json(true);}
 if(p==='/abandon'){await abandonMigration(env.DB,owner,generation);return Response.json(true);}
 if(p==='/restore'){
 const m=await migrationStatus(env.DB,owner,generation),rows=(await env.DB.prepare('SELECT record_id FROM hh_v2_records WHERE owner=? AND generation=?').bind(owner,generation).all()).results;
 const records=[];for(const r of rows)records.push((await storedRecord(env.DB,owner,generation,r.record_id)).value);
 return Response.json(recordsToLegacy({version:2,accountMetadata:{revision:m.source_revision,resetEpoch:m.source_epoch,receipts:JSON.parse(m.source_receipts_json)},records}));
 }
 if(p==='/interrupted-write'){const s=await sourceSnapshot(env.DB,owner);await writeStagedRecord(env.DB,owner,generation,s.bundle.records[0]);return Response.json(true);}
 return Response.json({},404);
 }catch(e){return Response.json({error:String(e)},{status:409});}
 }};`
].join('\n');
(async()=>{
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'local-migration-v2'}});
 try{
 const db=await mf.getD1Database('DB');
 await db.prepare('CREATE TABLE player_saves(owner TEXT PRIMARY KEY,revision INTEGER NOT NULL,payload TEXT NOT NULL,mutation TEXT NOT NULL)').run();
 for(const file of ['0001-additive.sql','0002-migration.sql'])for(const s of read('db/storage-v2/'+file).replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(s).run();
 for(const s of read('db/storage-v2/0002-legacy-fence.sql').replace(/^--.*$/gm,'').trim().split(/\n(?=CREATE TRIGGER)/))await db.prepare(s.trim()).run();
 const request=(p,body,method='POST',user)=>mf.dispatchFetch('http://localhost/'+p,{method,headers:{origin:'http://localhost','content-type':'application/json',...(user?{'x-test-owner':user}:{})},...(method==='GET'?{}:{body:JSON.stringify(body)})});
 const call=(p,owner,generation,data)=>request(p,{owner,generation,data});
 const ok=async(p,owner,generation,data)=>{const r=await call(p,owner,generation,data);assert.equal(r.status,200,await r.clone().text());return r.json();};
 const row=owner=>db.prepare('SELECT * FROM player_saves WHERE owner=?').bind(owner).first();
 const receipts={reset:'epoch-1','12345678-1234-1234-1234-123456789abc':'m1',future:{x:1}};
 const save={'hanzi-garden-v1':{'水':{h:'水',tier:3,nextReviewAt:111,memorySrs:{face:{base:null,events:[[1,'a',3,'self-rating'],[1,'a',3,'self-rating']]}}},'水-12':{h:'水',tier:1,nextReviewAt:222},'part-儿':{h:'儿',tier:2}},'hanzi-match-navigation-v1':{sessions:{s:{pendingGrade:'水',boards:{'0:0':{tiles:['水'],future:{x:1}}}}}},future:{empty:[],unicode:'中文😀'}};
 const insert=(owner,payload)=>db.prepare('INSERT INTO player_saves VALUES(?,?,?,?)').bind(owner,7,payload,JSON.stringify(receipts)).run();
 await insert('raw',JSON.stringify(save));
 const unknown=await ok('budget','raw','g-raw');assert.equal(unknown.status,'blocked');assert.deepEqual(unknown.blockers,['provider-headroom-unverified']);
 const ample={remainingWrites:100000,remainingReads:5000000,remainingStorageBytes:500000000,queryLimit:50,reservedWrites:20000,reservedReads:100000,reservedStorageBytes:50000000};
 const fits=await ok('budget','raw','g-raw',ample);assert.equal(fits.status,'estimate-fits');assert.equal(fits.providerVerified,false);assert(fits.estimate.minimumWrites>=fits.estimate.records);
 const limited=await ok('budget','raw','g-raw',{...ample,remainingWrites:0,remainingReads:0,remainingStorageBytes:0,queryLimit:0});assert.equal(limited.status,'blocked');assert.deepEqual(limited.blockers,['write-budget','read-budget','storage-budget','query-budget']);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_accounts WHERE owner='raw'").first()).n,0,'admission inspection must not write');
 const gzipSave={...save,future:{large:'中文😀'.repeat(220000),empty:[]}};
 const gzip=await ok('encode','unused','unused',gzipSave);assert.equal(JSON.parse(gzip)[0],'hanzi-gzip-json-v1');await insert('gzip',gzip);
 for(const [owner,data] of [['raw',save],['gzip',gzipSave]]){
  const generation='g-'+owner,before=await row(owner);
  const admission=await ok('budget',owner,generation,ample);
  let m=await ok('begin',owner,generation);assert.equal(m.next_index,0);assert.equal(admission.sourceDigest,m.source_digest);assert.equal(admission.estimate.records,m.expected_records);
  assert.equal((await call('activate',owner,generation)).status,409);
  await ok('interrupted-write',owner,generation);assert.equal((await ok('begin',owner,generation)).next_index,0);
  for(let n=0;m.status!=='verified'&&n<100;n++)m=await ok('step',owner,generation);
  assert.equal(m.status,'verified');assert.equal(m.next_index,m.expected_records);assert.equal(m.verified_index,m.expected_records);
  assert.deepEqual(await ok('restore',owner,generation),{save:data,accountMetadata:{revision:7,resetEpoch:'epoch-1',receipts}});
  assert.deepEqual(await row(owner),before);await ok('activate',owner,generation);
  assert.equal((await request('legacy',null,'GET',owner)).status,426);
  assert.equal((await request('legacy',{owner},'DELETE',owner)).status,426);
  assert.equal((await request('legacy',{owner,revision:7,epoch:'epoch-1',device:'12345678-1234-1234-1234-123456789abc',mutation:'old',data:{}},'POST',owner)).status,426);
  await assert.rejects(db.prepare('UPDATE player_saves SET revision=8 WHERE owner=?').bind(owner).run());
  await assert.rejects(db.prepare('DELETE FROM player_saves WHERE owner=?').bind(owner).run());
  await assert.rejects(db.prepare('INSERT OR REPLACE INTO player_saves VALUES(?,?,?,?)').bind(owner,8,'{}','{}').run());
  assert.equal((await call('abandon',owner,generation)).status,409);assert.deepEqual(await row(owner),before);
 }
 await insert('changed',JSON.stringify(save));await ok('begin','changed','g');await ok('step','changed','g');
 await db.prepare("UPDATE player_saves SET revision=revision+1,mutation=? WHERE owner='changed'").bind(JSON.stringify({reset:'new'})).run();
 assert.equal((await call('step','changed','g')).status,409);assert.equal((await call('activate','changed','g')).status,409);
 await ok('abandon','changed','g');assert.equal((await request('legacy',null,'GET','changed')).status,200);
 await insert('corrupt',JSON.stringify(save));await ok('begin','corrupt','g');await ok('interrupted-write','corrupt','g');
 await db.prepare("UPDATE hh_v2_records SET digest=? WHERE owner='corrupt'").bind('0'.repeat(64)).run();
 assert.equal((await call('step','corrupt','g')).status,409);assert.equal((await call('activate','corrupt','g')).status,409);
 assert.equal((await row('corrupt')).revision,7);
 console.log('Storage V2 migration local PASS: JSON/gzip, interrupted commit resume, exact restore/receipts, revision/reset guard, corruption, pre-cutover abandon, active legacy fence');
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
