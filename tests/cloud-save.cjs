const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {cloudSaveBeforeBoot}=require('./cloud-save-source.cjs');
const key='hanzi-garden-progress-v2';
const definitionSource=cloudSaveBeforeBoot(fs.readFileSync('public/cloud-save.js','utf8'));
assert.match(definitionSource,/withLegacyReceiptLock\(async\(\)=>\{/,'nested account receipt callback retained');
assert.match(definitionSource,/function setupProgressTransfer\(/,'transfer definitions retained');
assert.doesNotThrow(()=>new vm.Script(definitionSource));
assert.throws(()=>cloudSaveBeforeBoot('const callback=async()=>{}'),/exactly one/);
assert.throws(()=>cloudSaveBeforeBoot('(async()=>{\n})()\n(async()=>{\n})()'),/exactly one/);
function setup({local=10,remote=20,base=10,hash='#collection',post,sharedMemory,standaloneShell=false}={}){
 const memory=sharedMemory??new Map([['hanzi-active-player','player'],['hanzi-user:player:'+key,JSON.stringify({xp:local})],['hanzi-user:player:baseline',JSON.stringify({[key]:{xp:base}})]]);
 const ui={};let reloads=0,writes=0;
 const ctx={console,Blob,File,AbortController,crypto:require('node:crypto').webcrypto,location:{hash,reload(){reloads++}},localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},document:{documentElement:{dataset:standaloneShell?{hhHosting:'standalone'}:{}},querySelector:s=>s==='dialog[open]'?null:(ui[s]??={dataset:{}})},setTimeout:()=>1,clearTimeout(){},fetch:async(url,opts)=>{
  if(opts.method==='POST'){writes++;if(post)return post(ctx);return {ok:true,status:200}}
  return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:remote}},receipts:{}})};
 }};
 // The real Fetch API always supplies Headers, including on 401/error responses.
 let fetchImpl=ctx.fetch;
 Object.defineProperty(ctx,'fetch',{get:()=>async(...args)=>{const r=await fetchImpl(...args);return {headers:{get:()=>null},...r}},set:fn=>{fetchImpl=fn}});
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('public/save-merge.js','utf8'),ctx);
 vm.runInContext(definitionSource+'\nappReady=true;',ctx);
 vm.runInContext("const metadataMemory=new Map(); metadataAt=async(action,id,value)=>{if(action==='get')return metadataMemory.get(id);if(action==='put')metadataMemory.set(id,value);else metadataMemory.delete(id)}",ctx);
 vm.runInContext('waitSyncRetry=async()=>{}',ctx);
 return {ctx,memory,ui,run:s=>vm.runInContext(s,ctx),reloads:()=>reloads,writes:()=>writes,xp:()=>JSON.parse(memory.get('hanzi-user:player:'+key)).xp};
}
let completed=false;
process.once('beforeExit',()=>{if(!completed&&!process.exitCode){console.error('cloud-save suite exited before all async assertions completed');process.exitCode=1;}});
(async()=>{
 // A signed-in standalone browser must never migrate or parse unrelated
 // legacy guest progress, even if an older build left malformed JSON behind.
 {
  const t=setup({standaloneShell:true,local:10,remote:10});
  const legacy='hanzi-garden-v1',guest='hanzi-user:guest:'+key;
  t.memory.set(legacy,'old unscoped data');
  t.memory.set(guest,'partial JSON {');
  assert.equal((await t.run('sync(true)')).synced,true);
  assert.equal(t.xp(),10);assert.equal(t.writes(),0);
  assert.equal(t.memory.get(legacy),'old unscoped data');
  assert.equal(t.memory.get(guest),'partial JSON {');
  assert.equal(t.memory.has('hanzi-user:guest:'+legacy),false);
  assert.equal(t.memory.has('hanzi-legacy-imported'),false);
  assert.equal((await t.run('sync()')).synced,true);
 }
 // Server-verified conditional reads use an immutable acknowledged snapshot,
 // not the local merge baseline. A successful CAS advances the exact cache;
 // other-device progress, account changes and malformed receipts cannot reuse it.
 {
  const t=setup({standaloneShell:true,local:10,remote:10});
  const a='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64);
  let remote={owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}},tag=a;
  const calls=[];
  const header=()=>({get:name=>name==='X-HH-Progress-Tag'?tag:null});
  t.ctx.fetch=async(_,opts)=>{
   calls.push({method:opts.method||'GET',known:opts.headers?.['X-HH-Progress-Tag'],protocol:opts.headers?.['X-HH-Progress-Protocol']});
   if(opts.method==='POST'){
    const body=JSON.parse(opts.body);assert.equal(body.revision,remote.revision);
    remote={owner:body.owner,revision:remote.revision+1,data:body.data,receipts:{...remote.receipts,[body.device]:body.mutation}};tag=b;
    return {ok:true,status:200,headers:header()};
   }
   const value=opts.headers?.['X-HH-Progress-Tag']===tag?{unchanged:true,owner:remote.owner,revision:remote.revision,receipts:remote.receipts}:remote;
   return {ok:true,status:200,headers:header(),json:async()=>JSON.parse(JSON.stringify(value))};
  };
  assert.equal((await t.run('sync(true)')).synced,true);
  assert.deepEqual(calls[0],{method:'GET',known:undefined,protocol:'1'});
  t.memory.set('hanzi-user:player:'+key,JSON.stringify({xp:12}));
  assert.equal((await t.run('sync()')).synced,true);
  assert.deepEqual(calls.slice(1).map(x=>[x.method,x.known,x.protocol]),[['GET',a,'1'],['POST',undefined,'1']]);
  assert.equal(remote.data[key].xp,12);
  assert.equal((await t.run('sync()')).synced,true);assert.equal(calls.at(-1).known,b);
  remote={...remote,revision:3,data:{[key]:{xp:20}}};tag=c;
  await t.run('sync()');assert.equal(calls.at(-1).known,b);assert.equal(t.xp(),20);
  // An exact tag sent with wrong receipt metadata is not a successful sync.
  t.ctx.fetch=async(_,opts)=>{assert.equal(opts.headers['X-HH-Progress-Tag'],c);return {ok:true,status:200,headers:header(),json:async()=>({unchanged:true,owner:'player',revision:3,receipts:{forged:'bad'}})}};
  await assert.rejects(t.run('readCloud(false,true)'),e=>e.name==='SyntaxError');assert.equal(t.xp(),20);
  // Missing proof from the server (or an older rollback) never authorizes a compact response.
  t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({unchanged:true,owner:'player',revision:3,receipts:{}})});
  await assert.rejects(t.run('readCloud(false,true)'),e=>e.name==='SyntaxError');
 }
 // Negotiated protocol 2 moves lossless gzip decoding onto the browser,
 // across ordinary reads and recall preflight, preserving client admission
 // and rejecting invalid data before any write or install.
 {
  const t=setup({standaloneShell:true,local:10,remote:10});
  Object.assign(t.ctx,{DecompressionStream,TextDecoder,atob});
  const {gzipSync}=require('node:zlib');
  const large={[key]:{xp:10},future:{unicode:'中文 Tiếng Việt '.repeat(160000)}};
  const encode=data=>{const json=JSON.stringify(data);return ['hanzi-gzip-json-v1',Buffer.byteLength(json),gzipSync(json).toString('base64')];};
  const packed=encode(large),wire={owner:'player',revision:1,receipts:{},packed};
  let requests=0;
  const replyPacked=body=>({status:200,ok:true,headers:{get:k=>k==='X-HH-Progress-Packed'?'1':null},json:async()=>JSON.parse(JSON.stringify(body))});
  t.ctx.fetch=async(url,options)=>{requests++;assert.equal(options.headers['X-HH-Progress-Protocol'],'2');return replyPacked(wire);};
  const loaded=await t.run('readCloud()');
  assert.deepEqual(JSON.parse(JSON.stringify(loaded.data)),large);
  assert.deepEqual(JSON.parse(JSON.stringify((await t.run('readRecallPreflight()')).data)),large);
  assert.equal(requests,2);
  for(const malformed of [
    {...wire,packed:[packed[0],packed[1]-1,packed[2]]},
    {...wire,packed:[packed[0],packed[1]+1,packed[2]]},
    {...wire,packed:[packed[0],12000001,packed[2]]},
    {...wire,packed:[packed[0],packed[1],'AAAA']},
    {...wire,packed:encode({future:{}})},
    {...wire,packed:encode(['invalid'])},
    {...wire,receipts:{bad:4}},
    {...wire,data:{}}
  ]){
    t.ctx.fetch=async()=>replyPacked(malformed);
    await assert.rejects(t.run('readCloud()'),e=>e.name==='SyntaxError');
    assert.equal(t.xp(),10);assert.equal(t.writes(),0);
  }
  // A rollback to a server that knows only ordinary JSON is compatible.
  t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}})});
  assert.equal((await t.run('sync(true)')).synced,true);
 }
 // Explicit activation reloads only after the installed worker accepts
 // and activates; no close/reopen advice, failed updates remain retryable.
 {
  const t=setup({standaloneShell:true,local:10,remote:10});
  const label={},overlay={hidden:true},retry={};
  const nodes={'app-loading':overlay,'app-loading-status':label,'app-loading-retry':retry};
  t.ctx.document.getElementById=k=>nodes[k];
  t.ctx.MessageChannel=require('node:worker_threads').MessageChannel;
  const worker={state:'installed',addEventListener(){},removeEventListener(){},postMessage(data,[port]){
    assert.equal(data.type,'hh-activate-shell');assert.equal(data.release,'a'.repeat(64));
    this.state='activated';port.postMessage({result:'accepted'});port.close();
  }};
  const reg={waiting:worker,active:{}};
  t.ctx.navigator={onLine:true,serviceWorker:{getRegistration:async()=>reg}};
  t.ctx.location.hash='#play/x';assert.match((await t.run("applyShellUpdate()")).message,/Hoàn tất/);assert.equal(t.reloads(),0);
  t.ctx.location.hash='#collection';
  const result=await t.run("applyShellUpdate('"+'a'.repeat(64)+"')");
  assert.equal(result.reloading,true);assert.equal(t.reloads(),1);assert.equal(t.xp(),10);
  const blocked=setup({standaloneShell:true});
  blocked.ctx.document.getElementById=k=>nodes[k];blocked.ctx.MessageChannel=t.ctx.MessageChannel;
  blocked.ctx.navigator={onLine:true,serviceWorker:{getRegistration:async()=>({waiting:{state:'installed',postMessage(data,[port]){port.postMessage({result:'other-windows'});port.close();}}})}};
  assert.match((await blocked.run('applyShellUpdate()')).message,/cửa sổ khác/);
  assert.equal(blocked.reloads(),0);assert.equal(blocked.run('shellUpdateInProgress'),false);assert.equal(overlay.hidden,true);
 }
 // IDB-migrated origins can't explicitly activate a pre-reader release,
 // even if its revision is valid. Compatible waiting workers still activate.
 {
  const t=setup({standaloneShell:true,local:10,remote:10});const release='b'.repeat(64);
  t.memory.set('hanzi-legacy-idb-required-v1','1');
  t.ctx.document.getElementById=()=>({dataset:{}});t.ctx.MessageChannel=require('node:worker_threads').MessageChannel;
  let activation=0,readers=[];
  const worker={state:'installed',addEventListener(){},removeEventListener(){},postMessage(data,[port]){
   if(data.type==='hh-shell-info'){port.postMessage({release,legacyStorageReaders:readers});port.close();return;}
   assert.equal(data.type,'hh-activate-shell');assert.equal(data.requiredLegacyStorageReader,1);activation++;this.state='activated';port.postMessage({result:'accepted'});port.close();
  }};
  const reg={waiting:worker,active:{}};
  t.ctx.navigator={onLine:true,serviceWorker:{getRegistration:async()=>reg}};
  const result=await t.run(`applyShellUpdate('${release}')`);assert.match(result.message,/chưa hỗ trợ bản lưu/);assert.equal(activation,0);assert.equal(t.reloads(),0);
  readers=[1];assert.equal((await t.run(`applyShellUpdate('${release}')`)).reloading,true);
  assert.equal(t.reloads(),1);assert.equal(activation,1);assert.equal(t.xp(),10);
 }
 // A newer compatible release can replace an already waiting downgrade.
 {
  const t=setup({standaloneShell:true});t.memory.set('hanzi-legacy-idb-required-v1','1');
  t.ctx.document.getElementById=()=>({dataset:{}});t.ctx.MessageChannel=require('node:worker_threads').MessageChannel;
  let activated=0,updates=0;const old='b'.repeat(64),next='c'.repeat(64);
  const worker=(release,readers)=>({state:'installed',addEventListener(){},removeEventListener(){},postMessage(data,[port]){
   if(data.type==='hh-shell-info'){port.postMessage({release,legacyStorageReaders:readers});port.close();return;}
   assert.equal(release,next);assert.equal(data.requiredLegacyStorageReader,1);this.state='activated';activated++;port.postMessage({result:'accepted'});port.close();
  }});
  const reg={waiting:worker(old,[]),active:{},update:async()=>{updates++;reg.waiting=worker(next,[1]);return reg;}};
  t.ctx.navigator={onLine:true,serviceWorker:{getRegistration:async()=>reg}};
  t.ctx.fetch=async()=>({ok:true,json:async()=>({release:next,legacyStorageReaders:[1]})});
  assert.equal((await t.run(`applyShellUpdate('${next}')`)).reloading,true);assert.equal(updates,1);assert.equal(activated,1);assert.equal(t.reloads(),1);
 }
 // Provider error labels are bounded and whitelisted; no error HTML,
 // headers or request IDs are kept as learner diagnostics.
 {
  const t=setup({standaloneShell:true});t.ctx.TextDecoder=TextDecoder;
  const response=new Response('<html><h1>Error code: 1105</h1></html>',{status:503,headers:{'Content-Type':'text/html','cf-ray':'synthetic'}});
  t.ctx.fetch=async()=>({status:response.status,ok:response.ok,headers:response.headers,body:response.body});
  let error;try{await t.run('readCloud(false,true)')}catch(e){error=e;}
  assert.equal(error.providerCode,'CF1105');t.ctx.error=error;
  assert.equal(t.run("bootFailureCode(error,'SYNC')"),'SYNC-READ-503-CF1105');
  t.run("syncError(Object.assign(Error('read:503'),{syncOperation:'read',providerCode:'CF1102'}))");
  assert.match(t.ui['#save-status'].textContent,/Máy chủ quá tải/);
  assert.ok(t.run('recoveryDelay')>=15000);

 }
 // Actual legacy sync must not discard V2-shaped observations accidentally
 // recorded by older legacy actions when two devices change the same skill.
 {
  const book='hanzi-garden-v1',prefix='hanzi-user:player:',a=[1800000000000,'phone',3,'game'],b=[1800086400000,'tablet',1,'hint'];
  const card=history=>({h:'好',seen:1,memorySrs:{face:history}});
  const base={[key]:{xp:10},[book]:{'好':card({base:null,events:[]})}};
  const local={[key]:{xp:10},[book]:{'好':card({base:null,events:[],observations:{[JSON.stringify(a)]:a}})}};
  const remote={[key]:{xp:10},[book]:{'好':card({base:null,events:[b]})}};
  const t=setup({standaloneShell:true,local:10,remote:10});
  for(const [k,v] of Object.entries(local))t.memory.set(prefix+k,JSON.stringify(v));
  t.memory.set(prefix+'baseline',JSON.stringify(base));
  let posted;
  t.ctx.fetch=async(_,options)=>{
   if(options.method==='POST'){posted=JSON.parse(options.body).data;return {ok:true,status:200};}
   return {ok:true,status:200,json:async()=>({owner:'player',revision:2,data:remote,receipts:{}})};
  };
  assert.equal((await t.run('sync(true)')).synced,true);
  const history=posted[book]['好'].memorySrs.face;
  assert.deepEqual(history.observations,{[JSON.stringify(a)]:a});
  assert.deepEqual(history.events,[b]);
  assert.deepEqual(JSON.parse(t.memory.get(prefix+book)),posted[book],'installed exact merged book');
 }
 // Corruption in the authenticated account's own progress must still stop
 // sync, not silently replace it with the cloud snapshot or discard it.
 {
  const t=setup({standaloneShell:true,local:10,remote:10});
  const raw='hanzi-user:player:'+key;
  t.memory.set(raw,'partial JSON {');
  await assert.rejects(t.run('sync(true)'),e=>e.name==='SyntaxError');
  assert.equal(t.memory.get(raw),'partial JSON {');assert.equal(t.writes(),0);assert.equal(t.reloads(),0);
 }
 // Non-standalone guest migration still works as originally designed.
 {
  const t=setup({local:10,remote:10});
  t.memory.set('hanzi-garden-progress-v2','{"xp":12}');
  await t.run('sync(true)');
  assert.equal(t.memory.get('hanzi-legacy-imported'),'1');
  assert.equal(t.memory.has('hanzi-user:guest:'+key),false);
  assert.equal(t.xp(),12);assert.equal(t.writes(),1);
 }
 // A cached browser baseline containing the same immutable receipt with
 // different property ordering must not be treated as divergent evidence.
 {
  const nav='hanzi-match-navigation-v1',book='hanzi-garden-v1',prefix='hanzi-user:player:';
  const receipt={sessionId:'old-screen',kind:'due',observations:[{cardId:'fixture',deadline:1}],applied:['fixture']};
  const localNav={sessions:{'old-screen':{screenReceipt:receipt}}};
  const cloudNav={sessions:{'old-screen':{screenReceipt:{applied:['fixture'],observations:[{deadline:1,cardId:'fixture'}],kind:'due',sessionId:'old-screen'}}}};
  const local={[key]:{xp:10},[nav]:localNav,[book]:{fixture:{seen:1,wrong:0}}};
  const remote={[key]:{xp:20},[nav]:cloudNav,[book]:{fixture:{wrong:0,seen:1}}};
  const t=setup({standaloneShell:true,local:10,remote:20});
  for(const [k,v] of Object.entries(local))t.memory.set(prefix+k,JSON.stringify(v));
  t.memory.set(prefix+'baseline',JSON.stringify(local));
  t.ctx.fetch=async(_,o)=>{assert.notEqual(o.method,'POST');return {ok:true,status:200,json:async()=>({owner:'player',revision:2,data:remote,receipts:{}})}};
  assert.equal((await t.run('sync(true)')).synced,true);
  assert.equal(t.xp(),20);
  assert.deepEqual(JSON.parse(t.memory.get(prefix+nav)),cloudNav);
  // True conflicting receipt or affected card is still fenced; no POST.
  const bad={...remote,[nav]:{sessions:{'old-screen':{screenReceipt:{...receipt,observations:[{cardId:'fixture',deadline:2}]}}}}};
  t.ctx.bad=bad;t.ctx.localFixture=local;
  assert.throws(()=>t.run('mergeSave(localFixture,localFixture,bad)'),/recall-merge-conflict/);
 }
 console.log('Stale browser sync: legacy guest isolation and immutable receipt order PASS');
 let t=setup();
 // The raw metadata primitive is also used to recover an account Recall receipt
 // while its activation flag is closed; preserve owner-qualified metadata keys.
 await t.run("metadataAt('put','hanzi-user:other:recall-account-pending-v1',{owner:'other'})");
 assert.equal(await t.run("accountRecallMetadata('player','get')"),undefined);
 assert.equal((await t.run("accountRecallMetadata('other','get')")).owner,'other');
 await t.run("readMetadata('baseline',{})");assert.equal(t.memory.has('hanzi-user:player:baseline'),false,'legacy metadata removed only after migration');await t.run('sync()');assert.equal(t.xp(),20);assert.equal(t.reloads(),1);
 t=setup({hash:'#play/lesson-1'});await t.run('sync()');assert.equal(t.xp(),10);assert.equal(t.reloads(),0);assert.match(t.ui['#save-status'].textContent,/thoát bàn chơi/);t.ctx.location.hash='#collection';await t.run('sync()');assert.equal(t.xp(),20);
 t=setup({local:15,remote:20,post:async c=>{vm.runInContext(`gameStorage.setItem('${key}',JSON.stringify({xp:17}))`,c);return {ok:true,status:200}}});await t.run('sync()');assert.equal(t.xp(),27,'in-flight progress preserved');
 // The final metadata cleanup also yields to the learner and other tabs.
 for(const scenario of ['progress','reset','account']){
  t=setup({local:15,remote:20});t.ctx.scenario=scenario;
  t.run(`var originalMetadata=metadata;metadata=async(action,k,v)=>{
   const result=await originalMetadata(action,k,v);
   if(action==='delete'&&k==='pending'){
    if(scenario==='progress')gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify({xp:17}));
    if(scenario==='reset')store.setItem(scoped('reset-epoch'),'external-reset');
    if(scenario==='account')store.setItem('hanzi-active-player','other');
   }
   return result;
  }`);
  await t.run('sync()');
  assert.equal(t.xp(),scenario==='progress'?27:15,scenario+' during metadata cleanup');
  assert.equal(t.reloads(),1);
  assert.equal(t.writes(),1);
 }
 t=setup({local:15,remote:20,post:async()=>({ok:false,status:413})});await assert.rejects(t.run('sync()'),/write:413/);assert.equal(t.xp(),15);assert.equal(t.reloads(),0);
 t=setup({remote:10});await t.run('sync()');assert.equal(t.reloads(),0);assert.equal(t.writes(),0);
 t=setup();t.ctx.fetch=async()=>({ok:false,status:401});await t.run('sync(true)');assert.equal(t.ui['#signin-save'].hidden,false);assert.equal(t.writes(),0);
 t=setup();t.ctx.fetch=async()=>{throw Error('offline')};await assert.rejects(t.run('sync()'),/offline/);assert.equal(t.xp(),10);
 t=setup();t.run("metadata=async()=>{throw Error('storage unavailable')}");await assert.rejects(t.run("readMetadata('baseline',{})"));assert.ok(t.memory.has('hanzi-user:player:baseline'),'failed migration retains original');
 t=setup({local:45});t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'player',revision:5,data:{},receipts:{reset:'fresh'}})});
 await t.run('sync()');assert.equal(t.memory.has('hanzi-user:player:'+key),false,'remote reset discards stale offline progress');assert.equal(t.reloads(),1);
 t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')");assert.equal(t.memory.has('hanzi-user:player:'+key),false,'stale tab cannot write after reset');
 // Stale in-memory partitions cannot overwrite a newer tab even before
 // its storage event is delivered. Test both the target and other partitions.
 {
  const prefix='hanzi-user:player:',b='hanzi-garden-v1';
  for(const changed of [key,b]){
   t=setup({local:10,remote:10});t.run('captureLegacyView()');
   t.memory.set(prefix+changed,JSON.stringify({external:20}));
   let calls=0;t.ctx.action=()=>calls++;
   t.run(`gameStorage.runAction(()=>{action();gameStorage.setItem('${key}','{"xp":11}')})`);
   assert.equal(calls,0);
   assert.equal(t.memory.get(prefix+changed),'{"external":20}');
   assert.equal(t.run('gameStorage.fenced'),true);
   await t.run('sync()');assert.equal(t.writes(),0);
   t.run('retryLegacyFailure()');assert.equal(t.reloads(),1);
  }
  t=setup();t.run('captureLegacyView()');
  t.memory.set(prefix+b,'{"external":20}');
  assert.throws(()=>t.run(`gameStorage.setItem('${key}','{"xp":11}')`),/legacy-stale-view/);
  assert.equal(t.xp(),10);
  // Sequential actions in the same document must not falsely fence.
  t=setup();t.run('captureLegacyView()');
  t.run(`gameStorage.setItem('${key}','{"xp":11}');gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
  assert.equal(t.xp(),12);assert.equal(t.run('gameStorage.fenced'),false);
  // Another partition changes during a synchronous commit: rollback own
  // write, preserve external value, refuse replay of the now-stale draft.
  t=setup();t.run('captureLegacyView()');
  const write=t.ctx.localStorage.setItem;
  t.ctx.localStorage.setItem=(k,v)=>{write(k,v);if(k===prefix+key&&v==='{"xp":11}')t.memory.set(prefix+b,'{"external":20}')};
  assert.throws(()=>t.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":11}'))`),/legacy-write-conflict/);
  assert.equal(t.xp(),10);assert.equal(t.memory.get(prefix+b),'{"external":20}');
  assert.equal(t.run('gameStorage.fenced'),true);
  t.run('retryLegacyFailure()');assert.equal(t.reloads(),0);
  // An external change while waiting to retry a quota failure is also unsafe.
  t=setup();t.run('captureLegacyView()');
  const save=t.ctx.localStorage.setItem;t.ctx.localStorage.setItem=(k,v)=>{if(k===prefix+key)throw Error('full');save(k,v)};
  assert.throws(()=>t.run(`gameStorage.setItem('${key}','{"xp":11}')`),/full/);
  t.ctx.localStorage.setItem=save;t.memory.set(prefix+b,'{"external":20}');
  t.run('retryLegacyFailure()');assert.equal(t.reloads(),0);assert.equal(t.xp(),10);
  assert.equal(t.memory.get(prefix+b),'{"external":20}');
 }
 // An external tab can change the saved view after sync begins, before
 // or after POST, or during metadata acknowledgement. Never install its
 // progress from a stale in-memory document. Own actions remain valid.
 for(const phase of ['get','read','pending','post','baseline','cleanup']){
  t=setup({local:15,remote:20});t.run('captureLegacyView()');
  // Migrate the legacy fixture first so both read and baseline-write hooks
  // actually run on IndexedDB metadata, not on the migration branch.
  await t.run("readMetadata('baseline',{})");
  let changed=false,posts=0;const prefix='hanzi-user:player:';
  const change=()=>{if(!changed){changed=true;t.memory.set(prefix+key,'{"xp":17}')}};
  t.ctx.phase=phase;t.ctx.change=change;
  t.ctx.fetch=async(_,o)=>{
   if(o.method==='POST'){posts++;if(phase==='post')change();return {ok:true,status:200}}
   if(phase==='get')change();
   return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:20}},receipts:{}})};
  };
  t.run(`var oldMeta=metadata;metadata=async(action,k,v)=>{
    if(action==='get'&&k==='baseline'&&phase==='read')change();
    const result=await oldMeta(action,k,v);
    if(action==='put'&&k==='pending'&&phase==='pending')change();
    if(action==='put'&&k==='baseline'&&phase==='baseline'&&!store.getItem(scoped('baseline')))change();
    if(action==='delete'&&k==='pending'&&phase==='cleanup')change();
    return result;
  }`);
  await t.run('sync()');
  assert.equal(changed,true,phase+' fault hook executed');
  assert.equal(t.xp(),17,phase+' external progress retained');
  assert.equal(t.run('gameStorage.fenced'),true,phase+' stale view fenced');
  assert.equal(posts,['get','read','pending'].includes(phase)?0:1,phase+' POST count');
  assert.equal(t.reloads(),0,phase+' no silent reload');
  if(phase==='post')assert.ok(await t.run("readMetadata('pending',null)"),'retain accepted mutation receipt');
 }
 t=setup({local:15,remote:20});t.run('captureLegacyView()');
 t.run(`var ownMeta=metadata;metadata=async(action,k,v)=>{
   const result=await ownMeta(action,k,v);
   if(action==='delete'&&k==='pending')gameStorage.setItem('${key}','{"xp":17}');
   return result;
 }`);
 await t.run('sync()');assert.equal(t.xp(),27);assert.equal(t.writes(),1);assert.equal(t.reloads(),1);
 // Two documents share a device ID and IndexedDB receipts. Losing the
 // response to A after acceptance must not allow B to replace A's pending
 // receipt and replay the same delta after a revision conflict.
 {
  const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}};
  const entered=deferred(),queued=deferred(),unexpectedPost=deferred(),release=deferred();
  const a=setup({local:15,remote:20,hash:'#play/lesson-1'});
  const b=setup({sharedMemory:a.memory,hash:'#play/lesson-1'});
  const meta=new Map([['baseline',{[key]:{xp:10}}]]);
  a.memory.delete('hanzi-user:player:baseline');
  let cloud={owner:'player',revision:1,data:{[key]:{xp:20}},receipts:{}},posts=0,requests=0,tail=Promise.resolve();
  const locks={request(name,options,callback){
   assert.equal(name,'hem-hanzi-legacy-receipt');assert.equal(options.mode,'exclusive');
   if(++requests===2)queued.resolve();
   const task=tail.then(callback);tail=task.catch(()=>{});return task;
  }};
  for(const [label,tab] of [['A',a],['B',b]]){
   tab.ctx.navigator={locks};tab.ctx.sharedMeta=meta;
   tab.run("captureLegacyView();metadata=async(action,k,v)=>{if(action==='get')return sharedMeta.get(k);if(action==='put')sharedMeta.set(k,v);else sharedMeta.delete(k)}");
   tab.ctx.fetch=async(_,o)=>{
    if(o.method!=='POST')return {ok:true,status:200,json:async()=>cloud};
    posts++;const req=JSON.parse(o.body);
    if(label==='A'){entered.resolve();await release.promise;}
    else unexpectedPost.resolve();
    if(req.revision!==cloud.revision)return {ok:false,status:409};
    cloud={...cloud,revision:cloud.revision+1,data:req.data,receipts:{...cloud.receipts,[req.device]:req.mutation}};
    if(label==='A')throw Error('lost response');
    return {ok:true,status:200};
   };
  }
  const first=assert.rejects(a.run('sync()'),/lost response/);
  await entered.promise;
  const second=b.run('sync()');
  await Promise.race([queued.promise,unexpectedPost.promise,second]);
  const during=posts;release.resolve();await first;await second;
  assert.equal(during,1,'second tab cannot POST while first owns receipt lock');
  assert.equal(requests,2);assert.equal(posts,1,'accepted delta not replayed');
  assert.equal(cloud.data[key].xp,25);assert.equal(meta.get('baseline')[key].xp,15);
  assert.equal(meta.has('pending'),false);
  assert.equal(a.run('running'),false);assert.equal(b.run('running'),false);
 }
 // Identity may change while waiting for the cross-document lock.
 {
  t=setup({local:15});t.run('captureLegacyView()');
  let resume;const gate=new Promise(r=>resume=r);
  t.ctx.navigator={locks:{request:async(_n,_o,callback)=>{await gate;return callback()}}};
  let requests=0;t.ctx.fetch=async()=>{requests++;throw Error('unexpected request')};
  const pending=t.run('sync()');t.memory.set('hanzi-active-player','other');resume();await pending;
  assert.equal(requests,0);assert.equal(t.reloads(),1);assert.equal(t.run('running'),false);
 }
 // Reopen a fresh document after interruption between incoming install
 // and baseline acknowledgement; never count downloaded progress again.
 for(const phase of ['before-install','after-install','partial','unexpected']){
  const prefix='hanzi-user:player:',book='hanzi-garden-v1',marker='incoming-install-v1';
  const first=setup({local:15,remote:20});
  first.memory.delete(prefix+'baseline');
  const shared=new Map([['baseline',{[key]:{xp:10}}]]);
  let cloud={owner:'player',revision:1,data:{[key]:{xp:20},[book]:{fixture:{seen:2}}},receipts:{}},posts=0;
  const transport=async(_,o)=>{
   if(o.method==='POST'){
    posts++;const req=JSON.parse(o.body);
    cloud={...cloud,revision:cloud.revision+1,data:req.data,receipts:{...cloud.receipts,[req.device]:req.mutation}};
   }
   return {ok:true,status:200,json:async()=>cloud};
  };
  const attach=tab=>{
   tab.ctx.shared=shared;tab.ctx.fetch=transport;
   tab.run("captureLegacyView();metadata=async(a,k,v)=>{if(a==='get')return shared.get(k);if(a==='put')shared.set(k,v);else shared.delete(k)}");
  };
  attach(first);first.ctx.phase=phase;
  first.run(`var ordinary=metadata;metadata=async(a,k,v)=>{
   if(a==='put'&&k==='baseline'&&phase==='after-install'&&JSON.parse(store.getItem(scoped('${key}'))||'{}').xp===27)throw Error('interrupted');
   const result=await ordinary(a,k,v);
   if(a==='put'&&k==='incoming-install-v1'&&phase!=='after-install')throw Error('interrupted');
   if(a==='delete'&&k==='pending'&&phase==='after-install')gameStorage.setItem('${key}','{"xp":17}');
   return result;
  }`);
  await assert.rejects(first.run('sync()'),/interrupted/);
  assert.equal(posts,1);assert.ok(shared.has(marker));
  assert.equal(first.xp(),phase==='after-install'?27:15);
  if(phase==='partial')first.memory.set(prefix+book,JSON.stringify(cloud.data[book]));
  if(phase==='unexpected')first.memory.set(prefix+key,'{"xp":99}');
  const reopened=setup({sharedMemory:first.memory});attach(reopened);
  await reopened.run('sync(true)');
  if(phase==='partial'||phase==='unexpected'){
   assert.equal(reopened.run('gameStorage.fenced'),true);
   assert.ok(shared.has(marker));assert.equal(posts,1);
   assert.equal(reopened.xp(),phase==='unexpected'?99:15);
   if(phase==='partial')assert.deepEqual(JSON.parse(reopened.memory.get(prefix+book)),cloud.data[book]);
  }else{
   assert.equal(reopened.run('gameStorage.fenced'),false);
   assert.equal(shared.has(marker),false);
   assert.equal(cloud.data[key].xp,phase==='after-install'?27:25);
   assert.equal(reopened.xp(),cloud.data[key].xp);
   assert.equal(posts,phase==='after-install'?2:1);
  }
 }
 // The new API keeps a JSON-object wire contract; an accidental old
 // backend returning a storage envelope cannot replace a local save.
 t=setup({local:45});t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'player',revision:5,data:['hanzi-gzip-json-v1',100,'bad'],receipts:{reset:'new'}})});
 await assert.rejects(t.run('sync()'),/Invalid cloud save object/);assert.equal(t.xp(),45);assert.equal(t.reloads(),0);assert.equal(t.writes(),0);
 t=setup({local:45});t.ctx.localStorage.setItem=()=>{throw Object.assign(Error('full'),{name:'QuotaExceededError'})};
 assert.throws(()=>t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')"),/full/);
 assert.match(t.ui['#save-status'].textContent,/chưa được lưu/);assert.equal(t.xp(),45);
 // Real legacy storage boundary: all writes are staged until the outer
 // action finishes, including nested reward and checkpoint writes.
 {
  const b='hanzi-garden-v1',n='hanzi-match-navigation-v1',l='hanzi-match-hsk-v1';
  const prefix='hanzi-user:player:';
  const values={[b]:{card:{seen:1}},[key]:{xp:11},[n]:{checkpoint:'matched'},[l]:{current:2}};
  for(const fail of [b,key,n,l]){
   t=setup({local:10,remote:10});t.ctx.values=values;
   const raw=t.ctx.localStorage.setItem;let failing=true,actions=0;
   t.ctx.localStorage.setItem=(k,v)=>{if(failing&&k===prefix+fail)throw Object.assign(Error('full'),{name:'QuotaExceededError'});raw(k,v)};
   t.ctx.action=()=>actions++;
   const before=new Map(t.memory);
   assert.throws(()=>t.run(`gameStorage.runAction(()=>{
     action();gameStorage.setItem('${b}',JSON.stringify(values['${b}']));
     gameStorage.runAction(()=>gameStorage.setItem('${key}',JSON.stringify(values['${key}'])));
     gameStorage.setItem('${l}',JSON.stringify(values['${l}']));
   },()=>gameStorage.setItem('${n}',JSON.stringify(values['${n}'])))`),/full/);
   for(const k of [b,key,n,l])assert.equal(t.memory.get(prefix+k),before.get(prefix+k),fail+' rollback '+k);
   assert.equal(t.run('gameStorage.fenced'),true);
   t.run('gameStorage.runAction(action)');assert.equal(actions,1);
   await t.run('sync()');assert.equal(t.writes(),0);
   failing=false;t.run('retryLegacyFailure()');assert.equal(t.reloads(),1);assert.equal(actions,1);
   assert.equal(t.run('gameStorage.fenced'),true,'old document stays fenced until reload');
   for(const [k,v] of Object.entries(values))assert.deepEqual(JSON.parse(t.memory.get(prefix+k)),v);
  }
  // A subsequent reset/account switch or changed partition must not replay.
  for(const conflict of ['account','epoch','partition']){
   t=setup();t.ctx.values=values;
   const raw=t.ctx.localStorage.setItem;let failing=true;
   t.ctx.localStorage.setItem=(k,v)=>{if(failing&&k===prefix+n)throw Error('full');raw(k,v)};
   assert.throws(()=>t.run(`gameStorage.runAction(()=>{for(const [k,v] of Object.entries(values))gameStorage.setItem(k,JSON.stringify(v))})`),/full/);
   failing=false;
   if(conflict==='account')t.memory.set('hanzi-active-player','other');
   if(conflict==='epoch')t.memory.set(prefix+'reset-epoch','new');
   if(conflict==='partition')t.memory.set(prefix+key,'{"xp":42}');
   t.run('retryLegacyFailure()');
   assert.equal(t.reloads(),0);assert.equal(t.run('gameStorage.fenced'),true);
   assert.equal(t.memory.get(prefix+key),conflict==='partition'?'{"xp":42}':'{"xp":10}');
  }
  // Cloud commit followed by local install failure: keep acknowledged
  // baseline and retry from server instead of applying the local delta twice.
  t=setup({local:15,remote:20});let remote={owner:'player',revision:1,data:{[key]:{xp:20}},receipts:{}},posts=0;
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){posts++;const req=JSON.parse(o.body);remote={...remote,revision:2,data:req.data,receipts:{[req.device]:req.mutation}};return {ok:true,status:200}}return {ok:true,status:200,json:async()=>remote}};
  const raw=t.ctx.localStorage.setItem;let failing=true;
  t.ctx.localStorage.setItem=(k,v)=>{if(failing&&k===prefix+key&&JSON.parse(v).xp===25)throw Error('full');raw(k,v)};
  await assert.rejects(t.run('sync()'),/full/);assert.equal(t.xp(),15);assert.equal(posts,1);
  assert.equal((await t.run("readMetadata('baseline',{})"))[key].xp,15);
  assert.equal(t.run('gameStorage.fenced'),true);failing=false;t.run('retryLegacyFailure()');
  assert.equal(t.reloads(),1);
  // A mocked reload does not create a new document. Reinitialize its
  // transient install fence before exercising the new boot with the same DB.
  t.run('legacyInstallInProgress=false;legacyReloadPending=false;legacyObserved=null');
  await t.run('sync(true)');assert.equal(t.xp(),25);assert.equal(posts,1);
 }
 t=setup({local:45});t.ctx.fetch=async()=>({ok:false,status:426});await assert.rejects(t.run('sync(true)'),/read:426/);assert.throws(()=>t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')"),/upgrade-required/);assert.equal(t.xp(),45);assert.equal(t.writes(),0);
 t=setup({local:45,base:10,post:async()=>({ok:false,status:426})});await assert.rejects(t.run('sync()'),/write:426/);assert.throws(()=>t.run("gameStorage.setItem('hanzi-garden-progress-v2','{}')"),/upgrade-required/);assert.equal(t.xp(),45);assert.equal(t.writes(),1);
 // 503 recovery: read retry, ambiguous committed write, bounded failed write,
 // and explicit server gate. Never re-send without a fresh owner/epoch check.
 {
  const success=data=>({ok:true,status:200,json:async()=>data});
  const unavailable={ok:false,status:503};
  let reads=0,posts=0;
  const remote=()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}});
  t=setup({local:15});t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){posts++;return success({})}return ++reads===1?unavailable:success(remote())};
  await t.run('sync()');assert.equal(reads,2);assert.equal(posts,1);assert.equal(t.xp(),15);
  t=setup({local:15});reads=posts=0;let cloud=remote();
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){posts++;const sent=JSON.parse(o.body);cloud={...cloud,revision:2,data:sent.data,receipts:{[sent.device]:sent.mutation}};return unavailable}reads++;return success(cloud)};
  await t.run('sync()');assert.equal(posts,1);assert.equal(reads,2);assert.equal(t.xp(),15);assert.equal(await t.run("readMetadata('pending',null)"),null);
  t=setup({local:15});reads=posts=0;t.ctx.fetch=async(_,o)=>o.method==='POST'?(posts++,unavailable):(reads++,success(remote()));
  await assert.rejects(t.run('sync()'),/write:503/);assert.equal(posts,2);assert.equal(reads,2);assert.equal(t.xp(),15);assert.ok(await t.run("readMetadata('pending',null)"));
  t=setup({local:15});reads=0;t.ctx.fetch=async()=>{reads++;return unavailable};
  await assert.rejects(t.run('sync()'),/read:503/);assert.equal(reads,2);assert.equal(t.xp(),15);
  t=setup({local:15});reads=0;t.ctx.fetch=async()=>{reads++;return {...unavailable,headers:{get:n=>n==='X-HH-Progress-Error'?'progress-gated':null}}};
  await assert.rejects(t.run('sync()'),e=>e.message==='read:503'&&e.progressReason==='progress-gated');assert.equal(reads,1);assert.equal(t.xp(),15);
  t=setup({local:15});reads=posts=0;t.ctx.fetch=async(_,o)=>o.method==='POST'?(posts++,unavailable):success(++reads===1?remote():{...remote(),receipts:{reset:'new-epoch'}});
  await assert.rejects(t.run('sync()'),/write:503/);assert.equal(posts,1);assert.equal(t.xp(),15);assert.equal(t.reloads(),0);
 }
 // A locally committed receipt can be adopted without reloading only if
 // every raw partition still matches the exact durable after snapshot.
 {
  const t=setup({remote:10,local:10});
  t.run('captureLegacyView()');
  const raw=t.run('accountRecallHost({owner:scope,epoch:activeEpoch}).readSnapshot()');
  t.ctx.after=raw;let adopted=0;t.ctx.adopt=()=>adopted++;
  t.memory.set('hanzi-user:player:'+key,JSON.stringify({xp:11}));
  assert.equal(t.run('adoptLocalRecallResult(after,adopt)'),false);assert.equal(adopted,0);
  t.ctx.after=t.run('accountRecallHost({owner:scope,epoch:activeEpoch}).readSnapshot()');
  assert.equal(t.run('adoptLocalRecallResult(after,adopt)'),true);assert.equal(adopted,1);
  assert.equal(t.run('legacyViewCurrent()'),true);assert.equal(t.reloads(),0);
 }
 // A verified warm boot no longer waits for a full save upload.
 {
  const warm=setup({local:15,remote:10,base:10,standaloneShell:true});
  const result=await warm.run('sync(true)');
  assert.equal(result.backgroundWrite,true);assert.equal(result.synced,false);
  assert.equal(warm.xp(),15);assert.equal(warm.writes(),0);assert.equal(warm.reloads(),0);
  assert.equal((await warm.run('sync()')).synced,true);assert.equal(warm.writes(),1);
  const incoming=setup({local:15,remote:20,base:10,standaloneShell:true});
  assert.equal((await incoming.run('sync(true)')).synced,true);assert.equal(incoming.xp(),25);
  assert.equal(incoming.writes(),1,'incoming cloud state must still merge before boot');
 }
 // Connection timeout recovery (native fetch AbortError and transport errors).
 // A retry must either acknowledge the original receipt or reuse its wire
 // identity; a late response cannot cause a second increment.
 {
  const ok=data=>({ok:true,status:200,json:async()=>data});
  const timeout=()=>Object.assign(Error('deadline'),{name:'AbortError'});
  const remote=()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}});
  let reads=0,posts=0;
  t=setup({local:15});
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){posts++;return ok({})}if(++reads===1)throw timeout();return ok(remote())};
  await t.run('sync()');assert.equal(reads,2);assert.equal(posts,1);assert.equal(t.xp(),15);
  for(const incoming of [false,true]){
   const session=setup({local:15});let accepted=false;const attempts=[];
   // Retain the cold-account startup recovery test (warm verified boot now defers upload).
   session.run("scope='previous-account'");
   session.ctx.fetch=async(_,o)=>{
    if(o.method==='POST'){attempts.push(o.body);if(!accepted)throw timeout();return ok({})}
    const data=remote();if(incoming)data.data[key].xp=20;
    return {...ok(data),headers:{get:k=>k==='X-HH-Hosting'?'standalone':null}};
   };
   if(incoming)await assert.rejects(session.run('sync(true)'),e=>e.syncOperation==='write');
   else{
    assert.equal((await session.run('sync(true)')).localRecovery,true);
    assert.equal(session.run('syncWriteBlocked'),'WRITE-TIMEOUT');
    assert.ok(await session.run("readMetadata('pending',null)"));
    // Startup keeps a verified-unsent write after one upload; the background retry resends it unchanged.
    assert.equal(attempts.length,1);
    accepted=true;assert.equal((await session.run('sync()')).synced,true);
    assert.equal(attempts[1],attempts[0]);assert.equal(session.run('syncWriteBlocked'),'');
   }
  }
  const urls=[];
  t=setup({local:10});t.ctx.fetch=async url=>{urls.push(url);return urls.length===1?{ok:true,status:200,json:async()=>{throw timeout()}}:ok(remote())};
  await t.run('sync(true)');assert.equal(urls.length,2);assert.match(urls[1],/^\/api\/progress\?retry=/);
  t=setup({local:15});reads=0;t.ctx.fetch=async()=>{reads++;throw timeout()};
  await assert.rejects(t.run('sync()'),e=>e.name==='AbortError'&&e.syncOperation==='read');
  assert.equal(reads,2);assert.equal(t.xp(),15);assert.equal(await t.run("readMetadata('pending',null)"),null);
  t=setup({local:15});reads=posts=0;let cloud=remote();
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){posts++;const sent=JSON.parse(o.body);cloud={...cloud,revision:2,data:sent.data,receipts:{[sent.device]:sent.mutation}};throw timeout()}reads++;return ok(cloud)};
  await t.run('sync()');assert.equal(posts,1);assert.equal(reads,2);assert.equal(t.xp(),15);
  assert.equal(await t.run("readMetadata('pending',null)"),null);
  t=setup({local:15});const bodies=[];reads=0;
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){bodies.push(o.body);if(bodies.length===1)throw timeout();return ok({})}reads++;return ok(remote())};
  await t.run('sync()');assert.equal(bodies.length,2);assert.equal(bodies[0],bodies[1]);assert.equal(reads,2);
  t=setup({local:15});bodies.length=0;cloud=remote();let accept=false;
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){
   bodies.push(o.body);if(!accept)throw timeout();const sent=JSON.parse(o.body);
   cloud={...cloud,revision:cloud.revision+1,data:sent.data,receipts:{[sent.device]:sent.mutation}};return ok({});
  }return ok(cloud)};
  await assert.rejects(t.run('sync()'),e=>e.name==='AbortError'&&e.syncOperation==='write');
  assert.equal(bodies.length,2);assert.equal(bodies[0],bodies[1]);const pending=await t.run("readMetadata('pending',null)");
  assert.equal(pending.id,JSON.parse(bodies[0]).mutation);assert.equal(pending.revision,1);assert.equal(t.xp(),15);
  // New local work after an uncertain write is not included in a replay of the old mutation.
  t.run("gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify({xp:17}))");
  accept=true;await t.run('sync()');assert.equal(bodies[2],bodies[0]);assert.equal(t.xp(),17);
  await t.run('sync()');assert.equal(cloud.data[key].xp,17);assert.equal(t.xp(),17);
  t=setup({local:15});reads=posts=0;
  t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){posts++;throw timeout()}return ok(++reads===1?remote():{...remote(),receipts:{reset:'external'}})};
  await assert.rejects(t.run('sync()'),e=>e.name==='AbortError'&&e.syncOperation==='write');
  assert.equal(posts,1);assert.equal(t.xp(),15);assert.ok(await t.run("readMetadata('pending',null)"));
  assert.equal(t.run("bootFailureCode({name:'AbortError',syncOperation:'read'},'SYNC')"),'SYNC-READ-TIMEOUT');
  assert.equal(t.run("bootFailureCode({name:'AbortError',syncOperation:'write'},'SYNC')"),'SYNC-WRITE-TIMEOUT');
 }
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
 // Cross-account portable file: all four logical partitions, including
 // a pending recall and frozen board, but never owner/device/receipt metadata.
 const data={
  'hanzi-garden-v1':{'你-1':{h:'你',p:'nǐ',m:'bạn',seen:4,wrong:1,tier:2,upgradeTimes:[100,{tier:2,at:200}],nextReviewAt:12345,memorySrs:{recognition:{base:null,events:[[100,'board-1',3,0]]}}}},
  [key]:{completed:{0:1},current:1,routeVersion:3,sound:true},
  'hanzi-match-hsk-v1':{current:2,done:{1:{0:true,1:true,2:true}},selected:[2]},
  'hanzi-match-navigation-v1':{version:1,unlocked:2,coverage:{1:{radicals:['你-1']}},lastSession:'lesson-2',sessions:{'lesson-2':{id:'lesson-2',context:{type:'lesson',lesson:2},activities:[{key:'characters',pool:[{h:'你',p:'nǐ',m:'bạn'}]}],index:0,page:0,completed:[],boards:{'0:0':{tiles:[],selected:[],roundHits:[],roundHinted:[],activeWords:[],assemblyWords:[],assemblyPieces:[],assemblySlots:[],pending:'match'}},pendingGrade:'你-1'}}}
 };
 const fresh=()=>{const x=setup();x.memory.delete('hanzi-user:player:'+key);x.memory.delete('hanzi-user:player:baseline');x.run("onlineOwner=scope");return x};
 t=fresh();t.ctx.data=data;const exported=t.run('portableProgress(data)');
 assert.deepEqual(JSON.parse(exported),{format:'hem-hanzi-progress',version:1,data});
 assert.doesNotMatch(exported,/player|device|receipts|reset-epoch/);
 t.ctx.exported=exported;
 assert.deepEqual(JSON.parse(t.run('JSON.stringify(parsePortableProgress(exported))')),data);
 for(const malformed of [exported.replace('"at":200','"at":-1'),exported.replace('"tier":2,"at"','"tier":4,"at"'),exported.replace('"at":200','"other":200'),'{}' ,'null','{"format":"hem-hanzi-progress","version":2,"data":{}}',exported.replace('你-1','__proto__'),exported.replace('bạn','<img src=x onerror=alert(1)>'),exported.replace('"tier":2','"tier":99')]){
  t.ctx.bad=malformed;assert.throws(()=>t.run('parsePortableProgress(bad)'));
 }
 let sent=null,cloud={owner:'player',revision:1,data:{[key]:{current:0,completed:{0:0},routeVersion:3}},receipts:{}};
 t.ctx.fetch=async(_,opts)=>{if(opts.method==='POST'){sent=JSON.parse(opts.body);cloud={...cloud,revision:2,data:sent.data,receipts:{[sent.device]:sent.mutation}};return {ok:true,status:200}}return {ok:true,status:200,json:async()=>cloud}};
 await t.run('importPortableProgress(parsePortableProgress(exported))');
 assert.equal(sent.owner,'player');assert.equal(sent.revision,1);assert.deepEqual(sent.data,data);
 for(const [k,v] of Object.entries(data))assert.deepEqual(JSON.parse(t.memory.get('hanzi-user:player:'+k)),v);
 await assert.rejects(t.run('importPortableProgress(data)'),/transfer-not-empty/);
 // Reject nonempty remote even if this device is empty.
 t=fresh();t.ctx.data=data;t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>cloud});
 await assert.rejects(t.run('importPortableProgress(data)'),/transfer-not-empty/);
 assert.equal(t.memory.has('hanzi-user:player:'+key),false);
 t=fresh();t.ctx.data=data;t.ctx.fetch=async(_,o)=>o.method==='POST'?{ok:false,status:409}:{ok:true,status:200,json:async()=>({owner:'player',revision:0,data:{},receipts:{}})};
 await assert.rejects(t.run('importPortableProgress(data)'),/transfer-conflict/);
 assert.equal(t.memory.has('hanzi-user:player:'+key),false);
 t=fresh();t.ctx.data=data;t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'other',revision:0,data:{},receipts:{}})});
 await assert.rejects(t.run('importPortableProgress(data)'),/transfer-signin/);
 t=fresh();t.ctx.data=data;t.run("onlineOwner=null");await assert.rejects(t.run('importPortableProgress(data)'),/transfer-signin/);
 t=fresh();t.ctx.data=data;cloud={owner:'player',revision:0,data:{},receipts:{}};
 t.ctx.fetch=async(_,opts)=>{if(opts.method==='POST'){const req=JSON.parse(opts.body);cloud={...cloud,revision:1,data:req.data,receipts:{[req.device]:req.mutation}};throw Error('lost response')}return {ok:true,status:200,json:async()=>cloud}};
 await t.run('importPortableProgress(data)');assert.deepEqual(JSON.parse(t.memory.get('hanzi-user:player:'+key)),data[key]);
 // Exercise actual dialog handlers (not only the import helpers).
 function transferUI(t){
  const dialog=t.ctx.document.querySelector('#settings-dialog');
  const events={};dialog.addEventListener=(name,fn)=>events[name]=fn;
  const file=t.ctx.document.querySelector('#progress-file');
  const link=t.ctx.document.querySelector('#progress-download-link');
  let picks=0,downloads=0,archive,revoked=0;
  file.click=()=>picks++;
  t.ctx.URL={createObjectURL:blob=>{archive=blob;return 'blob:fixture'},revokeObjectURL(){revoked++}};
  link.removeAttribute=key=>delete link[key];
  link.click=()=>{let denied=false;link.onclick({preventDefault(){denied=true}});if(!denied)downloads++};
  t.ctx.confirm=()=>true;
  t.run('setupProgressTransfer()');
  return {file,link,close:()=>events.close(),revoked:()=>revoked,download:t.ui['#export-progress'],upload:t.ui['#import-progress'],message:t.ui['#progress-transfer-status'],picks:()=>picks,downloads:()=>downloads,archive:()=>archive};
 }
 const fileFor=text=>({size:Buffer.byteLength(text),text:async()=>text});
 t=fresh();for(const [k,v] of Object.entries(data))t.memory.set('hanzi-user:player:'+k,JSON.stringify(v));
 let ui=transferUI(t);
 await ui.download.onclick();assert.equal(ui.downloads(),1);assert.deepEqual(JSON.parse(await ui.archive().text()).data,data);assert.equal(ui.link.hidden,false);
 t.ctx.location.hash='#play/lesson-2';await ui.download.onclick();assert.equal(ui.downloads(),1);assert.match(ui.message.textContent,/thoát bàn chơi/);
 // The installed iOS PWA must call native sharing from the initial tap.
 t.ctx.location.hash='#collection';let shared;
 t.ctx.navigator={standalone:true,canShare:({files})=>files[0].type==='application/json',share:({files})=>{shared=files[0];return Promise.resolve()}};
 const shareClick=ui.download.onclick();assert.ok(shared,'share starts synchronously in tap');await shareClick;
 assert.match(shared.name,/\.json$/);assert.deepEqual(JSON.parse(await shared.text()).data,data);assert.equal(ui.downloads(),1);assert.equal(ui.link.hidden,false);
 t.ctx.navigator.canShare=({files})=>files[0].type==='text/plain';
 await ui.download.onclick();assert.match(shared.name,/\.txt$/);assert.deepEqual(JSON.parse(await shared.text()).data,data);
 t.ctx.navigator.share=()=>Promise.reject(Object.assign(Error('cancelled'),{name:'AbortError'}));
 await ui.download.onclick();assert.match(ui.message.textContent,/Đã hủy/);assert.equal(ui.link.hidden,false);assert.equal(ui.download.disabled,false);
 t.ctx.navigator.share=()=>Promise.reject(Error('blocked'));
 await ui.download.onclick();assert.match(ui.message.textContent,/Không mở được bảng chia sẻ/);assert.equal(ui.link.hidden,false);
 ui.link.click();assert.equal(ui.downloads(),2);
 // No file sharing API support: one ordinary download and persistent link.
 t.ctx.navigator.canShare=()=>false;await ui.download.onclick();assert.equal(ui.downloads(),3);
 ui.close();assert.equal(ui.link.hidden,true);assert.equal(ui.link.href,undefined);assert.ok(ui.revoked()>0);

 t=fresh();ui=transferUI(t);t.run('onlineOwner=null');ui.upload.onclick();assert.equal(ui.picks(),0);assert.match(ui.message.textContent,/Đăng nhập/);
 t.run('onlineOwner=scope');ui.upload.onclick();assert.equal(ui.picks(),1);
 let submissions=0;
 t.ctx.fetch=async(_,opts)=>{if(opts.method==='POST'){submissions++;return {ok:true,status:200}}return {ok:true,status:200,json:async()=>({owner:'player',revision:0,data:{},receipts:{}})}};
 ui.file.files=[fileFor('{}')];await ui.file.onchange();assert.match(ui.message.textContent,/File không hợp lệ/);assert.equal(submissions,0);
 ui.file.files=[fileFor(exported)];t.ctx.confirm=()=>false;await ui.file.onchange();assert.equal(submissions,0);
 ui.file.files=[fileFor(exported)];t.ctx.confirm=()=>true;await ui.file.onchange();assert.equal(submissions,1);assert.equal(t.reloads(),1);assert.deepEqual(JSON.parse(t.memory.get('hanzi-user:player:'+key)),data[key]);
 t=fresh();
 const prefKey='hanzi-garden-progress-v2',prefs={musicEnabled:false,music:0.3,effects:0,speech:0.7};
 t.ctx.fetch=async()=>({ok:true,status:200,headers:{get:n=>n==='X-HH-Hosting'?'standalone':null},json:async()=>({owner:'player',revision:4,data:{[prefKey]:{current:0,completed:{},audioPreferences:prefs}},receipts:{reset:'account-epoch'}})});
 await t.run('sync(true)');assert.deepEqual(JSON.parse(t.memory.get('hanzi-user:player:'+prefKey)).audioPreferences,prefs);
 assert.equal(t.run('emptyTransferTarget(snapshot())'),true);
 t.ctx.data=data;t.run("onlineOwner=scope");
 let importPost;
 t.ctx.fetch=async(_,o)=>{if(o.method==='POST'){importPost=JSON.parse(o.body);return {ok:true,status:200}}return {ok:true,status:200,headers:{get:n=>n==='X-HH-Hosting'?'standalone':null},json:async()=>({owner:'player',revision:4,data:{[prefKey]:{current:0,completed:{},audioPreferences:prefs}},receipts:{reset:'account-epoch'}})}};
 await t.run('importPortableProgress(data)');assert.equal(importPost.portableImport,true);assert.deepEqual(importPost.data[prefKey].audioPreferences,prefs);
 // Stale GETs must not restore a previous account or reset generation.
 for(const start of [false,true])for(const change of ['account','reset']){
  t=setup({local:15,remote:20});let posts=0;
  t.ctx.fetch=async(_,o)=>{
   if(o.method==='POST'){posts++;return {ok:true,status:200}}
   if(change==='account')t.memory.set('hanzi-active-player','other');
   else t.memory.set('hanzi-user:player:reset-epoch','new-epoch');
   return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:20}},receipts:{}})};
  };
  await t.run('sync('+start+')');
  assert.equal(t.memory.get('hanzi-active-player'),change==='account'?'other':'player');
  assert.equal(t.memory.get('hanzi-user:player:reset-epoch'),change==='reset'?'new-epoch':undefined);
  assert.equal(t.xp(),15);assert.equal(posts,0);assert.equal(t.reloads(),1);
 }
 // A 503 may arrive after import was committed. Confirm exact receipt, never POST again.
 for(const accepted of [true,false]){
  t=fresh();t.ctx.data=data;let requests=0;
  cloud={owner:'player',revision:0,data:{},receipts:{}};
  t.ctx.fetch=async(_,o)=>{
   if(o.method==='POST'){
    requests++;const req=JSON.parse(o.body);
    if(accepted)cloud={...cloud,revision:1,data:req.data,receipts:{[req.device]:req.mutation}};
    return {ok:false,status:503};
   }
   return {ok:true,status:200,json:async()=>cloud};
  };
  if(accepted){await t.run('importPortableProgress(data)');assert.deepEqual(JSON.parse(t.memory.get('hanzi-user:player:'+key)),data[key]);}
  else {await assert.rejects(t.run('importPortableProgress(data)'),/transfer-uncertain/);assert.equal(t.memory.has('hanzi-user:player:'+key),false);}
  assert.equal(requests,1);
 }
 // Import uses the same interruption marker as ordinary incoming sync.
 {
  const prefix='hanzi-user:player:',marker='incoming-install-v1';
  const first=fresh();first.ctx.data=data;
  let cloud={owner:'player',revision:0,data:{},receipts:{}},posts=0;
  const shared=new Map();
  const transport=async(_,o)=>{
   if(o.method==='POST'){
    posts++;const req=JSON.parse(o.body);
    cloud={...cloud,revision:1,data:req.data,receipts:{[req.device]:req.mutation}};
   }
   return {ok:true,status:200,json:async()=>cloud};
  };
  const attach=tab=>{
   tab.ctx.shared=shared;tab.ctx.fetch=transport;
   tab.run("metadata=async(a,k,v)=>{if(a==='get')return shared.get(k);if(a==='put')shared.set(k,v);else shared.delete(k)}");
  };
  attach(first);
  first.run("var normal=metadata;metadata=async(a,k,v)=>{if(a==='put'&&k==='baseline')throw Error('interrupted');return normal(a,k,v)}");
  assert.equal((await first.run('importPortableProgress(data)')).local,false);
  assert.equal(posts,1);assert.ok(shared.has(marker));
  assert.equal(first.run('gameStorage.fenced'),true);
  const offline=setup({sharedMemory:first.memory});attach(offline);
  assert.equal(await offline.run('checkOfflineIncomingRecovery()'),false);
  assert.equal(offline.run('gameStorage.fenced'),true);
  assert.ok(shared.has(marker));
  const reopened=setup({sharedMemory:first.memory});attach(reopened);
  await reopened.run('sync(true)');
  assert.equal(posts,1);assert.equal(shared.has(marker),false);
  assert.equal(reopened.run('gameStorage.fenced'),false);
  for(const [k,v] of Object.entries(data))assert.deepEqual(JSON.parse(reopened.memory.get(prefix+k)),v);
  assert.equal(await reopened.run('checkOfflineIncomingRecovery()'),true);
 }
 // An offline authenticated client must fail closed if recovery metadata
 // cannot be inspected; guest offline fallback does not need cloud metadata.
 t=setup();t.run("metadata=async()=>{throw Error('metadata unavailable')}");
 assert.equal(await t.run('checkOfflineIncomingRecovery()'),false);
 assert.equal(t.run('gameStorage.fenced'),true);
 t=setup();t.run("scope='guest';metadata=async()=>{throw Error('unexpected read')}");
 assert.equal(await t.run('checkOfflineIncomingRecovery()'),true);
 // Import and reset share the ordinary sync receipt lock. Faults while
 // queued or awaiting a response must never mutate another account/view.
 for(const operation of ['import','reset']){
  for(const phase of ['normal','wait-account','wait-epoch','wait-progress','get-account','get-epoch','get-progress','response-account','response-progress']){
   t=operation==='import'?fresh():setup({local:15,remote:15});
   t.ctx.data=data;t.run('captureLegacyView()');
   const prefix='hanzi-user:player:',calls=[];
   let requests=0,changed=false;
   const change=()=>{
    changed=true;
    if(phase.endsWith('account'))t.memory.set('hanzi-active-player','other');
    else if(phase.endsWith('epoch'))t.memory.set(prefix+'reset-epoch','external');
    else t.memory.set(prefix+key,'{"xp":17}');
   };
   t.ctx.navigator={locks:{request:async(name,options,fn)=>{
    assert.equal(name,'hem-hanzi-legacy-receipt');assert.equal(options.mode,'exclusive');
    requests++;if(phase.startsWith('wait-'))change();return fn();
   }}};
   t.ctx.location.pathname='/';t.ctx.location.replace=()=>{};
   t.ctx.fetch=async(_,o)=>{
    const method=o.method||'GET';calls.push(method);
    if(method==='GET'){
     if(phase.startsWith('get-'))change();
     return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:operation==='import'?{}:{[key]:{xp:15}},receipts:{}})};
    }
    if(phase.startsWith('response-'))change();
    return {ok:true,status:200,json:async()=>({epoch:'new-epoch'})};
   };
   const run=operation==='import'?"importPortableProgress(data)":"(async()=>{resetting=true;try{return await resetLegacyProgress()}finally{resetting=false}})()";
   let result,error;
   try{result=await t.run(run)}catch(e){error=e}
   assert.equal(requests,1,operation+' lock');
   assert.equal(t.run('resetting'),false,operation+' clears busy');
   if(phase==='normal'){
    assert.ifError(error);
    assert.deepEqual(calls,['GET',operation==='import'?'POST':'DELETE']);
    if(operation==='import'){assert.equal(result.local,true);assert.deepEqual(JSON.parse(t.memory.get(prefix+key)),data[key]);}
    else{assert.equal(t.memory.has(prefix+key),false);assert.equal(t.memory.get(prefix+'reset-epoch'),'new-epoch');assert.equal(t.reloads(),1)}
   }else{
    assert.equal(changed,true,operation+' '+phase+' injected');
    assert.ok(error||result?.local===false,operation+' '+phase+' must not install');
    if(phase.startsWith('wait-'))assert.deepEqual(calls,[]);
    if(phase.startsWith('get-'))assert.deepEqual(calls,['GET']);
    if(phase.endsWith('progress'))assert.equal(t.memory.get(prefix+key),'{"xp":17}');
    if(phase.endsWith('account'))assert.equal(t.memory.get('hanzi-active-player'),'other');
    if(phase.endsWith('epoch'))assert.equal(t.memory.get(prefix+'reset-epoch'),'external');
   }
  }
 }
 // Logout must sync before revocation and preserve the owner's local save.
 t=setup({local:15,remote:10});t.run("standaloneHosting=true;onlineOwner=scope");
 let order=[],target=null;
 t.ctx.location.replace=url=>{target=url};
 t.ctx.fetch=async(url,o)=>{
  if(url==='/auth/google/logout'){assert.equal(o.headers['X-HH-Expected-Owner'],'player');order.push('logout');return {ok:true,status:200,json:async()=>({signedIn:false})}}
  if(o.method==='POST'){order.push('save');return {ok:true,status:200}}
  return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}})};
 };
 await t.run('signOutAccount()');assert.deepEqual(order,['save','logout']);assert.equal(target,'/');assert.equal(t.memory.has('hanzi-active-player'),false);assert.equal(t.xp(),15);
 t=setup({local:15,remote:10});t.run("standaloneHosting=true;onlineOwner=scope");let logoutCalls=0;
 t.ctx.fetch=async(url,o)=>{if(url==='/auth/google/logout'){logoutCalls++;return {ok:true,status:200}}if(o.method==='POST')return {ok:false,status:503};return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}})}};
 await assert.rejects(t.run('signOutAccount()'),/write:503/);assert.equal(logoutCalls,0);assert.equal(t.memory.get('hanzi-active-player'),'player');assert.equal(t.xp(),15);
 t.ctx.location.hash='#play/lesson-1';await assert.rejects(t.run('signOutAccount()'),/signout-playing/);
 // Account marker changes while logout awaits acknowledgement.
 t=setup({local:15,remote:15});t.run("standaloneHosting=true;onlineOwner=scope");
 t.ctx.location.replace=()=>{};
 t.ctx.fetch=async(url,o)=>{
  if(url==='/auth/google/logout'){t.memory.set('hanzi-active-player','other');return {ok:true,status:200,json:async()=>({signedIn:false})}}
  return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:15}},receipts:{}})};
 };
 await t.run('signOutAccount()');assert.equal(t.memory.get('hanzi-active-player'),'other');assert.equal(t.xp(),15);
 // A verified account with a valid local snapshot can open after a rejected
 // startup write. Never acknowledge a rejected mutation or install its merge.
 for(const scenario of ['valid','invalid-local','missing-partition','read-failure','account-change','epoch-change']){
  t=setup({local:15,remote:10,base:10});let attempts=0,allow=false;
  t.run("scope='previous-account'"); // cold account: retain the write-rejection boot contract
  const rawKey='hanzi-user:player:'+key;
  if(scenario==='invalid-local')t.memory.set(rawKey,JSON.stringify({xp:15,unsafe:'<img>'}));
  const before=t.memory.get(rawKey);
  t.ctx.fetch=async(url,options)=>{
   const headers={get:k=>k==='X-HH-Hosting'?'standalone':k==='X-HH-Progress-Error'?'PORTABLE-BOARD':null};
   if(options.method==='POST'){
    attempts++;
    if(scenario==='account-change')t.memory.set('hanzi-active-player','other');
    if(scenario==='epoch-change')t.memory.set('hanzi-user:player:reset-epoch','external-reset');
    return {ok:allow,status:allow?200:400,headers};
   }
   if(scenario==='read-failure')return {ok:false,status:401,headers};
   return {ok:true,status:200,headers,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10},...(scenario==='missing-partition'?{'hanzi-garden-v1':{}}:{})},receipts:{}})};
  };
  if(scenario==='valid'){
   const result=await t.run('sync(true)');
   assert.equal(result.localRecovery,true);assert.equal(result.synced,false);
   assert.match(t.ui['#save-status'].textContent,/WRITE-400-PORTABLE-BOARD/);
   assert.equal(t.ui['#sync-now'].hidden,false);
   assert.equal(t.memory.get(rawKey),before);
   assert.equal(t.run('syncWriteBlocked'),'WRITE-400-PORTABLE-BOARD');
   assert.equal((await t.run("readMetadata('baseline',{})"))[key].xp,10);
   assert.ok(await t.run("readMetadata('pending',null)"));
   t.run('schedule();flushAccountPreferences()');assert.equal(attempts,1);
   allow=true;
   const retry=await t.run('sync()');
   assert.equal(retry.synced,true);assert.equal(t.xp(),15);
   assert.equal(t.run('syncWriteBlocked'),'');
   assert.equal(await t.run("readMetadata('pending',null)"),null);
  }else if(scenario==='account-change'||scenario==='epoch-change'){
   assert.equal(await t.run('sync(true)'),undefined);
   assert.equal(t.reloads(),1);assert.equal(t.memory.get(rawKey),before);
  }else{
   await assert.rejects(t.run('sync(true)'),scenario==='read-failure'?/read:401/:/write:400/);
   assert.equal(t.memory.get(rawKey),before);
   assert.equal(t.reloads(),0);
  }
 }
 t=setup();
 assert.equal(t.run("bootFailureCode({message:'write:400',progressReason:'PORTABLE-BOARD'},'SYNC')"),'SYNC-WRITE-400-PORTABLE-BOARD');
 assert.equal(t.run("bootFailureCode({message:'write:400',progressReason:'private text'},'SYNC')"),'SYNC-WRITE-400');
 // Bootstrap must reject a runtime error even if the script load event fires.
 for(const [mode,expected] of [['load','BOOT-LOAD-hsk'],['runtime','BOOT-RUNTIME-hsk'],['other',null],['success',null]]){
  t=setup();const handlers=new Set();let script;
  t.ctx.window={addEventListener:(kind,handler)=>handlers.add(handler),removeEventListener:(kind,handler)=>handlers.delete(handler)};
  t.ctx.document.createElement=()=>({});
  t.ctx.document.body={append(el){
   script=el;const onload=el.onload;
   if(mode==='load')el.onerror();
   else {
    if(mode==='runtime'||mode==='other')for(const handler of [...handlers])handler({filename:'https://example.test/'+(mode==='runtime'?'hsk':'feedback')+'.js?v=1'});
    onload();
   }
  }};
  const before=JSON.stringify([...t.memory]);
  const loaded=t.run("loadBootScript('hsk','v1','xyz')");
  if(expected)await assert.rejects(loaded,new RegExp(expected));else await loaded;
  assert.equal(handlers.size,0);
  assert.equal(script.src,'hsk.js?v=v1&retry=xyz');
  assert.equal(JSON.stringify([...t.memory]),before);
  assert.equal(t.writes(),0);
 }
 // A Cloudflare-generated 1102/503 or 401 can omit application headers.
 // A marked account shell must not treat these as a guest bootstrap.
 for(const status of [401,500,503]){
  const t=setup({standaloneShell:true,local:15,remote:20});
  let reads=0;
  t.ctx.fetch=async()=>{reads++;return {ok:false,status,headers:{get:()=>null},json:async()=>{throw Error('must not parse gateway HTML')}}};
  assert.equal(t.run('standaloneHosting'),true);
  await assert.rejects(t.run('sync(true)'),new RegExp('read:'+status));
  assert.equal(t.xp(),15);
  assert.equal(t.memory.get('hanzi-active-player'),'player');
  assert.equal(t.writes(),0);
  assert.equal(t.reloads(),0);
  assert.equal(reads,status===503?2:1);
  assert.equal(t.run('bootFailureCode(Error("read:'+status+'"),"SYNC")'),'SYNC-READ-'+status);
 }
 t=setup();
 assert.equal(t.run("bootFailureCode(Error('read:503'),'SYNC')"),'SYNC-READ-503');
 assert.equal(t.run("bootFailureCode(Error('sensitive diagnostic detail'),'SYNC')"),'SYNC-FAILED');
 assert.equal(t.run("bootFailureCode(Error('recall-merge-conflict'),'SYNC')"),'SYNC-RECALL-CONFLICT');
 assert.equal(t.run("bootFailureCode(Error('sync-revision-inconsistent'),'SYNC')"),'SYNC-REVISION-CONFLICT');

 assert.equal(t.run("bootFailureCode({name:'AbortError'},'SYNC')"),'SYNC-TIMEOUT');
 assert.equal(t.run("bootFailureCode({name:'QuotaExceededError'},'SYNC')"),'SYNC-STORAGE');
 // The retry URL preserves the existing route and never clears storage.
 {
  const html=fs.readFileSync('public/index.html','utf8');
  const snippet=html.match(/<script>\s*(function showAppLoadingError[\s\S]*?)<\/script>/)[1];
  const ui={};let url;
  const ctx={URL,location:{href:'https://example.test/?a=1#play/lesson-3',replace:v=>url=v},
   window:{addEventListener(){}},document:{getElementById:id=>ui[id]??={}}};
  vm.runInNewContext(snippet+"\nshowAppLoadingError('SYNC-READ-503');",ctx);
  assert.match(ui['app-loading-status'].textContent,/SYNC-READ-503/);
  ui['app-loading-retry'].onclick();
  const retryUrl=new URL(url);
  assert.equal(retryUrl.hash,'#play/lesson-3');
  assert.equal(retryUrl.searchParams.get('a'),'1');
  assert.match(retryUrl.searchParams.get('hhRetry'),/^[a-z0-9]{1,20}$/);
 }
 // A slow ordinary HTTP sync must not monopolize the local screening CAS.
 {
  const t=setup({local:10,remote:10,hash:'#review/due',standaloneShell:true});
  t.run("onlineOwner=scope;captureLegacyView()");
  const held=new Map(),calls=[];
  t.ctx.navigator={locks:{request:async(name,opts,fn)=>{
   calls.push(name);
   while(held.has(name))await held.get(name);
   let release;const gate=new Promise(r=>release=r);held.set(name,gate);
   try{return await fn();}finally{held.delete(name);release();}
  }}};
  let releaseRead,entered,posts=0;
  const started=new Promise(r=>entered=r);
  t.ctx.fetch=async(_,options)=>{
   if(options.method==='POST'){
    posts++;
    const request=JSON.parse(options.body);
    assert.equal(request.data['hanzi-garden-v1']['你-1'].seen,1);
    return {ok:true,status:200};
   }
   entered();await new Promise(r=>releaseRead=r);return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}})};
  };
  const syncing=t.run('sync()');await started;
  const checkpoint=await t.run("accountRecallCheckpoint({owner:scope,epoch:activeEpoch}).write('due',null,{turn:{sessionId:'fixture'}})");
  assert(checkpoint&&checkpoint.raw,'local checkpoint saved while HTTP request still held');
  assert.deepEqual(calls,['hem-hanzi-legacy-receipt','hem-hanzi-recall-checkpoint']);
  // A local checkpoint still saves while sync owns the network lock.
  // Completion must not install a stale grade while that GET is outstanding.
  assert.equal((await t.run("accountRecallHost({owner:scope,epoch:activeEpoch}).commit({})")).status,'conflict');
  assert.equal(t.run('recallCommitInFlight'),false);assert.equal(t.reloads(),0);assert.equal(t.writes(),0);
  const local=await t.run("(()=>{const host=accountRecallHost({owner:scope,epoch:activeEpoch}),before=host.readSnapshot(),after={...before,'hanzi-garden-v1':JSON.stringify({'你-1':{seen:1}})};return host.commit({transactionId:'fixture',before,after,checkpointKind:'due',checkpointRaw:store.getItem(scoped('recall-checkpoint-v1:due'))});})()");
  assert.equal(local.status,'retry');assert.equal(local.reason,'sync-running');
  assert.equal(t.run("store.getItem(scoped('recall-checkpoint-v1:due'))"),checkpoint.raw);
  assert.equal(t.run("store.getItem(scoped('hanzi-garden-v1'))"),null);
  assert.equal(t.run('recallCommitInFlight'),false);assert.equal(t.reloads(),0);assert.equal(t.writes(),0);
  releaseRead();await syncing;
  assert.equal(posts,0,'no speculative grade reached ordinary sync');
  // A pending ordinary write is also fenced from the local fallback.
  await t.run("writeMetadata('pending',{id:'previous',local:snapshot(),revision:1,epoch:activeEpoch})");
  const held2=await t.run("(()=>{const host=accountRecallHost({owner:scope,epoch:activeEpoch}),before=host.readSnapshot(),after={...before,'hanzi-garden-v1':JSON.stringify({'你-1':{seen:2}})};return commitRecallLocally({owner:scope,epoch:activeEpoch},{transactionId:'fixture-2',before,after,checkpointKind:'due',checkpointRaw:store.getItem(scoped('recall-checkpoint-v1:due'))});})()");
  assert.equal(held2.status,'retry');assert.equal(held2.reason,'sync-pending');
  assert.equal(t.run("store.getItem(scoped('recall-checkpoint-v1:due'))"),checkpoint.raw);
  assert.equal(t.run("store.getItem(scoped('hanzi-garden-v1'))"),null);
 }
 // The screening route is protected from an incoming install, including
 // entering it while the metadata record is being written.
 for(const late of [false,true]){
  const t=setup({hash:'#review/due',local:10,remote:20});
  t.ctx.activeRecallDraft=()=>late?null:{turn:{}};
  if(late){
   t.run("var oldMetadata=metadata;metadata=async(action,key,value)=>{const r=await oldMetadata(action,key,value);if(action==='put'&&key===incomingInstallKey)activeRecallDraft=()=>({turn:{}});return r;}");
  }
  await t.run('sync()');assert.equal(t.xp(),10);assert.equal(t.reloads(),0);
  assert.equal(await t.run("readMetadata(incomingInstallKey,null)"),null);
  t.ctx.activeRecallDraft=()=>null;if(late)t.run('metadata=oldMetadata');await t.run('sync()');assert.equal(t.xp(),20);assert.equal(t.reloads(),1);
 }
 // Boot and background sync waiting on a suspended tab's receipt lock
 // are bounded before admission. No request or write happens on timeout.
 for(const start of [true,false]){
  const t=setup({standaloneShell:true,local:10,remote:10});
  let timer,reads=0;
  t.ctx.setTimeout=(fn,delay)=>{assert.equal(delay,10000);timer=fn;return 1;};
  t.ctx.navigator={locks:{request:(name,options,callback)=>new Promise((resolve,reject)=>{
   assert.equal(name,'hem-hanzi-legacy-receipt');
   options.signal.addEventListener('abort',()=>reject(options.signal.reason),{once:true});
  })}};
  t.ctx.fetch=async()=>{reads++;throw Error('unexpected request')};
  const running=t.run('sync('+start+')');timer();
  await assert.rejects(running,e=>e.name==='AbortError'&&e.lockWait===true);
  assert.equal(t.run('running'),false);assert.equal(reads,0);assert.equal(t.writes(),0);
  assert.equal(t.run("bootFailureCode(Object.assign(Error(),{name:'AbortError',lockWait:true}),'SYNC')"),'SYNC-LOCK-TIMEOUT');
 }
 // Both locks on the account-finish path can be held by another page.
 // Time out admission only, release the fence, keep the exact checkpoint.
 for(const heldName of ['hem-hanzi-legacy-receipt','hem-hanzi-recall-checkpoint']){
  const t=setup({standaloneShell:true,local:10,remote:10,hash:'#review/due'});
  t.run("onlineOwner=scope;captureLegacyView();store.setItem(scoped('recall-checkpoint-v1:due'),'held-checkpoint')");
  let timer,reads=0,waiting=false;
  t.ctx.setTimeout=(fn,delay)=>{if(delay===5000)timer=fn;return 1;};
  t.ctx.navigator={locks:{request:(name,options,callback)=>name===heldName?new Promise((resolve,reject)=>{waiting=true;assert.ok(options.signal);options.signal.addEventListener('abort',()=>reject(options.signal.reason),{once:true});}):Promise.resolve().then(callback)}};
  t.ctx.fetch=async()=>{reads++;throw Error('unexpected request')};
  const commit=t.run("(()=>{const host=accountRecallHost({owner:scope,epoch:activeEpoch}),before=host.readSnapshot(),after={...before,'hanzi-garden-v1':'{\"fixture\":{\"seen\":1}}'};return host.commit({transactionId:'fixture',before,after,checkpointRaw:'held-checkpoint'})})()");
  for(let i=0;i<20&&!waiting;i++)await Promise.resolve();
  assert(waiting);timer();
  const result=await commit;assert.equal(result.status,'retry');assert.equal(result.reason,'lock-busy');
  assert.equal(t.run('recallCommitInFlight'),false);assert.equal(reads,0);assert.equal(t.reloads(),0);
  assert.equal(t.run("store.getItem(scoped('recall-checkpoint-v1:due'))"),'held-checkpoint');
  assert.equal(t.run("store.getItem(scoped('hanzi-garden-v1'))"),null);
 }
 // A running ordinary sync is not authorization to overwrite an unresolved
 // account recall record; keep both partitions and checkpoint unchanged.
 {
  const t=setup({standaloneShell:true,local:10,remote:10,hash:'#review/due'});
  t.ctx.navigator={locks:{request:async(_name,_options,callback)=>callback()}};
  t.run("onlineOwner=scope;captureLegacyView();running=true;store.setItem(scoped('recall-checkpoint-v1:due'),'held-checkpoint')");
  await t.run("accountRecallMetadata(scope,'put',{transactionId:'previous'})");
  const result=await t.run("(()=>{const host=accountRecallHost({owner:scope,epoch:activeEpoch}),before=host.readSnapshot(),after={...before,'hanzi-garden-v1':'{}'};return host.commit({transactionId:'later',before,after,checkpointRaw:'held-checkpoint'})})()");
  assert.equal(result.reason,'sync-running');assert.equal(result.status,'retry');
  assert.equal(t.run("store.getItem(scoped('recall-checkpoint-v1:due'))"),'held-checkpoint');
  assert.equal(t.run("store.getItem(scoped('hanzi-garden-v1'))"),null);
  assert.equal(t.writes(),0);
 }
 // Offline bootstrap retry stays in the authenticated shell; no cached
 // account is authenticated and no storage is cleared or written on failure.
 {
  const t=setup({standaloneShell:true,local:10,remote:10,hash:'#review/due'});
  const elements={};t.ctx.document.getElementById=id=>elements[id]??={};
  let failed=true,reads=0,errors=[];
  t.ctx.showAppLoadingError=code=>errors.push(code);
  t.ctx.fetch=async()=>{reads++;if(failed)throw new TypeError('offline');return {ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}})};};
  const boot=t.run('bootLegacySync()');
  for(let i=0;i<100&&!elements['app-loading-retry']?.onclick;i++)await Promise.resolve();
  assert.deepEqual(errors,['SYNC-READ-NETWORK']);assert.equal(reads,2);assert.equal(t.writes(),0);assert.equal(t.reloads(),0);assert.equal(t.xp(),10);
  failed=false;elements['app-loading-retry'].onclick();assert.equal(await boot,true);
  assert.equal(t.reloads(),0);assert.equal(reads,3);assert.equal(t.run('onlineOwner'),'player');
 }
 // A previously verified standalone account can reopen and continue locally.
 // Fresh documents share only durable storage/metadata, not runtime objects.
 {
  const first=setup({standaloneShell:true,local:10,remote:10});
  assert.equal((await first.run('sync(true)')).synced,true);
  assert.equal(first.run('offlineAdmissionCurrent()'),true);
  const reload=()=>{
   const next=setup({standaloneShell:true,sharedMemory:first.memory,remote:10});
   next.ctx.previousMetadata=first.run('metadataMemory');
   next.run('metadataAt=async(action,id,value)=>{if(action==="get")return previousMetadata.get(id);if(action==="put")previousMetadata.set(id,value);else previousMetadata.delete(id)}');
   next.ctx.navigator={onLine:false};
   next.ctx.document.getElementById=id=>({});
   next.ctx.fetch=async()=>{assert.fail('known offline boot must not fetch')};
   return next;
  };
  let t=reload();
  assert.equal(await t.run('bootLegacySync()'),true);
  assert.equal(t.run('offlineMode'),true);assert.equal(t.run('onlineOwner'),'player');
  t.run('captureLegacyView()');
  t.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
  assert.equal(t.xp(),12);assert.equal(t.writes(),0);
  assert.match(t.ui['#save-status'].textContent,/Ngoại tuyến/);
  await t.run('sync()'); // no pending POST/journal if definitely offline
  assert.equal(await t.run("readMetadata('pending',null)"),null);
  t=reload();assert.equal(await t.run('bootLegacySync()'),true);assert.equal(t.xp(),12);
  t.run('captureLegacyView()');
  let remote={owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}},posted=0;
  t.ctx.navigator.onLine=true;
  t.ctx.fetch=async(_,o)=>{
   if(o.method==='POST'){
    const body=JSON.parse(o.body);assert.equal(body.owner,'player');assert.equal(body.revision,remote.revision);
    remote={owner:'player',revision:remote.revision+1,data:body.data,receipts:{[body.device]:body.mutation}};posted++;
   }
   return {ok:true,status:200,json:async()=>remote};
  };
  assert.equal((await t.run('sync()')).synced,true);
  assert.equal(remote.data[key].xp,12);assert.equal(t.run('offlineMode'),false);
  await t.run('sync()');assert.equal(posted,1,'reconnection must not grade twice');
  // A confirmed HTTP rejection is not a transport failure; no offline bypass.
  const denied=reload();denied.ctx.navigator.onLine=true;denied.ctx.showAppLoadingError=()=>{};
  denied.ctx.fetch=async()=>({ok:false,status:401});
  assert.equal(await denied.run('bootLegacySync()'),false);
  assert.equal(denied.run('offlineAdmissionCurrent()'),false);assert.equal(denied.xp(),12);
  // Owner and epoch binding, missing partition, incomplete incoming recovery.
  for(const scenario of ['owner','epoch','missing','incoming','account-journal']){
   const a=setup({standaloneShell:true,local:10,remote:10});
   await a.run('sync(true)');a.ctx.navigator={onLine:false};
   if(scenario==='owner')a.memory.set('hanzi-active-player','other');
   if(scenario==='epoch')a.memory.set('hanzi-user:player:reset-epoch','different');
   if(scenario==='missing')a.memory.delete('hanzi-user:player:'+key);
   if(scenario==='incoming')await a.run("writeMetadata(incomingInstallKey,{version:1})");
   if(scenario==='account-journal')await a.run("accountRecallMetadata('player','put',{version:1})");
   assert.equal(await a.run('openVerifiedOffline()'),false,scenario);
  }
  // Wi-Fi stays associated throughout a failed review sync and recovery.
  const live=setup({standaloneShell:true,local:10,remote:10});
  await live.run('sync(true)');
  live.ctx.navigator={onLine:true};live.ctx.location.hash='#play/review';
  const retries=[];
  live.ctx.setTimeout=(fn,ms)=>{if(ms<=6000)retries.push({fn,ms});return 1};
  let liveReads=0;
  live.ctx.fetch=async()=>{liveReads++;throw new TypeError('network')};
  await live.run('sync().catch(syncError)');
  assert.equal(liveReads,1,'verified live read retries outside the receipt lock');
  assert.equal(live.run('offlineMode'),true);
  assert.match(live.ui['#save-status'].textContent,/máy chủ/);
  assert.doesNotMatch(live.ui['#save-status'].textContent,/Ngoại tuyến/);
  assert.equal(retries[0].ms,3000);
  await retries.shift().fn();
  assert.equal(retries[0].ms,6000);
  live.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}})});
  await retries.shift().fn();
  assert.equal(live.run('offlineMode'),false);
  assert.equal(live.reloads(),0);
  assert.equal(live.run('recoveryDelay'),3000);
  live.run("syncError(Object.assign(Error('read:403'),{syncOperation:'read'}))");
  assert.equal(retries.length,0);
  assert.match(live.ui['#sync-diagnostic'].textContent,/SYNC-READ-403/);
  // Standalone production boot uses setupOfflineShell, not the public-guest
  // registration path. Both existing and newly registered workers are watched.
  {
   const a=setup({standaloneShell:true,local:10,remote:10});await a.run('sync(true)');
   const watched=[],messages=[];const worker={postMessage:m=>messages.push(m)};
   const reg={active:worker,waiting:{}};
   a.ctx.window={watchShellUpdate:r=>watched.push(r)};
   a.ctx.addEventListener=()=>{};a.ctx.document.addEventListener=()=>{};
   a.ctx.navigator={onLine:true,serviceWorker:{getRegistration:async()=>reg,register:async()=>reg,ready:Promise.resolve(reg),addEventListener(){}}};
   a.run('setupOfflineShell()');await new Promise(resolve=>setImmediate(resolve));
   assert.deepEqual(watched,[reg,reg]);assert.equal(messages.length,1,'only one offline warm for existing registration');
  }
  // Preserve real account save semantics; the version probe is public,
  // independent of sync and never reloads or changes the active game.
  {
   const a=setup({standaloneShell:true,local:10,remote:10});await a.run('sync(true)');
   const old='a'.repeat(64),latest='b'.repeat(64),announced=[],events={};
   a.ctx.window={noteLiveRelease:r=>announced.push(r),clearLiveRelease:()=>announced.push('clear')};
   a.ctx.navigator={onLine:true};a.ctx.addEventListener=(event,fn)=>events[event]=fn;
   a.ctx.document.addEventListener=()=>{};a.ctx.setInterval=()=>1;
   const query=a.ctx.document.querySelector;
   a.ctx.document.querySelector=k=>k==='meta[name="hh-shell-release"]'?{getAttribute:()=>old}:query(k);
   let calls=0;
   a.ctx.fetch=async(url,options)=>{calls++;assert.match(url,/^\/hh-release\.json\?probe=/);assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');return {ok:true,json:async()=>({release:latest,assets:{}})}};
   await a.run('setupLiveReleaseMonitor()');
   assert.deepEqual(announced,[latest]);assert.equal(a.reloads(),0);assert.equal(a.writes(),0);
   await events.pageshow();assert.equal(calls,1,'foreground events throttled');
   assert.equal(a.run(`releaseMismatch({release:'${old}',assets:{}})`),false);
   assert.equal(a.run("releaseMismatch({release:'bad'})"),null);
   a.ctx.document.querySelector=k=>k==='meta[name="hh-shell-release"]'?null:query(k);
   a.ctx.window.HH_ASSET_VERSIONS={'app.js':'a'.repeat(12)};
   assert.equal(a.run(`releaseMismatch({release:'${latest}',assets:{'app.js':'bbbbbbbbbbbb'}})`),true);
   assert.equal(a.run(`releaseMismatch({release:'${latest}',assets:{'app.js':'aaaaaaaaaaaa'}})`),null);
  }
  // Active gameplay writes are still durable immediately, but repeated
  // actions coalesce one full HTTP sync with a hard maximum wait.
  {
   const a=setup({standaloneShell:true,local:10,remote:10});await a.run('sync(true)');
   a.ctx.navigator={onLine:true};a.ctx.location.hash='#play/review';
   let now=100000,ms=0,seq=0,timers=new Map();
   a.ctx.Date=class extends Date{static now(){return now}};
   a.ctx.setTimeout=(fn,delay)=>{ms=delay;timers.set(++seq,{fn,delay});return seq;};
   a.ctx.clearTimeout=id=>timers.delete(id);
   a.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
   assert.equal(a.xp(),12);assert.equal(ms,3500);
   for(now+=1000;now<110000;now+=1000)a.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":13}'))`);
   a.run('schedule()');assert.equal(ms,0,'continuous gameplay cannot postpone sync more than ten seconds');
   assert.equal(timers.size,1);assert.equal(a.writes(),0);assert.equal(a.xp(),13);
  }
  // A stale browser-offline signal must not make manual/periodic recovery
  // impossible. The verified owner still uses the normal receipt protocol.
  {
   const stale=setup({standaloneShell:true,local:10,remote:10});
   await stale.run('sync(true)');stale.ctx.navigator={onLine:false};
   stale.run('offlineMode=true');let reads=0,posts=0,down=false;
   let cloud={owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}};
   stale.ctx.fetch=async(_,o)=>{
    if(down)throw new TypeError('offline');
    if(o.method==='POST'){posts++;const body=JSON.parse(o.body);cloud={owner:'player',revision:cloud.revision+1,data:body.data,receipts:{[body.device]:body.mutation}};return {ok:true,status:200};}
    reads++;return {ok:true,status:200,json:async()=>cloud};
   };
   await stale.run('sync()');assert.equal(reads,0,'ordinary autosave respects offline hint');
   await stale.run('sync(false,true)');assert.equal(reads,1);assert.equal(stale.run('networkOffline()'),false,'verified endpoint disproves stale hint');
   stale.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
   await stale.run('sync()');assert.equal(posts,1);assert.equal(cloud.data[key].xp,12);
   down=true;await stale.run('sync().catch(syncError)');assert.equal(stale.run('networkOffline()'),true,'failed direct request revokes reachability override');
   assert.match(stale.ui['#sync-diagnostic'].textContent,/SYNC-READ-NETWORK · browser-offline/);
   assert.equal(stale.xp(),12);
   down=false;await stale.run('sync(false,true)');assert.equal(stale.run('networkOffline()'),false);assert.equal(posts,1,'probe does not duplicate grade');
  }
  // A gateway 503 may occur on either side of a committed delta.
  for(const outcome of ['before','after','fallback']){
    const t=setup({standaloneShell:true,local:10,remote:10});
    Object.assign(t.ctx,{DecompressionStream,TextDecoder,atob});
    await t.run('sync(true)');t.ctx.navigator={onLine:true};
    t.ctx.location.hash='#play/review';t.run('captureLegacyView()');
    let cloud={owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}};
    const posts=[];
    t.ctx.fetch=async(_,o)=>{
      if(o.method!=='POST')return {ok:true,status:200,headers:new Headers({'X-HH-Progress-Delta':'1'}),json:async()=>structuredClone(cloud)};
      const body=JSON.parse(o.body);posts.push(body);
      assert.equal(body.revision,1);
      assert.equal(!!body.delta, o.headers['X-HH-Progress-Delta']==='1');
      if(posts.length===1&&outcome==='fallback')return {ok:false,status:422,headers:new Headers({'X-HH-Progress-Error':'full-required'})};
      if(outcome!=='before'||posts.length>1)cloud={...cloud,revision:2,data:body.delta||body.data,receipts:{[body.device]:body.mutation}};
      if(posts.length===1)return {ok:false,status:503,headers:new Headers({'cf-ray':'fake','Content-Type':'text/html'}),body:new Response('Error code: 1102').body};
      return {ok:true,status:200};
    };
    t.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
    await t.run('sync().catch(syncError)');
    assert.equal(posts[0].delta[key].xp,12);
    if(outcome!=='fallback'){
      assert.equal(posts.length,1);
      assert.match(t.ui['#sync-diagnostic'].textContent,/SYNC-WRITE-503-CF1102/);
      await t.run('sync(false,true)');
    }
    assert.equal(posts.length,outcome==='after'?1:2);
    if(posts.length===2)assert.equal(posts[1].mutation,posts[0].mutation);
    if(outcome==='fallback')assert.ok(posts[1].data);
    assert.equal(cloud.data[key].xp,12);assert.equal(t.xp(),12);
    assert.ok(!await t.run("readMetadata('pending',null)"));
  }
  // New packed path: no complete legacy upload, bounded fragments and
  // safe retry across a provider rejection before the final atomic write.
  {
   const t=setup({standaloneShell:true,local:10,remote:10});
   Object.assign(t.ctx,{DecompressionStream,TextDecoder,TextEncoder,atob,DOMException});
   await t.run('sync(true)');
   const cardKey='hanzi-garden-v1';
   const remote={owner:'player',revision:5,data:{[cardKey]:{a:{h:'a',p:'a',m:'a'},b:{h:'b',p:'b',m:'b'}},[key]:{xp:10}},receipts:{}};
   const changed=structuredClone(remote.data);changed[cardKey].a.seen=1;
   let fail=true,posts=[],commits=0;
   const proof=value=>({value,mac:'a'.repeat(64)});
   const response=(status,data,headers={})=>({ok:status===200,status,headers:new Headers(headers),json:async()=>data});
   t.ctx.fetch=async(_,opts)=>{
     const stage=opts.headers['X-HH-Progress-Prepared'],body=JSON.parse(opts.body);posts.push(stage);
     if(stage==='begin')return response(200,{proof:proof({base:true})});
     if(stage==='fragment'){
       if(fail&&body.kind===cardKey&&Object.keys(body.data).length>1)return response(413,{});
       if(fail&&body.kind===cardKey&&Object.hasOwn(body.data,'b'))return response(503,{});
       return response(200,{proof:proof({kind:body.kind,data:body.data})});
     }
     if(stage==='commit'){commits++;assert.equal(body.parts.find(p=>p.kind===cardKey).proofs.length,fail?2:1);return response(200,{})}
     throw Error('Unexpected legacy full upload');
   };
   t.ctx.remote=remote;t.ctx.changed=changed;
   t.run('preparedClouds.set(remote,{packed:true})');
   const send=()=>t.run("sendProgressWrite(progressWriteRequest(remote,{owner:'player',epoch:'',revision:5,mutation:'m',device,data:changed}))");
   const failure=await send();assert.equal(failure.status,503);assert.equal(failure.writePath,'FRAGMENT');assert.equal(commits,0);
   fail=false;const before=posts.length;assert.equal((await send()).status,200);assert.equal(commits,1);
   const count=posts.slice(before).filter(x=>x==='fragment').length;assert.equal(count,1,'successful unchanged proof reused');
   const before2=posts.length;assert.equal((await send()).status,200);assert.equal(posts.slice(before2).filter(x=>x==='fragment').length,0);
  }
  // Deep split negotiation: a singleton provider/size failure is retried
  // with smaller signed chunks, not a legacy full snapshot.
  {
   const t=setup({standaloneShell:true,local:10,remote:10});
   Object.assign(t.ctx,{DecompressionStream,TextDecoder,TextEncoder,atob,DOMException});
   await t.run('sync(true)');
   const cardKey='hanzi-garden-v1';
   const remote={owner:'player',revision:5,data:{[cardKey]:{a:{h:'a',p:'a',m:'a'}}},receipts:{}};
   const changed=structuredClone(remote.data);changed[cardKey].a.note='字'.repeat(150000);
   let reject=true,commits=0,basePlans=0;
   const result=value=>({ok:true,status:200,headers:new Headers(),json:async()=>({proof:{value,mac:'a'.repeat(64)}})});
   t.ctx.fetch=async(_,opts)=>{
     const stage=opts.headers['X-HH-Progress-Prepared'],body=JSON.parse(opts.body);
     if(stage==='begin')return result({split:1});
     if(stage==='commit'){commits++;assert(basePlans>=2);return {ok:true,status:200,headers:new Headers()}}
     assert.equal(stage,'fragment');assert.match(body.kind,/^split-/);
     if(body.kind==='split-base'){basePlans++;return result({kind:body.kind})}
     if(reject){reject=false;return {ok:false,status:413,headers:new Headers()}}
     return result({kind:body.kind});
   };
   t.ctx.remote=remote;t.ctx.changed=changed;t.run('preparedClouds.set(remote,{packed:true})');
   const response=await t.run("sendProgressWrite(progressWriteRequest(remote,{owner:'player',epoch:'',revision:5,mutation:'m',device,data:changed}))");
   assert.equal(response.status,200);assert.equal(commits,1);assert.equal(basePlans,2);
  }
  // A 1102 from a small raw delta selects the prepared path only after
  // the ordinary receipt recovery has confirmed that no commit occurred.
  {
   const t=setup({standaloneShell:true,local:10,remote:10});
   Object.assign(t.ctx,{DecompressionStream,TextDecoder,TextEncoder,atob,DOMException});
   await t.run('sync(true)');t.ctx.navigator={onLine:true};t.ctx.location.hash='#play/review';t.run('captureLegacyView()');
   let cloud={owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}},posts=[],mutation;
   t.ctx.fetch=async(_,opts)=>{
     if(opts.method!=='POST')return {ok:true,status:200,headers:new Headers({'X-HH-Progress-Delta':'1','X-HH-Progress-Prepared':'1'}),json:async()=>structuredClone(cloud)};
     const stage=opts.headers['X-HH-Progress-Prepared'],body=JSON.parse(opts.body);posts.push(stage);
     if(stage==='1'){mutation=body.mutation;return {ok:false,status:503,headers:new Headers({'cf-ray':'fake','Content-Type':'text/html'}),body:new Response('Error code: 1102').body}}
     const result=value=>({ok:true,status:200,headers:new Headers(),json:async()=>({proof:{value,mac:'b'.repeat(64)}})});
     if(stage==='begin'){assert.equal(body.mutation,mutation);return result({base:true})}
     if(stage==='fragment')return result({kind:body.kind,data:body.data});
     if(stage==='commit'){assert.equal(body.mutation,mutation);cloud={...cloud,revision:2,data:{[key]:{xp:12}},receipts:{[body.device]:mutation}};return {ok:true,status:200,headers:new Headers()}}
     throw Error('Unexpected legacy full upload');
   };
   t.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
   await t.run('sync().catch(syncError)');
   assert.deepEqual(posts,['1']);assert.equal(cloud.revision,1);
   await t.run('sync(false,true)');
   assert.deepEqual(posts,['1','begin','fragment','commit']);assert.equal(cloud.revision,2);
   assert.equal(await t.run("readMetadata('pending',null)"),null);
  }
  // A verified live account should not hold the receipt lock across the
  // long second GET/POST. A committed-but-lost response must be recovered
  // using its original receipt, including a local edit during backoff.
  {
  const lost=setup({standaloneShell:true,local:10,remote:10});
  await lost.run('sync(true)');lost.ctx.navigator={onLine:true};
  lost.ctx.location.hash='#play/review';lost.run('captureLegacyView()');
  let cloud={owner:'player',revision:1,data:{[key]:{xp:10}},receipts:{}};
  let posts=0,reads=0,unavailable=true;
  const timers=new Map();let seq=0;
  lost.ctx.setTimeout=(fn,ms)=>{timers.set(++seq,{fn,ms});return seq;};
  lost.ctx.clearTimeout=id=>timers.delete(id);
  lost.ctx.fetch=async(_,o)=>{
   if(o.method==='POST'){
    posts++;const body=JSON.parse(o.body);
    assert.equal(body.revision,cloud.revision);
    cloud={owner:'player',revision:cloud.revision+1,data:body.data,receipts:{[body.device]:body.mutation}};
    if(unavailable)throw new TypeError('lost response');
    return {ok:true,status:200};
   }
   reads++;return {ok:true,status:200,json:async()=>cloud};
  };
  lost.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":12}'))`);
  await lost.run('sync().catch(syncError)');
  assert.equal(reads,1,'no long confirmation GET inside live failed upload');
  assert.equal(posts,1);assert.equal(lost.xp(),12);
  assert.ok(await lost.run("readMetadata('pending',null)"));
  assert.equal(lost.run('transportPending'),true);
  assert.equal(lost.ctx.navigator.onLine,true);
  const retry=[...timers.values()].find(t=>t.ms===3000);
  assert.ok(retry,'retry scheduled after ambiguous write');
  lost.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":15}'))`);
  assert.equal(lost.xp(),15);
  assert.equal([...timers.values()].filter(t=>t.ms===550).length,0,'no per-tap retry storm');
  assert.match(lost.ui['#save-status'].textContent,/máy chủ/);
  assert.doesNotMatch(lost.ui['#save-status'].textContent,/Ngoại tuyến/);
  assert.equal(lost.ui['#sync-now'].hidden,false);
  lost.run('running=true');timers.clear();await retry.fn();lost.run('running=false');
  assert.equal(posts,1);
  const deferred=[...timers.values()].find(t=>t.ms===3000);
  assert.ok(deferred,'busy retry is rescheduled instead of dropped');
  unavailable=false;timers.clear();await deferred.fn();
  // Reconcile receipt and any later queued local action, without repeating
  // the exact write which the server accepted before the response vanished.
  await lost.run('sync()');
  assert.equal(cloud.data[key].xp,15);assert.equal(lost.xp(),15);
  assert.equal(posts,2,'one initial mutation, one later local edit');
  assert.equal(await lost.run("readMetadata('pending',null)"),null);
  assert.equal(lost.run('transportPending'),false);
  assert.equal(lost.reloads(),0);
  // HTTP gateway failure on a live POST is also backoff-worthy, unlike
  // a server gate or explicit authorization rejection.
  lost.run("syncError(Object.assign(Error('write:503'),{syncOperation:'write'}))");
  assert.equal(lost.run('transportPending'),true);
  lost.run("syncError(Object.assign(Error('write:503'),{syncOperation:'write',progressReason:'progress-gated'}))");
  assert.equal(lost.run('transportPending'),false);
  assert.equal(lost.run('recoveryTimer'),null);
  assert.match(lost.ui['#save-status'].textContent,/tạm khóa/);
  }
  // A warm connection that fails its short read can also open locally.
  const warm=setup({standaloneShell:true,local:10,remote:10});
  await warm.run('sync(true)');warm.ctx.navigator={onLine:true};
  let reads=0;warm.ctx.fetch=async()=>{reads++;throw new TypeError('network');};
  assert.equal(await warm.run('bootLegacySync()'),true);assert.equal(reads,1);
  assert.equal(warm.run('offlineMode'),true);
 }
 // Real startup error handler + real legacy action recovery in the same
 // document: the thrown storage exception used to overwrite the recovery CTA.
 {
  const html=fs.readFileSync('public/index.html','utf8');
  const snippet=html.match(/<script>\s*(function showAppLoadingError[\s\S]*?)<\/script>/)[1];
  const attach=t=>{
   const nodes={};let handle,replacements=0;
   t.ctx.document.getElementById=id=>nodes[id]??={dataset:{}};
   t.ctx.window={addEventListener:(name,fn)=>{if(name==='error')handle=fn}};
   t.ctx.URL=URL;t.ctx.location.href='https://example.test/#play/1';
   t.ctx.location.replace=()=>replacements++;
   t.run(snippet);
   return {nodes,emit:(error,file='cloud-save.js')=>handle({filename:'https://example.test/'+file+'?v=abcd',error}),mark:()=>t.ctx.window.hhMarkAppReady(),replacements:()=>replacements};
  };
  // Initial JS error and storage denial remain diagnosable.
  let t=setup(),u=attach(t);
  u.emit(Error('bad initialization'));assert.match(u.nodes['app-loading-status'].textContent,/BOOT-ENTRY-cloud-save/);
  t=setup();u=attach(t);u.emit({name:'SecurityError'});assert.match(u.nodes['app-loading-status'].textContent,/BOOT-STORAGE-ACCESS/);
  for(const live of [false,true]){
   t=setup({hash:'#play/lesson-1'});u=attach(t);if(live)u.mark();
   t.run('captureLegacyView()');
   const raw=t.ctx.localStorage.setItem;let fail=true;
   t.ctx.localStorage.setItem=(k,v)=>{if(fail&&k==='hanzi-user:player:'+key)throw Object.assign(Error('full'),{name:'QuotaExceededError'});raw(k,v)};
   assert.throws(()=>t.run(`gameStorage.runAction(()=>gameStorage.setItem('${key}','{"xp":11}'))`),/full/);
   const retry=u.nodes['app-loading-retry'],handler=retry.onclick;
   u.emit({name:'QuotaExceededError'});
   assert.match(u.nodes['app-loading-status'].textContent,/LOCAL-QUOTA/);
   assert.equal(retry.onclick,handler);assert.equal(retry.textContent,'Thử lưu lại');
   assert.equal(t.xp(),10);assert.equal(t.reloads(),0);assert.equal(u.replacements(),0);
   fail=false;retry.onclick();assert.equal(t.xp(),11);assert.equal(t.reloads(),1);
  }
  t=setup();u=attach(t);u.mark();
  t.ctx.document.getElementById('app-loading').hidden=true;
  u.emit(Error('late game exception'));assert.equal(t.ctx.document.getElementById('app-loading').hidden,true);
  t.ctx.document.getElementById('app-loading').hidden=false;
  t.ctx.document.getElementById('app-loading').dataset.hhPhase='update';
  u.emit(Error('late sync callback'));assert.equal(u.nodes['app-loading-status'],undefined);
  // With a pinned PWA and a genuine boot asset failure, the retry goes
  // through the existing explicit verified upgrade path first.
  t=setup();u=attach(t);t.ctx.navigator={serviceWorker:{controller:{}}};
  let upgrades=0;t.ctx.applyShellUpdate=async()=>{upgrades++;return {pending:true}};
  t.run("showAppLoadingError('BOOT-LOAD-navigation')");
  u.nodes['app-loading-retry'].onclick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(upgrades,1);assert.equal(u.replacements(),0);
 }
 // Once an incoming snapshot commits locally, input and concurrent sync must
 // stay fenced until a new document loads it, even across async IDB cleanup.
 {
  const t=setup({local:10,remote:20});t.run('captureLegacyView()');
  let attempted=false;
  t.ctx.onInstalled=async()=>{
   attempted=true;
   assert.equal(t.run('gameStorage.fenced'),true);
   assert.equal(t.run("gameStorage.runAction(()=>{throw Error('must not run')})"),undefined);
   assert.throws(()=>t.run(`gameStorage.setItem('${key}','{"xp":99}')`),/legacy-reload-pending/);
   await t.run('sync()');assert.equal(t.run('legacyFailure'),null);
  };
  t.run(`var originalMetadata=metadata;metadata=async(action,k,v)=>{
    if(action==='put'&&k==='baseline'&&legacyInstallInProgress)await onInstalled();
    return originalMetadata(action,k,v);
  }`);
  await t.run('sync()');assert.equal(attempted,true);assert.equal(t.xp(),20);
  assert.equal(t.reloads(),1);assert.equal(t.run('legacyFailure'),null);
 }
 // A genuine account change/reset during a game is a deliberate recovery,
 // not a silent reload that tries to keep playing stale state.
 for(const reason of ['identity','reset']){
  const t=setup({hash:'#play/lesson-1',local:10,remote:10,standaloneShell:true});
  t.run('captureLegacyView()');
  t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({owner:reason==='identity'?'other':'player',revision:2,data:{[key]:{xp:99}},receipts:reason==='reset'?{reset:'new'}:{}})});
  await t.run('sync()');assert.equal(t.reloads(),0);assert.equal(t.xp(),10);assert.equal(t.writes(),0);
  assert.equal(t.run('gameStorage.fenced'),true);
  t.run('retryLegacyFailure()');assert.equal(t.reloads(),1);
 }
 // A malformed successful response is neither an account switch nor a reset.
 {
  const t=setup({hash:'#play/lesson-1',local:10,standaloneShell:true});
  t.ctx.fetch=async()=>({ok:true,status:200,json:async()=>({revision:1,data:{[key]:{xp:99}},receipts:{}})});
  await assert.rejects(t.run('sync()'),/Invalid cloud save identity/);
  assert.equal(t.reloads(),0);assert.equal(t.xp(),10);assert.equal(t.writes(),0);
 }
 console.log('live error overlay, exact retry, incoming install race, active identity/reset and malformed response PASS');
 console.log('offline owner-bound boot, local durable write, exact reconnection and recovery fences PASS');
 console.log('progress transfer: round trip, full SRS and checkpoint, empty destination, malformed file, conflict, owner isolation and lost response passed');

 // A byte-budget storage mock (UTF-16, not merely a forced exception on
 // every write). Exercise real action/rollback/snapshot/sync across reload.
 {
  const nav='hanzi-match-navigation-v1',book='hanzi-garden-v1',prefix='hanzi-user:player:';
  const rawBook=JSON.stringify(Object.fromEntries(Array.from({length:900},(_,i)=>['card-'+i,{h:'汉字',p:'hàn zì',m:'Tiếng Việt 🐱',seen:i+1,history:Array.from({length:20},(_,j)=>({at:1700000000000+j,grade:'good',skill:'meaning-to-glyph'}))}])));
  const initial=JSON.stringify({version:1,sessions:{'lesson-1':{id:'lesson-1',updated:1,boards:{'0:0':{tiles:Array.from({length:2200},(_,i)=>({id:i,text:'学',p:'xué',meaning:'học',hint:'Cấu tạo chữ',matched:false}))}}}}});
  const ownerData={[key]:{xp:10},[book]:JSON.parse(rawBook),[nav]:JSON.parse(initial)};
  const memory=new Map([['hanzi-active-player','player'],['hanzi-device','quota-fixture'],
   [prefix+key,JSON.stringify(ownerData[key])],[prefix+book,rawBook],[prefix+nav,initial],
   ['hanzi-user:other:'+nav,'unrelated account kept'],['unrelated','other app kept']]);
  const size=()=>[...memory].reduce((n,[k,v])=>n+2*(k.length+v.length),0);
  const budget=size()+200;let physicalWrites=0,quotaFailures=0;
  const limit=t=>{t.ctx.localStorage.setItem=(k,v)=>{
    const before=memory.get(k),growth=2*(before===undefined?k.length+v.length:v.length-before.length);
    if(size()+growth>budget){quotaFailures++;throw Object.assign(Error('quota budget'),{name:'QuotaExceededError'});}
    physicalWrites++;memory.set(k,v);
  };};
  let t=setup({sharedMemory:memory,standaloneShell:true,hash:'#play/lesson-1'});limit(t);
  t.run('onlineOwner=scope;captureLegacyView()');
  // Force an over-quota navigation write, keeping all other partitions intact.
  const next=JSON.parse(initial);next.sessions['lesson-1'].boards['0:0'].answer='汉字 🐱 Tiếng Việt '.repeat(100000);
  t.ctx.next=next;
  t.run("gameStorage.runAction(()=>{gameStorage.setItem('hanzi-garden-progress-v2','{\"xp\":11}');gameStorage.setItem('hanzi-match-navigation-v1',JSON.stringify(next))})");
  assert(quotaFailures>0,'realistic storage budget was exceeded');
  assert(memory.get(prefix+nav).startsWith('!HH-LOCAL-LZ1:'));
  assert.equal(t.run("gameStorage.getItem('hanzi-match-navigation-v1')"),JSON.stringify(next));
  assert.equal(t.run("gameStorage.getItem('hanzi-garden-v1')"),rawBook);
  assert.equal(t.run('gameStorage.fenced'),false);
  // An unchanged write must not create an additional physical copy or queue.
  const count=physicalWrites;
  t.run("gameStorage.setItem('hanzi-match-navigation-v1',JSON.stringify(next))");
  assert.equal(physicalWrites,count);
  // Continuous offline play changes a checkpoint and reward together.
  t.ctx.navigator={onLine:false};t.run('offlineMode=true');
  for(let i=12;i<=45;i++){
   next.sessions['lesson-1'].updated=i;
   next.sessions['lesson-1'].boards['0:0'].tiles[i].matched=true;
   t.ctx.xp=i;
   t.run("gameStorage.runAction(()=>{gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify({xp}));gameStorage.setItem('hanzi-match-navigation-v1',JSON.stringify(next))})");
  }
  assert(size()<=budget);assert.equal(t.run('gameStorage.fenced'),false);
  assert.equal(memory.get('hanzi-user:other:'+nav),'unrelated account kept');
  assert.equal(memory.get('unrelated'),'other app kept');
  // Fresh document decodes the exact same data; the old raw JSON reader
  // must fail closed, never interpret an envelope as a valid learning object.
  assert.throws(()=>JSON.parse(memory.get(prefix+nav)),SyntaxError);
  const reopened=setup({sharedMemory:memory,standaloneShell:true});limit(reopened);
  reopened.run('captureLegacyView()');
  const snapshot=JSON.parse(reopened.run('JSON.stringify(snapshot())'));
  assert.equal(snapshot[key].xp,45);
  assert.deepEqual(snapshot[nav],next);assert.deepEqual(snapshot[book],ownerData[book]);
  let cloud={owner:'player',revision:1,receipts:{},data:ownerData},posts=0;
  reopened.ctx.fetch=async(_,o)=>{
   if(o.method==='POST'){
    const req=JSON.parse(o.body);posts++;assert.deepEqual(req.data,snapshot,'wire is exact ordinary JSON');
    cloud={owner:'player',revision:2,data:req.data,receipts:{[req.device]:req.mutation}};
    return {ok:true,status:200};
   }
   return {ok:true,status:200,json:async()=>cloud};
  };
  await reopened.run("writeMetadata('baseline',"+JSON.stringify(ownerData)+")");
  assert.equal((await reopened.run('sync()')).synced,true);assert.equal(posts,1);
  assert.equal((await reopened.run('sync()')).synced,true);assert.equal(posts,1,'no duplicate upload after reconnect');
  assert.deepEqual(JSON.parse(reopened.run('JSON.stringify(snapshot())')),snapshot);
  // A different physical value is never hidden by the decode cache.
  const stored=memory.get(prefix+nav);
  memory.set(prefix+nav,stored.slice(0,-1));
  assert.throws(()=>reopened.run("snapshot()"),/local-save-pack-invalid/);
  memory.set(prefix+nav,stored);
  assert.deepEqual(JSON.parse(reopened.run('JSON.stringify(snapshot())')),snapshot);
  // Even on absolute failure, the exact original logical data survives and
  // a different tab or account cannot be mutated during retry.
  const old=JSON.parse(reopened.run('JSON.stringify(snapshot())'));
  const origWrite=reopened.ctx.localStorage.setItem;
  reopened.ctx.localStorage.setItem=()=>{throw Object.assign(Error('absolute full'),{name:'QuotaExceededError'});};
  reopened.ctx.next=next;
  assert.throws(()=>reopened.run("gameStorage.runAction(()=>gameStorage.setItem('hanzi-match-navigation-v1',JSON.stringify({...next,other:1})))"),/absolute full/);
  assert.equal(reopened.run('gameStorage.fenced'),true);assert.deepEqual(JSON.parse(reopened.run('JSON.stringify(snapshot())')),old);
  reopened.ctx.localStorage.setItem=origWrite;reopened.run('retryLegacyFailure()');
  assert.equal(reopened.reloads(),1);assert.deepEqual(JSON.parse(reopened.run('JSON.stringify(snapshot())'))[nav],{...next,other:1});
  const small=setup({standaloneShell:true});
  const smallPrefix='hanzi-user:player:';
  small.memory.set(smallPrefix+book,rawBook);
  small.run('captureLegacyView()');
  const cap=[...small.memory].reduce((n,[k,v])=>n+k.length+v.length,0)+2;
  small.ctx.localStorage.setItem=(k,v)=>{
    const size=[...small.memory].reduce((n,[key,val])=>n+key.length+val.length,0);
    if(size+(small.memory.has(k)?v.length-small.memory.get(k).length:k.length+v.length)>cap)throw Object.assign(Error('full'),{name:'QuotaExceededError'});
    small.memory.set(k,v);
  };
  small.run("gameStorage.runAction(()=>gameStorage.setItem('hanzi-garden-progress-v2','{\"xp\":1234567890}'))");
  assert(small.memory.get(smallPrefix+book).startsWith('!HH-LOCAL-LZ1:'));
  assert.equal(small.run("gameStorage.getItem('hanzi-garden-v1')"),rawBook);
  assert.equal(small.xp(),1234567890);
  // Exact codec coverage: all possible code units, long repeated runs,
  // non-BMP glyphs and random text; malformed/truncated output rejected.
  const allUnits=Array.from({length:65536},(_,i)=>String.fromCharCode(i)).join('');
  for(const value of [allUnits+'long literal '.repeat(20000), '𠮷字 🐈 a\u0000'.repeat(10000),'a'.repeat(1500000)]){
   reopened.ctx.value=value;
   assert.equal(reopened.run('unpackLocalText(packLocalText(value))'),value);
  }
  console.log('Local quota budget: lossless same-owner packing, continued offline actions, exact reload/reconnect and retry PASS');
 }
 console.log('cloud-save: incoming data, active games, in-flight changes, failures, unchanged data, invalid envelope rejection and quota warning passed');
 completed=true;
})().catch(e=>{console.error(e);process.exitCode=1});
