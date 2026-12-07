const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),vm=require('node:vm'),{createHash}=require('node:crypto'),{Miniflare}=require('miniflare'),FSRS=require('ts-fsrs');
const read=p=>fs.readFileSync(p,'utf8'),hash=s=>createHash('sha256').update(s).digest('hex');
const source=read('public/memory-srs.js'),projection=read('app/api/progress/v2/due-projection.mjs');
const pick=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
for(const part of [pick('const SRS_DAY=','const SRS_ACTIVE='),pick('let memoryScheduler;','function srsRequiredSkills'),pick('function srsPack(','function srsRetainsEvidence'),pick('function srsObservationId(','function srsCompact'),pick('function srsMergeAliasHistory(','function srsSharedItem')])assert(projection.includes(part),'browser/server replay parity changed');
const inline=p=>ts.transpileModule(read(p).replace(/^import[^\n]*\n/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};?\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const script=[read('public/fsrs-vendor.js'),inline('public/storage-identity-hsk1.mjs'),inline('public/storage-model-v2.mjs'),inline('public/storage-legacy-catalog.mjs'),inline('public/storage-legacy-registry.mjs'),inline('app/api/progress/v2/repository.ts'),inline('app/api/progress/v2/due-projection.mjs'),inline('app/api/progress/v2/due-index.mjs'),`
export default {async fetch(req,env){const x=await req.json();try{
 const result=x.action==='tick'?await runDueMaintenanceStep(env.DB,{after:x.after??'',limit:16}):x.action==='init'?await initializeDueIndex(env.DB,x.owner):x.action==='refresh'?await refreshDueIndex(env.DB,x.owner):x.action==='maintain'?await maintainDueIndex(env.DB,x.owner,{limit:16}):await readMeasuredDue(env.DB,x.owner,{now:x.now,limit:x.limit});
 return Response.json(result??{ok:true});
}catch(e){return Response.json({error:String(e)},{status:409});}}};`].join('\n');
(async()=>{
 const {legacyToRecords}=await import('../public/storage-model-v2.mjs'),{legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 const {projectMeasuredSkills}=await import('../app/api/progress/v2/due-projection.mjs');
 const registry=legacyIdentityRegistry(),t=1800000000000,bk='hanzi-garden-v1';
 const a={h:'水',senseId:'水',memorySrs:{face:{base:null,events:[[t,'first',3,'self-rating']]}}},b={h:'水',senseId:'水-12',memorySrs:{face:{base:null,events:[[t+1,'second',1,'self-rating']]}}};
 const save={[bk]:{'水':a,'水-12':b,'家-4':{h:'家',senseId:'家-4'}}};
 const expected=projectMeasuredSkills([a,b]),ctx={FSRS,console,Date,items:[a,b]};vm.createContext(ctx);vm.runInContext(source,ctx);
 assert.equal(JSON.stringify(expected[0].state),vm.runInContext("JSON.stringify(srsFold(srsMergeAliasHistory(items.map(x=>x.memorySrs.face)).history))",ctx));
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'due-index-test'}});
 try{
 const db=await mf.getD1Database('DB');
 for(const sql of read('db/storage-v2/0001-additive.sql').replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(sql).run();
 // Trigger bodies contain semicolons; split only at END or standalone DDL.
 for(const sql of read('db/storage-v2/0005-due-cache.sql').replace(/^--.*$/gm,'').match(/CREATE TRIGGER[\s\S]*?\bEND;|CREATE (?:TABLE|INDEX)[\s\S]*?;/g))await db.prepare(sql).run();
 const call=async(action,owner='a',now=t+365*86400000)=>{const res=await mf.dispatchFetch('http://localhost/',{method:'POST',body:JSON.stringify({action,owner,now})});assert.equal(res.status,200,await res.clone().text());return res.json();};
 const seed=async(owner,save)=>{
 await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'active',1,'epoch')").bind(owner,'g-'+owner).run();
 for(const r of legacyToRecords(save,registry,{}).records){const path=JSON.stringify(r.path),raw=JSON.stringify(r);await db.prepare('INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,card_id,bytes,digest,parts,inline_json) VALUES(?,?,?,?,?,?,?,?,0,?)').bind(owner,'g-'+owner,hash(path),path,r.kind,r.cardId??null,Buffer.byteLength(raw),hash(raw),raw).run();}
 };
 await seed('a',save);await seed('b',{});
 assert.equal((await call('read')).status,'incomplete');
 await call('init');await call('init');
 assert.equal((await call('read')).status,'incomplete');
 const maintained=await call('maintain');assert.equal(maintained.status,'indexed');assert.equal(maintained.cards,2);assert.equal(maintained.skills,1);assert.equal((await call('maintain')).status,'clean');
 const result=await call('read');
 assert.equal(result.status,'ready');assert.equal(result.rows.length,1);assert.equal(result.rows[0].due_at,expected[0].dueAt);assert.equal(result.rows[0].card_id,registry.resolve('水',a));
 assert.equal((await call('read','a',t-1)).rows.length,0);
 await call('init','b');assert.equal((await call('read','b')).rows.length,0);
 // Mutation/reset use DELETE/INSERT and epoch change; triggers invalidate
 // cache in the same transaction, not after eventual notification.
 const id=registry.resolve('水',a),path=JSON.stringify([bk,'水']);
 await db.batch([db.prepare('UPDATE hh_v2_records SET card_id=card_id WHERE owner=? AND path_json=?').bind('a',path),db.prepare('UPDATE hh_v2_accounts SET revision=2 WHERE owner=?').bind('a')]);
 assert.equal((await call('read')).status,'incomplete');assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_due_cache WHERE owner='a' AND card_id=?").bind(id).first()).n,0);
 await call('refresh');assert.equal((await call('read')).rows.length,1);
 // Internal tick advances a durable caller cursor across eligible accounts.
 await seed('c',save);await call('init','c');
 await db.prepare('UPDATE hh_v2_records SET card_id=card_id WHERE owner=? AND path_json=?').bind('a',path).run();
 const tick=async after=>{const res=await mf.dispatchFetch('http://localhost/',{method:'POST',body:JSON.stringify({action:'tick',after})});assert.equal(res.status,200,await res.clone().text());return res.json();};
 const first=await tick('');assert.equal(first.nextAfter,'a');assert.equal(first.status,'indexed');
 const second=await tick(first.nextAfter);assert.equal(second.nextAfter,'c');assert.equal(second.status,'indexed');
 assert.deepEqual(await tick(second.nextAfter),{status:'end',nextAfter:''});
 assert.equal((await call('read','a')).status,'ready');assert.equal((await call('read','c')).status,'ready');
 const plan=await db.prepare("EXPLAIN QUERY PLAN SELECT card_id,skill,due_at FROM hh_v2_due_cache WHERE owner=? AND generation=? AND due_at<=? ORDER BY due_at,card_id,skill LIMIT ?").bind('a','g-a',t+365*86400000,50).all();
 assert(plan.results.some(r=>r.detail.includes('hh_v2_due_cache_order')));
 await db.prepare("UPDATE hh_v2_accounts SET reset_epoch='next',revision=3 WHERE owner='a'").run();
 assert.equal((await call('read')).status,'incomplete');assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_due_cache WHERE owner='a'").first()).n,0);
 console.log('V2 canonical measured due index PASS: browser replay parity, aliases, bounded indexed query, dirty invalidation, epoch and owner fence',JSON.stringify(plan.results));
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
