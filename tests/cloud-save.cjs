const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const key='hanzi-garden-progress-v2';
function setup({local=10,remote=20,base=10,hash='#collection',post}={}){
 const memory=new Map([['hanzi-active-player','player'],['hanzi-user:player:'+key,JSON.stringify({xp:local})],['hanzi-user:player:baseline',JSON.stringify({[key]:{xp:base}})]]);
 const ui={};let reloads=0,writes=0;
 const ctx={console,AbortController,crypto:require('node:crypto').webcrypto,location:{hash,reload(){reloads++}},localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},document:{querySelector:s=>s==='dialog[open]'?null:(ui[s]??={})},setTimeout:()=>1,clearTimeout(){},fetch:async(url,opts)=>{
  if(opts.method==='POST'){writes++;if(post)return post(ctx);return {ok:true,status:200}}
  return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:remote}},receipts:{}})};
 }};
 // The real Fetch API always supplies Headers, including on 401/error responses.
 let fetchImpl=ctx.fetch;
 Object.defineProperty(ctx,'fetch',{get:()=>async(...args)=>{const r=await fetchImpl(...args);return {headers:{get:()=>null},...r}},set:fn=>{fetchImpl=fn}});
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('public/save-merge.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('public/cloud-save.js','utf8').split('(async()=>{')[0]+'\nappReady=true;',ctx);
 vm.runInContext("const metadataMemory=new Map(); metadata=async(action,key,value)=>{const id=scoped(key);if(action==='get')return metadataMemory.get(id);if(action==='put')metadataMemory.set(id,value);else metadataMemory.delete(id)}",ctx);
 return {ctx,memory,ui,run:s=>vm.runInContext(s,ctx),reloads:()=>reloads,writes:()=>writes,xp:()=>JSON.parse(memory.get('hanzi-user:player:'+key)).xp};
}
(async()=>{
 let t=setup();await t.run("readMetadata('baseline',{})");assert.equal(t.memory.has('hanzi-user:player:baseline'),false,'legacy metadata removed only after migration');await t.run('sync()');assert.equal(t.xp(),20);assert.equal(t.reloads(),1);
 t=setup({hash:'#play/lesson-1'});await t.run('sync()');assert.equal(t.xp(),10);assert.equal(t.reloads(),0);assert.match(t.ui['#save-status'].textContent,/thoát bàn chơi/);t.ctx.location.hash='#collection';await t.run('sync()');assert.equal(t.xp(),20);
 t=setup({local:15,remote:20,post:async c=>{vm.runInContext(`gameStorage.setItem('${key}',JSON.stringify({xp:17}))`,c);return {ok:true,status:200}}});await t.run('sync()');assert.equal(t.xp(),27,'in-flight progress preserved');
 t=setup({local:15,remote:20,post:async()=>({ok:false,status:413})});await assert.rejects(t.run('sync()'),/write:413/);assert.equal(t.xp(),15);assert.equal(t.reloads(),0);
 t=setup({remote:10});await t.run('sync()');assert.equal(t.reloads(),0);assert.equal(t.writes(),0);
 t=setup();t.ctx.fetch=async()=>({ok:false,status:401});await t.run('sync(true)');assert.equal(t.ui['#signin-save'].hidden,false);assert.equal(t.writes(),0);
 t=setup();t.ctx.fetch=async()=>{throw Error('offline')};await assert.rejects(t.run('sync()'),/offline/);assert.equal(t.xp(),10);
 t=setup();t.run("metadata=async()=>{throw Error('storage unavailable')}");await assert.rejects(t.run("readMetadata('baseline',{})"));assert.ok(t.memory.has('hanzi-user:player:baseline'),'failed migration retains original');
 t=setup({local:45});t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'player',revision:5,data:{},receipts:{reset:'fresh'}})});
 await t.run('sync()');assert.equal(t.memory.has('hanzi-user:player:'+key),false,'remote reset discards stale offline progress');assert.equal(t.reloads(),1);
 t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')");assert.equal(t.memory.has('hanzi-user:player:'+key),false,'stale tab cannot write after reset');
 // The new API keeps a JSON-object wire contract; an accidental old
 // backend returning a storage envelope cannot replace a local save.
 t=setup({local:45});t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'player',revision:5,data:['hanzi-gzip-json-v1',100,'bad'],receipts:{reset:'new'}})});
 await assert.rejects(t.run('sync()'),/Invalid cloud save object/);assert.equal(t.xp(),45);assert.equal(t.reloads(),0);assert.equal(t.writes(),0);
 t=setup({local:45});t.ctx.localStorage.setItem=()=>{throw Object.assign(Error('full'),{name:'QuotaExceededError'})};
 assert.throws(()=>t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')"),/full/);
 assert.match(t.ui['#save-status'].textContent,/chưa được lưu/);assert.equal(t.xp(),45);
 t=setup({local:45});t.ctx.fetch=async()=>({ok:false,status:426});await assert.rejects(t.run('sync(true)'),/read:426/);assert.throws(()=>t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')"),/upgrade-required/);assert.equal(t.xp(),45);assert.equal(t.writes(),0);
 t=setup({local:45,base:10,post:async()=>({ok:false,status:426})});await assert.rejects(t.run('sync()'),/write:426/);assert.throws(()=>t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')"),/upgrade-required/);assert.equal(t.xp(),45);assert.equal(t.writes(),1);
 // Preview mode must never touch the real scoped save or send a POST.
 t=setup({local:45});let requests=0;
 t.ctx.fetch=async()=>{requests++;return {ok:false,status:503,headers:{get:n=>n==='X-HH-Hosting'?'standalone':n==='X-HH-Preview'?'local-only':null}}};
 await t.run('sync(true)');
 assert.equal(t.run('localPreview'),true);
 t.run("gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify({xp:99}))");
 assert.equal(t.memory.get('hanzi-cloudflare-preview-v1:'+key),JSON.stringify({xp:99}));
 assert.equal(t.memory.get('hanzi-active-player'),'player');
 assert.equal(t.xp(),45);
 await t.run('sync()');assert.equal(requests,1);assert.equal(t.writes(),0);
 assert.match(t.ui['#save-status'].textContent,/Chơi thử/);
 // On a fresh real-account bootstrap, no preview data is merged.
 t=setup({local:10,remote:20});t.memory.set('hanzi-cloudflare-preview-v1:'+key,JSON.stringify({xp:99}));
 t.ctx.fetch=async()=>({ok:true,status:200,headers:{get:n=>n==='X-HH-Hosting'?'standalone':null},json:async()=>({owner:'player',revision:1,data:{[key]:{xp:20}},receipts:{}})});
 await t.run('sync(true)');assert.equal(t.xp(),20);assert.equal(t.writes(),0);
 console.log('cloud-save: incoming data, active games, in-flight changes, failures, unchanged data, invalid envelope rejection and quota warning passed');
})().catch(e=>{console.error(e);process.exitCode=1});
