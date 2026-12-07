const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const {Miniflare}=require('miniflare');
const read=p=>fs.readFileSync(p,'utf8');
const inline=p=>ts.transpileModule(read(p).replace(/^import[^\n]*\n/gm,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const script=[inline('app/api/progress/v2/repository.ts'),inline('app/api/progress/v2/sync/sync-repository.ts'),inline('app/api/progress/v2/sync/route.ts'),`
let env,testOwner;async function getChatGPTUser(){return testOwner?{userId:testOwner}:null;}
export default {async fetch(req,bindings){env=bindings;testOwner=req.headers.get('x-test-owner');return ({GET,POST})[req.method](req);}};`].join('\n');
(async()=>{
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'local-sync-v2'}});
 try{
 const db=await mf.getD1Database('DB');
 for(const s of read('db/storage-v2/0001-additive.sql').replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(s).run();
 for(const owner of ['a','b'])await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'active',7,'epoch')").bind(owner,'g-'+owner).run();
 const req=(method,body,owner='a',q='',origin='http://localhost')=>mf.dispatchFetch('http://localhost/api/progress/v2/sync'+q,{method,headers:{'x-test-owner':owner,origin,'content-type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})});
 const wire=(id,rev,puts,deletes=[])=>({generation:'g-a',epoch:'epoch',baseRevision:rev,mutationId:id,puts,deletes});
 const card={path:['book','水'],kind:'card',cardId:'hh:character:water',value:{tier:1}};
 const large={path:['boards','s'],kind:'board',value:{text:'中文😀'.repeat(35000)}};
 const event={path:['book','水','memorySrs','face','events','0'],kind:'review-event',value:[1,'board',3,'self']};
 const w=wire('m1',7,[card,large,event]);
 assert.equal((await req('POST',{},'')).status,401);
 assert.equal((await req('POST',{},'a','','https://foreign.example')).status,403);
 assert.equal((await req('POST',w,'b')).status,409);
 const r=await req('POST',w);assert.equal(r.status,200,await r.clone().text());const ack=await r.json();assert.equal(ack.revision,8);assert.equal(ack.cursor,3);
 assert.deepEqual(await (await req('POST',w)).json(),ack);
 assert.equal((await req('POST',{...w,puts:[card]})).status,409);
 assert.equal((await req('POST',wire('stale',7,[card]))).status,409);
 assert.equal((await req('POST',{...wire('epoch',8,[card]),epoch:'old'})).status,409);
 assert.equal((await req('POST',wire('immutable',8,[{...event,value:[1,'board',1,'self']}]))).status,409);
 assert.equal((await req('POST',wire('delete-event',8,[],[JSON.stringify(event.path)]))).status,409);
 assert.equal((await req('POST',wire('duplicate',8,[card,card]))).status,400);
 const second=wire('m2',8,[{...card,value:{tier:2}}],[JSON.stringify(large.path)]);
 const s=await req('POST',second);assert.equal(s.status,200,await s.clone().text());assert.equal((await s.json()).cursor,5);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_chunks WHERE owner='a'").first()).n,0);
 let after=0,changes=[];
 for(;;){const rr=await req('GET',null,'a','?generation=g-a&epoch=epoch&limit=2&revision=9&after='+after);assert.equal(rr.status,200,await rr.clone().text());const p=await rr.json();changes.push(...p.changes);if(p.next===null)break;after=p.next;}
 assert.deepEqual(changes.map(x=>x.cursor),[1,2,3,4,5]);assert.equal(changes[4].operation,'delete');
 assert.equal((await req('GET',null,'a','?generation=g-a&epoch=epoch&revision=8')).status,409);
 const bad=wire('rollback',9,[{...card,value:{tier:99}}]);
 await db.prepare("CREATE TRIGGER test_fail BEFORE INSERT ON hh_v2_changes WHEN NEW.owner='a' BEGIN SELECT RAISE(ABORT,'synthetic fail'); END").run();
 assert.equal((await req('POST',bad)).status,503);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,9);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_receipts WHERE owner='a'").first()).n,2);
 await db.prepare('DROP TRIGGER test_fail').run();
 const races=await Promise.all([req('POST',wire('race-a',9,[card])),req('POST',wire('race-b',9,[{...card,value:{tier:3}}]))]);
 assert.deepEqual(races.map(x=>x.status).sort(),[200,409]);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,10);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='b'").first()).revision,7);
 console.log('Storage V2 sync local PASS: auth/owner/epoch, idempotent receipts, CAS race, atomic rollback, immutable review evidence, bounded change cursor, chunk cleanup');
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
