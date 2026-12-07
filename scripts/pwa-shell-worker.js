// Generated constants above. Explicit static allowlists only, never API/auth data.
const PREFIX='hh-static-shell-v1-';
const CACHE=PREFIX+RELEASE;
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
async function verified(path,expected,size){
 const response=await fetch(path,{cache:'reload',credentials:'same-origin',redirect:'error'});
 if(response.status!==200||response.redirected)throw Error('Missing static resource '+path);
 const bytes=await response.clone().arrayBuffer();
 if((size!==undefined&&bytes.byteLength!==size)||hex(await crypto.subtle.digest('SHA-256',bytes))!==expected)throw Error('Incomplete release '+path);
 return response;
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   // Verify exact bytes and install all core resources or none.
   for(const [path,expected] of Object.entries(SHELL))await cache.put(path,await verified(path,expected));
  }catch(error){await caches.delete(CACHE);throw error;}
 })());
 // No skipWaiting: existing clients finish their current release.
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 })());
 // No clients.claim: uncontrolled documents may contain another build.
});
const loading=new Map();
async function staticResponse(path,expected,size){
 const cache=await caches.open(CACHE),cached=await cache.match(path);
 if(cached)return cached;
 // Repair evicted shell entries and fetch optional media only if the server
 // still serves exactly this release. Never substitute a newer asset.
 let job=loading.get(path);
 if(!job){
  job=(async()=>{
   const response=await verified(path,expected,size);
   // Quota may prevent offline reuse, but verified bytes can still be used
   // online. Never delete learner data or another application's cache.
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
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 let path=url.pathname;
 if(req.mode==='navigate'){
  // Default builds must honor the server's authenticated entry response.
  // Only an explicitly public guest QA shell may cache navigations.
  if(!PUBLIC_OFFLINE_NAVIGATION)return;
  if(url.search||!['/','/index.html'].includes(path))return;
  path='/index.html';
 }else{
  if(path==='/index.html'||[...url.searchParams.keys()].some(k=>k!=='v'))return;
 }
 const shell=Object.hasOwn(SHELL,path),media=Object.hasOwn(MEDIA,path)?MEDIA[path]:null;
 if(!shell&&!media)return;
 const range=req.headers.get('Range');
 if(range&&(!media||!/\.(?:mp3|wav|ogg|m4a)$/i.test(path)))return;
 event.respondWith((async()=>{
  try{
   const response=await staticResponse(path,shell?SHELL[path]:media.sha,media?.bytes);
   return range?audioRange(response,range,media.bytes):response;
  }catch{return Response.error();}
 })());
});
