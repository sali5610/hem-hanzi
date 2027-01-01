const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),vm=require('node:vm'),{performance}=require('node:perf_hooks'),{createHash}=require('node:crypto');
const {Miniflare}=require('miniflare'),FSRS=require('ts-fsrs');
const read=p=>fs.readFileSync(p,'utf8');
const compile=p=>ts.transpileModule(read(p).replace(/^import[^\n]*\n/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const script=[compile('app/api/progress/v2/repository.ts'),compile('app/api/progress/v2/sync/sync-repository.ts'),compile('app/api/progress/v2/sync/route.ts'),`
let env,testOwner;async function getChatGPTUser(){return testOwner?{userId:testOwner}:null;}
export default {async fetch(req,bindings){env=bindings;testOwner=req.headers.get('x-test-owner');
 return ({GET,POST})[req.method](req);
}};`].join('\n');
const inlineDue=p=>ts.transpileModule(read(p).replace(/^import[^\n]*\n/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};?\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const dueWorker=[read('public/fsrs-vendor.js'),inlineDue('public/storage-identity-hsk1.mjs'),inlineDue('public/storage-model-v2.mjs'),inlineDue('public/storage-legacy-catalog.mjs'),inlineDue('public/storage-legacy-registry.mjs'),inlineDue('app/api/progress/v2/repository.ts'),inlineDue('app/api/progress/v2/due-projection.mjs'),inlineDue('app/api/progress/v2/due-index.mjs'),`
export default {async fetch(req,env){const x=await req.json();try{
 const result=x.action==='maintain'?await maintainDueIndex(env.DB,x.owner,{limit:16}):await readMeasuredDue(env.DB,x.owner,{now:x.now,limit:x.limit});
 return Response.json(result??{ok:true});
}catch(e){return Response.json({error:String(e)},{status:409});}}};`].join('\n');

const hash=v=>createHash('sha256').update(v).digest('hex');
const elapsed=t=>Math.round(performance.now()-t);
(async()=>{
 const {makeScaleFixture,curriculumScaleCount}=await import('./storage-scale-fixture.mjs');
 const {LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS}=await import('../public/storage-legacy-catalog.mjs');
 const curriculum=process.argv.includes('--curriculum');
 const {legacyToRecords,recordsToLegacy,buildIdentityRegistry,lessonIdentity}=await import('../public/storage-model-v2.mjs');
 const {legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 const {recordDelta}=await import('../public/storage-rebase-v2.mjs');
 const registry=legacyIdentityRegistry(),count=curriculum?curriculumScaleCount(LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,registry):10000,save=makeScaleFixture({count,matureCards:100,matureReviews:24}),bk='hanzi-garden-v1';
 const raw=JSON.stringify(save),start=performance.now(),bundle=legacyToRecords(save,registry,{});
 const projectionMs=elapsed(start),restoreStart=performance.now();
 assert.equal(JSON.stringify(recordsToLegacy(bundle).save),raw);
 const restoreMs=elapsed(restoreStart),stats={cards:Object.keys(save[bk]).length,records:bundle.records.length,logicalBytes:0,maxRecordBytes:0,chunkedRecords:0,events:0,skillRows:0,dueIndexed:0,projectionMs,restoreMs,rawBytes:Buffer.byteLength(raw)};
 for(const r of bundle.records){const n=Buffer.byteLength(JSON.stringify(r));stats.logicalBytes+=n;stats.maxRecordBytes=Math.max(stats.maxRecordBytes,n);if(n>98304)stats.chunkedRecords++;if(r.kind==='review-event')stats.events++;if(r.kind==='skill'){stats.skillRows++;if(Number.isSafeInteger(r.dueAt))stats.dueIndexed++;}}
 assert.equal(stats.cards,count);assert.equal(stats.records,14*count+7207);assert.equal(stats.skillRows,3*count);assert.equal(stats.events,100*3*24+(count-100)*3);
 assert(stats.maxRecordBytes<12000000);
 // The full current graph exceeds the transport's hard record limit.
 // Report, not suppress, this acceptance blocker.
 stats.snapshotRecordCap=100000;stats.snapshotByteCap=134217728;stats.snapshotFits=stats.records<=stats.snapshotRecordCap&&stats.logicalBytes<=stats.snapshotByteCap;
 if(!curriculum)assert.equal(stats.snapshotFits,false);
 const next=structuredClone(save);next['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched=2;
 const deltaStart=performance.now(),nextBundle=legacyToRecords(next,registry,{}),delta=recordDelta(bundle.records,nextBundle.records);
 stats.deltaMs=elapsed(deltaStart);assert.equal(delta.puts.length,1);assert.equal(delta.deletes.length,0);
 stats.checkpointMutationBytes=Buffer.byteLength(JSON.stringify(delta));
 // Simulated future levels explicitly reuse reviewed sense identity.
 const cross=buildIdentityRegistry([{senseId:'water-hsk1',h:'水',globalSenseId:'hh:character:water'},{senseId:'water-hsk4',h:'水',globalSenseId:'hh:character:water'},{senseId:'water-other-sense',h:'水',globalSenseId:'hh:character:water-other'}]);
 assert.equal(cross.resolve('water-hsk1'),cross.resolve('water-hsk4'));assert.notEqual(cross.resolve('water-hsk1'),cross.resolve('water-other-sense'));
 assert.notEqual(lessonIdentity('test','edition',1,1),lessonIdentity('test','edition',2,1));
 const ctx={FSRS,console,Date};vm.createContext(ctx);vm.runInContext(read('public/memory-srs.js'),ctx);
 ctx.entries=Object.entries(save[bk]).map(([id,item])=>({id,item,card:item,skills:Object.keys(item.memorySrs)}));
 const dueStart=performance.now();
 const due=vm.runInContext('srsDueCandidates(entries, 1800000000000)',ctx);
 stats.dueMs=elapsed(dueStart);stats.dueCards=due.length;assert(due.length>0&&due.length<=count);
 const warm=performance.now(),again=vm.runInContext('srsDueCandidates(entries, 1800000000000)',ctx);
 stats.warmDueMs=elapsed(warm);assert.equal(JSON.stringify(again),JSON.stringify(due));
 const futureStart=performance.now(),future=vm.runInContext('srsDueCandidates(entries, 1600000000000)',ctx);
 stats.noDueMs=elapsed(futureStart);assert.equal(future.length,0);
 // Long traces using actual pinned FSRS engine. Deterministic synthetic
 // recall model; no claims about empirical learner recall.
 ctx.simulate=undefined;
 const simulation=vm.runInContext(`(function(){
  let seed=913;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),start=1800000000000,day=86400000;
  const cards=Array.from({length:120},(_,i)=>({history:null,due:start,last:start,strength:1+(i%10)*0.7}));
  let reviews=0,tests=0,correct=0;const reports=[];
  for(let d=0;d<365;d++){
   const now=start+d*day;
   for(const [i,c] of cards.entries())if(c.due<=now){
    const first=!c.history,good=first||random()<Math.pow(0.9,(now-c.last)/day/c.strength);
    if(!first){tests++;if(good)correct++;}
    c.history=srsObserve(c.history,[now,'sim-'+i+'-'+d,good?3:1,'simulation'],true);c.due=srsFold(c.history)[0];c.last=now;c.strength=good?Math.min(180,c.strength*1.5):Math.max(.5,c.strength*.4);reviews++;
   }
   if([29,89,364].includes(d))reports.push({days:d+1,reviews,tests,firstRecall:correct/tests});
  }return reports;
 })()`,ctx);
 stats.simulation=simulation;
 console.log(curriculum?'CURRICULUM LOGICAL':'SCALE LOGICAL',JSON.stringify(stats));
 // D1: seed the exact wide graph's card index and 10,000 card leaves,
 // without pretending this is a full migration or all 30k skills persisted.
 // Bulk fixture inserts use SQL; measured mutations use actual API.
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'scale-local-only'}});
 try{
  const db=await mf.getD1Database('DB');
  for(const s of read('db/storage-v2/0001-additive.sql').replace(/^--.*$/gm,'').split(';').map(x=>x.trim()).filter(Boolean))await db.prepare(s).run();
  await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES('scale','g-scale','active',1,'epoch')").run();
  const thin={[bk]:Object.fromEntries(Object.entries(save[bk]).map(([id,item])=>[id,{h:item.h,senseId:id,kind:item.kind,seen:item.seen,tier:item.tier}]))},graph=legacyToRecords(thin,registry,{}).records;
  const seedStart=performance.now();
  for(let i=0;i<graph.length;i+=80){
   const statements=[];
   for(const r of graph.slice(i,i+80)){
    const path=JSON.stringify(r.path),raw=JSON.stringify(r),bytes=Buffer.from(raw),id=hash(path),parts=[];
    if(bytes.length>98304)for(let j=0;j<bytes.length;j+=262144)parts.push(bytes.subarray(j,j+262144).toString('base64'));
    statements.push(db.prepare('INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,card_id,bytes,digest,parts,inline_json) VALUES(?,?,?,?,?,?,?,?,?,?)').bind('scale','g-scale',id,path,r.kind,r.cardId??null,bytes.length,hash(bytes),parts.length,parts.length?null:raw));
    for(const [j,p] of parts.entries())statements.push(db.prepare('INSERT INTO hh_v2_chunks VALUES(?,?,?,?,?)').bind('scale','g-scale',id,j,p));
   }
   await db.batch(statements);
  }
  const seedMs=elapsed(seedStart),index=graph.find(r=>r.kind==='card-index'),newId='scale-card-new';
  const newCard={path:[bk,newId],kind:'card',cardId:'hh:legacy:'+newId,keys:['seen'],children:[],fields:[['seen',1]]};
  const indexNext={...index,keys:[...index.keys,newId],children:[...index.children,newId]};
  const post=(mutationId,revision,puts)=>mf.dispatchFetch('http://localhost/api/progress/v2/sync',{method:'POST',headers:{'x-test-owner':'scale',origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({generation:'g-scale',epoch:'epoch',baseRevision:revision,mutationId,puts,deletes:[]})});
  const mutateStart=performance.now(),ack=await post('wide-insert',1,[indexNext,newCard]);assert.equal(ack.status,200,await ack.clone().text());
  const mutationMs=elapsed(mutateStart);assert.equal((await ack.json()).revision,2);
  const missing={...indexNext,keys:[...indexNext.keys,'absent'],children:[...indexNext.children,'absent']};
  assert.equal((await post('wide-orphan',2,[missing])).status,400);
  assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_records WHERE owner='scale'").first()).n,count+3);
  console.log(curriculum?'CURRICULUM D1':'SCALE D1',JSON.stringify({seededRecords:graph.length,seedMs,mutationMs,changedRecords:2,mutationBytes:Buffer.byteLength(JSON.stringify([indexNext,newCard])),rowsReadWriteNote:'Miniflare wall-clock only; production D1 billing and query counts unverified'}));
 }finally{await mf.dispose();}
 // Full synthetic graph and measured-index build, not just thin cards.
 const full=new Miniflare({modules:true,script:dueWorker,compatibilityDate:'2026-05-15',d1Databases:{DB:'full-scale-due-only'}});
 try{
  const db=await full.getD1Database('DB'),owner='full-scale',generation='g-full';
  for(const sql of read('db/storage-v2/0001-additive.sql').replace(/^--.*$/gm,'').split(';').map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
  for(const sql of read('db/storage-v2/0005-due-cache.sql').replace(/^--.*$/gm,'').match(/CREATE TRIGGER[\s\S]*?\bEND;|CREATE (?:TABLE|INDEX)[\s\S]*?;/g))await db.prepare(sql).run();
  await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'active',1,'epoch')").bind(owner,generation).run();
  const seedT=performance.now();
  let batch=[],rows=[],size=0,insertCalls=0,chunkCount=0;
  const flushRows=()=>{
   if(!rows.length)return;
   batch.push(db.prepare("INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,card_id,bytes,digest,parts,inline_json) SELECT ?,?,json_extract(value,'$.id'),json_extract(value,'$.path'),json_extract(value,'$.kind'),json_extract(value,'$.cardId'),json_extract(value,'$.bytes'),json_extract(value,'$.digest'),json_extract(value,'$.parts'),json_extract(value,'$.inline') FROM json_each(?)").bind(owner,generation,JSON.stringify(rows)));
   rows=[];size=0;
  };
  const flush=async()=>{flushRows();if(batch.length){await db.batch(batch);insertCalls+=batch.length;batch=[];}};
  for(const r of bundle.records){
   const path=JSON.stringify(r.path),raw=JSON.stringify(r),bytes=Buffer.from(raw),id=hash(path),parts=[];
   if(bytes.length>98304)for(let j=0;j<bytes.length;j+=262144)parts.push(bytes.subarray(j,j+262144).toString('base64'));
   const row={id,path,kind:r.kind,cardId:r.cardId??null,bytes:bytes.length,digest:hash(bytes),parts:parts.length,inline:parts.length?null:raw};
   const n=Buffer.byteLength(JSON.stringify(row));
   if(size+n>64000)flushRows();
   rows.push(row);size+=n;
   if(parts.length){flushRows();for(const [j,p] of parts.entries()){batch.push(db.prepare('INSERT INTO hh_v2_chunks VALUES(?,?,?,?,?)').bind(owner,generation,id,j,p));chunkCount++;}}
   if(batch.length>=16)await flush();
  }
  await flush();
  assert.equal((await db.prepare('SELECT count(*) n FROM hh_v2_records WHERE owner=?').bind(owner).first()).n,bundle.records.length);
  const fullSeedMs=elapsed(seedT);
  const call=async(action,now=1800000000000)=>{const r=await full.dispatchFetch('http://localhost/',{method:'POST',body:JSON.stringify({action,owner,now,limit:100})});assert.equal(r.status,200,await r.clone().text());return r.json();};
  const rebuild=performance.now();let groups=0,indexedCards=0,indexedSkills=0;
  for(let i=0;i<count+1;i++){
   const r=await call('maintain');groups++;
   if(r.status==='clean')break;
   assert.equal(r.status,'indexed');indexedCards+=r.cards??1;indexedSkills+=r.skills;
  }
  const rebuildMs=elapsed(rebuild);
  assert.equal(indexedCards,count);assert.equal(indexedSkills,3*count);
  const readT=performance.now(),result=await call('read'),queryMs=elapsed(readT);
  assert.equal(result.status,'ready');assert.equal(result.rows.length,100);
  const actual=(await db.prepare('SELECT card_id,skill,due_at FROM hh_v2_due_cache WHERE owner=? ORDER BY card_id,skill').bind(owner).all()).results;
  const {projectMeasuredSkills}=await import('../app/api/progress/v2/due-projection.mjs');
  const expected=Object.entries(save[bk]).flatMap(([id,item])=>projectMeasuredSkills([item]).map(p=>({card_id:registry.resolve(id,item),skill:p.skill,due_at:p.dueAt}))).sort((a,b)=>a.card_id<b.card_id?-1:a.card_id>b.card_id?1:a.skill<b.skill?-1:a.skill>b.skill?1:0);
  assert.deepEqual(actual,expected);
  const plan=(await db.prepare("EXPLAIN QUERY PLAN SELECT card_id,skill,due_at FROM hh_v2_due_cache WHERE owner=? AND generation=? AND due_at<=? ORDER BY due_at,card_id,skill LIMIT 100").bind(owner,generation,1800000000000).all()).results;
  assert(plan.some(r=>r.detail.includes('hh_v2_due_cache_order')));
  // A single record mutation invalidates only that canonical card; all
  // other 29,997 skills remain, but ready queries refuse incomplete data.
  const changedId=expected[0].card_id;
  await db.batch([db.prepare("UPDATE hh_v2_records SET card_id=card_id WHERE owner=? AND card_id=? AND kind='card'").bind(owner,changedId),db.prepare('UPDATE hh_v2_accounts SET revision=2 WHERE owner=?').bind(owner)]);
  assert.equal((await call('read')).status,'incomplete');
  const refreshT=performance.now(),refresh=await call('maintain'),refreshMs=elapsed(refreshT);
  assert.equal(refresh.cards,1);assert.equal(refresh.skills,3);assert.equal((await call('read')).status,'ready');
  console.log(curriculum?'CURRICULUM D1 FULL':'SCALE D1 FULL',JSON.stringify({records:bundle.records.length,logicalBytes:stats.logicalBytes,fullSeedMs,seedStatements:insertCalls,chunks:chunkCount,indexedCards,indexedSkills,groups,rebuildMs,queryMs,refreshMs,cacheRows:actual.length,plan:plan.map(x=>x.detail),providerBillingVerified:false}));
 }finally{await full.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
