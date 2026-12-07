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
 const bk='hanzi-garden-v1',id='hh:character:water';
 const container=(path,kind,children,fields=[],cardId)=>({path,kind,keys:[...children,...fields.map(x=>x[0])],children,fields,...(cardId?{cardId}:{})});
 const root=container([],'save-root',[bk,'blob']);
 const bookIndex=container([bk],'card-index',['水']);
 const card=container([bk,'水'],'card',['memorySrs'],[['tier',1]],id);
 const skills=container([bk,'水','memorySrs'],'skill-index',['face'],[],id);
 const skill=container([bk,'水','memorySrs','face'],'skill',['events'],[],id);
 const history={path:[bk,'水','memorySrs','face','events'],kind:'review-history',arrayLength:1,cardId:id};
 const event={path:[...history.path,'0'],kind:'review-event',cardId:id,value:[1,'board',3,'self']};
 const large={path:['blob'],kind:'unknown-save-field',value:{text:'中文😀'.repeat(35000)}};
 const w=wire('m1',7,[root,bookIndex,card,skills,skill,history,event,large]);
 assert.equal((await req('POST',{},'')).status,401);
 assert.equal((await req('POST',{},'a','','https://foreign.example')).status,403);
 assert.equal((await req('POST',w,'b')).status,409);
 const r=await req('POST',w);assert.equal(r.status,200,await r.clone().text());const ack=await r.json();assert.equal(ack.revision,8);assert.equal(ack.cursor,8);
 assert.deepEqual(await (await req('POST',w)).json(),ack);
 assert.equal((await req('POST',{...w,puts:[card]})).status,409);
 assert.equal((await req('POST',wire('stale',7,[card]))).status,409);
 assert.equal((await req('POST',{...wire('epoch',8,[card]),epoch:'old'})).status,409);
 assert.equal((await req('POST',wire('immutable',8,[{...event,value:[1,'board',1,'self']}]))).status,409);
 assert.equal((await req('POST',wire('delete-event',8,[],[JSON.stringify(event.path)]))).status,409);
 assert.equal((await req('POST',wire('duplicate',8,[card,card]))).status,400);
 for(const bad of [
  wire('orphan',8,[{path:['unlisted'],kind:'unknown-save-field',value:1}]),
  wire('bad-kind',8,[{...card,kind:'board'}]),
  wire('missing-child',8,[container([],'save-root',[bk,'blob','absent'])]),
  wire('dangling',8,[],[JSON.stringify(large.path)]),
  wire('hidden-card',8,[{...bookIndex,children:[],fields:[['水',{}]]}])
 ])assert.equal((await req('POST',bad)).status,400);
 const second=wire('m2',8,[{...card,fields:[['tier',2]]},container([],'save-root',[bk])],[JSON.stringify(large.path)]);
 const s=await req('POST',second);assert.equal(s.status,200,await s.clone().text());assert.equal((await s.json()).cursor,11);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_chunks WHERE owner='a'").first()).n,0);
 let after=0,changes=[];
 for(;;){const rr=await req('GET',null,'a','?generation=g-a&epoch=epoch&limit=2&revision=9&after='+after);assert.equal(rr.status,200,await rr.clone().text());const p=await rr.json();changes.push(...p.changes);if(p.next===null)break;after=p.next;}
 assert.deepEqual(changes.map(x=>x.cursor),Array.from({length:11},(_,i)=>i+1));assert.equal(changes[10].operation,'delete');
 assert.equal((await req('GET',null,'a','?generation=g-a&epoch=epoch&revision=8')).status,409);
 const bad=wire('rollback',9,[{...card,fields:[['tier',99]]}]);
 await db.prepare("CREATE TRIGGER test_fail BEFORE INSERT ON hh_v2_changes WHEN NEW.owner='a' BEGIN SELECT RAISE(ABORT,'synthetic fail'); END").run();
 assert.equal((await req('POST',bad)).status,503);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,9);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_receipts WHERE owner='a'").first()).n,2);
 await db.prepare('DROP TRIGGER test_fail').run();
 const races=await Promise.all([req('POST',wire('race-a',9,[card])),req('POST',wire('race-b',9,[{...card,fields:[['tier',3]]}]))]);
 assert.deepEqual(races.map(x=>x.status).sort(),[200,409]);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='a'").first()).revision,10);
 assert.equal((await db.prepare("SELECT revision FROM hh_v2_accounts WHERE owner='b'").first()).revision,7);
 const obsValue=[2,'stable-board',3,'self-rating'],obsKey=JSON.stringify(obsValue),obsPath=[bk,'水','memorySrs','face','observations'];
 const obsIndex=container(obsPath,'observation-index',[obsKey],[],id);
 const obs={path:[...obsPath,obsKey],kind:'review-event',cardId:id,value:obsValue,eventId:JSON.stringify([id,'face',obsKey])};
 const nextSkill=container(skill.path,'skill',['events','observations'],[],id);
 assert.equal((await req('POST',wire('invalid-observation',10,[nextSkill,obsIndex,{...obs,eventId:'forged'}]))).status,400);
 assert.equal((await req('POST',wire('append-observation',10,[nextSkill,obsIndex,obs]))).status,200);
 assert.equal((await req('POST',wire('alter-observation',11,[{...obs,value:[2,'stable-board',1,'self-rating']}]))).status,409);
 assert.equal((await req('POST',wire('erase-observation',11,[skill],[JSON.stringify(obs.path),JSON.stringify(obsPath)]))).status,409);
 assert.equal((await db.prepare("SELECT count(*) n FROM hh_v2_records WHERE owner='a' AND event_id=?").bind(obs.eventId).first()).n,1);
 console.log('V2 immutable stable observation append PASS');
 console.log('Storage V2 sync local PASS: auth/owner/epoch, idempotent receipts, CAS race, atomic rollback, immutable review evidence, graph rejection, bounded change cursor, chunk cleanup');
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
