const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),{createHash}=require('node:crypto');
const {Miniflare}=require('miniflare');
const read=p=>fs.readFileSync(p,'utf8');
const inline=p=>ts.transpileModule(read(p).replace(/^import[^\n]*\n/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const script=[inline('app/api/progress/v2/repository.ts'),inline('app/api/progress/v2/sync/large/large-repository.ts'),inline('app/api/progress/v2/sync/large/route.ts'),`
let env,testOwner;async function getChatGPTUser(){return testOwner?{userId:testOwner}:null;}
export default {async fetch(req,bindings){env=bindings;testOwner=req.headers.get('x-test-owner');return POST(req);}};`].join('\n');
(async()=>{
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'large-local'}});
 try{
 const db=await mf.getD1Database('DB');
 for(const file of ['0001-additive.sql','0004-large-mutation.sql'])for(const s of read('db/storage-v2/'+file).replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(s).run();
 for(const owner of ['a','b'])await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'active',7,'e')").bind(owner,'g-'+owner).run();
 const send=(body,owner='a',origin='http://localhost')=>mf.dispatchFetch('http://localhost/large',{method:'POST',headers:{'x-test-owner':owner,origin,'content-type':'application/json'},body:JSON.stringify(body)});
 const hash=b=>createHash('sha256').update(b).digest('hex');
 const wire={generation:'g-a',epoch:'e',baseRevision:7,mutationId:'large-1',puts:[{path:[],kind:'save-root',keys:['hanzi-garden-v1','blob'],children:['hanzi-garden-v1','blob'],fields:[]},{path:['hanzi-garden-v1'],kind:'card-index',keys:Array.from({length:43},(_,i)=>String(i)),children:Array.from({length:43},(_,i)=>String(i)),fields:[]},...Array.from({length:43},(_,i)=>({path:['hanzi-garden-v1',String(i)],kind:'card',cardId:'hh:legacy:'+i,keys:['tier'],children:[],fields:[['tier',i]]})),{path:['blob'],kind:'unknown-save-field',value:'中文😀'.repeat(230000)}],deletes:[]};
 const build=w=>{const b=Buffer.from(JSON.stringify(w)),partCount=Math.ceil(b.length/262144);return {b,h:{generation:w.generation,epoch:w.epoch,baseRevision:w.baseRevision,mutationId:w.mutationId,requestDigest:hash(b),bytes:b.length,partCount,opCount:w.puts.length+w.deletes.length}}};
 const {b,h}=build(wire),req=(action,extra={})=>send({...h,action,...extra});
 assert(h.bytes>2000000&&h.opCount>20);
 assert.equal((await send({},'')).status,401);assert.equal((await send({},'a','https://other.test')).status,403);
 assert.equal((await send({...h,action:'begin'},'b')).status,409);
 assert.equal((await req('begin')).status,200);
 assert.equal((await req('publish')).status,409);
 const part=i=>({ordinal:i,data:b.subarray(i*262144,(i+1)*262144).toString('base64')});
 assert.equal((await req('part',part(0))).status,200);
 assert.equal((await req('part',part(0))).status,200);
 const resume=await (await req('begin')).json();assert.deepEqual(resume.ordinals,[0]);
 assert.equal((await req('prepare')).status,409);
 for(let i=1;i<h.partCount;i++)assert.equal((await req('part',part(i))).status,200);
 let next=0;while(next<h.opCount){const r=await req('prepare');assert.equal(r.status,200,await r.clone().text());const v=await r.json();assert(v.nextOp>next);next=v.nextOp;}
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_records WHERE owner='a'").first()).n,0);
 await db.prepare("CREATE TRIGGER fail_publish BEFORE INSERT ON hh_v2_changes WHEN NEW.owner='a' BEGIN SELECT RAISE(ABORT,'synthetic fail'); END").run();
 assert.equal((await req('publish')).status,503);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_records WHERE owner='a'").first()).n,0);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,7);
 await db.prepare('DROP TRIGGER fail_publish').run();
 const pub=await req('publish');assert.equal(pub.status,200,await pub.clone().text());const ack=await pub.json();assert.equal(ack.revision,8);assert.equal(ack.cursor,h.opCount);
 assert.deepEqual(await (await req('begin')).json(),ack);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_records WHERE owner='a'").first()).n,h.opCount);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_uploads WHERE owner='a'").first()).n,0);
 const chunks=(await db.prepare("SELECT data_base64 FROM hh_v2_chunks WHERE owner='a' ORDER BY part").all()).results;
 assert.equal(Buffer.concat(chunks.map(x=>Buffer.from(x.data_base64,'base64'))).toString(),JSON.stringify(wire.puts.at(-1)));
 const badGraph=build({...wire,mutationId:'bad-graph',baseRevision:8,puts:[{path:['orphan'],kind:'unknown-save-field',value:1}]});
 const badReq=(action,extra={})=>send({...badGraph.h,action,...extra});
 assert.equal((await badReq('begin')).status,200);
 assert.equal((await badReq('part',{ordinal:0,data:badGraph.b.toString('base64')})).status,200);
 assert.equal((await badReq('prepare')).status,200);
 assert.equal((await badReq('publish')).status,400);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,8);
 assert.equal((await badReq('abandon')).status,200);
 const stale=build({...wire,mutationId:'stale',baseRevision:8,puts:[{path:['x'],kind:'unknown',value:1}]});
 assert.equal((await send({...stale.h,action:'begin'})).status,200);
 await db.prepare("UPDATE hh_v2_accounts SET revision=9 WHERE owner='a'").run();
 assert.equal((await send({...stale.h,action:'publish'})).status,409);
 const newer=build({...wire,mutationId:'next',baseRevision:9,puts:[{path:['x'],kind:'unknown',value:2}]});
 assert.equal((await send({...newer.h,action:'begin'})).status,200);
 assert.equal((await send({...newer.h,action:'abandon'})).status,200);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='b'").first()).revision,7);
 console.log('V2 large mutation local PASS: >2MB/46 records, resume, duplicate part, incomplete fence, atomic failure/retry, exact chunk restore, receipt replay, stale revision/owner');
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
