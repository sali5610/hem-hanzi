// Generated constants above. Explicit allowlist only; no auth/API/learner caches.
const PREFIX='hh-static-shell-v1-';
const CACHE=PREFIX+RELEASE;
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   // Keep requests sequential to bound memory, verify the exact built bytes,
   // and reject login redirects, mixed release files or missing resources.
   for(const [path,expected] of Object.entries(SHELL)){
    const response=await fetch(path,{cache:'reload',credentials:'same-origin',redirect:'error'});
    if(!response.ok||response.redirected||hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))!==expected)throw Error('Incomplete shell '+path);
    await cache.put(path,response);
   }
  }catch(error){await caches.delete(CACHE);throw error;}
 })());
 // Do NOT skipWaiting: existing clients must finish their current release.
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 })());
 // No clients.claim: a previously uncontrolled page may contain another build.
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('Range'))return;
 let path=url.pathname;
 if(req.mode==='navigate'){
  if(url.search||!['/','/index.html'].includes(path))return;
  path='/index.html';
 }else{
  if(path==='/index.html'||!Object.hasOwn(SHELL,path))return;
  // Current app uses ?v=... on script/style/icon paths; no other query keys.
  if([...url.searchParams.keys()].some(k=>k!=='v'))return;
 }
 if(!Object.hasOwn(SHELL,path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(path);
  // Do not mix a newly fetched module with an older running shell if a
  // browser evicts an entry. Fail closed, then reopen after a verified update.
  return cached||Response.error();
 })());
});
