const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const {Miniflare}=require('miniflare');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^export \{\};\s*$/gm,'').replace(/^export (?=(?:async )?(?:const|class|function)\b)/gm,'');
const repo=compile(fs.readFileSync('app/api/progress/v2/repository.ts','utf8'));
const route=compile(fs.readFileSync('app/api/progress/v2/route.ts','utf8').replace(/^import[^\n]*\n/gm,''));
const script=repo+'\n'+route+'\n'+`
let env,testOwner;
async function getChatGPTUser(){return testOwner?{userId:testOwner}:null}
export default {async fetch(req,bindings){
 env=bindings;testOwner=req.headers.get('x-test-owner');
 const url=new URL(req.url);
 if(url.pathname==='/stage'){
  try{const {owner,generation,record}=await req.json();return Response.json({id:await writeStagedRecord(env.DB,owner,generation,record)});}
  catch(e){return Response.json({error:String(e)},{status:409});}
 }
 if(url.pathname==='/verify'){
  try{const {manifest,chunks}=await req.json();return Response.json(await unpackRecord(manifest,chunks));}
  catch(e){return Response.json({error:String(e)},{status:400});}
 }
 return GET(req);
}};`;
(async()=>{
 const mf=new Miniflare({modules:true,script,compatibilityDate:'2026-05-15',d1Databases:{DB:'synthetic-storage-v2'}});
 try{
  const db=await mf.getD1Database('DB');
  const url='http://localhost/api/progress/v2';
  const get=(owner,q='')=>mf.dispatchFetch(url+q,{headers:owner?{'x-test-owner':owner}:{}});
  const post=(path,data)=>mf.dispatchFetch('http://localhost/'+path,{method:'POST',body:JSON.stringify(data),headers:{'content-type':'application/json'}});
  assert.equal((await get(null)).status,401);
  assert.equal((await get('a')).status,503);
  const schema=fs.readFileSync('db/storage-v2/0001-additive.sql','utf8').replace(/^--.*$/gm,'');
  for(const s of schema.split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(s).run();
  await db.exec('CREATE TABLE player_saves (owner TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL, mutation TEXT NOT NULL);');
  await db.prepare('INSERT INTO player_saves VALUES (?,?,?,?)').bind('a',1,'{"legacy":true}','{}').run();
  const create=(owner,generation)=>db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES(?,?,'staging',1,'epoch')").bind(owner,generation).run();
  await create('a','g1');await create('b','g2');
  const small={path:['book','水'],kind:'card',cardId:'hh:character:water',value:{seen:1}};
  const skill={path:['book','水','memorySrs','face'],kind:'skill',cardId:small.cardId,dueAt:123,value:{stability:2}};
  const big={path:['boards','pending'],kind:'board',value:{text:'中文😀'.repeat(220000)}};
  async function stage(owner,generation,record){const r=await post('stage',{owner,generation,record});assert.equal(r.status,200,await r.clone().text());return (await r.json()).id;}
  const id=await stage('a','g1',small),sid=await stage('a','g1',skill),bid=await stage('a','g1',big);
  await stage('b','g2',small);
  assert.equal((await post('stage',{owner:'a',generation:'g1',record:small})).status,409);
  assert.equal((await get('a')).status,409);
  assert.equal((await get('b')).status,409);
  const before=await db.prepare('SELECT * FROM player_saves WHERE owner=?').bind('a').first();
  // Synthetic visibility only; no production cutover implementation.
  for(const owner of ['a','b'])await db.prepare("UPDATE hh_v2_accounts SET state='active' WHERE owner=?").bind(owner).run();
  assert.equal((await get('a','?generation=wrong')).status,409);
  const q='?generation=g1';
  assert.equal((await get('a',q+'&limit=51')).status,400);
  assert.equal((await get('b',q+'&record='+id)).status,409);
  let page=await (await get('a',q+'&limit=1')).json(),ids=[];
  for(;;){ids.push(...page.records.map(r=>r.record_id));if(!page.next)break;page=await (await get('a',q+'&limit=1&after='+page.next)).json();}
  assert.deepEqual(ids.sort(),[id,sid,bid].sort());
  assert.equal((await (await get('b','?generation=g2')).json()).records.length,1);
  const inline=await (await get('a',q+'&record='+id)).json();
  assert.equal(inline.encoding,'json');assert.deepEqual(JSON.parse(inline.data),small);
  const first=await (await get('a',q+'&record='+bid)).json();assert(first.manifest.bytes>2000000&&first.manifest.parts>1);
  const chunks=[];for(let i=0;i<first.manifest.parts;i++){const p=await (await get('a',q+'&record='+bid+'&part='+i)).json();chunks.push(p.data);}
  const verified=await post('verify',{manifest:first.manifest,chunks});assert.equal(verified.status,200);assert.deepEqual(await verified.json(),big);
  assert.equal((await post('verify',{manifest:first.manifest,chunks:chunks.slice(1)})).status,400);
  const changed=[...chunks];changed[0]=(changed[0][0]==='A'?'B':'A')+changed[0].slice(1);
  assert.equal((await post('verify',{manifest:first.manifest,chunks:changed})).status,400);
  assert.equal((await get('a',q+'&record='+bid+'&part=63')).status,404);
  assert.equal((await get('b','?generation=g2&record='+bid)).status,404);
  assert.equal((await post('stage',{owner:'a',generation:'g1',record:{path:['new'],kind:'card'}})).status,409);
  assert.equal((await post('stage',{owner:'a',generation:'wrong',record:big})).status,409);
  assert.equal((await db.prepare('SELECT count(*) AS n FROM hh_v2_records WHERE owner=?').bind('a').first()).n,3);
  assert.deepEqual(await db.prepare('SELECT * FROM player_saves WHERE owner=?').bind('a').first(),before);
  assert.equal((await db.prepare('SELECT count(*) AS n FROM hh_v2_records WHERE owner=? AND generation=? AND skill=? AND due_at<=?').bind('a','g1','face',123).first()).n,1);
  const stats=await db.prepare('SELECT max(length(data_base64)) AS maxChunk,count(*) AS chunks FROM hh_v2_chunks').first();
  assert(stats.maxChunk<=349528);
  console.log('Storage V2 D1 local: additive schema, owner isolation, staged-only atomic writes, cursor paging, >2MB chunk restore, checksum, due index, legacy preservation PASS',JSON.stringify(stats));
 }finally{await mf.dispose();}
})().catch(e=>{console.error(e);process.exitCode=1});
