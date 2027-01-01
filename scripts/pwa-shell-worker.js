// Generated constants above. Explicit static allowlists only, never API/auth data.
const PREFIX='hh-static-shell-v1-';
const CACHE=PREFIX+RELEASE;
// Learning media outlives releases: each entry carries its verified digest,
// so an unchanged image is never discarded and re-downloaded on deploy.
const MEDIA_CACHE='hh-static-media-v1';
const SHA_HEADER='X-HH-Sha256';
// Optional media is not a progress queue. Stop speculative downloads for a
// while after Cache Storage refuses a write, without evicting verified files
// or touching learner storage. Foreground requests can still fetch exact bytes.
let mediaQuotaUntil=0;
const mediaQuota=error=>error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED';
function noteMediaQuota(error){if(mediaQuota(error))mediaQuotaUntil=Math.max(mediaQuotaUntil,Date.now()+300000);}
const mediaPressure=()=>Date.now()<mediaQuotaUntil;
// StorageManager estimates are advisory and may be unavailable on iOS.
// Reserve working space for progress/receipt transactions, not another
// speculative image. Never delete already verified offline content.
const MEDIA_RESERVE=32*1024*1024,DEMAND_MEDIA_LIMIT=64*1024*1024;
let mediaEstimateAt=0,mediaEstimateJob=null,mediaEstimatedFree=Infinity;
async function mediaHeadroom(bytes=0){
 if(mediaPressure())return false;
 if(typeof navigator==='undefined'||typeof navigator.storage?.estimate!=='function')return true;
 if(!mediaEstimateJob&&Date.now()-mediaEstimateAt>=15000){
  mediaEstimateAt=Date.now();
  mediaEstimateJob=Promise.resolve().then(()=>navigator.storage.estimate()).then(({usage,quota})=>{
   if(Number.isFinite(usage)&&Number.isFinite(quota)&&quota>0)mediaEstimatedFree=Math.max(0,quota-usage);
   else mediaEstimatedFree=Infinity;
  }).catch(()=>{}).finally(()=>{mediaEstimateJob=null;});
 }
 if(mediaEstimateJob)await mediaEstimateJob;
 if(mediaEstimatedFree<MEDIA_RESERVE+bytes)mediaQuotaUntil=Math.max(mediaQuotaUntil,Date.now()+300000);
 return !mediaPressure();
}
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
async function verified(path,expected,size){
 const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),15000);
 let response,bytes;
 try{
  response=await fetch(path,{cache:'reload',credentials:'same-origin',redirect:'error',signal:controller.signal,headers:path==='/hh-offline-shell.html'?{'X-HH-Offline-Shell':'1'}:undefined});
  if(response.status!==200||response.redirected)throw Error('Missing static resource '+path);
  bytes=await response.clone().arrayBuffer();
 }finally{clearTimeout(deadline);}
 if(response.status!==200||response.redirected)throw Error('Missing static resource '+path);
 if((size!==undefined&&bytes.byteLength!==size)||hex(await crypto.subtle.digest('SHA-256',bytes))!==expected)throw Error('Incomplete release '+path);
 return response;
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   // Verify exact bytes and install all core resources or none.
   const entries=Object.entries(SHELL);
   // Small bounded batches shorten cold installation without an unbounded
   // wave of competing requests on a mobile connection.
   for(let i=0;i<entries.length;i+=6)await Promise.allSettled(entries.slice(i,i+6).map(async([path,expected])=>cache.put(path,await verified(path,expected)))).then(results=>{
    const failure=results.find(r=>r.status==='rejected');if(failure)throw failure.reason;
   });
  }catch(error){await caches.delete(CACHE);throw error;}
 })());
 // No automatic skipWaiting: only an explicit, safe update request may activate.
});
async function mediaEntry(cache,path,expected){
 const cached=await cache.match(path);
 return cached&&cached.headers.get(SHA_HEADER)===expected?cached:null;
}
async function storeMedia(cache,path,response,expected){
 const headers=new Headers(response.headers);headers.set(SHA_HEADER,expected);
 const stored=new Response(await response.clone().arrayBuffer(),{status:200,headers});
 await cache.put(path,stored.clone());
 return stored;
}
// Serialize optional writes (not network reads), including simultaneous lesson
// requests. Count manifest bytes of extension files already in the cache after
// a worker restart. No eviction of previously downloaded learning media.
let mediaWriteTail=Promise.resolve(),demandEntries=null,demandBytes=0;
async function cachedDemandInventory(cache){
 if(demandEntries)return;
 const entries=new Set();let bytes=0;
 for(const request of await cache.keys()){
  const url=new URL(request.url,self.location.origin);
  if(url.origin!==self.location.origin||url.search||url.hash)continue;
  const entry=Object.hasOwn(MEDIA,url.pathname)?MEDIA[url.pathname]:null;
  if(entry?.onDemand&&!entries.has(url.pathname)){entries.add(url.pathname);bytes+=entry.bytes;}
 }
 demandEntries=entries;demandBytes=bytes;
}
function storeOptionalMedia(cache,path,response,expected){
 const task=mediaWriteTail.then(async()=>{
  const entry=MEDIA[path];
  if(!await mediaHeadroom(entry.bytes))return response;
  if(entry.onDemand){
   await cachedDemandInventory(cache);
   if(!demandEntries.has(path)&&demandBytes+entry.bytes>DEMAND_MEDIA_LIMIT)return response;
  }
  const stored=await storeMedia(cache,path,response,expected);
  if(Number.isFinite(mediaEstimatedFree))mediaEstimatedFree=Math.max(0,mediaEstimatedFree-entry.bytes);
  if(entry.onDemand&&!demandEntries.has(path)){demandEntries.add(path);demandBytes+=entry.bytes;}
  return stored;
 });
 mediaWriteTail=task.catch(()=>{});
 return task;
}
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  let media;
  try{media=await caches.open(MEDIA_CACHE);}
  catch(error){noteMediaQuota(error);return;} // Optional media cannot block a verified core release.
  for(const name of await caches.keys()){
   if(!name.startsWith(PREFIX)||name===CACHE)continue;
   // Carry verified media from a previous release before removing it.
   let migrated=true;
   try{
    const old=await caches.open(name);
    for(const [path,entry] of Object.entries(MEDIA))try{
     if(await mediaEntry(media,path,entry.sha))continue;
     const r=await old.match(path);if(!r)continue;
     const bytes=await r.clone().arrayBuffer();
     if(bytes.byteLength===entry.bytes&&hex(await crypto.subtle.digest('SHA-256',bytes))===entry.sha){
      if(entry.onDemand){await storeOptionalMedia(media,path,r,entry.sha);if(!await mediaEntry(media,path,entry.sha))migrated=false;}
      else await storeMedia(media,path,r,entry.sha);
     }
    }catch(error){noteMediaQuota(error);migrated=false;}
   }catch(error){noteMediaQuota(error);migrated=false;}
   // Keep the source for retry on the next activation after a cache failure.
   if(migrated)await caches.delete(name);
  }
  // Drop media no longer in this release; never touch other caches.
  try{for(const req of await media.keys()){const path=new URL(req.url).pathname;const entry=MEDIA[path];const r=entry&&await media.match(req);if(!entry||r?.headers.get(SHA_HEADER)!==entry.sha)await media.delete(req);}}catch{}
  demandEntries=null;demandBytes=0;
 })());
 // No clients.claim: uncontrolled documents may contain another build.
});
const loading=new Map();
async function staticResponse(path,expected,size,isMedia=false){
 let cache,cached;
 try{cache=await caches.open(isMedia?MEDIA_CACHE:CACHE);cached=isMedia?await mediaEntry(cache,path,expected):await cache.match(path);}
 catch(error){if(isMedia)noteMediaQuota(error);cache=null;}
 if(cached)return cached;
 // Repair evicted shell entries and fetch optional media only if the server
 // still serves exactly this release. Never substitute a newer asset.
 let job=loading.get(path);
 if(!job){
  job=(async()=>{
   const response=await verified(path,expected,size);
   // Quota may prevent offline reuse, but verified bytes can still be used
   // online. Never delete learner data or another application's cache.
   if(!cache)return response;
   if(isMedia){try{return await storeOptionalMedia(cache,path,response,expected);}catch(error){noteMediaQuota(error);return response;}}
   try{await cache.put(path,response.clone());}catch{}
   return response;
  })();
  loading.set(path,job);
 }
 try{return (await job).clone();}finally{if(loading.get(path)===job)loading.delete(path);}
}
function rangeError(size){return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});}
async function audioRange(response,header,size){
 const m=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!m||(!m[1]&&!m[2])||!size)return rangeError(size);
 let start,end;
 if(!m[1]){
  const suffix=Number(m[2]);
  if(!Number.isSafeInteger(suffix)||suffix<=0)return rangeError(size);
  start=Math.max(0,size-suffix);end=size-1;
 }else{
  start=Number(m[1]);end=m[2]?Number(m[2]):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||start>end)return rangeError(size);
  end=Math.min(end,size-1);
 }
 const bytes=await response.arrayBuffer();
 if(bytes.byteLength!==size)return Response.error();
 const headers=new Headers({'Content-Type':response.headers.get('Content-Type')||'application/octet-stream','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'});
 return new Response(bytes.slice(start,end+1),{status:206,headers});
}
// Keep the server authoritative whenever it responds: a login, denial, or
// maintenance response must never be replaced by cached learner HTML. On
// transport failure only, return the inert, verified offline shell.
async function standaloneNavigation(request){
 const cache=await caches.open(CACHE),shell=await cache.match('/hh-offline-shell.html');
 let response;
 try{
  const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),5000);
  try{response=await fetch(request,{signal:controller.signal});}finally{clearTimeout(deadline);}
 }catch{return shell||Response.error();}
 // Pin a successful authenticated entry to this worker's release until
 // natural SW activation, avoiding new HTML with old unversioned imports.
 return response.ok&&response.headers.get('X-HH-Shell')==='direct-v1'&&shell?shell:response;
}
// Warm the entire HSK1 learning-media pack incrementally. Cache Storage
// survives worker termination; retry only missing allowlisted bytes next time.
// Shell installation is independent of this larger download.
let warmJob=null;
const warmClients=new Set();
async function warmLearningMedia(download){
 const paths=Object.keys(MEDIA).filter(path=>!MEDIA[path].onDemand);
 const onDemand=Object.keys(MEDIA).length-paths.length;
 let cursor=0,done=0,failed=0;
 const report=()=>{for(const source of warmClients)try{source.postMessage({type:'hh-offline-media',done,total:paths.length,failed,onDemand,quota:mediaPressure()});}catch{}};
 let cache;
 try{cache=await caches.open(MEDIA_CACHE);}
 catch(error){noteMediaQuota(error);failed=paths.length;report();return;}
 async function run(){
  while(cursor<paths.length){
   const path=paths[cursor++],entry=MEDIA[path];
   try{
    if(!await mediaEntry(cache,path,entry.sha)){
     if(!download||!await mediaHeadroom(entry.bytes)){failed++;continue;}
     await staticResponse(path,entry.sha,entry.bytes,true);
     if(!await mediaEntry(cache,path,entry.sha)){failed++;continue;}
    }
    done++;
   }catch(error){noteMediaQuota(error);failed++;}
   if((done+failed)%50===0)report();
  }
 }
 report();
 // Leave network slots for foreground learning and the account API.
 await Promise.all(Array.from({length:2},run));report();
}
// Explicit learner-requested recovery only. Static MEDIA entries are
// reconstructible; the release shell, arbitrary caches, IndexedDB, receipts
// and learner data are outside the deletion boundary. One bounded batch
// keeps the operation predictable even when the pack is very large.
let reclaimJob=null;
async function reclaimOptionalMedia(){
 mediaQuotaUntil=Math.max(mediaQuotaUntil,Date.now()+1800000);
 // Finish already-started media writes; the pressure flag stops new ones.
 await Promise.allSettled([...loading].filter(([path])=>Object.hasOwn(MEDIA,path)).map(([,job])=>job));
 if(!(await caches.keys()).includes(MEDIA_CACHE))return {result:'reclaimed',removed:0,bytes:0};
 const cache=await caches.open(MEDIA_CACHE),entries=[];
 for(const request of await cache.keys()){
  const url=new URL(request.url,self.location.origin),entry=MEDIA[url.pathname];
  if(url.origin!==self.location.origin||url.search||url.hash||!Object.hasOwn(MEDIA,url.pathname)||!(/\.(?:webp|png|jpe?g|gif|svg|mp3|wav|ogg|m4a|avif)$/i.test(url.pathname))||!Number.isSafeInteger(entry?.bytes)||entry.bytes<=0)continue;
  entries.push({request,entry});
 }
 entries.sort((a,b)=>b.entry.bytes-a.entry.bytes);
 let removed=0,bytes=0;
 for(const {request,entry} of entries){
  if(removed>=128||bytes>=32*1024*1024)break;
  if(bytes+entry.bytes>32*1024*1024)continue;
  // Only verified entries belonging to this release's optional allowlist.
  // Never remove some other response accidentally cached under a URL.
  try{
   const response=await cache.match(request);
   if(response?.headers.get(SHA_HEADER)!==entry.sha)continue;
   if(await cache.delete(request)){removed++;bytes+=entry.bytes;if(entry.onDemand&&demandEntries?.delete(new URL(request.url,self.location.origin).pathname))demandBytes=Math.max(0,demandBytes-entry.bytes);}
  }catch{}
 }
 return {result:'reclaimed',removed,bytes};
}
self.addEventListener('message',event=>{
 if(event.data?.type==='hh-shell-info'&&event.ports?.[0]){
  event.ports[0].postMessage({release:RELEASE,legacyStorageReaders:LEGACY_STORAGE_READERS});return;
 }
 if(event.data?.type==='hh-activate-shell'){
  const port=event.ports?.[0],source=event.source;
  if(!port||!source?.id)return;
  event.waitUntil((async()=>{
   try{
    if(event.data.release&&event.data.release!==RELEASE){port.postMessage({result:'stale'});return;}
    if(event.data.requiredLegacyStorageReader!==undefined&&!LEGACY_STORAGE_READERS.includes(event.data.requiredLegacyStorageReader)){port.postMessage({result:'update-reader-incompatible'});return;}
    // An explicit activation changes the controlling worker of all existing
    // pages. Never invalidate another learner's pinned game or open tab.
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    if(windows.length!==1||windows[0].id!==source.id){port.postMessage({result:'other-windows'});return;}
    await self.skipWaiting();
    port.postMessage({result:'accepted',release:RELEASE});
   }catch{port.postMessage({result:'failed'});}
  })());return;
 }
 if(STANDALONE_OFFLINE_NAVIGATION&&event.data?.type==='hh-progress-storage-pressure'&&event.source){
  const pause=Number.isSafeInteger(event.data.pauseMs)?Math.min(1800000,Math.max(300000,event.data.pauseMs)):300000;
  mediaQuotaUntil=Math.max(mediaQuotaUntil,Date.now()+pause);return;
 }
 if(STANDALONE_OFFLINE_NAVIGATION&&event.data?.type==='hh-reclaim-optional-media'&&event.source&&event.ports?.[0]){
  const port=event.ports[0];
  // At most one reclamation at a time, even with several tabs.
  if(!reclaimJob)reclaimJob=reclaimOptionalMedia().catch(()=>({result:'failed'})).finally(()=>{reclaimJob=null;});
  event.waitUntil(reclaimJob.then(result=>{try{port.postMessage(result);}catch{}}));return;
 }
 if(!STANDALONE_OFFLINE_NAVIGATION||event.data?.type!=='hh-warm-learning-media'||!event.source)return;
 warmClients.add(event.source);
 if(!warmJob)warmJob=warmLearningMedia(event.data.download!==false).finally(()=>{warmJob=null;warmClients.clear();});
 event.waitUntil(warmJob);
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 let path=url.pathname;
 if(req.mode==='navigate'){
  if(!['/','/index.html'].includes(path))return;
  if(STANDALONE_OFFLINE_NAVIGATION){
   if([...url.searchParams.keys()].some(k=>k!=='hhRetry'))return;
   event.respondWith(standaloneNavigation(req));return;
  }
  // QA public guest navigation remains independent of authentication.
  if(!PUBLIC_OFFLINE_NAVIGATION||url.search)return;
  path='/index.html';
 }else{
  if(path==='/index.html'||path==='/hh-offline-shell.html'||[...url.searchParams.keys()].some(k=>k!=='v'&&!(STANDALONE_OFFLINE_NAVIGATION&&k==='retry')))return;
 }
 const shell=Object.hasOwn(SHELL,path),media=Object.hasOwn(MEDIA,path)?MEDIA[path]:null;
 if(!shell&&!media)return;
 const range=req.headers.get('Range');
 if(range&&(!media||!/\.(?:mp3|wav|ogg|m4a)$/i.test(path)))return;
 event.respondWith((async()=>{
  try{
   const response=await staticResponse(path,shell?SHELL[path]:media.sha,media?.bytes,!shell);
   return range?audioRange(response,range,media.bytes):response;
  }catch{return Response.error();}
 })());
});
