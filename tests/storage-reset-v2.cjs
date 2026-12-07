const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const {Miniflare}=require('miniflare');
const read=p=>fs.readFileSync(p,'utf8');
const inline=p=>ts.transpileModule(read(p).replace(/^import[^\n]*\n/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const script=[inline('app/api/progress/v2/repository.ts'),inline('app/api/progress/v2/sync/sync-repository.ts'),inline('app/api/progress/v2/reset.ts'),`
export default {async fetch(req,env){try{const body=await req.json();const owner=req.headers.get('x-test-owner');return Response.json(req.url.endsWith('/reset')?await resetActiveProgress(env.DB,owner,body):await applySyncMutation(env.DB,owner,body));}catch(e){return Response.json({error:e.message},{status:409});}}};`].join('\n');
(async()=>{
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'local-reset-v2'}});
 try{
 const db=await mf.getD1Database('DB');
 await db.prepare('CREATE TABLE player_saves(owner TEXT PRIMARY KEY,revision INTEGER,payload TEXT,mutation TEXT)').run();
 for(const file of ['0001-additive.sql','0003-reset-receipts.sql','0004-large-mutation.sql'])for(const s of read('db/storage-v2/'+file).replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(s).run();
 for(const owner of ['a','b']){
  await db.prepare("INSERT INTO player_saves VALUES(?,7,'{}','{}')").bind(owner).run();
  await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'active',7,'old')").bind(owner,'g-'+owner).run();
 }
 for(const s of read('db/storage-v2/0002-legacy-fence.sql').replace(/^--.*$/gm,'').split(/END;/).map(s=>s.trim()).filter(Boolean))await db.prepare(s+' END').run();
 const request=(path,body,owner='a')=>mf.dispatchFetch('http://localhost/'+path,{method:'POST',headers:{'x-test-owner':owner,'content-type':'application/json'},body:JSON.stringify(body)});
 const wire=(epoch,rev,id)=>({generation:'g-a',epoch,baseRevision:rev,mutationId:id,puts:[{path:[],kind:'save-root',keys:[],children:[],fields:[]}],deletes:[]});
 assert.equal((await request('sync',wire('old',7,'before'))).status,200);
 const reset={generation:'g-a',epoch:'old',baseRevision:8,resetId:'reset-1',confirmed:true};
 assert.equal((await request('reset',{...reset,confirmed:false})).status,409);
 assert.equal((await request('reset',reset,'b')).status,409);
 await db.prepare("CREATE TRIGGER fail_reset BEFORE DELETE ON hh_v2_records WHEN OLD.owner='a' BEGIN SELECT RAISE(ABORT,'synthetic fail'); END").run();
 assert.equal((await request('reset',reset)).status,409);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,8);
 assert.equal((await db.prepare("SELECT count(*) n FROM player_saves WHERE owner='a'").first()).n,1);
 await db.prepare('DROP TRIGGER fail_reset').run();
 const response=await request('reset',reset);assert.equal(response.status,200,await response.clone().text());
 const ack=await response.json();assert.notEqual(ack.epoch,'old');assert.equal(ack.revision,9);
 assert.equal((await db.prepare("SELECT count(*) n FROM player_saves WHERE owner='a'").first()).n,0);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_records WHERE owner='a'").first()).n,1);
 assert.equal((await request('sync',wire('old',8,'late'))).status,409);
 assert.equal((await request('sync',wire('old',7,'before'))).status,409);
 assert.equal((await request('sync',wire(ack.epoch,9,'new'))).status,200);
 assert.deepEqual(await (await request('reset',reset)).json(),ack);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,10);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='b'").first()).revision,7);
 await assert.rejects(db.prepare("INSERT INTO player_saves VALUES('a',1,'{}','{}')").run(),/hh_v2_legacy_write_blocked/);
 const reset2={...reset,epoch:ack.epoch,baseRevision:10,resetId:'reset-2'};
 assert.equal((await request('reset',reset2)).status,200);
 assert.equal((await request('reset',reset)).status,409);
 console.log('V2 reset local PASS: explicit confirmation, owner CAS, atomic rollback, epoch fence, legacy erase/fence, retry after new learning and stale reset');
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
