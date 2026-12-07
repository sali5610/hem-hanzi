const fs=require('node:fs'),ts=require('typescript'),http=require('node:http');
const {Miniflare}=require('miniflare');
const read=p=>fs.readFileSync(p,'utf8');
const rollbackSHA=process.env.HH_QA_ROLLBACK_SHA||'';
if(rollbackSHA&&rollbackSHA!=='7ba7b44f5a7a9c8528b458022e84c22f556af4ef')throw Error('Unapproved rollback fixture SHA');
const pinnedRead=p=>require('node:child_process').execFileSync('git',['show',rollbackSHA+':'+p],{encoding:'utf8',maxBuffer:16*1024*1024});
function makeScript(sourceRead){
const inline=(p,suffix='')=>{
 let c=sourceRead(p).replace(/^import[^\n]*\n/gm,'');
 if(suffix==='reset'){if(!c.includes('const RESET_V2_ENABLED=false;'))throw Error('reset gate changed');c=c.replace('const RESET_V2_ENABLED=false;','const RESET_V2_ENABLED=true;');}
 if(suffix)c=c.replace(/\b(GET|POST|DELETE|reply|dynamic)\b/g,m=>m+'_'+suffix);
 return ts.transpileModule(c,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{[^}]*\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
};
return [inline('public/storage-identity-hsk1.mjs'),inline('public/storage-model-v2.mjs'),inline('public/storage-legacy-catalog.mjs'),inline('public/storage-legacy-registry.mjs'),inline('app/api/progress/save-codec.ts').replace(/\bencoder\b/g,'codecEncoder'),inline('app/api/progress/v2/repository.ts'),inline('app/api/progress/v2/migration.ts'),inline('app/api/progress/route.ts','legacy'),inline('app/api/progress/v2/sync/sync-repository.ts'),inline('app/api/progress/v2/sync/large/large-repository.ts'),inline('app/api/progress/v2/route.ts','snapshot'),inline('app/api/progress/v2/sync/route.ts','sync'),inline('app/api/progress/v2/sync/large/route.ts','large'),inline('app/api/progress/v2/reset.ts'),inline('app/api/progress/v2/reset/route.ts','reset'),`
let env,testOwner;async function getChatGPTUser(){return testOwner?{userId:testOwner}:null;}
export default {async fetch(req,bindings){env=bindings;testOwner=req.headers.get('x-test-owner');const path=new URL(req.url).pathname;
 if(path==='/api/progress')return ({GET:GET_legacy,POST:POST_legacy,DELETE:DELETE_legacy})[req.method](req);
 // Local synthetic harness only: never included in a production worker.
 if(path==='/qa/migration'&&req.method==='POST'&&/^migration-(chromium|webkit)$/.test(testOwner)){
  try{
   const {action}=await req.json(),generation='gen-'+testOwner;
   if(action==='begin')return Response.json(await beginMigration(env.DB,testOwner,generation));
   if(action==='step')return Response.json(await advanceMigration(env.DB,testOwner,generation));
   if(action==='activate'){await activateVerifiedMigration(env.DB,testOwner,generation);return Response.json(true);}
   if(action==='legacy-digest'){
    const row=await env.DB.prepare('SELECT revision,payload,mutation FROM player_saves WHERE owner=?').bind(testOwner).first();
    return Response.json(await migrationHash(JSON.stringify(row)));
   }
  }catch(e){return Response.json({error:String(e)},{status:409});}
  return new Response(null,{status:400});
 }
 if(path==='/api/progress/v2')return GET_snapshot(req);
 if(path==='/api/progress/v2/sync')return req.method==='GET'?GET_sync(req):POST_sync(req);
 if(path==='/api/progress/v2/sync/large')return POST_large(req);
 if(path==='/api/progress/v2/reset')return POST_reset(req);
 return new Response('not found',{status:404});
}};`].join('\n');
}
(async()=>{
 const options={modules:true,compatibilityDate:'2026-05-15',d1Databases:{DB:'browser-e2e-local'}};
 // Independent compiled Worker scripts on the same temporary D1 database.
 // Only the migration rehearsal opts into loading the pinned Git revision.
 const mf=new Miniflare({workers:[{...options,name:'current',script:makeScript(read)},...(rollbackSHA?[{...options,name:'rollback',script:makeScript(pinnedRead)}]:[])]});
 const currentWorker=await mf.getWorker('current'),rollbackWorker=rollbackSHA?await mf.getWorker('rollback'):null;
 const db=await mf.getD1Database('DB','current'),hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
 await db.prepare('CREATE TABLE player_saves(owner TEXT PRIMARY KEY,revision INTEGER,payload TEXT,mutation TEXT)').run();
 for(const file of ['0001-additive.sql','0002-migration.sql','0003-reset-receipts.sql','0004-large-mutation.sql'])for(const s of read('db/storage-v2/'+file).replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(s).run();
 for(const q of read('db/storage-v2/0002-legacy-fence.sql').replace(/^--.*$/gm,'').split(/END;/).map(s=>s.trim()).filter(Boolean))await db.prepare(q+' END').run();
 const root=JSON.stringify({path:[],kind:'save-root',keys:[],children:[],fields:[]});
 for(const owner of ['e2e-chromium','e2e-webkit','other-e2e','other-e2e-chromium','other-e2e-webkit']){
  await db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'active',1,'epoch-e2e')").bind(owner,'gen-'+owner).run();
  await db.prepare("INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,bytes,digest,parts,inline_json) VALUES(?,?,?,?,?,?,?,0,?)").bind(owner,'gen-'+owner,hash('[]'),'[]','save-root',Buffer.byteLength(root),hash(root),root).run();
 }
 const server=http.createServer(async(req,res)=>{
  try{
   const owner=req.headers['x-test-owner'];if(!['e2e-chromium','e2e-webkit','other-e2e','other-e2e-chromium','other-e2e-webkit','migration-chromium','migration-webkit'].includes(owner)){res.writeHead(401);res.end('{}');return;}
   // Synthetic read-only profile guard; never included in deployed routes.
   if(req.headers['x-qa-restore-only']==='1'&&req.method!=='GET'){res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'qa-restore-only'}));return;}
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   const method=req.method,body=Buffer.concat(chunks),headers={'x-test-owner':owner,origin:'http://127.0.0.1:'+server.address().port,'content-type':'application/json'};
   const rollback=req.headers['x-qa-release']==='rollback';
   if(rollback&&(!rollbackWorker||!/^migration-(chromium|webkit)$/.test(owner))){res.writeHead(403);res.end('{}');return;}
   const worker=rollback?rollbackWorker:currentWorker;
   const reply=await worker.fetch('http://127.0.0.1:'+server.address().port+req.url,{method,headers,...(['POST','DELETE'].includes(method)?{body}:{})});
   res.writeHead(reply.status,{'Content-Type':'application/json','Cache-Control':'no-store','X-HH-QA-Server':rollback?rollbackSHA:'current'});res.end(Buffer.from(await reply.arrayBuffer()));
  }catch(e){console.error(e);res.writeHead(500);res.end('{}');}
 });
 server.listen(0,'127.0.0.1',()=>console.log('PORT '+server.address().port));
 process.on('SIGTERM',async()=>{server.close();await mf.dispose();process.exit(0)});
})().catch(e=>{console.error(e);process.exit(1)});
