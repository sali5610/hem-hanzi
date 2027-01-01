// Real generated service-worker source, isolated Cache/Fetch platform mock.
// Native browser/account acceptance is exercised separately in pwa-shell QA.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
(async()=>{
 const folder=await fs.mkdtemp(path.join(os.tmpdir(),'hh-offline-shell-'));
 try{
  const files={'index.html':'<!doctype html><html lang="vi"><title>Fixture</title>','app.js':'/* fixture boot */','cloud-save.js':'const legacyIDBReadVersions=[1];','style.css':'/* fixture style */','favicon.svg':'svg','apple-touch-icon.png':'png','assets/hanzi-loading.gif':'gif','assets/review-kitten.webp':'kitten','assets/pho/house.webp':'house','assets/hsk/one.webp':'one','assets/hsk/two.webp':'two','assets/mandarin/one.mp3':'1234567890','assets/living-world/lesson-room-10.json':'{"tiles":[]}','assets/curriculum/hsk2/new.webp':'first!','assets/curriculum/hsk6/new.avif':'second'};
  for(const [name,body] of Object.entries(files)){const file=path.join(folder,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,body);}
  const {preparePwaShell}=await import('../scripts/prepare-pwa-shell.mjs');
  const release=await preparePwaShell(folder,{standaloneOfflineNavigation:true});
  const live=JSON.parse(await fs.readFile(path.join(folder,'hh-release.json'),'utf8'));
  assert.equal(live.release,release);assert.deepEqual(live.legacyStorageReaders,[1]);
  assert.match(live.assets['app.js'],/^[a-f0-9]{12}$/);
  await fs.writeFile(path.join(folder,'assets/hsk/one.webp'),'new image');
  assert.notEqual(await preparePwaShell(folder,{standaloneOfflineNavigation:true}),release,'media-only update changes full release identity');
  await fs.writeFile(path.join(folder,'assets/hsk/one.webp'),files['assets/hsk/one.webp']);
  assert.equal(await preparePwaShell(folder,{standaloneOfflineNavigation:true}),release,'build release is deterministic');
  const source=(await fs.readFile(path.join(folder,'pwa-shell-sw.js'),'utf8')).replace('DEMAND_MEDIA_LIMIT=64*1024*1024','DEMAND_MEDIA_LIMIT=8'); // tiny fixture budget, actual production policy unchanged
  const html=await fs.readFile(path.join(folder,'hh-offline-shell.html'),'utf8');
  assert.match(html,/<html data-hh-hosting="standalone" lang="vi"/);
  assert.ok(html.includes('name="hh-shell-release" content="'+release+'"'));
  const origin='https://fixture.test',normalize=v=>new URL(typeof v==='string'?v:v.url,origin).href;
  const map=new Map(),events={},requests=[];
  let rejectCopy=false,mediaFull=false;
 const caches={keys:async()=>[...map.keys()],delete:async k=>map.delete(k),open:async k=>{
   if(!map.has(k))map.set(k,new Map());const entries=map.get(k);
   return {match:async v=>entries.get(normalize(v))?.clone(),put:async(v,r)=>{
    if(rejectCopy&&k==='hh-static-media-v1'){rejectCopy=false;throw new Error('quota');}
    if(mediaFull&&k==='hh-static-media-v1')throw Object.assign(Error('full'),{name:'QuotaExceededError'});
    entries.set(normalize(v),r.clone());
   },delete:async v=>entries.delete(normalize(v)),keys:async()=>[...entries.keys()].map(url=>({url}))};
  }};
  let connection=true,auth='signed-in',failedFile='',mediaInFlight=0,peakMediaInFlight=0;
  const ctx=vm.createContext({self:{location:{origin},addEventListener:(name,fn)=>events[name]=fn},caches,crypto:webcrypto,URL,Response,Headers,AbortController,setTimeout,clearTimeout,fetch:async(req,options)=>{
   const pathname=new URL(normalize(req)).pathname;requests.push(pathname);
   if(!connection)throw new TypeError('offline');
   if(pathname==='/'||pathname==='/index.html'){
    if(auth==='signed-in')return new Response('ONLINE USER SHELL',{headers:{'X-HH-Shell':'direct-v1'}});
    if(auth==='gated')return new Response('Maintenance',{status:503});
    return new Response('Login',{status:200});
   }
   if(pathname==='/hh-offline-shell.html'){assert.equal(options.headers['X-HH-Offline-Shell'],'1');return new Response(html);}
   if(/^\/assets\/(hsk|mandarin|living-world)\//.test(pathname)){mediaInFlight++;peakMediaInFlight=Math.max(peakMediaInFlight,mediaInFlight);await new Promise(resolve=>setTimeout(resolve,5));mediaInFlight--;}
   if(pathname===failedFile)return new Response('broken',{status:502});
   const file=pathname.slice(1);
   if(!Object.hasOwn(files,file))return new Response('',{status:404});
   return new Response(files[file]);
  }});
  vm.runInContext(source,ctx);
  const lifecycle=async(name)=>{
   let job;events[name]({waitUntil:p=>job=p});await job;
  };
  // Only the installed worker can activate on an explicit user request,
  // matching release, and a single caller window; natural install never does so.
  let skipCount=0,openWindows=[{id:'caller'}];
  ctx.self.clients={matchAll:async()=>openWindows};
  ctx.self.skipWaiting=async()=>{skipCount++};
  await lifecycle('install');assert.equal(skipCount,0);
  const requestActivation=async (target,required)=>{
    let job,response;events.message({data:{type:'hh-activate-shell',release:target,requiredLegacyStorageReader:required},source:{id:'caller'},ports:[{postMessage:m=>response=m}],waitUntil:p=>job=p});
    await job;return response;
  };
  assert.equal((await requestActivation('old')).result,'stale');assert.equal(skipCount,0);
  assert.equal((await requestActivation(release,2)).result,'update-reader-incompatible');assert.equal(skipCount,0);
  let info;events.message({data:{type:'hh-shell-info'},ports:[{postMessage:m=>info=m}]});assert.deepEqual(JSON.parse(JSON.stringify(info.legacyStorageReaders)),[1]);
  openWindows.push({id:'other'});
  assert.equal((await requestActivation(release)).result,'other-windows');assert.equal(skipCount,0);
  openWindows.pop();
  assert.equal((await requestActivation(release,1)).result,'accepted');assert.equal(skipCount,1);
  await lifecycle('activate');
  const cached=[...map.values()][0];
  assert.equal(cached.has(origin+'/hh-offline-shell.html'),true);
  assert.equal(cached.has(origin+'/'),false);
  const handle=(url,mode='navigate',method='GET',headers={})=>{
   let response;events.fetch({request:{method,url:origin+url,mode,headers:new Headers(headers)},respondWith:p=>response=p});return response;
  };
  assert.equal(await (await handle('/')).text(),html,'verified online shell pins release');
  auth='signed-out';assert.equal(await (await handle('/')).text(),'Login','online login cannot be bypassed');
  auth='gated';assert.equal((await handle('/')).status,503,'maintenance cannot be bypassed');
  assert.equal(handle('/hh-release.json?probe=123','cors'),undefined,'live version manifest bypasses old SW');
  assert.equal(cached.has(origin+'/hh-release.json'),false);
  assert.equal(handle('/api/progress','cors'),undefined);assert.equal(handle('/api/progress','cors','POST'),undefined);
  assert.equal(handle('/auth/google/session','cors'),undefined);
  assert.equal(handle('/hh-offline-shell.html'),undefined,'direct alternate navigation is not intercepted');
  assert.equal(handle('/?unrelated=1'),undefined);
  connection=false;assert.equal(await (await handle('/index.html?hhRetry=abc')).text(),html);
  assert.equal(await (await handle('/app.js?v=local&retry=abc','cors')).text(),files['app.js']);
  // Populate all allowlisted learning media, with a partial interrupted pack.
  connection=true;failedFile='/assets/hsk/two.webp';
  const warm=async download=>{
   const reports=[];let job;events.message({data:{type:'hh-warm-learning-media',download},source:{postMessage:m=>reports.push({...m})},waitUntil:p=>job=p});await job;return reports.at(-1);
  };
  let report=await warm(true);assert.equal(peakMediaInFlight,2,'offline media download leaves network slots for API/learning');assert.equal(report.failed,1);assert.equal(report.done+report.failed,report.total);
  const before=requests.filter(x=>x==='/assets/hsk/one.webp').length;
  failedFile='';report=await warm(true);assert.equal(report.failed,0);assert.equal(report.done,report.total);
  assert.equal(report.onDemand,2);assert(!requests.some(p=>p.startsWith('/assets/curriculum/')),'new levels never prewarm');
  assert.equal(requests.filter(x=>x==='/assets/hsk/one.webp').length,before,'resume only fetches missing assets');
  connection=false;report=await warm(false);assert.equal(report.done,report.total);
  assert.equal(await (await handle('/assets/hsk/two.webp?v=local','cors')).text(),'two');
  assert.equal(await (await handle('/assets/living-world/lesson-room-10.json','cors')).text(),'{"tiles":[]}');
  const audio=await handle('/assets/mandarin/one.mp3','cors','GET',{Range:'bytes=0-3'});
  assert.equal(audio.status,206);assert.equal(await audio.text(),'1234');
  assert.equal(cached.has(origin+'/api/progress'),false);
  // If an optional file is evicted, don't falsely report the pack complete.
  assert.equal(cached.has(origin+'/assets/hsk/one.webp'),false,'media is stored outside the release cache');
  // Existing devices hold media inside the old release cache: migrate it.
  for(const [url,r] of map.get('hh-static-media-v1'))cached.set(url,new Response(await r.clone().arrayBuffer()));
  map.delete('hh-static-media-v1');
  // A new release keeps verified, unchanged media instead of discarding it.
  const nextCtx=vm.createContext({...ctx,self:{location:{origin},addEventListener:(name,fn)=>events[name]=fn}});
  vm.runInContext(source.replace(/const RELEASE=("[^"]+")/,'const RELEASE="next-release"'),nextCtx);
  connection=true;const beforeInstall=requests.length;await lifecycle('install');
  rejectCopy=true;await lifecycle('activate');
  assert.ok([...map.values()].includes(cached),'source retained after failed copy');
  assert.equal(map.get('hh-static-media-v1').size,report.total-1,'other copies continue');
  await lifecycle('activate');
  assert.equal([...map.keys()].filter(k=>k.startsWith('hh-static-shell-v1-')).length,1,'old shell removed');
  assert(!requests.slice(beforeInstall).some(p=>p.startsWith('/assets/hsk/')),'install does not refetch media');const fetched=requests.length;connection=false;report=await warm(false);
  assert.equal(report.done,report.total,'media survives release activation');assert.equal(requests.length,fetched);
  const mediaCache=map.get('hh-static-media-v1');
  mediaCache.delete(origin+'/assets/hsk/one.webp');report=await warm(false);assert.equal(report.failed,1);
  // A real Cache Storage quota refusal does not repeatedly warm missing
  // media or evict other verified assets. Foreground online requests still
  // receive verified bytes, and a later warm can finish after space returns.
  connection=true;mediaFull=true;
  mediaCache.delete(origin+'/assets/hsk/two.webp');
  report=await warm(true);assert.equal(report.quota,true);assert.equal(report.failed,2);
  const quotaRequests=requests.length;
  report=await warm(true);assert.equal(report.quota,true);assert.equal(requests.length,quotaRequests);
  assert.equal(await (await handle('/assets/hsk/one.webp','cors')).text(),'one');
  assert(mediaCache.has(origin+'/assets/mandarin/one.mp3'),'verified media kept');
  assert(!mediaCache.has(origin+'/assets/hsk/one.webp'));
  mediaFull=false;vm.runInContext('mediaQuotaUntil=0',nextCtx);
  report=await warm(true);assert.equal(report.failed,0);assert.equal(report.done,report.total);
  // A low headroom estimate and an explicit progress storage-pressure signal
  // both stop optional writes before rebuilding the offline pack.
  mediaCache.delete(origin+'/assets/hsk/one.webp');
  nextCtx.navigator={storage:{estimate:async()=>({usage:64*1024*1024,quota:80*1024*1024})}};
  vm.runInContext('mediaEstimateAt=0;mediaQuotaUntil=0',nextCtx);
  const beforeReserve=requests.length;
  report=await warm(true);assert.equal(report.quota,true);assert.equal(report.failed,1);assert.equal(requests.length,beforeReserve);
  assert(mediaCache.has(origin+'/assets/mandarin/one.mp3'));
  vm.runInContext('mediaQuotaUntil=0',nextCtx);
  nextCtx.navigator={storage:{estimate:async()=>({usage:0,quota:1024*1024*1024})}};
  events.message({data:{type:'hh-progress-storage-pressure'},source:{id:'fixture'}});
  report=await warm(true);assert.equal(report.quota,true);assert.equal(requests.length,beforeReserve);
  vm.runInContext('mediaEstimateAt=0;mediaQuotaUntil=0',nextCtx);
  report=await warm(true);assert.equal(report.failed,0);
  // Only explicit recovery prunes verified image/audio from the OPTIONAL
  // cache. Other caches, shell assets, JSON content and arbitrary responses
  // are preserved, and warm cannot refill the space immediately.
  mediaCache.set(origin+'/api/progress',new Response('private sentinel'));
  mediaCache.set(origin+'/assets/hsk/unlisted.webp',new Response('unlisted'));
  mediaCache.set(origin+'/assets/hsk/one.webp',new Response('not verified',{headers:{'X-HH-Sha256':'wrong'}}));
  map.set('unrelated-cache',new Map([[origin+'/assets/hsk/two.webp',new Response('keep')]]));
  const shellName=[...map.keys()].find(k=>k.startsWith('hh-static-shell-v1-'));
  const shellBefore=[...map.get(shellName).keys()];
  let reclaimed,job;
  events.message({data:{type:'hh-reclaim-optional-media'},source:{id:'fixture'},ports:[{postMessage:m=>reclaimed=m}],waitUntil:p=>job=p});await job;
  assert.equal(reclaimed.result,'reclaimed');assert.equal(reclaimed.removed,2);assert.equal(reclaimed.bytes,13);
  assert(mediaCache.has(origin+'/assets/living-world/lesson-room-10.json'));assert(mediaCache.has(origin+'/api/progress'));assert(mediaCache.has(origin+'/assets/hsk/unlisted.webp'));assert(mediaCache.has(origin+'/assets/hsk/one.webp'));
  assert.deepEqual([...map.get(shellName).keys()],shellBefore);assert.equal(map.get('unrelated-cache').size,1);
  const afterReclaim=requests.length;report=await warm(true);assert.equal(report.quota,true);assert.equal(requests.length,afterReclaim);
  // Quota pressure must not shorten the longer recovery pause.
  const until=vm.runInContext('mediaQuotaUntil',nextCtx);
  events.message({data:{type:'hh-progress-storage-pressure'},source:{id:'fixture'}});
  assert(vm.runInContext('mediaQuotaUntil',nextCtx)>=until);
  // Foreground demand cache: 2 concurrent files larger than the tiny
  // extension budget together. Both return exact online bytes, just one
  // becomes available offline; a new worker reconstructs the limit.
  vm.runInContext('mediaQuotaUntil=0;mediaEstimateAt=0',nextCtx);
  const demandPaths=['/assets/curriculum/hsk2/new.webp','/assets/curriculum/hsk6/new.avif'];
  const online=await Promise.all(demandPaths.map(p=>handle(p,'cors')));
  assert.deepEqual(await Promise.all(online.map(r=>r.text())),['first!','second']);
  const kept=demandPaths.filter(p=>mediaCache.has(origin+p));assert.equal(kept.length,1);
  const missed=demandPaths.find(p=>p!==kept[0]);
  connection=false;assert.equal((await handle(kept[0],'cors')).status,200);assert.equal((await handle(missed,'cors')).status,0);
  const restarted=vm.createContext({...ctx,navigator:nextCtx.navigator,self:{location:{origin},addEventListener:(name,fn)=>events[name]=fn}});
  vm.runInContext(source.replace(/const RELEASE=("[^"]+")/,'const RELEASE="next-release"'),restarted);
  connection=true;assert.equal(await (await handle(missed,'cors')).text(),files[missed.slice(1)]);
  assert(!mediaCache.has(origin+missed),'demand budget survives worker restart without eviction');
  // Explicit reclaim is still allowed to free cached extension assets.
  events.message({data:{type:'hh-reclaim-optional-media'},source:{id:'fixture'},ports:[{postMessage:m=>reclaimed=m}],waitUntil:p=>job=p});await job;
  assert(!mediaCache.has(origin+kept[0]));
  vm.runInContext('mediaQuotaUntil=0;mediaEstimateAt=0',restarted);
  await handle(missed,'cors');assert(mediaCache.has(origin+missed),'budget released on explicit reclaim');
  // Actual bytes of the next file are accounted for, not merely the reserve.
  restarted.navigator={storage:{estimate:async()=>({usage:64*1024*1024,quota:96*1024*1024+1})}};
  vm.runInContext('mediaQuotaUntil=0;mediaEstimateAt=0',restarted);
  mediaCache.delete(origin+'/assets/hsk/two.webp');
  const reserveCalls=requests.length;report=await warm(true);assert.equal(report.quota,true);assert.equal(requests.length,reserveCalls);
  assert(mediaCache.has(origin+missed),'no automatic removal under pressure');
  // Real gate logic, with synthetic identity service. No D1 or OAuth accessed.
  const entry=await fs.readFile(path.join(__dirname,'../worker/standalone-entry.mjs'),'utf8');
  const gate=new Function('portableProgressEnabled','verifiedStandaloneSession','standaloneProgressContext',entry.replace(/^import .*;\n/gm,'').replace('export async function standaloneEntry','async function standaloneEntry')+'\nreturn standaloneEntry;')(
   env=>env.HH_PORTABLE_PROGRESS==='1'&&env.HH_PROGRESS_STAGING!=='1',async req=>req.headers.get('Cookie')==='valid',async()=>({error:401}));
  const env={HH_AUTH_DB:{},HH_GOOGLE_STAGING:'1',HH_AUTH_ORIGIN:origin,HH_PORTABLE_PROGRESS:'1'};
  const get=(pathname,headers={},override={})=>gate(new Request(origin+pathname,{headers}),{...env,...override});
  assert.equal(await get('/pwa-shell-sw.js',{Cookie:'valid'}),null);
  assert.equal((await get('/pwa-shell-sw.js')).status,401);
  assert.equal((await get('/pwa-shell-sw.js',{Cookie:'valid'},{HH_PORTABLE_PROGRESS:'0'})).status,404);
  assert.equal((await get('/hh-offline-shell.html',{Cookie:'valid'})).status,404);
  assert.equal(await get('/hh-offline-shell.html',{Cookie:'valid','X-HH-Offline-Shell':'1'}),null);
  assert.equal((await get('/hh-offline-shell.html',{'X-HH-Offline-Shell':'1'})).status,401);
  console.log('standalone offline SW: exact static shell, online auth/gates, interrupted media, offline range/cache and auth route fences PASS');
 }finally{await fs.rm(folder,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
