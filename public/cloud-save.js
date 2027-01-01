const saveKeys = ['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
// Lossless emergency representation for the four legacy learning partitions.
// Keep ordinary JSON on disk until quota pressure occurs. Existing JSON readers,
// cloud protocol and exports only see the original text, never this encoding.
// The non-JSON prefix intentionally fails closed in an older authenticated build
// rather than allowing it to upload a partial/empty account on a rollback.
const localPackPrefix='!HH-LOCAL-LZ1:';
const localPackLimit=12000000;
function localPackHash(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return (h>>>0).toString(16).padStart(8,'0');
}
function packLocalText(text){
  if(text.length<32768||text.length>localPackLimit)return null;
  // LZ back references over UTF-16 code units. A bounded hash table and
  // window keep work linear; literal runs preserve every code unit exactly.
  const slots=new Int32Array(65536);slots.fill(-1);
  const chunks=[];
  const hash=i=>Math.imul(text.charCodeAt(i)^Math.imul(text.charCodeAt(i+1),31)^Math.imul(text.charCodeAt(i+2),997)^Math.imul(text.charCodeAt(i+3),8191),2654435761)>>>16;
  const literals=(from,to)=>{
    while(from<to){const n=Math.min(16384,to-from);chunks.push(String.fromCharCode(256+n-1),text.slice(from,from+n));from+=n;}
  };
  let pos=0,literal=0;
  while(pos+4<=text.length){
    const h=hash(pos),prev=slots[h];slots[h]=pos;
    const distance=pos-prev;
    let n=0;
    if(prev>=0&&distance<=32768){
      const limit=Math.min(16387,text.length-pos);
      while(n<limit&&text.charCodeAt(prev+n)===text.charCodeAt(pos+n))n++;
    }
    if(n<4){pos++;continue;}
    literals(literal,pos);
    chunks.push(String.fromCharCode(16640+n-4,256+distance-1));
    pos+=n;literal=pos;
  }
  literals(literal,text.length);
  const packed=localPackPrefix+text.length+':'+localPackHash(text)+':'+chunks.join('');
  return packed.length<=text.length-8192?packed:null;
}
function unpackLocalText(packed){
  const header=/^!HH-LOCAL-LZ1:([1-9]\d{0,7}):([0-9a-f]{8}):/.exec(packed);
  const bad=()=>new SyntaxError('local-save-pack-invalid');
  if(!header)throw bad();
  const expected=Number(header[1]);
  if(expected>localPackLimit)throw bad();
  const units=new Uint16Array(expected);
  let pos=header[0].length,offset=0;
  while(pos<packed.length){
    const token=packed.charCodeAt(pos++)-256;
    if(token<0||token>32767)throw bad();
    if(token<16384){
      const n=token+1;
      if(pos+n>packed.length||offset+n>expected)throw bad();
      for(let i=0;i<n;i++)units[offset++]=packed.charCodeAt(pos++);
    }else{
      const n=token-16384+4,distance=packed.charCodeAt(pos++)-255;
      if(!Number.isInteger(distance)||distance<1||distance>32768||distance>offset||offset+n>expected)throw bad();
      for(let i=0;i<n;i++){units[offset]=units[offset-distance];offset++;}
    }
  }
  if(offset!==expected)throw bad();
  const parts=[];
  for(let i=0;i<offset;i+=8192)parts.push(String.fromCharCode(...units.subarray(i,i+8192)));
  const out=parts.join('');
  if(localPackHash(out)!==header[2])throw bad();
  return out;
}
const rawStore=localStorage;
const packedReads=new Map();
function readLocalStorage(key){
  const raw=rawStore.getItem(key);
  const learningKey=key.startsWith('hanzi-user:')&&saveKeys.some(k=>key.endsWith(':'+k));
  if(!learningKey||!raw?.startsWith(localPackPrefix)){packedReads.delete(key);return raw;}
  const prior=packedReads.get(key);
  if(prior?.raw===raw)return prior.text;
  const text=unpackLocalText(raw);
  // A bounded per-document cache avoids decoding the same snapshot for each
  // game action, CAS comparison and background sync. Always re-read the raw
  // physical value first, so a different tab's write cannot be hidden.
  if(packedReads.size>=4)packedReads.delete(packedReads.keys().next().value);
  packedReads.set(key,{raw,text});return text;
}
function quotaError(error){return error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED';}
function pauseOptionalMedia(error){
  if(!quotaError(error))return;
  try{navigator.serviceWorker?.controller?.postMessage({type:'hh-progress-storage-pressure'});}catch{}
}
function currentPackKeys(){
  // Never rewrite guest, preview, another account or unscoped legacy data.
  return standaloneHosting&&!localPreview&&scope!=='guest'&&rawStore.getItem('hanzi-active-player')===scope
    ?saveKeys.map(key=>'hanzi-user:'+scope+':'+key):[];
}
function setLocalStorage(key,value){
  const text=String(value),previous=rawStore.getItem(key),keys=currentPackKeys();
  if(previous===text)return;
  const packable=keys.includes(key);
  // After a successful emergency conversion, keep that part compact.
  let packed=packable&&previous?.startsWith(localPackPrefix)?packLocalText(text):null;
  if(previous===packed&&packed!==null)return;
  const write=encoded=>{
    if(rawStore.getItem(key)!==previous)throw Error('legacy-write-conflict');
    rawStore.setItem(key,encoded);
    if(encoded===packed&&packed!==null&&packedReads.size<4)packedReads.set(key,{raw:encoded,text});
    else packedReads.delete(key);
  };
  try{write(packed??text);return;}catch(error){if(!quotaError(error))throw error;
    // Smaller equivalent bytes can fit even when the browser is at quota.
    // setItem failure leaves its previous value intact (Web Storage contract).
    if(packable&&packed===null){
      packed=packLocalText(text);
      if(packed!==null)try{write(packed);return;}catch(err){if(!quotaError(err))throw err;}
    }
    if(!keys.length||!key.startsWith('hanzi-user:'+scope+':')&&key!=='hanzi-offline-admission-v1')throw error;
    // Free space only by re-encoding other *unchanged* learning partitions
    // of this owner, never removing or shortening any history. Verify the
    // exact physical value immediately before replacing it. Do not compress
    // checkpoints/receipts/identity, which must remain readable by old code.
    const candidates=keys.filter(k=>k!==key).map(k=>[k,rawStore.getItem(k)])
      .filter(([,raw])=>raw&&raw.length>=32768&&!raw.startsWith(localPackPrefix))
      .sort((a,b)=>b[1].length-a[1].length);
    for(const [k,raw] of candidates){
      const encoded=packLocalText(raw);
      if(!encoded||!currentPackKeys().includes(k)||rawStore.getItem(k)!==raw)continue;
      try{rawStore.setItem(k,encoded);packedReads.delete(k);}
      catch(err){if(!quotaError(err))throw err;continue;}
      if(rawStore.getItem(key)!==previous)throw Error('legacy-write-conflict');
      try{write(packed??text);return;}catch(err){if(!quotaError(err))throw err;}
    }
    throw error;
  }
}
// Standalone legacy progress now has a durable IndexedDB home. This is NOT
// Storage V2: values and gameplay/merge/receipt formats remain exact legacy
// JSON. One IDB transaction publishes the full logical revision and only the
// changed chunks. localStorage keeps a small fail-closed migration marker.
const legacyIDBPrefix='!HH-LEGACY-IDB1:';
// Build-time release capability: every listed disk format is readable by
// this exact bootstrap. The SW advertises only this declared list.
const legacyIDBReadVersions=[1];
// Rollback builds stop starting new migrations, but must keep the reader,
// interrupted-migration repair and all durable writes for existing owners.
const legacyIDBMigrationEnabled=true;
const legacyIDBRequiredKey='hanzi-legacy-idb-required-v1';
const legacyIDBChunk=32768;
const legacyIDBFields=[...saveKeys,'recall-checkpoint-v1:due','recall-checkpoint-v1:cumulative'];
function legacyIDBKeys(owner){return legacyIDBFields.map(k=>'hanzi-user:'+owner+':'+k);}
function legacyIDBSentinelKey(owner){return 'hanzi-user:'+owner+':legacy-idb-sentinel-v1';}
function legacyIDBMarkerKey(owner,manifest){return legacyIDBKeys(owner)[manifest.markerIndex];}
function findLegacyIDBMarker(owner){
  const markers=legacyIDBKeys(owner).slice(0,saveKeys.length).filter(key=>rawStore.getItem(key)?.startsWith(legacyIDBPrefix));
  if(markers.length>1)throw legacyIDBReadError();
  return markers[0]||null;
}
function legacyIDBRoot(owner){return 'hanzi-legacy-durable-v1:'+owner+':';}
function physicalSignature(raw){return raw===null?null:[raw.length,localPackHash(raw)];}
function legacyIDBDescriptor(value){
  return value===null?null:{length:value.length,hash:localPackHash(value),chunks:Math.ceil(value.length/legacyIDBChunk)};
}
function legacyIDBManifestValid(m,owner){
  return !!m&&m.version===1&&m.owner===owner&&typeof m.token==='string'&&/^[a-f0-9-]{36}$/.test(m.token)&&
    Number.isSafeInteger(m.rev)&&m.rev>=1&&typeof m.mutation==='string'&&Number.isInteger(m.markerIndex)&&m.markerIndex>=0&&m.markerIndex<saveKeys.length&&Array.isArray(m.parts)&&m.parts.length===legacyIDBFields.length&&
    m.parts.every(p=>p===null||Number.isSafeInteger(p.length)&&p.length>=0&&p.length<=localPackLimit&&p.chunks===Math.ceil(p.length/legacyIDBChunk)&&/^[a-f0-9]{8}$/.test(p.hash))&&
    Array.isArray(m.sources)&&m.sources.length===legacyIDBFields.length&&m.sources.every(x=>x===null||Array.isArray(x)&&x.length===2&&Number.isSafeInteger(x[0])&&typeof x[1]==='string');
}
function legacyIDBReadError(){return new SyntaxError('legacy-idb-invalid');}
// No await between issuing requests within an active transaction: WebKit
// may auto-commit a transaction that spans an async task boundary.
async function readLegacyIDB(owner,full=true){
  const db=await openMetadata(),root=legacyIDBRoot(owner);
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('metadata','readonly'),bucket=tx.objectStore('metadata');
    let manifest=null,parts=null,error=null;
    const fail=e=>{error=e;try{tx.abort();}catch{}};
    const req=bucket.get(root+'manifest');
    req.onsuccess=()=>{
      manifest=req.result??null;
      if(!manifest)return;
      if(!legacyIDBManifestValid(manifest,owner)){fail(legacyIDBReadError());return;}
      if(!full)return;
      parts=manifest.parts.map(p=>p===null?null:new Array(p.chunks));
      manifest.parts.forEach((p,i)=>{
        if(!p)return;
        for(let j=0;j<p.chunks;j++){
          const get=bucket.get(root+i+':'+j);
          get.onsuccess=()=>{if(typeof get.result!=='string'||get.result.length!==Math.min(legacyIDBChunk,p.length-j*legacyIDBChunk)){fail(legacyIDBReadError());return;}parts[i][j]=get.result;};
        }
      });
    };
    tx.onerror=event=>{error ||= event.target.error;};
    tx.onabort=()=>reject(error||tx.error||req.error||Error('legacy-idb-read'));
    tx.oncomplete=()=>{
      try{
        if(!full||!manifest){resolve({manifest,values:null});return;}
        const values=parts.map((p,i)=>{
          if(p===null)return null;
          const value=p.join(''),desc=manifest.parts[i];
          if(value.length!==desc.length||localPackHash(value)!==desc.hash)throw legacyIDBReadError();
          return value;
        });
        resolve({manifest,values});
      }catch(e){reject(e);}
    };
  });
}
function legacyIDBSameRevision(a,b){return !a&&!b||!!a&&!!b&&a.token===b.token&&a.rev===b.rev&&a.mutation===b.mutation;}
// A revision CAS is in the same atomic IDB transaction as every changed
// chunk. Mutation identity allows a completed transaction to be recognized
// after an uncertain acknowledgement, not replayed as a new revision.
async function commitLegacyIDB(owner,prev,before,after,next){
  const db=await openMetadata(),root=legacyIDBRoot(owner),ops=[];
  for(let i=0;i<after.length;i++){
    if(before[i]===after[i]&&prev)continue;
    const oldCount=prev?.parts[i]?.chunks||0,newCount=next.parts[i]?.chunks||0;
    for(let j=0;j<newCount;j++){
      const start=j*legacyIDBChunk,chunk=after[i].slice(start,start+legacyIDBChunk);
      if(!prev||before[i]===null||before[i].slice(start,start+legacyIDBChunk)!==chunk)ops.push([root+i+':'+j,chunk]);
    }
    for(let j=newCount;j<oldCount;j++)ops.push([root+i+':'+j,null]);
  }
  return new Promise((resolve,reject)=>{
    let tx;
    try{tx=db.transaction('metadata','readwrite',{durability:'strict'});}
    catch(error){if(error?.name!=='TypeError')throw error;tx=db.transaction('metadata','readwrite');}
    const bucket=tx.objectStore('metadata');
    const req=bucket.get(root+'manifest');let error=null,already=false;
    req.onsuccess=()=>{
      try{
        const actual=req.result??null;
        if(legacyIDBSameRevision(actual,next)){already=true;return;}
        if(!legacyIDBSameRevision(actual,prev))throw Error('legacy-idb-stale');
        for(const [key,value] of ops)value===null?bucket.delete(key):bucket.put(value,key);
        bucket.put(next,root+'manifest');
      }catch(e){error=e;try{tx.abort();}catch{}}
    };
    tx.onerror=event=>{error ||= event.target.error;};
    tx.onabort=()=>reject(error||tx.error||req.error||Error('legacy-idb-write'));
    tx.oncomplete=()=>resolve({manifest:next,already});
  });
}
let legacyIDB=null;
function legacyIDBHas(key){return !!legacyIDB&&legacyIDB.keys.includes(key);}
function legacyIDBPending(){return !!legacyIDB?.task||!!legacyIDB?.attempt||!!legacyIDB?.dirty;}
function legacyIDBIdentity(session){
  return scope===session.owner&&activeLegacyScope()&&!generationChanged()&&rawStore.getItem(session.markerKey)===legacyIDBPrefix+session.manifest.token;
}
function legacyIDBSourceCurrent(owner,manifest){
  const marker=legacyIDBMarkerKey(owner,manifest);
  return legacyIDBKeys(owner).every(key=>key===marker?rawStore.getItem(key)===legacyIDBPrefix+manifest.token:rawStore.getItem(key)===null);
}
function cleanupLegacyIDBSource(owner,record){
  const {manifest,values}=record,marker=legacyIDBMarkerKey(owner,manifest);
  if(rawStore.getItem(marker)!==legacyIDBPrefix+manifest.token)throw Error('legacy-idb-stale');
  // On a crash after marker creation, a revision-1 record is an exact copy
  // of all logical sources. Compare actual content as well as the fingerprint
  // before removing any redundant bytes; never clean an independent edit.
  const remaining=[];
  for(const [i,key] of legacyIDBKeys(owner).entries()){
    if(key===marker)continue;
    const raw=rawStore.getItem(key);
    if(raw===null)continue;
    if(manifest.rev!==1||!sameSave(physicalSignature(raw),manifest.sources[i])||readLocalStorage(key)!==values[i])throw Error('legacy-idb-stale');
    remaining.push([key,raw]);
  }
  for(const [key,raw] of remaining){
    if(rawStore.getItem(key)!==raw||rawStore.getItem(marker)!==legacyIDBPrefix+manifest.token)throw Error('legacy-idb-stale');
    rawStore.removeItem(key);packedReads.delete(key);
  }
  if(!legacyIDBSourceCurrent(owner,manifest))throw Error('legacy-idb-stale');
}
async function activateLegacyIDB(owner){
  if(!standaloneHosting||localPreview||v2Gameplay||owner==='guest')return;
  if(legacyIDB?.owner===owner)return;
  const marked=findLegacyIDBMarker(owner),sentinelKey=legacyIDBSentinelKey(owner);
  // Cooperating documents must serialize source migration. Older browsers
  // without Web Locks keep the existing lossless localStorage path.
  if(typeof indexedDB==='undefined'||typeof navigator==='undefined'||typeof navigator.locks?.request!=='function'){
    if(marked||rawStore.getItem(sentinelKey)!==null)throw Error('legacy-idb-unavailable');
    return;
  }
  const ownerCurrent=()=>scope===owner&&rawStore.getItem('hanzi-active-player')===owner&&!generationChanged();
  if(!ownerCurrent())throw Error('legacy-idb-stale');
  return withBoundedReceiptLock('hem-hanzi-legacy-idb-migration',async()=>{
    if(!ownerCurrent())throw Error('legacy-idb-stale');
    const currentMarker=findLegacyIDBMarker(owner),keys=legacyIDBKeys(owner);
    let record=await readLegacyIDB(owner);
    const sentinel=rawStore.getItem(sentinelKey);
    // Separate tiny evidence of migration: if both the main marker and DB
    // disappear, never silently initialize an empty durable save.
    if(sentinel!==null&&(!record.manifest||sentinel!==record.manifest.token))throw legacyIDBReadError();
    if(currentMarker){
      if(!record.manifest||currentMarker!==legacyIDBMarkerKey(owner,record.manifest)||rawStore.getItem(currentMarker)!==legacyIDBPrefix+record.manifest.token||!ownerCurrent())throw legacyIDBReadError();
    }else{
      const physical=keys.map(k=>rawStore.getItem(k));
      const values=keys.map(k=>readLocalStorage(k)),sources=physical.map(physicalSignature);
      // A storage eviction can remove just the small marker while the
      // durable DB remains. Reattach only for an already admitted account
      // and only if ALL six physical partitions are absent. An independently
      // edited old partition, a changed identity or a missing admission
      // remains a conflict; never replace it with a guessed snapshot.
      const repairMarker=!!record.manifest&&physical.every(v=>v===null)&&offlineAdmissionCurrent();
      if(record.manifest&&!repairMarker&&!sameSave(sources,record.manifest.sources))throw Error('legacy-idb-stale');
      if(!record.manifest){
        if(!legacyIDBMigrationEnabled)return;
        for(const value of values)if(value!==null){if(value.length>localPackLimit)throw Error('legacy-idb-capacity');JSON.parse(value);}
        // Replace the largest old progress partition with the small marker,
        // so migration works even when navigation is absent and quota full.
        const markerIndex=physical.slice(0,saveKeys.length).reduce((best,v,i)=>(v?.length||0)>(physical[best]?.length||0)?i:best,saveKeys.length-1);
        const manifest={version:1,owner,token:crypto.randomUUID(),rev:1,mutation:crypto.randomUUID(),markerIndex,sources,parts:values.map(legacyIDBDescriptor)};
        try{await commitLegacyIDB(owner,null,Array(keys.length).fill(null),values,manifest);}
        catch(error){
          // No authoritative marker yet. Nothing was removed; continue with
          // the viable legacy codec only for a proven quota refusal.
          if(quotaError(error)&&!findLegacyIDBMarker(owner)){pauseOptionalMedia(error);return;}
          throw error;
        }
        record={manifest,values};
      }else if(!repairMarker&&record.values.some((v,i)=>v!==values[i]))throw Error('legacy-idb-stale');
      if(!ownerCurrent()||keys.some((k,i)=>rawStore.getItem(k)!==physical[i])||repairMarker&&!offlineAdmissionCurrent())throw Error('legacy-idb-stale');
      const key=legacyIDBMarkerKey(owner,record.manifest);
      rawStore.setItem(key,legacyIDBPrefix+record.manifest.token);
      packedReads.delete(key);
    }
    if(!ownerCurrent())throw Error('legacy-idb-stale');
    cleanupLegacyIDBSource(owner,record);
    // A tiny origin-wide compatibility hint survives signing out/switching
    // accounts. If even this write is refused, the per-owner marker remains
    // authoritative; never make gameplay depend on this advisory hint.
    try{if(rawStore.getItem(legacyIDBRequiredKey)!=='1')rawStore.setItem(legacyIDBRequiredKey,'1');}catch{}
    try{if(rawStore.getItem(sentinelKey)!==record.manifest.token)rawStore.setItem(sentinelKey,record.manifest.token);}catch{}
    legacyIDB={owner,markerKey:legacyIDBMarkerKey(owner,record.manifest),keys,manifest:record.manifest,durable:record.values.slice(),mirror:record.values.slice(),task:null,attempt:null,dirty:false,error:null,needsSchedule:false};
  },5000);
}
function legacyIDBGet(key){return legacyIDB.mirror[legacyIDB.keys.indexOf(key)];}
function stageLegacyIDB(writes){
  const session=legacyIDB;
  if(!session||session.error||!legacyIDBIdentity(session))throw session?.error||Error('legacy-idb-stale');
  if(!legacyIDBSourceCurrent(session.owner,session.manifest))throw Error('legacy-idb-stale');
  for(const [key,value] of writes){
    if(!session.keys.includes(key)||value!==null&&(typeof value!=='string'||value.length>localPackLimit))throw Error('legacy-idb-capacity');
  }
  let changed=false;
  for(const [key,value] of writes){
    const i=session.keys.indexOf(key);
    if(session.mirror[i]!==value){session.mirror[i]=value;changed=true;}
  }
  if(changed){session.dirty=true;flushLegacyIDB();}
  return changed;
}
function flushLegacyIDB(){
  const s=legacyIDB;if(!s||s.task||s.error)return s?.task;
  s.task=(async()=>{
    while(s.dirty||s.attempt){
      if(!legacyIDBIdentity(s)||!legacyIDBSourceCurrent(s.owner,s.manifest))throw Error('legacy-idb-stale');
      if(!s.attempt){
        const after=s.mirror.slice();
        if(after.every((v,i)=>v===s.durable[i])){s.dirty=false;break;}
        s.attempt={after,next:{...s.manifest,rev:s.manifest.rev+1,mutation:crypto.randomUUID(),parts:after.map((v,i)=>v===s.durable[i]?s.manifest.parts[i]:legacyIDBDescriptor(v))}};
      }
      const {after,next}=s.attempt;
      await commitLegacyIDB(s.owner,s.manifest,s.durable,after,next);
      s.manifest=next;s.durable=after;s.attempt=null;
      s.dirty=s.mirror.some((v,i)=>v!==s.durable[i]);
    }
  })().catch(error=>{
    s.error=error;pauseOptionalMedia(error);
    legacyFence(error,[],true);
    throw error;
  }).finally(()=>{
    s.task=null;
    if(!s.error&&s.dirty)flushLegacyIDB();
    else if(!s.error&&appReady&&!legacyInstallInProgress&&!legacyReloadPending&&!legacyFailure&&!recallCommitInFlight){
      if(!running)status('Đã lưu trên máy · Chờ đồng bộ');
      if(s.needsSchedule){s.needsSchedule=false;schedule();}
    }
  });
  // Event handlers are synchronous; the exact failed draft stays in RAM
  // behind the existing recovery fence rather than becoming an unhandled rejection.
  s.task.catch(()=>{});
  return s.task;
}
async function settleLegacyIDB(){
  const s=legacyIDB;
  if(!s)return;
  while(s.task)await s.task;
  if(s.error)throw s.error;
  if(s.dirty||s.attempt)throw Error('legacy-idb-pending');
}
async function checkLegacyIDBCurrent(){
  const s=legacyIDB;if(!s)return true;
  try{
    // A same-document action may commit while a readonly revision query is
    // in flight. Wait for the new local revision and recheck, not a false
    // cross-tab conflict. An actual different writer will fail the CAS.
    for(let tries=0;tries<4;tries++){
      await settleLegacyIDB();
      const expected=s.manifest;
      const {manifest}=await readLegacyIDB(s.owner,false);
      if(!legacyIDBIdentity(s)||!legacyIDBSourceCurrent(s.owner,s.manifest))throw Error('legacy-idb-stale');
      if(s.manifest!==expected||legacyIDBPending())continue;
      if(!legacyIDBSameRevision(manifest,expected))throw Error('legacy-idb-stale');
      return true;
    }
    queued=true;return false;
  }catch(error){legacyFence(error,[],!!s.error);return false;}
}
let legacyRecoveryBusy=false,legacyRecoveryNote='';
const mediaRecoveryPauseKey='hanzi-media-recovery-pause-v1';
function mediaRecoveryPauseRemaining(){
  try{return Math.min(1800000,Math.max(0,Number(rawStore.getItem(mediaRecoveryPauseKey)||0)-Date.now()))||0;}catch{return 0;}
}
function rememberMediaRecoveryPause(){
  // Best effort; the worker already pauses media in memory. This hint
  // prevents refilling on a later browser-process restart if space permits.
  try{rawStore.setItem(mediaRecoveryPauseKey,String(Date.now()+1800000));}catch{}
}
function canReclaimLegacyMedia(){
  return !!(standaloneHosting&&!localPreview&&legacyFailure?.retryWrites&&legacyIDB?.error&&quotaError(legacyIDB.error)&&
    typeof navigator!=='undefined'&&navigator.serviceWorker?.controller&&typeof MessageChannel!=='undefined');
}
async function reclaimLegacyMedia(session,failure){
  if(!legacyIDBIdentity(session)||failure.scope!==scope||failure.epoch!==activeEpoch||!legacyIDBSourceCurrent(session.owner,session.manifest))throw Error('legacy-idb-stale');
  // Do not spend someone else's cache budget for a stale draft. A genuine
  // CAS conflict must remain a conflict, even if media can be reclaimed.
  const {manifest}=await readLegacyIDB(session.owner,false);
  if(!legacyIDBIdentity(session)||!legacyIDBSourceCurrent(session.owner,session.manifest)||
    !legacyIDBSameRevision(manifest,session.manifest)&&!legacyIDBSameRevision(manifest,session.attempt?.next))throw Error('legacy-idb-stale');
  const worker=navigator.serviceWorker?.controller;
  if(!worker)throw Error('media-reclaim-unavailable');
  const result=await shellMessage(worker,{type:'hh-reclaim-optional-media'},25000);
  if(result?.result!=='reclaimed'||!Number.isSafeInteger(result.removed)||result.removed<0||result.removed>128||
    !Number.isSafeInteger(result.bytes)||result.bytes<0)throw Error('media-reclaim-unavailable');
  return result;
}
async function retryLegacyIDBFailure(reclaim=false){
  const s=legacyIDB,failure=legacyFailure;
  if(!s?.error||!failure||legacyRecoveryBusy||reclaim&&!canReclaimLegacyMedia())return;
  const retry=document.getElementById?.('app-loading-retry'),cleanup=document.getElementById?.('app-loading-reclaim'),backup=document.getElementById?.('app-loading-backup');
  if(retry?.disabled)return;
  legacyRecoveryBusy=true;legacyRecoveryNote='';
  for(const button of [retry,cleanup,backup])if(button)button.disabled=true;
  const attempt=async()=>{
    if(!legacyIDBIdentity(s)||failure.scope!==scope||failure.epoch!==activeEpoch||!legacyIDBSourceCurrent(s.owner,s.manifest))throw Error('legacy-idb-stale');
    s.error=null;legacyReloadPending=true;
    flushLegacyIDB();await settleLegacyIDB();
  };
  try{
    try{await attempt();}
    catch(error){
      if(!reclaim||!quotaError(error))throw error;
      // Retry first without removing anything. Only explicit consent plus a
      // second genuine quota rejection opens the optional cache recovery path.
      const label=document.getElementById?.('app-loading-status');
      if(label)label.textContent='Đang dọn bớt ảnh và âm thanh tải sẵn… Tiến trình vẫn được giữ.';
      let result;
      try{result=await reclaimLegacyMedia(s,failure);}
      catch(cleanupError){
        if(cleanupError?.message==='legacy-idb-stale')throw cleanupError;
        legacyRecoveryNote='Chưa dọn được nội dung tải sẵn. Hãy tải bản khôi phục hoặc giải phóng dung lượng thiết bị.';
        throw error;
      }
      if(!result.removed){legacyRecoveryNote='Không còn nội dung tải sẵn phù hợp để dọn. Hãy tải bản khôi phục hoặc giải phóng dung lượng thiết bị.';throw error;}
      rememberMediaRecoveryPause();
      legacyRecoveryNote='Đã dọn '+(result.bytes>=1048576?'khoảng '+Math.round(result.bytes/1048576)+' MB':result.removed+' mục')+' nội dung tải sẵn. Có thể cần tải lại khi có mạng.';
      // At most one replay following reclamation; no automatic eviction loop.
      await attempt();
    }
    legacyFailure=null;location.reload();
  }catch(error){
    s.error=error;legacyReloadPending=false;legacyFailure={...failure,error};
  }finally{
    legacyRecoveryBusy=false;
    for(const button of [retry,cleanup,backup])if(button)button.disabled=false;
    if(legacyFailure)showLegacyFailure();
  }
}

// A Storage-like facade preserves the legacy synchronous action boundary and
// compares the logical JSON, including rollback and receipt checkpoints.
const store={
  getItem(key){return legacyIDBHas(key)?legacyIDBGet(key):readLocalStorage(key);},
  setItem(key,value){if(legacyIDBHas(key))stageLegacyIDB(new Map([[key,String(value)]]));else setLocalStorage(key,value);},
  removeItem(key){if(legacyIDBHas(key))stageLegacyIDB(new Map([[key,null]]));else {rawStore.removeItem(key);packedReads.delete(key);}}
};
// Development-only integration gate. No query parameter, preference or remote flag can enable it.
const STORAGE_V2_GAMEPLAY_ENABLED=false;
// Source-only preview gate; no URL, account preference or remote switch.
const SMART_REVIEW_PREVIEW_ENABLED=false;
const SMART_REVIEW_ACCOUNT_ENABLED=true;
let smartReviewRuntime=null,recallCommitInFlight=false;
let v2Gameplay=null;
let standaloneHosting=document.documentElement?.dataset?.hhHosting==='standalone';
let localPreview=false;
let upgradeBlocked=false;
let scope=store.getItem('hanzi-active-player') || 'guest';
let onlineOwner=null, timer, running=false, queued=false, appReady=false, bootSyncPending=false;
let firstQueuedAt=null;
let syncWriteBlocked='';
let offlineMode=false,transportPending=false,providerResourceLimited=false,shellUpdateInProgress=false;
const offlineAdmissionKey='hanzi-offline-admission-v1';
// Browser connectivity is a hint, not proof that the account API is unreachable.
// A direct successful sync can disprove a stale iOS offline signal until the
// next actual offline event or transport failure.
let serverReachableWhileOffline=false;
const browserOffline=()=>typeof navigator!=='undefined'&&navigator.onLine===false;
const networkOffline=()=>browserOffline()&&!serverReachableWhileOffline;
function reportSyncDiagnostic(error,explicitCode){
  const node=document.querySelector('#sync-diagnostic');
  if(!node)return;
  const src=document.querySelector('script[src^="cloud-save.js?"]')?.getAttribute?.('src')||'';
  const build=/[?&]v=([a-f0-9]{12})(?:&|$)/.exec(src)?.[1]||'unknown';
  const code=explicitCode||(error?bootFailureCode(error,'SYNC'):'');
  // No user/device identifiers, payloads, raw error text or telemetry.
  if(code)node.dataset&&(node.dataset.lastFailure=code+' · '+(browserOffline()?'browser-offline':'browser-online'));
  const last=node.dataset?.lastFailure;
  node.textContent='Bản '+build+(last?' · Lỗi gần nhất: '+last:'');
  node.hidden=false;
}
// This is permission to open an already verified LOCAL copy on this device,
// not an authentication token, and is never sent to the server.
function offlineAdmissionCurrent(){
  if(!standaloneHosting||scope==='guest'||!activeLegacyScope()||generationChanged()||upgradeBlocked||localPreview)return false;
  try{
    const marker=JSON.parse(store.getItem(offlineAdmissionKey)||'null');
    return marker?.owner===scope&&marker.epoch===activeEpoch&&marker.device===device;
  }catch{return false;}
}
function revokeOfflineAdmission(){
  try{store.removeItem(offlineAdmissionKey);}catch{}
}
function rememberOfflineAdmission(){
  if(!standaloneHosting||scope==='guest'||onlineOwner!==scope||!activeLegacyScope()||generationChanged()||legacyFailure||upgradeBlocked)return;
  try{store.setItem(offlineAdmissionKey,JSON.stringify({owner:scope,epoch:activeEpoch,device}));}catch{}
}
function offlineTransport(error){
  return !error?.lockWait&&(error?.syncOperation==='read'&&transientSyncTransport(error)||error?.syncOperation==='read'&&/^(read):(502|503|504)$/.test(error.message||'')&&!error.progressReason&&!error.preview);
}
function transportStatusMessage(){return networkOffline()?'Ngoại tuyến · Đã lưu trên máy':providerResourceLimited?'Máy chủ quá tải · Đã lưu trên máy':'Chưa kết nối được máy chủ · Đã lưu trên máy';}
function offlineStatus(){
  status(transportStatusMessage());
  document.querySelector('#sync-now').hidden=false;
}

const safeWriteReason=reason=>/^(?:REQUEST-JSON|REQUEST-ENVELOPE|SAVE-PARTITIONS|PREPARE-FRAGMENT|PREPARE-COMMIT|PREPARE-INTERNAL|PORTABLE-[A-Z]+)$/.test(reason||'')?reason:'';
const savedDevice=store.getItem('hanzi-device');
const device=savedDevice || crypto.randomUUID();
// Never rewrite an existing identity just to boot on a nearly full device.
if(!savedDevice)store.setItem('hanzi-device',device);
const scoped = key => localPreview ? 'hanzi-cloudflare-preview-v1:'+key : 'hanzi-user:'+scope+':'+key;
// Older versions stored the music switch once per browser.
function migrateLegacyMusic(){
const legacyMusic = store.getItem('hanzi-lane-audio');
if (legacyMusic !== null) {
  if (store.getItem(scoped('lane-audio')) === null) store.setItem(scoped('lane-audio'), legacyMusic);
  store.removeItem('hanzi-lane-audio');
}
}
const badge = document.querySelector('#save-status');
function status(message){
  if(legacyIDBPending()&&!legacyFailure&&/^(?:Đã lưu trên máy|Đã lưu trên thiết bị|Đã đồng bộ|Ngoại tuyến · Đã lưu)/.test(message))message='Đang lưu trên máy…';
  const held=!!syncWriteBlocked&&/^(?:Đã lưu trên máy|Đã lưu trên thiết bị|Đang đồng bộ)/.test(message);
  if(!held&&(offlineMode||transportPending)&&/^(?:Đã lưu trên máy|Đã lưu trên thiết bị)/.test(message))
    message=transportStatusMessage();
  const next=held?'Chưa đồng bộ · Đã giữ bản trên máy ('+syncWriteBlocked+')':message;
  document.querySelector('#sync-now').hidden=!(held||offlineMode||transportPending);
  if(badge.textContent!==next)badge.textContent=next;
}
let recoveryTimer=null,recoveryDelay=3000;
function retryTransport(){
  if(shellUpdateInProgress||recoveryTimer!==null||!appReady||!onlineOwner||onlineOwner!==scope||localPreview||v2Gameplay||
     legacyFailure||upgradeBlocked||signingOut||resetting||document.hidden||networkOffline()||
     (syncWriteBlocked&&!/^WRITE-(TIMEOUT|NETWORK)$/.test(syncWriteBlocked)))return;
  const owner=scope,epoch=activeEpoch;
  recoveryTimer=setTimeout(()=>{
    recoveryTimer=null;
    if(scope!==owner||activeEpoch!==epoch||!activeLegacyScope()||generationChanged()||
       document.hidden||networkOffline()||signingOut||resetting||legacyFailure||upgradeBlocked)return;
    if(running||recallCommitInFlight){retryTransport();return;}
    recoveryDelay=Math.min(30000,recoveryDelay*2);
    return sync().catch(syncError);
  },recoveryDelay);
}
function syncError(error){
  pauseOptionalMedia(error);
  if(transientSyncTransport(error)||offlineTransport(error)||/^(read|write):(502|503|504)$/.test(error?.message||''))serverReachableWhileOffline=false;
  reportSyncDiagnostic(error);
  providerResourceLimited=error?.providerCode==='CF1102';
  if(providerResourceLimited)recoveryDelay=Math.max(recoveryDelay,15000);
  const retryable=!error?.lockWait&&(offlineTransport(error)||error?.syncOperation==='write'&&
    (transientSyncTransport(error)||/^write:(502|503|504)$/.test(error.message||'')&&!error.progressReason&&!error.preview));
  // A durable local save is not an Internet diagnosis. Hold background
  // upload attempts during a transport failure and keep the exact receipt.
  clearTimeout(timer);
  if(retryable){transportPending=true;retryTransport();}
  else{transportPending=false;clearTimeout(recoveryTimer);recoveryTimer=null;}
  if(standaloneHosting&&(error?.message==='read:401'||error?.message==='write:401'||error?.message==='read:403'||error?.message==='read:426'))revokeOfflineAdmission();
  if(appReady&&offlineAdmissionCurrent()&&(networkOffline()||offlineTransport(error))&&!legacyFailure){offlineMode=true;offlineStatus();return;}
  if(!retryable)offlineMode=false;
  if(legacyFailure){showLegacyFailure();return;}
  const message=error?.message;
  status(error?.lockWait?'Phiên khác đang đồng bộ · Đã giữ tiến độ trên máy · Thử lại':message==='read:426'||message==='write:426'?'Cần cập nhật phiên bản · Bản lưu cũ được giữ':quotaError(error) ? 'Bộ nhớ lưu trữ của ứng dụng đã đầy · Tiến độ chưa đồng bộ' :
    message==='recall-merge-conflict' ? 'Kết quả ôn bị xung đột giữa các bản lưu · Không ghi đè tiến trình' :
    error?.message==='metadata-blocked' ? 'Bộ nhớ trình duyệt đang được phiên khác sử dụng · Thử lại' :
    error?.message==='metadata-conflict' ? 'Bản lưu thay đổi trong lúc đồng bộ · Thử lại' :
    ['SecurityError','InvalidStateError','NotAllowedError'].includes(error?.name) ? 'Chưa truy cập được bộ nhớ trình duyệt · Thử lại' :
    error?.name==='SyntaxError' ? 'Không đọc được dữ liệu đồng bộ · Cần kiểm tra bản lưu' :
    error?.progressReason==='progress-gated' ? 'Dịch vụ đồng bộ đang tạm khóa · Bản trên máy vẫn được giữ' :
    error?.progressReason==='save-unverified' ? 'Chưa xác minh được bản lưu trên server · Không ghi đè dữ liệu' :
    providerResourceLimited ? 'Máy chủ quá tải · Đã lưu trên máy' :
    /^(read|write):(502|503|504)$/.test(message||'') ? 'Dịch vụ đồng bộ tạm thời không phản hồi ('+message.split(':')[1]+') · Bản trên máy vẫn được giữ' :
    message==='write:400' ? 'Server từ chối bản lưu · Đã giữ bản trên máy ('+(syncWriteBlocked||'WRITE-400')+')' :
    message==='write:413' ? 'Dữ liệu quá lớn để đồng bộ · Bản trên máy vẫn được giữ' :
    message==='write:401' ? 'Phiên đăng nhập hết hạn · Đăng nhập lại để đồng bộ' :
    message?.startsWith('write:') || message?.startsWith('read:') ? 'Chưa đồng bộ được ('+message.split(':')[1]+') · Thử lại' :
    'Chưa kết nối được · Đã giữ dữ liệu trên máy · Thử lại');
  document.querySelector('#sync-now').hidden=false;
  if(message==='write:401'||(standaloneHosting&&message==='read:401'))document.querySelector('#signin-save').hidden=false;
}
async function cloudRequest(options={},timeout=15000,path='/api/progress',consume=null){
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),timeout);
  try{const response=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',signal:controller.signal});if(response.status===426)upgradeBlocked=true;
    if(options.method==='POST'&&transientSyncResponse(response))response.providerCode=await readProviderCode(response);
    return consume?await consume(response):response}
  finally{clearTimeout(deadline)}
}
function transientSyncTransport(error){return error?.name==='AbortError'||error?.name==='TypeError'}
function taggedSyncTransport(error,operation){if(transientSyncTransport(error))error.syncOperation=operation;return error;}
function transientSyncResponse(response){return [502,503,504].includes(response.status)&&!response.headers.get('X-HH-Preview')&&!response.headers.get('X-HH-Progress-Error')}
function syncResponseError(operation,response){const error=Error(operation+':'+response.status);error.progressReason=response.headers.get('X-HH-Progress-Error');error.preview=response.headers.get('X-HH-Preview');error.syncOperation=operation;error.providerCode=response.providerCode;error.writePath=response.writePath;return error}
async function readProviderCode(response){
  if(!response.headers.get('cf-ray')||!/(?:text\/html|text\/plain)/i.test(response.headers.get('Content-Type')||'')||!response.body?.getReader)return '';
  const reader=response.body.getReader();let text='',size=0;
  try{
    const decoder=new TextDecoder();
    while(size<8192){
      const {done,value}=await reader.read();if(done)break;
      size+=value.byteLength;text+=decoder.decode(value.subarray(0,Math.max(0,8192-(size-value.byteLength))),{stream:true});
      const match=/(?:error(?:\s+code)?[\s:<>\/a-z="'-]{0,40})(1102|1105)\b/i.exec(text);
      if(match)return 'CF'+match[1];
    }
    return '';
  }catch{return '';}finally{reader.cancel().catch(()=>{});reader.releaseLock();}
}
function waitSyncRetry(){return new Promise(resolve=>setTimeout(resolve,750))}
function canRefresh(){
  // A screening remains a live game even while its detail dialog is closed.
  // Do not replace the document with an incoming sync between questions.
  return !location.hash.startsWith('#play/')&&!document.querySelector('dialog[open]')&&
    !(typeof activeRecallDraft==='function'&&activeRecallDraft())&&
    !(location.hash.split('?')[0]==='#review/due'&&typeof savedSupplementalTurn==='function'&&savedSupplementalTurn());
}

function schedule(){
  if(shellUpdateInProgress||legacyInstallInProgress||legacyReloadPending||localPreview||signingOut||legacyFailure||upgradeBlocked||syncWriteBlocked||offlineMode||transportPending||networkOffline())return;
  if(!appReady){bootSyncPending=true;return;}
  if(running){queued=true;return;}
  if(legacyIDBPending()){legacyIDB.needsSchedule=true;return;}
  clearTimeout(timer);
  // The live game already saves durably on each action. Coalesce full
  // snapshots during play, but cap the delay even if taps never stop.
  const playing=standaloneHosting&&onlineOwner===scope&&!canRefresh();
  const now=Date.now();
  if(firstQueuedAt===null)firstQueuedAt=now;
  const delay=playing?Math.max(0,Math.min(3500,10000-(now-firstQueuedAt))):550;
  timer=setTimeout(()=>{firstQueuedAt=null;sync().catch(syncError);},delay);
}
function flushAccountPreferences(){
  if(!appReady||!onlineOwner||localPreview||offlineMode||transportPending||networkOffline()||resetting||signingOut||legacyFailure||syncWriteBlocked)return;
  clearTimeout(timer);sync().catch(syncError);
}
let resetting=false,signingOut=false;
let activeEpoch=store.getItem(scoped('reset-epoch')) || '';
function generationChanged(){return activeEpoch !== (store.getItem(scoped('reset-epoch')) || '')}
// Legacy action boundary: stage a whole action in memory, then commit one
// IDB revision (standalone) or guarded Web Storage writes (fallback).
// Logical save schema and Storage V2 activation remain unchanged.
let legacyDraft=null,legacyDraftBefore=null,legacyFailure=null;
let legacyInstallInProgress=false,legacyReloadPending=false;
function requestLegacyReload(reason,start=false){
  // Do not replace a recovery screen with an automatic reload. A failed action
  // may still have exact, retryable writes that only exist in this document.
  if(legacyFailure){showLegacyFailure();return;}
  if(legacyIDBPending()){settleLegacyIDB().then(()=>requestLegacyReload(reason,start)).catch(()=>{});return;}
  if(!start&&appReady&&!canRefresh()){
    legacyFence(Error(reason));return;
  }
  legacyReloadPending=true;
  location.reload();
}
// Remember the four partitions loaded into this document, not the values
// found just before a stale in-memory object is serialized.
let legacyObserved=null;
function captureLegacyView(){legacyObserved=new Map(saveKeys.map(key=>[scoped(key),store.getItem(scoped(key))]));}
function legacyViewCurrent(){
  if(legacyIDB&&!legacyIDBIdentity(legacyIDB))return false;
  if(!legacyObserved)return true;
  return [...legacyObserved].every(([key,value])=>store.getItem(key)===value);
}
function ensureLegacyView(){
  try{
    if(!legacyObserved)captureLegacyView();
    if(legacyViewCurrent())return true;
  }catch(error){legacyFence(error);return false;}
  legacyFence(Error('legacy-stale-view'));return false;
}
function recordLegacyWrites(writes){
  if(!legacyObserved)return;
  for(const [key,value] of writes)if(legacyObserved.has(key))legacyObserved.set(key,value);
}
const activeLegacyScope=()=>localPreview||(store.getItem('hanzi-active-player')||'guest')===scope;
function legacyFence(error,entries=[],retryWrites=false){
  pauseOptionalMedia(error);
  if(!legacyFailure)legacyFailure={error,entries,retryWrites,scope,epoch:activeEpoch,preview:localPreview};
  clearTimeout(timer);queued=false;
  showLegacyFailure();
}
// Rescue is a local-only fidelity archive (not a portable import): it includes
// raw unsaved partitions and both incomplete Recall screenings. Only prepare
// it after the user requests it; never automatically transmit any learner data.
let recoveryDownloadUrl=null;
function shareableFile(json,name){
    if(typeof navigator==='undefined'||typeof File==='undefined'||typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return null;
    // Standalone apps and iOS browsers use the native share sheet. A plain
    // text extension is a fallback for implementations rejecting JSON files;
    // the serialized archive bytes are identical and import accepts both.
    const mobile=navigator.standalone===true||/iPad|iPhone|iPod/i.test(navigator.userAgent||'')||
      (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||
      (typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches);
    if(!mobile)return null;
    for(const [filename,type] of [[name,'application/json'],[name.replace(/\.json$/,'.txt'),'text/plain']]){
      try{const candidate=new File([json],filename,{type});if(navigator.canShare({files:[candidate]}))return candidate;}catch{}
    }
    return null;
  }
function legacyRecoveryArchive(){
  const f=legacyFailure;
  if(!f?.retryWrites||f.scope!==scope||f.epoch!==activeEpoch||f.preview!==localPreview||!activeLegacyScope()||generationChanged())throw Error('recovery-identity');
  const keys=legacyIDBFields.map(k=>[k,scoped(k)]),draft=new Map(f.entries.map(e=>[e.key,e.after]));
  const partitions=Object.fromEntries(keys.map(([field,key])=>[field,draft.has(key)?draft.get(key):store.getItem(key)]));
  const durable=legacyIDB?Object.fromEntries(keys.map(([field,key])=>[field,legacyIDB.durable[legacyIDB.keys.indexOf(key)]])):null;
  return JSON.stringify({format:'hem-hanzi-local-recovery',version:1,owner:scope,epoch:activeEpoch,partitions,durable});
}
async function downloadLegacyRecovery(){
  const label=document.getElementById?.('app-loading-backup-note'),link=document.getElementById?.('app-loading-backup-link');
  try{
    const json=legacyRecoveryArchive(),name='hem-hanzi-recovery-'+new Date().toISOString().slice(0,10)+'.json';
    if(recoveryDownloadUrl)URL.revokeObjectURL(recoveryDownloadUrl);
    recoveryDownloadUrl=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    link.href=recoveryDownloadUrl;link.download=name;link.hidden=false;
    const failure=legacyFailure;
    link.onclick=event=>{if(failure!==legacyFailure||failure.scope!==scope||failure.epoch!==activeEpoch||!activeLegacyScope()||generationChanged()){event.preventDefault();link.hidden=true;}};
    label.hidden=false;label.textContent='Bản khôi phục đã được chuẩn bị (gồm cả thao tác chưa lưu). Hãy lưu vào Tệp; file này cần hỗ trợ khôi phục, không nhập trực tiếp.';
    const file=shareableFile(json,name);
    if(file){try{await navigator.share({files:[file]});}catch{}}
    else link.click();
  }catch{if(label){label.hidden=false;label.textContent='Chưa tạo được bản khôi phục. Đừng đóng ứng dụng; hãy thử lại.';}}
}
function showLegacyFailure(){
  const error=legacyFailure?.error,reason=error?.message;
  const restart=['legacy-identity-changed','legacy-reset-changed','legacy-recovery-required'].includes(reason);
  const conflict=restart||['legacy-stale-view','legacy-write-conflict','legacy-idb-stale'].includes(reason);
  const quota=quotaError(error);
  const access=['SecurityError','InvalidStateError','NotAllowedError'].includes(error?.name);
  const recovery=reason==='legacy-idb-invalid'||reason==='legacy-idb-unavailable'||reason==='recall-account-recovery'||reason==='legacy-install-ambiguous'||legacyInstallInProgress;
  const code=restart?'LOCAL-REOPEN':conflict?'LOCAL-CONFLICT':quota?'LOCAL-QUOTA':access?'LOCAL-ACCESS':recovery?'LOCAL-RECOVERY':error?.name==='SyntaxError'?'LOCAL-FORMAT':legacyFailure?.retryWrites?'LOCAL-WRITE':'LOCAL-ACTION';
  const message=reason==='legacy-identity-changed'?'Tài khoản đã thay đổi. Mở lại để tiếp tục với tài khoản hiện tại.':
    reason==='legacy-reset-changed'?'Tiến độ đã thay đổi ở phiên khác. Mở lại để kiểm tra bản lưu mới nhất.':
    reason==='legacy-recovery-required'?'Cần khôi phục bản lưu đã xác nhận. Mở lại để tiếp tục.':
    reason==='recall-account-recovery'?'Chưa xác minh được kết quả ôn trên server. Tiến trình đang được giữ trên máy.':
    conflict?'Tiến độ đã thay đổi ở phiên khác. Tạm dừng để tránh ghi đè.':
    quota?(canReclaimLegacyMedia()?'Bộ nhớ đã đầy. Đừng đóng hoặc xoá ứng dụng. Có thể dọn bớt ảnh và âm thanh tải sẵn để lưu bài học; nội dung đó cần mạng để tải lại.':'Bộ nhớ lưu trữ của ứng dụng đã đầy. Đừng đóng hay xoá ứng dụng. Hãy giải phóng dung lượng thiết bị rồi thử lưu lại.'):
    access?'Không truy cập được bộ nhớ thiết bị. Hãy kiểm tra quyền lưu trữ rồi thử lại.':
    recovery?'Chưa hoàn tất khôi phục bản lưu. Tạm dừng để tránh ghi đè tiến độ.':
    legacyFailure?.retryWrites?'Chưa lưu được thao tác vừa rồi. Thử lưu lại, đừng đóng ứng dụng.':
    'Lượt chơi bị gián đoạn. Mở lại từ bản đã lưu để tiếp tục.';
  status((restart?'Tạm dừng đồng bộ · Cần mở lại':'Thay đổi mới chưa được lưu · Tạm dừng đồng bộ')+' · '+code);
  reportSyncDiagnostic(null,code);
  const overlay=document.getElementById?.('app-loading'),label=document.getElementById?.('app-loading-status'),retry=document.getElementById?.('app-loading-retry');
  if(!overlay||!label||!retry)return;
  if(overlay.dataset)overlay.dataset.hhPhase='recovery';
  overlay.hidden=false;label.textContent=message+' ('+code+')'+(legacyRecoveryNote?' '+legacyRecoveryNote:'');retry.hidden=false;retry.disabled=legacyRecoveryBusy;
  retry.textContent=legacyFailure?.retryWrites?'Thử lưu lại':restart||conflict?'Mở lại':'Thử lại';
  retry.onclick=retryLegacyFailure;
  const backup=document.getElementById?.('app-loading-backup');
  if(backup){backup.hidden=!legacyFailure?.retryWrites;backup.disabled=legacyRecoveryBusy;backup.onclick=downloadLegacyRecovery;}
  const cleanup=document.getElementById?.('app-loading-reclaim');
  if(cleanup){cleanup.hidden=!canReclaimLegacyMedia();cleanup.disabled=legacyRecoveryBusy;cleanup.onclick=()=>retryLegacyIDBFailure(true);}
  const link=document.getElementById?.('app-loading-backup-link');
  if(link)link.hidden=true;
  // The existing overlay is outside the native dialog top layer.
  for(const dialog of document.querySelectorAll?.('dialog[open]')||[])try{dialog.close()}catch{}
  retry.focus?.();
}
function writeLegacyRaw(key,value){
  if(value===null)store.removeItem(key);else store.setItem(key,value);
}
function rollbackLegacyEntries(entries){
  // Only undo writes made by this attempt; never overwrite an unrelated value.
  let ok=true;
  for(const entry of [...entries].reverse()){
    try{
      const actual=store.getItem(entry.key);
      if(actual===entry.before){entry.applied=false;continue}
      if(!entry.applied||actual!==entry.after){ok=false;continue}
      writeLegacyRaw(entry.key,entry.before);entry.applied=false;
    }catch{ok=false;}
  }
  return ok;
}
function commitLegacyWrites(writes,retryWrites=false,expected=null,trackView=false,recordView=trackView){
  let entries=[],captured=false;
  try{
    entries=[...writes].map(([key,after])=>({key,before:expected?.has(key)?expected.get(key):store.getItem(key),after,applied:false})).filter(e=>e.before!==e.after);
    captured=true;
    // Shrinking writes first reduce transient quota pressure.
    entries.sort((a,b)=>((a.after?.length||0)-(a.before?.length||0))-((b.after?.length||0)-(b.before?.length||0)));
    const verifyView=()=>{
      if(!trackView)return;
      if(!activeLegacyScope()||generationChanged())throw Error('legacy-write-conflict');
      for(const [key,before] of expected){
        const written=entries.find(e=>e.key===key&&e.applied);
        if(store.getItem(key)!==(written?written.after:before))throw Error('legacy-write-conflict');
      }
    };
    verifyView();
    if(legacyIDB&&entries.length){
      if(entries.some(e=>!legacyIDBHas(e.key)))throw Error('legacy-idb-mixed-write');
      for(const e of entries)if(store.getItem(e.key)!==e.before)throw Error('legacy-idb-stale');
      stageLegacyIDB(new Map(entries.map(e=>[e.key,e.after])));
      if(recordView)recordLegacyWrites(writes);
      return true;
    }
    for(const entry of entries){
      if(store.getItem(entry.key)!==entry.before)throw Error('legacy-write-conflict');
      writeLegacyRaw(entry.key,entry.after);entry.applied=true;
      verifyView();
    }
  }catch(error){
    rollbackLegacyEntries(entries);
    legacyFence(error,entries,retryWrites&&captured);
    throw error;
  }
  if(recordView)recordLegacyWrites(writes);
  return entries.length>0;
}
function resumeCachedPage(event){
  if(!event.persisted)return;
  // Do not discard a recoverable, not-yet-saved action simply because Safari
  // restores the same document from its back/forward cache.
  if(legacyFailure){showLegacyFailure();return;}
  if(v2Gameplay)location.reload();
  else if(!legacyViewCurrent()||standaloneHosting&&!offlineAdmissionCurrent())requestLegacyReload('legacy-recovery-required');
  else if(standaloneHosting&&!networkOffline())sync().catch(syncError);
}
function retryLegacyFailure(){
  const failure=legacyFailure;if(!failure)return;
  if(legacyIDB?.error){return retryLegacyIDBFailure();}
  if(!failure.retryWrites&&!failure.entries.length&&['legacy-identity-changed','legacy-reset-changed','legacy-recovery-required','legacy-idb-stale'].includes(failure.error?.message)){
    legacyReloadPending=true;location.reload();return;
  }
  try{
  // A reset or account switch supersedes an unsaved action. Do not replay it
  // into any other account or generation.
  if(failure.scope!==scope||failure.preview!==localPreview||failure.epoch!==activeEpoch||generationChanged()||!activeLegacyScope()){
    const label=document.getElementById?.('app-loading-status');
    if(label)label.textContent='Tài khoản hoặc tiến độ đã thay đổi ở phiên khác. Không thể lưu lại thao tác cũ an toàn.';
    return;
  }
  if(!rollbackLegacyEntries(failure.entries)){showLegacyFailure();return}
  // Even an untouched partition can contain an external change that makes
  // the failed gameplay draft unsafe to replay.
  if(failure.retryWrites&&!legacyViewCurrent()){
    const label=document.getElementById?.('app-loading-status');
    if(label)label.textContent='Tiến độ đã thay đổi ở phiên khác. Không thể lưu lại thao tác cũ an toàn.';
    return;
  }
  legacyFailure=null;
  if(failure.retryWrites)commitLegacyWrites(new Map(failure.entries.map(e=>[e.key,e.after])),true,new Map(legacyObserved),true);
  legacyReloadPending=true;
  if(legacyIDBPending()){settleLegacyIDB().then(()=>location.reload()).catch(()=>{legacyReloadPending=false;showLegacyFailure();});return;}
  location.reload();
  }catch(error){
    if(!legacyFailure)legacyFailure=failure;
    legacyReloadPending=false;
    showLegacyFailure();
  }
}
function legacyAction(action,checkpoint){
  if(recallCommitInFlight||legacyInstallInProgress||legacyReloadPending||legacyFailure||upgradeBlocked||resetting||generationChanged()||!activeLegacyScope())return;
  if(legacyDraft)return action();
  if(!ensureLegacyView())return;
  const draft=new Map(),before=new Map(legacyObserved);legacyDraft=draft;legacyDraftBefore=before;
  let result;
  try{result=action();checkpoint?.();}
  catch(error){legacyDraft=null;legacyDraftBefore=null;legacyFence(error);throw error;}
  legacyDraft=null;legacyDraftBefore=null;
  if(generationChanged()||!activeLegacyScope()){legacyFence(Error('legacy-write-conflict'));return}
  if(!ensureLegacyView())return;
  if(commitLegacyWrites(draft,true,before,true)){
    status(localPreview?'Chơi thử · Chỉ lưu trên thiết bị này':'Đã lưu trên máy · Chờ đồng bộ');
    schedule();
  }
  return result;
}
const gameStorage={
  // Both paths share the synchronous gameplay action boundary.
  get atomicActions(){return true},
  // Legacy transactions are atomic at the action boundary too, but only V2
  // uses immutable, per-event records. Do not infer the memory format from atomicActions.
  get retainsSrsEvidence(){return !!v2Gameplay},
  get fenced(){return recallCommitInFlight||legacyInstallInProgress||legacyReloadPending||!!legacyFailure||v2Gameplay?.state().error?.code==='generation-changed'||v2Gameplay?.state().closed===true},
  runAction(action,checkpoint){return v2Gameplay?v2Gameplay.runAction(action,checkpoint):legacyAction(action,checkpoint)},
  batchWrites(write){return v2Gameplay?write():legacyAction(write)},
  getItem(key){const id=scoped(key);return v2Gameplay?v2Gameplay.getItem(key):legacyDraft?.has(id)?legacyDraft.get(id):store.getItem(id)},
  setItem(key,value){
    if(v2Gameplay){v2Gameplay.setItem(key,value);if(onlineOwner)schedule();return}
    if(recallCommitInFlight)throw Error('recall-preview-commit-in-flight');
    if(upgradeBlocked)throw Error('upgrade-required');
    if(legacyFailure)throw legacyFailure.error;
    if(resetting || generationChanged() || !activeLegacyScope())return;
    if(legacyInstallInProgress||legacyReloadPending)throw Error('legacy-reload-pending');
    const id=scoped(key);
    if(legacyDraft){if(!legacyDraftBefore.has(id))legacyDraftBefore.set(id,store.getItem(id));legacyDraft.set(id,value);return}
    if(!ensureLegacyView())throw legacyFailure.error;
    if(!commitLegacyWrites(new Map([[id,value]]),true,new Map(legacyObserved),true))return;
    status(localPreview?'Chơi thử · Chỉ lưu trên thiết bị này':'Đã lưu trên máy · Chờ đồng bộ');
    schedule();
  }
};
function snapshot(){
  const data={};
  for(const key of saveKeys){const raw=gameStorage.getItem(key);if(raw)data[key]=JSON.parse(raw)}
  return data;
}
function install(data,expected=null){
  if(legacyFailure)throw legacyFailure.error;
  // An incoming install does not update the objects rendered in this document.
  // Verify the observed view while writing, but keep it stale until reload.
  commitLegacyWrites(new Map(saveKeys.map(key=>[scoped(key),data[key]===undefined?null:JSON.stringify(data[key])])),false,expected,!!expected,false);
}
// Sync metadata can exceed localStorage's quota alongside a large collection.
// Migrate only after the IndexedDB transaction commits; keep originals on failure.
let metadataDB;
function openMetadata(){
  return metadataDB ||= new Promise((resolve,reject)=>{
    const request=indexedDB.open('hanzi-sync-metadata',1);
    let blocked=false;
    request.onupgradeneeded=()=>request.result.createObjectStore('metadata');
    request.onblocked=()=>{blocked=true;reject(Error('metadata-blocked'));};
    request.onsuccess=()=>{
      const db=request.result;
      if(blocked){db.close();return;}
      db.onversionchange=()=>{db.close();metadataDB=null;};
      resolve(db);
    };
    request.onerror=()=>reject(request.error);
  }).catch(error=>{metadataDB=null;throw error});
}
async function metadata(action,key,value){
  return metadataAt(action,scoped(key),value);
}
async function metadataAt(action,id,value){
  const db=await openMetadata();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('metadata',action==='get'?'readonly':'readwrite');
    const bucket=tx.objectStore('metadata');
    const request=action==='get'?bucket.get(id):action==='put'?bucket.put(value,id):bucket.delete(id);
    tx.oncomplete=()=>resolve(request.result);
    tx.onerror=tx.onabort=()=>reject(tx.error||request.error||Error('metadata'));
  });
}
async function readMetadata(key,fallback){
  const id=scoped(key),legacy=store.getItem(id);
  if(legacy!==null){
    const value=JSON.parse(legacy);
    await metadata('put',key,value);
    if(scoped(key)!==id||store.getItem(id)!==legacy)throw Error('metadata-conflict');
    store.removeItem(id);
    return value;
  }
  return (await metadata('get',key)) ?? fallback;
}
async function writeMetadata(key,value){
  const id=scoped(key),legacy=store.getItem(id);
  await metadata('put',key,value);
  if(scoped(key)!==id||store.getItem(id)!==legacy)throw Error('metadata-conflict');
  if(legacy!==null)store.removeItem(id);
}
async function clearMetadata(key){
  const id=scoped(key),legacy=store.getItem(id);
  await metadata('delete',key);
  if(scoped(key)!==id||store.getItem(id)!==legacy)throw Error('metadata-conflict');
  if(legacy!==null)store.removeItem(id);
}
// Local-only recovery record in the existing IndexedDB metadata store.
// It bridges an incoming install and its baseline acknowledgement. It is
// not a transaction across localStorage partitions and never guesses how
// to repair a partially applied or independently changed snapshot.
const incomingInstallKey='incoming-install-v1';
function rawLegacySnapshot(){
  return saveKeys.map(key=>store.getItem(scoped(key)));
}
function rawIncomingSnapshot(data){
  return saveKeys.map(key=>data[key]===undefined?null:JSON.stringify(data[key]));
}
function incomingIdentityCurrent(owner,epoch){
  return scope===owner&&activeEpoch===epoch&&activeLegacyScope()&&!generationChanged()&&!legacyFailure;
}
async function recoverIncomingInstall(owner,epoch){
  const record=await readMetadata(incomingInstallKey,null);
  if(!incomingIdentityCurrent(owner,epoch))return false;
  if(!record)return true;
  // A confirmed remote reset supersedes older recovery records. The caller
  // handles that reset before attempting any merge.
  const valid=record.version===1&&record.owner===owner&&record.epoch===epoch&&
    [record.before,record.after].every(a=>Array.isArray(a)&&a.length===saveKeys.length&&a.every(v=>v===null||typeof v==='string'))&&
    record.baseline&&typeof record.baseline==='object'&&!Array.isArray(record.baseline);
  if(!valid){legacyFence(Error('legacy-install-ambiguous'));return false;}
  const current=rawLegacySnapshot();
  if(sameSave(current,record.after)){
    await writeMetadata('baseline',record.baseline);
    if(!incomingIdentityCurrent(owner,epoch))return false;
    if(!sameSave(rawLegacySnapshot(),current)){legacyFence(Error('legacy-install-ambiguous'));return false;}
  }else if(!sameSave(current,record.before)){
    legacyFence(Error('legacy-install-ambiguous'));return false;
  }
  await clearMetadata(incomingInstallKey);
  return incomingIdentityCurrent(owner,epoch);
}
async function checkOfflineIncomingRecovery(){
  // The legacy authenticated offline fallback must not load a potentially
  // half-installed snapshot into gameplay before recovery can run online.
  if(scope==='guest'||localPreview)return true;
  try{
    if(await readMetadata(incomingInstallKey,null)||await accountRecallMetadata(scope,'get')){legacyFence(Error('legacy-install-ambiguous'));return false;}
    return true;
  }catch(error){legacyFence(error);return false;}
}
async function installIncomingWithRecovery(data,baseline,owner,epoch,start,explicit=false){
  if(legacyIDB&&!await checkLegacyIDBCurrent())return false;
  const before=rawLegacySnapshot(),after=rawIncomingSnapshot(data);
  const record={version:1,owner,epoch,before,after,baseline};
  await writeMetadata(incomingInstallKey,record);
  if(!incomingIdentityCurrent(owner,epoch))return false;
  // The metadata write yields. If valid same-document progress arrived,
  // abandon this unstarted install and let the next sync include it.
  if(!sameSave(rawLegacySnapshot(),before)){
    await clearMetadata(incomingInstallKey);
    if(!syncLegacyViewCurrent(start))return false;
    queued=true;return false;
  }
  if(!syncLegacyViewCurrent(start))return false;
  // The learner may have entered a game while writing recovery metadata.
  // No incoming partition has been installed yet; abandon this install.
  // An import is requested from the open Settings dialog; only background sync must wait.
  if(!start&&!explicit&&!canRefresh()){await clearMetadata(incomingInstallKey);return false;}
  const expected=new Map(saveKeys.map((key,i)=>[scoped(key),before[i]]));
  // Once a live incoming snapshot replaces local partitions, the old
  // in-memory game must not accept input while metadata commits finish.
  if(!start)legacyInstallInProgress=true;
  install(data,expected);
  if(legacyIDB)await settleLegacyIDB();
  await writeMetadata('baseline',baseline);
  if(!incomingIdentityCurrent(owner,epoch)){
    if(!start&&!legacyFailure)requestLegacyReload('legacy-identity-changed');
    return false;
  }
  if(!sameSave(rawLegacySnapshot(),after)){legacyFence(Error('legacy-install-ambiguous'));return false;}
  await clearMetadata(incomingInstallKey);
  if(!incomingIdentityCurrent(owner,epoch)){
    if(!start&&!legacyFailure)requestLegacyReload('legacy-identity-changed');
    return false;
  }
  return true;
}
// Keep only an exact acknowledged remote snapshot in memory. Never derive
// this from the merge baseline (that tracks local contributions), persist it
// across an account change, or treat it as an auth/admission token.
let verifiedRemoteCache=null;
const progressProtocolHeader='X-HH-Progress-Protocol',progressTagHeader='X-HH-Progress-Tag';
const packedReadSupported=()=>typeof DecompressionStream==='function'&&typeof TextDecoder==='function'&&typeof atob==='function';
const progressProtocol=()=>packedReadSupported()?'2':'1';
// Existing D1 gzip envelope, negotiated only by capable clients. Fail closed
// on bad base64, length, gzip checksum, UTF-8, JSON or missing save partitions.
async function decodePackedProgress(cloud){
  const packed=cloud.packed;
  if(!packedReadSupported()||!Array.isArray(packed)||packed.length!==3||packed[0]!=='hanzi-gzip-json-v1'||
     !Number.isSafeInteger(packed[1])||packed[1]<1||packed[1]>12000000||typeof packed[2]!=='string'||
     packed[2].length>1900000||packed[2].length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(packed[2]))throw new SyntaxError('Invalid packed save');
  let reader;
  try{
    const binary=atob(packed[2]),compressed=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)compressed[i]=binary.charCodeAt(i);
    reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
    const bytes=new Uint8Array(packed[1]);let offset=0;
    for(;;){const {done,value}=await reader.read();if(done)break;if(offset+value.byteLength>bytes.length)throw Error('length');bytes.set(value,offset);offset+=value.byteLength;}
    if(offset!==bytes.length)throw Error('length');
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(!transferObject(data)||!saveKeys.some(k=>Object.hasOwn(data,k)))throw Error('partitions');
    return data;
  }catch{throw new SyntaxError('Invalid packed save');}
  finally{if(reader){try{reader.cancel().catch(()=>{});}catch{}reader.releaseLock();}}
}
const validProgressTag=tag=>/^[a-f0-9]{64}$/.test(tag||'');
function currentRemoteCache(){
  const cached=verifiedRemoteCache;
  return cached&&standaloneHosting&&scope===cached.owner&&activeEpoch===cached.epoch&&offlineAdmissionCurrent()&&!signingOut&&!resetting&&!legacyFailure?cached:null;
}
function rememberRemoteCloud(cloud,tag){
  if(!standaloneHosting||!validProgressTag(tag)||typeof cloud?.owner!=='string'||!Number.isSafeInteger(cloud.revision)||cloud.revision<0||!transferObject(cloud.data)||!transferObject(cloud.receipts)||Object.values(cloud.receipts).some(v=>typeof v!=='string')){verifiedRemoteCache=null;return;}
  try{verifiedRemoteCache={tag,owner:cloud.owner,epoch:cloud.receipts.reset||'',revision:cloud.revision,json:JSON.stringify(cloud)};}catch{verifiedRemoteCache=null;}
}
function rememberRemoteWrite(cloud,merged,mutation,response){
  if(!standaloneHosting)return;
  const tag=response.headers?.get(progressTagHeader);
  if(!validProgressTag(tag)){verifiedRemoteCache=null;return;}
  // The server overlays only known partitions; unknown fields must stay
  // exactly as they were in the read at this CAS revision.
  const data={...cloud.data};
  for(const k of saveKeys)if(Object.hasOwn(merged,k))data[k]=merged[k];
  rememberRemoteCloud({owner:cloud.owner,revision:cloud.revision+1,data,receipts:{...cloud.receipts,[device]:mutation}},tag);
}
// Capability belongs to this authenticated GET only. No persistent flag or
// speculative writes to an older server. Metadata and receipts stay full.
const deltaClouds=new WeakSet(),preparedClouds=new WeakMap();
// Proofs are server-signed, account/epoch-scoped, and valid across revisions.
// Keep a small in-memory cache only; never persist learner data in another store.
const preparedHeader='X-HH-Progress-Prepared',preparedProofs=new Map();
let preparedScope='',preparedCacheBytes=0,preferPreparedOwner='';
function rememberProof(key,proof){
  const size=new Blob([key,JSON.stringify(proof)]).size;
  if(size>6000000)return;
  if(preparedProofs.has(key)){preparedCacheBytes-=preparedProofs.get(key).size;preparedProofs.delete(key);}
  while(preparedProofs.size>=256||preparedCacheBytes+size>6000000){
    const [old,entry]=preparedProofs.entries().next().value;preparedProofs.delete(old);preparedCacheBytes-=entry.size;
  }
  preparedProofs.set(key,{proof,size});preparedCacheBytes+=size;
}
function preparedMapParts(kind,map){
  const groups=[];let entries=[],bytes=2;
  for(const entry of Object.entries(map)){
    const size=new Blob([JSON.stringify(entry)]).size+1;
    if(entries.length&&bytes+size>75000){groups.push({kind,data:Object.fromEntries(entries)});entries=[];bytes=2;}
    entries.push(entry);bytes+=size;
  }
  if(entries.length)groups.push({kind,data:Object.fromEntries(entries)});
  return groups;
}
function preparedParts(data){
  return Object.entries(data).map(([kind,value])=>{
    const fragments=kind===saveKeys[0]?preparedMapParts(kind,value):
      kind===saveKeys[3]?[{kind,data:{...value,sessions:{}}},...preparedMapParts('sessions',value.sessions)]:[{kind,data:value}];
    return {kind,fragments};
  });
}
// Client planner is only a transport optimization. The Worker independently
// checks permitted paths, the complete shell schema and every signed chunk.
function preparedSplitPlan(part,target=65000){
  const unit=part.kind,entryUnit=unit===saveKeys[0]||unit==='sessions';
  if(!entryUnit&&![saveKeys[1],saveKeys[2],saveKeys[3]].includes(unit))return null;
  const entries=Object.entries(part.data);
  if(entryUnit&&(entries.length!==1||entries[0][0].length>256))return null;
  const id=entryUnit?entries[0][0]:null,original=entryUnit?entries[0][1]:part.data;
  if(!transferObject(original))return null;
  const shell=JSON.parse(JSON.stringify(original)),holes=[],chunks=[];
  const size=v=>new Blob([JSON.stringify(v)]).size;
  const required=['tiles','selected','roundHits','roundHinted','activeWords','assemblyWords','assemblyPieces','assemblySlots'];
  const marker=unit==='sessions'&&original.screenReceipt?.kind==='cumulative'&&Object.values(original.boards||{}).some(b=>b?.recallSubstituted)?original.screenReceipt.position?.index:null;
  function mode(path){
    const [a,b,c]=path,n=path.length;
    if(unit==='sessions'){
      if(a==='boards'){
        if(Object.hasOwn(original.boards?.[b]||{},'recallSubstituted'))return null;
        if(n===2&&typeof b==='string')return 'board';
        if(n>=3&&!['recallSubstituted','reviewSkipped','complete'].includes(c))return n===3&&required.includes(c)?'array':'generic';
        return null;
      }
      if(a==='activities'){
        if(b===marker)return null;
        if(n===2&&Number.isSafeInteger(b))return 'activity';
        if(n>=3&&c!=='key')return n===3&&c==='pool'?'array':'generic';
        return null;
      }
      if(a==='completed')return n===1?'nonempty-array':null;
      return ['id','context','index','page','skillAnsweredAt','skillAnswers','skillFailures','screenReceipt','compacted','finished','groupedCurriculum'].includes(a)?null:'generic';
    }
    if(unit===saveKeys[0]){
      if(a==='upgradeTimes')return n===1?'upgrades':null;
      if(['seen','wrong','cleanRounds','tier'].includes(a))return null;
      if(['h','p','m'].includes(a))return n===1?'string':null;
      return a==='memorySrs'&&n===1?'object':'generic';
    }
    if(unit===saveKeys[3])return ['sessions','supplementalTurn','version','unlocked'].includes(a)?null:a==='coverage'&&n===1?'object':'generic';
    if(unit===saveKeys[1])return a==='audioPreferences'?null:a==='completed'&&n===1?'object':'generic';
    if(unit===saveKeys[2]){
      if(a==='selected')return n===1?'ints':null;
      if(a==='done'&&n===1)return null;
      return a==='done'&&n===2?'object':'generic';
    }
    return null;
  }
  function add(parent,key,path,type,groups,total){
    if(!groups.length)return false;
    let offset=0;
    holes.push({path,type,count:groups.length,total});
    for(const value of groups){
      chunks.push({kind:'split-chunk',data:{unit,id,path,type,offset,value}});
      offset+=type==='value'?1:type==='object'?Object.keys(value).length:value.length;
    }
    parent[key]=null;return true;
  }
  function walk(parent,key,value,path,force=false){
    const bytes=size(value);if((bytes<2000&&!force)||path.length>58)return;
    const m=mode(path),type=Array.isArray(value)?'array':transferObject(value)?'object':typeof value==='string'?'string':null;
    if((m==='board'||m==='activity')&&bytes<=target){
      if(m==='board'&&value?.complete===true&&Object.keys(value).every(k=>k==='complete'||k==='reviewSkipped'))return;
      add(parent,key,path,'value',[value],1);return;
    }
    if((m==='generic'||m===type||type==='array'&&['upgrades','ints','nonempty-array'].includes(m))&&type){
      if(type==='string'){
        const groups=[],step=Math.max(1000,Math.floor(target/6));
        for(let i=0;i<value.length;){let end=Math.min(value.length,i+step);
          if(end<value.length&&/[\uD800-\uDBFF]/.test(value[end-1])&&/[\uDC00-\uDFFF]/.test(value[end]))end--;
          groups.push(value.slice(i,end));i=end;
        }
        if(groups.length&&add(parent,key,path,type,groups,value.length))return;
      }else{
        const items=Object.entries(value);
        if(items.length&&items.every(e=>size(type==='array'?e[1]:e)<target-500)){
          const groups=[];let group=[],used=2;
          for(const e of items){const n=size(type==='array'?e[1]:e)+1;if(group.length&&used+n>target){groups.push(type==='array'?group.map(e=>e[1]):Object.fromEntries(group));group=[];used=2;}group.push(e);used+=n;}
          if(group.length)groups.push(type==='array'?group.map(e=>e[1]):Object.fromEntries(group));
          if(add(parent,key,path,type,groups,items.length))return;
        }
      }
    }
    if(type==='object'||type==='array'){
      // Do not recurse into fields the schema needs intact, except the
      // explicitly separable container fields with per-child rules.
      const container=unit==='sessions'&&(path[0]==='boards'||path[0]==='activities')||unit===saveKeys[2]&&path[0]==='done';
      if(m||container)for(const [k,v] of Object.entries(value))walk(parent[key],k,v,[...path,type==='array'?Number(k):k],true);
    }
  }
  for(const [k,v] of Object.entries(original))walk(shell,k,v,[k]);
  if(!holes.length||size(shell)>Math.max(90000,target*2)||holes.length>512||chunks.length>512)return null;
  const packed=[];let pack=[],used=2;
  function flush(){if(pack.length===1)packed.push({kind:'split-chunk',data:pack[0]});else if(pack.length)packed.push({kind:'split-pack',data:{chunks:pack}});pack=[];used=2;}
  for(const chunk of chunks){const n=size(chunk.data)+1;if(pack.length&&(used+n>target||pack.length>=96))flush();pack.push(chunk.data);used+=n;}flush();
  return [{kind:'split-base',data:{unit,id,shell,holes}},...packed];
}
async function sendPreparedProgress(envelope,timeout){
  const {data,...identity}=envelope,{owner,epoch}=identity,scopeKey=JSON.stringify([owner,epoch]);
  const deadline=Date.now()+Math.max(30000,timeout);
  const current=()=>scope===owner&&activeEpoch===epoch&&activeLegacyScope()&&!generationChanged()&&!legacyFailure&&!upgradeBlocked&&!signingOut;
  if(preparedScope!==scopeKey){preparedProofs.clear();preparedCacheBytes=0;preparedScope=scopeKey;}
  async function stage(name,body){
    if(!current())throw Error('identity');
    const remaining=deadline-Date.now();
    if(remaining<=0)throw new DOMException('Preparation deadline','AbortError');
    return cloudRequest({method:'POST',headers:{'Content-Type':'application/json',[preparedHeader]:name},body:JSON.stringify(body)},Math.min(timeout,remaining),'/api/progress',async response=>{
      response.writePath=name.toUpperCase();
      if(!response.ok||name==='commit')return {response};
      const out=await response.json();
      if(!transferObject(out?.proof?.value)||!/^[a-f0-9]{64}$/.test(out?.proof?.mac||''))throw new SyntaxError('Invalid prepared proof');
      return {response,proof:out.proof};
    });
  }
  const base=await stage('begin',identity);
  if(!base.response.ok)return base.response;
  const parts=preparedParts(data),tasks=parts.flatMap(p=>p.fragments.map((part,index)=>({p,part,index})));
  for(const p of parts)p.proofs=new Array(p.fragments.length);
  let unavailable=null,next=0,stopped=false;
  async function requestProof(part){
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([part.kind,part.data])));
    const key=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join(''),cached=preparedProofs.get(key);
    if(cached&&preparedScope===scopeKey)return {proof:cached.proof,response:{ok:true}};
    const checked=await stage('fragment',{owner,epoch,...part});
    if(checked.response.ok){
      if(preparedScope===scopeKey)rememberProof(key,checked.proof);
      return checked;
    }
    return checked;
  }
  async function split(part,plan){
    if(!plan)return null;
    const proofs=[];
    for(const sub of plan){
      if(unavailable||stopped)return {response:unavailable};
      const checked=await requestProof(sub);
      if(!checked.response.ok)return {response:checked.response};
      proofs.push(checked.proof);
    }
    return {proofs};
  }
  async function prepare(part){
    const canSplit=base.proof.value.split===1;
    const bytes=new Blob([JSON.stringify(part.data)]).size;
    const plan=canSplit&&bytes>150000?preparedSplitPlan(part):null;
    if(plan){
      let result=await split(part,plan);if(result?.proofs)return result.proofs;
      if(!unavailable&&(result?.response?.providerCode==='CF1102'||result?.response?.status===413)){
        const smaller=preparedSplitPlan(part,24000);if(smaller)result=await split(part,smaller);
        if(result?.proofs)return result.proofs;
      }
      if(result?.response){unavailable||=result.response;return null;}
      if(stopped||unavailable)return null;
    }
    const checked=await requestProof(part);
    if(checked.response.ok)return [checked.proof];
    // Resource-limit/size failures can occur on uneven map groups. Split
    // only independent entries, never truncate a session or game state.
    const entries=Object.entries(part.data);
    if((checked.response.providerCode==='CF1102'||checked.response.status===413)&&(part.kind===saveKeys[0]||part.kind==='sessions')&&entries.length>1){
      const mid=Math.ceil(entries.length/2),a=await prepare({kind:part.kind,data:Object.fromEntries(entries.slice(0,mid))});
      if(!a)return null;
      const b=await prepare({kind:part.kind,data:Object.fromEntries(entries.slice(mid))});
      return b?[...a,...b]:null;
    }
    if(canSplit&&(checked.response.providerCode==='CF1102'||checked.response.status===413)){
      const result=await split(part,preparedSplitPlan(part,24000));if(result?.proofs)return result.proofs;if(result?.response){unavailable||=result.response;return null;}
    }
    unavailable||=checked.response;return null;
  }
  async function work(){
    try{while(!stopped&&!unavailable&&next<tasks.length){
      const {p,part,index}=tasks[next++],proofs=await prepare(part);
      if(!proofs)return;
      p.proofs[index]=proofs;
    }}catch(error){stopped=true;throw error;}
  }
  // Two workers bound peak concurrency and keep a fresh history upload
  // practical on iOS. A failed preparation can never trigger a commit.
  const results=await Promise.allSettled([work(),work()]);
  for(const result of results)if(result.status==='rejected')throw result.reason;
  if(unavailable)return unavailable;
  if(!current())throw Error('identity');
  const commit=await stage('commit',{...identity,base:base.proof,parts:parts.map(({kind,proofs})=>({kind,proofs:proofs.flat()}))});
  return commit.response;
}
// The journal compares serialized snapshots. Overlay is safe only when
// replacing and appending entries produces the exact requested key order.
function preservesOrder(before,after){
  return JSON.stringify(Object.keys({...before,...after}))===JSON.stringify(Object.keys(after));
}
function changedEntries(before,after){
  if(!transferObject(after)||!transferObject(before)||!preservesOrder(before,after))return null;
  return Object.fromEntries(Object.entries(after).filter(([k,v])=>!Object.hasOwn(before,k)||JSON.stringify(v)!==JSON.stringify(before[k])));
}
function progressDelta(before,after){
  if(!transferObject(before)||!transferObject(after)||!preservesOrder(before,after)||
     Object.keys(after).some(k=>!saveKeys.includes(k)))return null;
  const delta={};
  for(const k of Object.keys(after)){
    const old=before[k],next=after[k];
    if(k===saveKeys[0]){
      const changed=changedEntries(old??{},next);
      if(!changed)return null;
      if(!old||Object.keys(changed).length)delta[k]=changed;
    }else if(k===saveKeys[3]){
      if(!transferObject(next))return null;
      const changed=changedEntries(old?.sessions??{},next.sessions);
      if(!changed)return null;
      const {sessions,...meta}=next,{sessions:prior,...oldMeta}=old||{};
      if(!old||Object.keys(changed).length||JSON.stringify(meta)!==JSON.stringify(oldMeta))delta[k]={...next,sessions:changed};
    }else if(JSON.stringify(old)!==JSON.stringify(next))delta[k]=next;
  }
  return Object.keys(delta).length?delta:null;
}
function progressWriteRequest(cloud,envelope){
  const headers={'Content-Type':'application/json',...(standaloneHosting?{[progressProtocolHeader]:progressProtocol()}:{})};
  const full=()=>({method:'POST',headers,body:JSON.stringify(envelope)});
  const capable=preparedClouds.has(cloud);
  const prepared=capable?envelope:null;
  if(capable&&(preparedClouds.get(cloud).packed||preferPreparedOwner===envelope.owner||envelope.portableImport||cloud.revision===0||new Blob([JSON.stringify(cloud.data)]).size>250000))
    return {prepared,owner:envelope.owner};
  if(!cloud||!deltaClouds.has(cloud)||cloud.revision<1||cloud.owner!==envelope.owner||cloud.revision!==envelope.revision||
     (cloud.receipts?.reset||'')!==envelope.epoch)return capable?{prepared,owner:envelope.owner}:full();
  const {data,...identity}=envelope,delta=progressDelta(cloud.data,data);
  if(!delta)return capable?{prepared,owner:envelope.owner}:full();
  const body=JSON.stringify({...identity,delta});
  const count=Object.keys(delta[saveKeys[0]]||{}).length+Object.keys(delta[saveKeys[3]]?.sessions||{}).length;
  if(capable&&(count>32||new Blob([body]).size>96000))return {prepared,owner:envelope.owner};
  return {method:'POST',headers:{...headers,'X-HH-Progress-Delta':'1',...(capable?{[preparedHeader]:'1'}:{})},body,full,prepared,owner:envelope.owner};
}
async function sendProgressWrite(request,timeout=15000){
  const {full,prepared,owner,...options}=request;
  if(prepared&&(!options.method||preferPreparedOwner===owner))return sendPreparedProgress(prepared,timeout);
  let response=await cloudRequest(options,timeout);
  // A resource-limit response may have followed a committed CAS. Do not
  // immediately retry. The caller checks the durable receipt before retrying.
  if(prepared&&response.providerCode==='CF1102')preferPreparedOwner=owner;
  if(full&&response.status===422&&['full-required','prepared-required'].includes(response.headers.get('X-HH-Progress-Error')))
    response=prepared?await sendPreparedProgress(prepared,timeout):await cloudRequest(full(),timeout);
  return response;
}
function remoteReadOptions(cached){
  if(!standaloneHosting)return {};
  const version=progressProtocol();
  return {headers:{[progressProtocolHeader]:version,...(version==='1'&&cached?{[progressTagHeader]:cached.tag}:{})}};
}
async function readCloud(shortBoot=false,backgroundRetry=false){
  // Keep the deadline active through body download. A stalled PWA request
  // must not share its URL with the second attempt, even on a warm resume.
  for(let attempt=0;attempt<(shortBoot||backgroundRetry?1:2);attempt++){
    if(attempt)await waitSyncRetry();
    const path=attempt||backgroundRetry&&transportPending?'/api/progress?retry='+Date.now().toString(36):'/api/progress';
    try{
      const cached=backgroundRetry?currentRemoteCache():null;
      return await cloudRequest(remoteReadOptions(cached),shortBoot?5000:attempt?35000:15000,path,async response=>{
        if(!shortBoot&&!backgroundRetry&&!attempt&&transientSyncResponse(response))throw Error('retry-gateway');
        const cloud=await readCloudResponse(response,cached);
        if(standaloneHosting&&cloud&&!cloud.preview&&!(cached&&verifiedRemoteCache===cached&&response.headers.get(progressTagHeader)===cached.tag))rememberRemoteCloud(cloud,response.headers.get(progressTagHeader));
        return cloud;
      });
    }catch(error){
      if(!shortBoot&&!backgroundRetry&&!attempt&&(error.message==='retry-gateway'||transientSyncTransport(error)))continue;
      if(shortBoot||backgroundRetry||attempt){error.syncOperation='read';throw taggedSyncTransport(error,'read');}
      throw error;
    }
  }
}
// Before a recall mutation exists, a slow preflight is not a recovery
// transaction. Try once, briefly; the guarded local path can keep the grade.
async function readRecallPreflight(){
  return cloudRequest(packedReadSupported()?remoteReadOptions(null):{},5000,'/api/progress?recallPreflight='+Date.now().toString(36),async response=>{
    if(transientSyncResponse(response))throw Error('retry-gateway');
    return readCloudResponse(response);
  });
}
async function readCloudResponse(r,cached=null){
  if(standaloneHosting||r.headers.get('X-HH-Hosting')==='standalone'){
    standaloneHosting=true;
    document.querySelector('#signin-save').href='/auth/google/start';
    document.querySelector('#reset-progress').hidden=true;
    document.querySelector('#reset-progress').disabled=true;
  }
  if(standaloneHosting&&r.status===503&&r.headers.get('X-HH-Preview')==='local-only')return {preview:true};
  if(r.status===401&&!standaloneHosting)return null;
  if(r.status===426){upgradeBlocked=true;throw Error('read:426');}
  if(!r.ok){
    if(r.status===401||r.status===403||r.status===426)verifiedRemoteCache=null;
    const error=syncResponseError('read',r);
    if(transientSyncResponse(r))error.providerCode=await readProviderCode(r);
    throw error;
  }
  const cloud=await r.json();
  if(cloud&&Object.hasOwn(cloud,'packed')){
    if(!standaloneHosting||r.headers.get('X-HH-Progress-Packed')!=='1'||Object.hasOwn(cloud,'data')||Object.hasOwn(cloud,'unchanged')||
       typeof cloud.owner!=='string'||!cloud.owner||!Number.isSafeInteger(cloud.revision)||cloud.revision<1||
       !transferObject(cloud.receipts)||Object.values(cloud.receipts).some(v=>typeof v!=='string'))throw new SyntaxError('Invalid packed response');
    const data=await decodePackedProgress(cloud);
    const decoded={owner:cloud.owner,revision:cloud.revision,receipts:cloud.receipts,data};
    if(r.headers.get('X-HH-Progress-Delta')==='1')deltaClouds.add(decoded);
    if(r.headers.get(preparedHeader)==='1'&&typeof TextEncoder==='function'&&crypto.subtle)preparedClouds.set(decoded,{packed:true});
    return decoded;
  }
  if(cloud?.unchanged===true){
    if(!cached||cached!==currentRemoteCache()||r.headers.get(progressTagHeader)!==cached.tag||cloud.owner!==cached.owner||cloud.revision!==cached.revision||!transferObject(cloud.receipts)||(cloud.receipts.reset||'')!==cached.epoch){verifiedRemoteCache=null;throw new SyntaxError('Unverified progress tag');}
    const exact=JSON.parse(cached.json);
    const keys=Object.keys(exact.receipts);
    if(keys.length!==Object.keys(cloud.receipts).length||keys.some(k=>!Object.hasOwn(cloud.receipts,k)||exact.receipts[k]!==cloud.receipts[k])){verifiedRemoteCache=null;throw new SyntaxError('Unverified progress receipts');}
    return exact;
  }
  // A rollback to an old server may expose an internal encoded envelope.
  // Never install an array, null, or malformed response as learner progress.
  if(!cloud||!cloud.data||typeof cloud.data!=='object'||Array.isArray(cloud.data))throw new SyntaxError('Invalid cloud save object');
  if(standaloneHosting&&(typeof cloud.owner!=='string'||!cloud.owner||cloud.owner==='guest'||
     !Number.isSafeInteger(cloud.revision)||cloud.revision<0||!transferObject(cloud.receipts)||
     Object.values(cloud.receipts).some(v=>typeof v!=='string')))throw new SyntaxError('Invalid cloud save identity');
  if(standaloneHosting&&r.headers.get('X-HH-Progress-Delta')==='1')deltaClouds.add(cloud);
  if(standaloneHosting&&r.headers.get(preparedHeader)==='1'&&typeof TextEncoder==='function'&&crypto.subtle)preparedClouds.set(cloud,{packed:false});
  return cloud;
}
function migrateLegacyGuest(){
  if(!store.getItem('hanzi-legacy-imported')){
    for(const key of saveKeys){const raw=store.getItem(key);if(raw)store.setItem('hanzi-user:guest:'+key,raw)}
    store.setItem('hanzi-legacy-imported','1');
  }
}
function syncLegacyViewCurrent(start){
  if(start||!legacyObserved||legacyViewCurrent())return true;
  legacyFence(Error('legacy-stale-view'));return false;
}
// All legacy syncs on this origin share device and receipt metadata. Serialize
// them where the browser provides Web Locks; older browsers retain the existing
// guarded path, not a claim of cross-document atomicity.
// Limit lock admission, never the callback itself. Only a denied
// admission is provably free of writes and safe to retry without recovery.
function withBoundedReceiptLock(name,action,waitLimit){
  if(typeof navigator==='undefined'||typeof navigator.locks?.request!=='function')return action();
  if(!waitLimit)return navigator.locks.request(name,{mode:'exclusive'},action);
  const controller=new AbortController();
  let entered=false,timedOut=false;
  const deadline=setTimeout(()=>{timedOut=true;controller.abort();},waitLimit);
  const lockTimeout=()=>Object.assign(Error('receipt-lock-timeout'),{name:'AbortError',lockWait:true});
  let request;
  try{request=navigator.locks.request(name,{mode:'exclusive',signal:controller.signal},()=>{
    if(timedOut)throw lockTimeout();
    entered=true;clearTimeout(deadline);return action();
  });}catch(error){clearTimeout(deadline);throw error;}
  return request.catch(error=>{
    if(!entered&&timedOut&&error?.name==='AbortError')throw lockTimeout();
    throw error;
  }).finally(()=>clearTimeout(deadline));
}
function withLegacyReceiptLock(action,waitLimit=0){
  return withBoundedReceiptLock('hem-hanzi-legacy-receipt',action,waitLimit);
}
// Phase 4.6b: actual local-preview storage adapter. Never used for a
// signed-in account, and never substitutes a local token for cloud CAS.
function createLocalRecallHost(protocol,{store,keys,scopeKey,identity,available,lock}){
 const journalKey=scopeKey('recall-commit-v1');
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const readSnapshot=()=>Object.fromEntries(keys.map(key=>[key,store.getItem(scopeKey(key))]));
 function guard(expected){
  if(!available()||!same(identity(),expected))throw Error('recall-preview-identity-changed');
 }
 const readJournal=()=>{const raw=store.getItem(journalKey);return raw===null?null:JSON.parse(raw);};
 const host={
  exclusive:fn=>lock(fn),
  readIdentity:()=>{if(!available())throw Error('recall-preview-unavailable');return identity();},
  readSnapshot,
  readJournal,
  writeJournal(journal){
   guard(journal.identity);
   if(readJournal()||!same(readSnapshot(),journal.before))throw Error('recall-preview-stale');
   const raw=JSON.stringify(journal);store.setItem(journalKey,raw);
   if(store.getItem(journalKey)!==raw)throw Error('recall-preview-receipt-not-saved');
  },
  writePartition(write,expected){
   guard(expected);
   const journal=readJournal();
   if(!journal||!same(journal.identity,expected)||!keys.includes(write.key)||journal.before[write.key]!==write.before||journal.after[write.key]!==write.after||store.getItem(scopeKey(write.key))!==write.before)throw Error('recall-preview-stale');
   if(write.after===null)store.removeItem(scopeKey(write.key));else store.setItem(scopeKey(write.key),write.after);
  },
  clearJournal(transactionId){
   const journal=readJournal();
   if(!journal||journal.transactionId!==transactionId)throw Error('recall-preview-receipt-mismatch');
   guard(journal.identity);
   if(!same(readSnapshot(),journal.after))throw Error('recall-preview-incomplete');
   store.removeItem(journalKey);
   if(store.getItem(journalKey)!==null)throw Error('recall-preview-receipt-not-cleared');
  }
 };
 return Object.freeze({
  readSnapshot,
  async recover(){
   const pending=readJournal();
   if(!pending)return {status:'empty'};
   return protocol.applyJournal(pending,host);
  },
  async commit({transactionId,before,after,checkpointRaw,checkpointKind='due'}){
   if(!available())return {status:'conflict',reason:'preview-unavailable'};
   const journal=protocol.prepareJournal({transactionId,identity:identity(),before,after});
   if(!journal)return {status:'conflict',reason:'invalid-journal'};
   const guarded={...host,exclusive:fn=>lock(()=>{
    if(!['due','cumulative'].includes(checkpointKind)||checkpointRaw!==undefined&&store.getItem(scopeKey('recall-checkpoint-v1:'+checkpointKind))!==checkpointRaw)return {status:'conflict',reason:'checkpoint-changed'};
    return fn();
   })};
   return protocol.applyJournal(journal,guarded);
  }
 });
}
// One atomic localStorage record per screening context, scoped to preview only.
// A stale tab cannot overwrite a later answer: exact raw CAS under the same
// Web Lock used for preview commit. No cross-device or account claim.
function createLocalRecallCheckpoint({store,scopeKey,identity,available,lock,checkCurrent=null,settle=null}){
 const key=kind=>scopeKey('recall-checkpoint-v1:'+kind);
 const allowed=kind=>kind==='due'||kind==='cumulative';
 function read(kind){
  if(!allowed(kind)||!available())return null;
  const raw=store.getItem(key(kind));
  if(raw===null)return {raw:null,payload:null};
  try{
   const record=JSON.parse(raw);
   if(record.version!==1||JSON.stringify(record.identity)!==JSON.stringify(identity())||record.kind!==kind||!record.payload)return {raw,payload:null};
   return {raw,payload:record.payload};
  }catch{return {raw,payload:null};}
 }
 async function write(kind,expected,payload){
  if(!allowed(kind)||!available())return null;
  const initial=JSON.stringify(identity());
  return lock(async()=>{
   if(checkCurrent&&!await checkCurrent())return null;
   if(!available()||JSON.stringify(identity())!==initial||store.getItem(key(kind))!==expected)return null;
   const raw=payload===null?null:JSON.stringify({version:1,identity:JSON.parse(initial),kind,payload});
   if(raw===null)store.removeItem(key(kind));else store.setItem(key(kind),raw);
   if(settle)await settle();
   if(store.getItem(key(kind))!==raw)throw Error('recall-checkpoint-not-saved');
   return {raw,payload};
  });
 }
 return Object.freeze({read,write});
}
function localRecallCheckpoint(){
 const marker=store.getItem('hanzi-active-player'),owner=scope,epoch=activeEpoch;
 return createLocalRecallCheckpoint({
  store,scopeKey:key=>'hanzi-cloudflare-preview-v1:'+key,
  identity:()=>({owner:'local-preview:'+owner,epoch}),
  available:()=>localPreview&&!onlineOwner&&!v2Gameplay&&!legacyFailure&&!resetting&&!recallCommitInFlight&&scope===owner&&activeEpoch===epoch&&store.getItem('hanzi-active-player')===marker&&!generationChanged()&&legacyViewCurrent()&&typeof navigator.locks?.request==='function',
  lock:fn=>navigator.locks.request('hem-hanzi-legacy-receipt',{mode:'exclusive'},fn)
 });
}

function localRecallHost(protocol){
 const marker=store.getItem('hanzi-active-player'),owner=scope,epoch=activeEpoch;
 const prefix='hanzi-cloudflare-preview-v1:';
 return createLocalRecallHost(protocol,{
  store,keys:saveKeys,scopeKey:key=>prefix+key,
  identity:()=>({owner:'local-preview:'+owner,epoch,remoteRevision:'local-only'}),
  available:()=>localPreview&&!onlineOwner&&!v2Gameplay&&!legacyFailure&&!resetting&&scope===owner&&activeEpoch===epoch&&store.getItem('hanzi-active-player')===marker&&!generationChanged()&&typeof navigator.locks?.request==='function',
  lock:fn=>navigator.locks.request('hem-hanzi-legacy-receipt',{mode:'exclusive'},fn)
 });
}

async function commitLocalRecallDraft(host,draft){
 if(recallCommitInFlight||!localPreview||onlineOwner||v2Gameplay||!legacyViewCurrent()||legacyFailure||resetting||generationChanged())return {status:'conflict',reason:'preview-stale'};
 recallCommitInFlight=true;
 try{
  return await host.commit(draft);
 }catch(error){
  // Do not resume gameplay from potentially half-written data. Boot will
  // recover the receipt, or fence a conflict before loading any game object.
  return {status:'recover-required'};
 }
 // The caller reloads on every outcome after entering the transaction.
}
// Phase 4.6e: separate account gate; no production activation.
const accountRecallKey='recall-account-pending-v1';
function accountRecallMetadata(owner,action,value){
 return metadataAt(action,'hanzi-user:'+owner+':'+accountRecallKey,value);
}
function accountRecallIdentityCurrent(id){
 return !localPreview&&!v2Gameplay&&!legacyFailure&&!upgradeBlocked&&!resetting&&scope===id.owner&&onlineOwner===id.owner&&activeEpoch===id.epoch&&activeLegacyScope()&&!generationChanged();
}
async function accountRecallAdapter(id){
 const {createAccountRecallCommit}=await import('./recall-account.js?v=recall-conflict-1');
 return createAccountRecallCommit({
  keys:saveKeys,readCloud,readPreflight:readRecallPreflight,
  post:(record,retry,cloud)=>sendProgressWrite(progressWriteRequest(cloud,{owner:id.owner,epoch:id.epoch,device,revision:record.revision,mutation:record.mutation,data:record.data}),retry?35000:15000),
  readRecord:async()=>await accountRecallMetadata(id.owner,'get')??null,
  writeRecord:record=>accountRecallMetadata(id.owner,'put',record),
  clearRecord:()=>accountRecallMetadata(id.owner,'delete'),
  current:accountRecallIdentityCurrent,mutationId:()=>crypto.randomUUID(),
  validate:validateTransferData,readSnapshot:()=>Object.fromEntries(saveKeys.map(k=>[k,store.getItem(scoped(k))]))
 });
}
// Ordinary sync holds its receipt lock across potentially slow HTTP retries.
// Checkpoints are single synchronous local CAS writes. Serialize them with
// the account commit, not with unrelated network reads/writes.
function withAccountCheckpointLock(action){
 return withBoundedReceiptLock('hem-hanzi-recall-checkpoint',action,5000);
}
function accountRecallCheckpoint(id){
 return createLocalRecallCheckpoint({store,scopeKey:k=>'hanzi-user:'+id.owner+':'+k,identity:()=>id,
  available:()=>accountRecallIdentityCurrent(id)&&!recallCommitInFlight&&legacyViewCurrent()&&typeof navigator.locks?.request==='function',
  lock:withAccountCheckpointLock,checkCurrent:legacyIDB?checkLegacyIDBCurrent:null,settle:legacyIDB?settleLegacyIDB:null});
}
// The cloud-first path needs a fully synced copy. When sync is slow or blocked,
// install the graded result locally in one guarded write and let ordinary sync
// deliver it; the checkpoint is removed in the same write, so it cannot grade twice.
async function commitRecallLocally(id,draft){
 try{return await withAccountCheckpointLock(async()=>{
  const checkpointKey=scoped('recall-checkpoint-v1:'+(draft.checkpointKind||'due'));
  // A pending account mutation may already have been accepted remotely.
  // Never speculatively install a second local grade over it, even on a
  // tab whose ordinary sync is still waiting for the receipt lock.
  if(legacyIDB&&!await checkLegacyIDBCurrent())return {status:'conflict',reason:'stale-local'};
  if(!accountRecallIdentityCurrent(id)||legacyFailure||!legacyViewCurrent())return {status:'conflict',reason:'checkpoint-changed'};
  if(await accountRecallMetadata(id.owner,'get'))return {status:'conflict',reason:'pending-or-identity'};
  if(await readMetadata(incomingInstallKey,null))return {status:'retry',reason:'incoming-install'};
  if(await readMetadata('pending',null)||running)return {status:'retry',reason:'sync-pending'};
  if(!accountRecallIdentityCurrent(id)||legacyFailure||!legacyViewCurrent()||typeof draft.checkpointRaw!=='string'||store.getItem(checkpointKey)!==draft.checkpointRaw)return {status:'conflict',reason:'checkpoint-changed'};
  if(saveKeys.some(k=>store.getItem(scoped(k))!==draft.before[k]))return {status:'conflict',reason:'stale-local'};
  if(saveKeys.some(k=>k!=='hanzi-garden-v1'&&k!=='hanzi-match-navigation-v1'&&draft.before[k]!==draft.after[k]))return {status:'conflict',reason:'unexpected-partition'};
  const writes=new Map(saveKeys.map(k=>[scoped(k),draft.after[k]]));writes.set(checkpointKey,null);
  const expected=new Map(saveKeys.map(k=>[scoped(k),draft.before[k]]));expected.set(checkpointKey,draft.checkpointRaw);
  try{commitLegacyWrites(writes,false,expected,true);if(legacyIDB)await settleLegacyIDB();}catch{return {status:'recover-required'};}
  status('Đã lưu trên máy · Chờ đồng bộ');
  return {status:'applied',local:true};
 });}catch(error){
  if(error?.lockWait)return {status:'retry',reason:'lock-busy'};
  // No local commit is known to have completed if the metadata access threw;
  // keep the checkpoint and require normal recovery for ambiguous failures.
  return {status:'uncertain'};
 }
}
function adoptLocalRecallResult(after,apply){
 if(legacyFailure||upgradeBlocked||resetting||!activeLegacyScope()||generationChanged()||
    saveKeys.some(k=>store.getItem(scoped(k))!==after[k]))return false;
 // Update the live state only after the durable exact-snapshot check.
 apply();
 captureLegacyView();
 recallCommitInFlight=false;
 schedule();
 return true;
}
function accountRecallHost(id){
 return {
  readSnapshot:()=>Object.fromEntries(saveKeys.map(k=>[k,store.getItem(scoped(k))])),
  async commit(draft){
   if(!SMART_REVIEW_ACCOUNT_ENABLED||!accountRecallIdentityCurrent(id)||!appReady||signingOut||recallCommitInFlight||!legacyViewCurrent()||typeof navigator.locks?.request!=='function')return {status:'conflict',reason:'account-unavailable'};
   // A concurrent GET may already have found a newer cloud revision.
   // Keep the finished checkpoint until that sync settles; never grade
   // blindly over an unresolved incoming or outgoing mutation.
   if(!draft||typeof draft.checkpointRaw!=='string'||!['due','cumulative'].includes(draft.checkpointKind||'due'))return {status:'conflict',reason:'checkpoint-changed'};
   if(legacyIDB&&!await checkLegacyIDBCurrent())return {status:'conflict',reason:'stale-local'};
   if(syncWriteBlocked==='SYNC-RECALL-CONFLICT')return {status:'retry',reason:'unresolved-recall-conflict'};
   if(running)return {status:'retry',reason:'sync-running'};
   // A known-offline result is committed against the exact local checkpoint,
   // without a doomed HTTP preflight or a new cloud mutation journal.
   if(offlineMode||networkOffline()){
    if(!offlineAdmissionCurrent())return {status:'retry',reason:'offline-unverified'};
    return commitRecallLocally(id,draft);
   }
   recallCommitInFlight=true;clearTimeout(timer);
   try{const result=await withLegacyReceiptLock(async()=>{return withAccountCheckpointLock(async()=>{
    if(!['due','cumulative'].includes(draft.checkpointKind||'due')||typeof draft.checkpointRaw!=='string'||!accountRecallIdentityCurrent(id)||!legacyViewCurrent()||store.getItem(scoped('recall-checkpoint-v1:'+(draft.checkpointKind||'due')))!==draft.checkpointRaw)return {status:'conflict',reason:'checkpoint-changed'};
    if(await readMetadata(incomingInstallKey,null))return {status:'retry',reason:'incoming-install'};
    if(await readMetadata('pending',null))return {status:'retry',reason:'sync-pending'};
    const baseline=await readMetadata('baseline',{});
    if(!accountRecallIdentityCurrent(id)||!legacyViewCurrent())return {status:'conflict',reason:'account-unavailable'};
    const adapter=await accountRecallAdapter(id);
    if(legacyIDB&&!await checkLegacyIDBCurrent())return {status:'conflict',reason:'stale-local'};
    const result=await adapter.begin(id,draft);
    if(result.reason==='stale-base'){
     // Unsynced local admission/preferences alone are harmless. A verified
     // different cloud baseline is not: install/merge it through normal boot
     // before staging any grade, keeping the original screening checkpoint.
     return sameMergeValue(result.cloud?.data,baseline)?{status:'retry',reason:'local-not-synced'}:{status:'refresh-required',reason:'remote-progress-changed'};
    }
    // If the server confirmed precisely this staged snapshot, finish the
    // existing journal/install protocol here instead of starting the whole
    // application again. Other remote changes still require normal recovery.
    if(result.status==='applied'&&accountRecallIdentityCurrent(id)&&legacyViewCurrent()&&
       saveKeys.every(k=>store.getItem(scoped(k))===draft.before[k])&&
       sameSave(rawIncomingSnapshot(result.cloud.data),saveKeys.map(k=>draft.after[k]))){
      const checkpointKey=scoped('recall-checkpoint-v1:'+(draft.checkpointKind||'due'));
      try{
        if(store.getItem(checkpointKey)===draft.checkpointRaw&&
           await installIncomingWithRecovery(result.cloud.data,result.cloud.data,id.owner,id.epoch,true)&&
           await adapter.acknowledge(result.record,id)&&store.getItem(checkpointKey)===draft.checkpointRaw){
          store.removeItem(checkpointKey);
          if(legacyIDB)await settleLegacyIDB();
          if(store.getItem(checkpointKey)===null)return {status:'applied',local:true,confirmed:true};
        }
      }catch(error){legacyFence(error);return {status:'uncertain'};}
    }
    return result;
   });},5000);
   if(result.status==='retry'&&['local-not-synced','preflight-network'].includes(result.reason)){
    recallCommitInFlight=false;
    return commitRecallLocally(id,draft);
   }
   if(result.status==='refresh-required'){recallCommitInFlight=false;return result;}
   if(result.status==='retry'){
    recallCommitInFlight=false;
    // A previously scheduled admission write may not have run yet.
    // Let ordinary sync finish, without replacing the screening mid-turn.
    if(result.reason==='sync-pending'&&syncWriteBlocked&&!running)sync().catch(syncError);else schedule();
   }
   return result;
   }catch(error){
    if(error?.lockWait){
     recallCommitInFlight=false;schedule();
     return {status:'retry',reason:'lock-busy'};
    }
    return {status:'uncertain'};
   }
   // Reload before releasing the document fence. No local grade is installed
   // here: normal authenticated boot reconciles the confirmed cloud record.
  }
 };
}

async function sync(start=false,probeOffline=false){
  if(shellUpdateInProgress||legacyInstallInProgress||legacyReloadPending||localPreview||legacyFailure||recallCommitInFlight)return;
  if(!start&&!v2Gameplay&&networkOffline()&&!probeOffline){
    if(offlineAdmissionCurrent()){offlineMode=true;offlineStatus();}
    return;
  }
  if(v2Gameplay){
    if(resetting)return;
    if(running){queued=true;return;}
    running=true;
    try{
      const result=await v2Gameplay.syncCloud({safeToRefresh:()=>appReady&&canRefresh()});
      const state=v2Gameplay.state();
      if(result.status==='pending')queued=true;
      if(result.status==='refresh-required'&&canRefresh()&&!state.pending&&!state.error){location.reload();return}
      if(!state.pending&&!state.error){
        if(result.status==='synced')status(standaloneHosting?'Đã đồng bộ với tài khoản Google':'Đã đồng bộ với tài khoản ChatGPT');
        else if(result.status==='local-only')status('Đã lưu trên thiết bị này');
        else {status('Đã lưu trên máy · Chờ đồng bộ');document.querySelector('#sync-now').hidden=false;}
      }
    }finally{running=false;if(queued){queued=false;schedule();}}
    return;
  }
  if(resetting)return;
  if(running){queued=true;return}
  if(!syncLegacyViewCurrent(start))return;
  clearTimeout(recoveryTimer);recoveryTimer=null;
  clearTimeout(timer);timer=null;firstQueuedAt=null;
  running=true;
  try{
    // A GET may complete after another tab changes the account or reset.
    const initialScope=scope,initialMarker=store.getItem('hanzi-active-player'),initialEpoch=store.getItem(scoped('reset-epoch'));
    return await withLegacyReceiptLock(async () => {
    // Waiting for another document's receipt transaction also yields. Recheck
    // the owner, generation and loaded view before issuing any request.
    if(resetting||legacyFailure)return;
    if(scope!==initialScope||store.getItem('hanzi-active-player')!==initialMarker||store.getItem(scoped('reset-epoch'))!==initialEpoch){requestLegacyReload('legacy-identity-changed',start);return}
    if(!start&&(!activeLegacyScope()||generationChanged())){requestLegacyReload('legacy-identity-changed',start);return}
    if(legacyIDB&&!await checkLegacyIDBCurrent())return;
    if(!syncLegacyViewCurrent(start))return;
    const admittedLive=!start&&offlineAdmissionCurrent();
    // Live verified accounts retry in the background rather than holding the
    // receipt lock through a second long GET while a learner is answering.
    let cloud=await readCloud(start&&offlineAdmissionCurrent(),admittedLive);
    providerResourceLimited=false;
    if(legacyFailure)return;
    if(scope!==initialScope||store.getItem('hanzi-active-player')!==initialMarker||store.getItem(scoped('reset-epoch'))!==initialEpoch){requestLegacyReload('legacy-identity-changed',start);return}
    if(legacyIDB&&!await checkLegacyIDBCurrent())return;
    if(!syncLegacyViewCurrent(start))return;
    if(cloud?.preview===true&&standaloneHosting){
      if(!start){requestLegacyReload('legacy-identity-changed',start);return;}
      localPreview=true;onlineOwner=null;
      activeEpoch=store.getItem(scoped('reset-epoch'))||'';
      status('Chơi thử · Chỉ lưu trên thiết bị này');
      return;
    }
    if(start&&!standaloneHosting)migrateLegacyGuest();
    const owner=cloud?.owner || 'guest';
    if(!start && owner!==scope){revokeOfflineAdmission();requestLegacyReload('legacy-identity-changed',start);return}
    if(owner!==scope)revokeOfflineAdmission();
    offlineMode=false;
    scope=owner;
    if(store.getItem('hanzi-active-player')!==scope)store.setItem('hanzi-active-player',scope);
    activeEpoch=store.getItem(scoped('reset-epoch'))||'';
    document.querySelector('#signin-save').hidden=!!cloud;
    if(!cloud){onlineOwner=null;status('Đã lưu trên thiết bị này · Đăng nhập để đồng bộ');return}
    onlineOwner=owner;
    if(start&&standaloneHosting){
      try{await activateLegacyIDB(owner);}catch(error){legacyFence(error);throw error;}
    }
    // Standalone migration never automatically claims guest progress.
    if(!standaloneHosting){
      const guest={};
      for(const key of saveKeys){
        const raw=store.getItem('hanzi-user:guest:'+key);
        if(raw)guest[key]=JSON.parse(raw);
      }
      if(Object.keys(guest).length){
        install(mergeSave({},guest,snapshot()));
        for(const key of saveKeys)store.removeItem('hanzi-user:guest:'+key);
      }
    }
    let retriedUnavailableWrite=false;
    for(let attempt=0;attempt<4;attempt++){
      if(legacyFailure)return;
      if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
      if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
      const epoch=cloud.receipts?.reset || '';
      if(epoch !== (store.getItem(scoped('reset-epoch')) || '')){
        if(!start&&!canRefresh()){legacyFence(Error('legacy-reset-changed'));return;}
        if(!start)legacyInstallInProgress=true;
        try{
        if(legacyIDB)revokeOfflineAdmission();
        install(cloud.data,!start&&legacyObserved?new Map(legacyObserved):null);
        if(legacyIDB)await settleLegacyIDB();
        await clearMetadata('pending');
        if(legacyFailure)return;
        if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
        await writeMetadata('baseline',cloud.data);
        if(legacyFailure)return;
        if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
        await clearMetadata(incomingInstallKey);
        if(legacyFailure)return;
        if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
        store.setItem(scoped('reset-epoch'),epoch);
        }catch(error){legacyFence(error);throw error;}
        if(!start){requestLegacyReload('legacy-reset-changed',start);return}
      }
      activeEpoch=epoch;
      try{if(!await recoverIncomingInstall(owner,epoch))return;}
      catch(error){legacyFence(error);throw error;}
      if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
      // Account recall is cloud-first. Resolve its exact CAS before ordinary
      // counter merging, even when the source activation gate is closed.
      let recallRecovery=null,recallAdapter=null;
      const recallId={owner,epoch};
      const accountRecord=await accountRecallMetadata(owner,'get');
      if(!incomingIdentityCurrent(owner,epoch)||!syncLegacyViewCurrent(start))return;
      if(accountRecord){
        // A live document must not continue from stale objects while recovery
        // runs; only the boot path may install a confirmed recall transaction.
        if(!start){requestLegacyReload('legacy-recovery-required',start);return;}
        if(accountRecord.identity?.owner===owner&&accountRecord.identity.epoch!==epoch){
          // Confirmed remote reset supersedes the older screening transaction.
          await accountRecallMetadata(owner,'delete');
          if(!incomingIdentityCurrent(owner,epoch))return;
        }else{
          if(typeof navigator.locks?.request!=='function'){legacyFence(Error('recall-account-recovery'));return;}
          recallAdapter=await accountRecallAdapter(recallId);
          recallRecovery=await recallAdapter.recover(recallId,cloud);
          if(!incomingIdentityCurrent(owner,epoch)||!syncLegacyViewCurrent(start))return;
          if(recallRecovery.status==='applied'){
            cloud=recallRecovery.cloud;
          }else if(recallRecovery.status==='rejected'||recallRecovery.reason==='revision-changed'&&recallRecovery.record){
            cloud=recallRecovery.cloud;
            if(!await recallAdapter.acknowledge(recallRecovery.record,recallId)){legacyFence(Error('recall-account-recovery'));return;}
            recallRecovery=null;
          }else{legacyFence(Object.assign(Error('recall-account-recovery'),{detail:recallRecovery.reason||recallRecovery.status}));return;}
        }
      }
      const currentLocal=snapshot();
      const base=await readMetadata('baseline',{});
      const pending=await readMetadata('pending',null);
      if(legacyFailure)return;
      if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
      if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
      if(pending && cloud.receipts?.[device]===pending.id){
        await writeMetadata('baseline',pending.local);
        if(legacyFailure)return;
        if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
        if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
        await clearMetadata('pending');continue;
      }
      // If an earlier request became uncertain and the server is still at
      // its exact revision/epoch, replay its original snapshot and mutation ID.
      // Later local edits remain separate and will be merged after acknowledgement.
      const replay=!!(pending?.id&&pending.local&&pending.revision===cloud.revision&&pending.epoch===epoch);
      const local=replay?pending.local:currentLocal;
      let merged;
      try{merged=mergeSave(base,local,cloud.data);}
      catch(error){
        // Two already committed incompatible receipts cannot be safely
        // reconciled by guessing which grade to erase. Keep both saves.
        // Authenticated boot may open the valid local copy for export,
        // but never when a journal/uncertain mutation still needs recovery.
        if(error?.message==='recall-merge-conflict'&&standaloneHosting&&scope===owner&&owner!=='guest'&&onlineOwner===owner&&
           activeLegacyScope()&&!generationChanged()&&!legacyFailure&&!upgradeBlocked&&!accountRecord&&!pending&&sameSave(snapshot(),currentLocal)){
          let safe=false;try{validateTransferData(currentLocal);safe=true;}catch{}
          if(safe){
            syncWriteBlocked='SYNC-RECALL-CONFLICT';clearTimeout(timer);queued=false;
            status('Đã lưu trên máy · Chờ đồng bộ');
            return {owner,synced:false,conflict:true};
          }
        }
        throw error;
      }
      // Warm, authenticated boot: there is no incoming state to install and
      // no uncertain mutation to recover. Uploading an entire growing save
      // must not be a prerequisite for opening the game.
      if(start&&standaloneHosting&&scope===owner&&initialScope===owner&&initialMarker===owner&&
         !pending&&!accountRecord&&!upgradeBlocked&&!legacyFailure&&sameSave(base,cloud.data)&&
         sameSave(merged,currentLocal)&&!sameSave(merged,cloud.data)&&sameSave(snapshot(),currentLocal)){
        let safe=false;
        try{validateTransferData(currentLocal);safe=true;}catch{}
        if(safe){
          queued=true;
          status('Đã lưu trên máy · Chờ đồng bộ');
          return {owner,synced:false,backgroundWrite:true};
        }
      }
      if(!sameSave(merged,cloud.data)){
        const id=replay?pending.id:crypto.randomUUID();
        if(!replay)await writeMetadata('pending',{id,local,revision:cloud.revision,epoch});
        if(legacyFailure)return;
        if(generationChanged()||!activeLegacyScope()){requestLegacyReload('legacy-identity-changed',start);return;}
        if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
        const request=progressWriteRequest(cloud,{owner,device,epoch,revision:cloud.revision,mutation:id,data:merged});
        let r,transportError;
        try{r=await sendProgressWrite(request)}catch(error){
          if(!transientSyncTransport(error))throw error;
          transportError=taggedSyncTransport(error,'write');
        }
        if(legacyFailure)return;
        if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
        if((transportError||transientSyncResponse(r))&&admittedLive){
          // Keep the pending mutation. Next sync reads the receipt before
          // replaying exactly the same mutation/data; never repeat blindly.
          throw transportError||syncResponseError('write',r);
        }
        if((transportError||transientSyncResponse(r))&&!retriedUnavailableWrite&&attempt<3){
          // A lost HTTP response or timeout may follow a committed write.
          // Confirm the receipt/owner/epoch before any repeat; if unchanged,
          // the exact same mutation and data can be resent once.
          retriedUnavailableWrite=true;
          await waitSyncRetry();
          const checked=await readCloud();
          if(checked?.owner!==owner||(checked.receipts?.reset||'')!==epoch)throw transportError||syncResponseError('write',r);
          if(legacyFailure)return;
          if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
          if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
          if(checked.receipts?.[device]===id||checked.revision!==cloud.revision){cloud=checked;continue;}
          if(!sameSave(checked.data,cloud.data))throw Error('sync-revision-inconsistent');
          // At startup a verified-unsent write is kept locally and retried in the background;
          // a second long upload would hold the loading screen for up to 50 s on a slow PWA network.
          if(!(start&&standaloneHosting&&transportError)){
           try{r=await sendProgressWrite(request,35000);transportError=null;}catch(error){
            if(!transientSyncTransport(error))throw error;
            transportError=taggedSyncTransport(error,'write');
           }
          }
          if(legacyFailure)return;
          if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
        }
        // Only a verified standalone boot with no incoming changes can
        // continue locally. Keep the original pending mutation for sync-now.
        if(transportError&&start&&standaloneHosting&&retriedUnavailableWrite&&!accountRecord&&
           !upgradeBlocked&&scope!=='guest'&&scope===owner&&onlineOwner===owner&&
           activeLegacyScope()&&!generationChanged()&&!legacyFailure&&
           sameSave(merged,local)&&sameSave(snapshot(),local)){
          let safe=false;
          try{validateTransferData(local);safe=true;}catch{}
          if(safe){
            syncWriteBlocked=transportError.name==='AbortError'?'WRITE-TIMEOUT':'WRITE-NETWORK';
            clearTimeout(timer);queued=false;
            status('Đã lưu trên máy · Chờ đồng bộ');
            return {owner,synced:false,localRecovery:true};
          }
        }
        if(transportError)throw transportError;
        if(r.status===409){cloud=await readCloud();if(cloud?.owner!==owner)throw Error('identity');continue}
        if(standaloneHosting&&r.status===413&&r.writePath){
          syncWriteBlocked='WRITE-413-'+r.writePath;clearTimeout(timer);queued=false;
        }
        if(standaloneHosting&&r.status===400){
          const error=syncResponseError('write',r);
          syncWriteBlocked='WRITE-400'+(safeWriteReason(error.progressReason)?'-'+safeWriteReason(error.progressReason):'');
          clearTimeout(timer);queued=false;
          // A rejected write must never acknowledge a receipt or install a
          // merge as if the server had saved it. Only use an already-present,
          // validated local snapshot for the verified owner and reset epoch.
          if(start&&scope!=='guest'&&scope===owner&&onlineOwner===owner&&activeLegacyScope()&&!generationChanged()&&
             !legacyFailure&&!upgradeBlocked&&sameSave(snapshot(),local)&&
             saveKeys.every(k=>!Object.hasOwn(cloud.data,k)||Object.hasOwn(local,k))){
            let safe=false;
            try{validateTransferData(local);safe=true;}catch{}
            if(safe){
              status('Đã lưu trên máy · Chờ đồng bộ');
              return {owner,synced:false,localRecovery:true};
            }
          }
          throw error;
        }
        if(!r.ok)throw syncResponseError('write',r);
        if(!accountRecord&&!recallRecovery)rememberRemoteWrite(cloud,merged,id,r);
        else verifiedRemoteCache=null;
      }
      // The server has acknowledged this local snapshot. Persist its
      // baseline before deleting the receipt: a later failed local install
      // must not replay already accepted counters on the next sync.
      if(legacyFailure)return;
      if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
      // If an external tab changed the loaded view after POST, retain the
      // pending receipt for recovery rather than installing a stale merge.
      if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
      await writeMetadata('baseline',local);
      if(legacyFailure)return;
      if(!activeLegacyScope()||generationChanged()){requestLegacyReload('legacy-identity-changed',start);return}
      if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
      // IndexedDB cleanup yields to gameplay. Read the latest local save
      // only after that await, immediately before the synchronous install.
      await clearMetadata('pending');
      if(legacyFailure)return;
      if(generationChanged() || (store.getItem('hanzi-active-player')||'guest')!==scope){requestLegacyReload('legacy-identity-changed',start);return;}
      if(legacyIDB&&!await checkLegacyIDBCurrent())return;
      if(!syncLegacyViewCurrent(start))return;
      const latest=snapshot();
      const received=mergeSave(local,latest,merged);
      const hasIncoming=!sameSave(received,latest);
      if(start || (hasIncoming && appReady && canRefresh())){
        try{
          if(!await installIncomingWithRecovery(received,merged,owner,epoch,start))return;
          if(recallRecovery?.status==='applied'&&!await recallAdapter.acknowledge(recallRecovery.record,recallId)){legacyFence(Error('recall-account-recovery'));return;}
        }catch(error){legacyFence(error);throw error;}
        if(!start){requestLegacyReload('legacy-recovery-required',start);return}
      }
      if(legacyFailure)return;
      if(!sameSave(latest,local))queued=true;
      recoveryDelay=3000;syncWriteBlocked='';transportPending=false;
      serverReachableWhileOffline=browserOffline();
      reportSyncDiagnostic();
      rememberOfflineAdmission();
      status(hasIncoming && !start ? 'Đã gửi tiến độ · Dữ liệu mới sẽ cập nhật khi thoát bàn chơi' : standaloneHosting?'Đã đồng bộ với tài khoản Google':'Đã đồng bộ với tài khoản ChatGPT');
      return {owner,synced:true};
    }
    throw Error('busy');
    },10000);
  }finally{running=false;if(queued){queued=false;schedule()}}
}
// Portable progress is deliberately separate from owner-bound recovery,
// receipts, device IDs, reset epochs, authentication and storage V2.
const TRANSFER_LIMIT=12_000_000;
const transferObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const transferInt=v=>Number.isSafeInteger(v)&&v>=0;
function transferAssert(ok,reason='SCHEMA'){if(!ok)throw Error('invalid-transfer:'+reason)}
function validateTransferData(data,subtree=null){
  if(!subtree)transferAssert(transferObject(data)&&Object.keys(data).length>0&&Object.keys(data).every(k=>saveKeys.includes(k)&&transferObject(data[k])),'PARTITIONS');
  // Saved cards and snapshots are rendered by the legacy HTML renderer.
  // Reject markup, attribute delimiters, dangerous keys and executable URLs
  // rather than importing arbitrary untrusted HTML or prototype properties.
  // JSON-encoded identities are generated by srsObservationId and
  // srsAnswerKey. Permit them only in their internal maps and only when
  // the decoded identity is canonical and matches its typed payload.
  const skills=['face','meaning','assembly','composition'];
  function safeIdentityPart(v){
    return typeof v==='string'&&v.length>0&&!/[<>"\u0000-\u001f]/.test(v)&&!/(?:javascript|vbscript|data)\s*:/i.test(v)&&!['__proto__','prototype','constructor'].includes(v);
  }
  function encodedIdentity(key,entry,path){
    if(!key.startsWith('['))return false;
    const memory=path.slice(-3);
    const cardScope=path[0]===saveKeys[0]&&path.length===5;
    const boardScope=path[0]===saveKeys[3]&&path[1]==='sessions'&&path.length>=7;
    if((cardScope||boardScope)&&memory[0]==='memorySrs'&&[...skills,'reading','context'].includes(memory[1])&&memory[2]==='observations'){
      return Array.isArray(entry)&&entry.length===4&&transferInt(entry[0])&&safeIdentityPart(entry[1])&&entry[1].length<=96&&[1,3].includes(entry[2])&&safeIdentityPart(entry[3])&&entry[3].length<=16&&key===JSON.stringify(entry);
    }
    if(path.length===4&&path[0]===saveKeys[3]&&path[1]==='sessions'&&['skillAnswers','skillFailures','skillAnsweredAt'].includes(path[3])){
      let parts;try{parts=JSON.parse(key)}catch{return false}
      return Array.isArray(parts)&&parts.length===2&&safeIdentityPart(parts[0])&&skills.includes(parts[1])&&key===JSON.stringify(parts)&&
        (path[3]==='skillAnswers'?['remembered','forgotten'].includes(entry):path[3]==='skillFailures'?entry===true:transferInt(entry));
    }
    return false;
  }
  // Keep the evidence contract in sync with public/recall-evidence.js.
  const modes=['meaning-to-glyph','glyph-to-meaning','glyph-to-reading','structure'];
  const str=x=>typeof x==='string'&&x.length>0&&x.length<=8192;
  const time=x=>Number.isFinite(x)&&x>=0;
  const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const keys=(x,allowed)=>plain(x)&&Object.keys(x).every(k=>allowed.includes(k));
  const canonical=x=>Array.isArray(x)?x.map(canonical):plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
  const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
  function validateRecallEvidence(e){
   if(!keys(e,['id','version','sessionId','questionId','cardId','context','modality','outcome','support','selfRating','objectiveUnaidedRecall','points','qualified','repairRequired','evidenceVersion','source','attempt','preRevealSelfReport','evidenceKind','optionsShown','hintUsed','answerRevealed','question','selected','startedAt','answeredAt','ratedAt','deadline','revision']))return false;
   if(e.version!==1||e.evidenceVersion!==1||e.source!=='recall-screen'||e.attempt!==1||![e.sessionId,e.questionId,e.cardId].every(str)||e.id!==JSON.stringify([e.sessionId,e.questionId,e.cardId])||!['due','cumulative'].includes(e.context)||!modes.includes(e.modality)||!['correct','incorrect','skipped'].includes(e.outcome)||e.objectiveUnaidedRecall!==null||e.preRevealSelfReport!==null||e.answerRevealed!==true)return false;
   if(![e.selfRating,e.qualified,e.repairRequired,e.optionsShown,e.hintUsed].every(v=>typeof v==='boolean')||e.hintUsed&&!e.optionsShown||e.outcome!=='skipped'&&!e.optionsShown)return false;
   const kind=e.outcome==='skipped'?'skipped':e.outcome==='incorrect'?'incorrect':e.hintUsed?'assisted-recognition':'recognition-with-choices';
   const points=(e.outcome==='correct'?2:0)+(e.selfRating?1:0);
   if(e.evidenceKind!==kind||e.support!==(e.hintUsed?'hint':e.optionsShown?'choices':'none')||e.points!==points||e.qualified!==(points===3&&!e.hintUsed&&!e.repairRequired))return false;
   const q=e.question;
   if(!keys(q,['version','prompt','options','ordered','selectionCount','hasHint'])||q.version!==1||!str(q.prompt)||typeof q.ordered!=='boolean'||typeof q.hasHint!=='boolean'||(e.hintUsed&&!q.hasHint)||!Number.isInteger(q.selectionCount)||q.selectionCount<1||q.selectionCount>4||q.ordered!==(q.selectionCount>1)||q.ordered&&e.modality!=='meaning-to-glyph'||!Array.isArray(q.options)||q.options.length<q.selectionCount+3||q.options.length>12)return false;
   if(q.options.some(o=>!keys(o,['id','label'])||!str(o.id)||!str(o.label))||new Set(q.options.map(o=>o.id)).size!==q.options.length)return false;
   if(!Array.isArray(e.selected)||new Set(e.selected).size!==e.selected.length||e.selected.some(id=>!q.options.some(o=>o.id===id))||e.selected.length!==(e.outcome==='skipped'?0:q.selectionCount))return false;
   if(!time(e.startedAt)||!(e.answeredAt===null||time(e.answeredAt)&&e.answeredAt>=e.startedAt)||!(e.ratedAt===null||time(e.ratedAt)&&e.answeredAt!==null&&e.ratedAt>=e.answeredAt))return false;
   if(e.context==='due')return time(e.deadline)&&e.deadline<=e.startedAt&&str(e.revision);
   return !Object.hasOwn(e,'deadline')&&!Object.hasOwn(e,'revision')&&!e.repairRequired;
  }
  

  function recallReceiptString(value,path){
    if(path.length!==7||path[0]!==saveKeys[3]||path[1]!=='sessions'||path[3]!=='screenReceipt'||path[4]!=='observations'||!Number.isInteger(path[5])||!['id','revision'].includes(path[6]))return false;
    let parsed;try{parsed=JSON.parse(value)}catch{return false}
    if(JSON.stringify(parsed)!==value||!Array.isArray(parsed))return false;
    if(path[6]==='id')return parsed.length===3&&parsed.every(safeIdentityPart); // bound to receipt/session below
    // gradeRevision is a fixed 12-element tuple, not arbitrary encoded data.
    if(parsed.length!==12)return false;
    if(parsed.slice(0,11).some(v=>v!==null&&typeof v!=='boolean'&&!(typeof v==='number'&&Number.isFinite(v))&&!safeIdentityPart(v)))return false;
    const upgrades=parsed[11];
    return upgrades===null||Array.isArray(upgrades)&&upgrades.every(u=>transferInt(u)||transferObject(u)&&Object.keys(u).length===2&&transferInt(u.tier)&&u.tier>=1&&u.tier<=3&&transferInt(u.at));
  }
  function validRecallReceipt(s,id){
    const r=s.screenReceipt;
    if(r?.kind==='cumulative'){
      if(!transferObject(r)||Object.keys(r).length!==8||r.version!==1||r.sessionId!==id||s.context.type!=='challenge'||!s.groupedCurriculum||!safeIdentityPart(r.attemptId)||typeof r.replaced!=='boolean')return false;
      const ids=s.context.ids,p=r.position;
      if(!Array.isArray(ids)||ids.length!==3||!ids.every(transferInt)||ids[0]<1||(ids[0]-1)%3!==0||ids[1]!==ids[0]+1||ids[2]!==ids[1]+1||id!=='challenge-'+ids.join('-')+'-all')return false;
      if(!transferObject(p)||Object.keys(p).length!==2||!transferInt(p.index)||!transferInt(p.page)||p.page%2)return false;
      if(!Array.isArray(r.cardIds)||!r.cardIds.length||r.cardIds.length>12||!r.cardIds.every(safeIdentityPart)||new Set(r.cardIds).size!==r.cardIds.length)return false;
      if(!Array.isArray(r.observations)||r.observations.length!==r.cardIds.length||r.observations.some((e,i)=>!validateRecallEvidence(e)||e.context!=='cumulative'||e.sessionId!==r.attemptId||e.cardId!==r.cardIds[i]||e.modality!=='meaning-to-glyph'||e.questionId!=='q-'+i||e.question.ordered))return false;
      if(r.replaced!==r.observations.every(e=>e.qualified))return false;
      const marks=Object.entries(s.boards).filter(([,b])=>b?.recallSubstituted);
      if(!marks.length)return true; // replayed challenge keeps historic evidence without exemption
      const a=s.activities[p.index];
      return r.replaced&&marks.length===1&&marks[0][0]===p.index+':'+p.page&&Object.keys(marks[0][1]).length===2&&marks[0][1].complete===true&&marks[0][1].recallSubstituted===true&&a?.key==='characters'&&Array.isArray(a.pool)&&r.cardIds.every(id=>a.pool.some(c=>(c.senseId||c.h)===id&&!c.radical&&!c.componentOnly&&[...c.h].length===1));
    }
    if(!transferObject(r)||Object.keys(r).length!==7||r.version!==1||r.sessionId!==id||s.context.type!=='review'||s.context.dueBatch!==true||s.context.started!==true)return false;
    const lists=['pass','remediation','deferred','applied'];
    if(lists.some(k=>!Array.isArray(r[k])||r[k].length>12||!r[k].every(safeIdentityPart)||new Set(r[k]).size!==r[k].length))return false;
    const targets=[...r.pass,...r.remediation,...r.deferred];
    if(!targets.length||targets.length>12||new Set(targets).size!==targets.length||r.applied.some(x=>!r.pass.includes(x)&&!r.remediation.includes(x))||r.pass.some(x=>!r.applied.includes(x)))return false;
    if(!Array.isArray(r.observations)||r.observations.length>12||new Set(r.observations.map(e=>e?.cardId)).size!==r.observations.length)return false;
    if(r.observations.some(e=>!validateRecallEvidence(e)||e.context!=='due'||e.sessionId!==id||e.qualified!==r.pass.includes(e.cardId)||!r.pass.includes(e.cardId)&&!r.remediation.includes(e.cardId)))return false;
    if([...r.pass,...r.applied].some(x=>!r.observations.some(e=>e.cardId===x)))return false;
    if(!Array.isArray(s.context.reviewIds)||s.context.reviewIds.some(x=>!(r.remediation.length?r.remediation:r.pass).includes(x)))return false;
    return true;
  }

  // Full validation remains mandatory, but avoid allocating a new path and
  // running the same regexes on each repeated card/snapshot field. Only safe
  // ordinary strings are memoized; path-bound identities are always checked.
  const path=[];
  const safeStrings=new Set();
  function safeString(value){
    if(safeStrings.has(value))return true;
    const safe=!/[<>"\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)&&!/(?:javascript|vbscript|data)\s*:/i.test(value);
    if(safe&&safeStrings.size<8192&&value.length<=256)safeStrings.add(value);
    return safe;
  }
  function walk(value,depth=0){
    transferAssert(depth<=64,'VALUE');
    if(typeof value==='string'){
      transferAssert(safeString(value)||recallReceiptString(value,path),'VALUE');
    }else if(typeof value==='number')transferAssert(Number.isFinite(value),'VALUE');
    else if(Array.isArray(value)){
      for(let index=0;index<value.length;index++){
        path.push(index+(subtree&&depth===subtree.path.length?(subtree.offset||0):0));walk(value[index],depth+1);path.pop();
      }
    }else if(transferObject(value)){
      for(const key of Object.keys(value)){
        transferAssert(key!=='__proto__'&&key!=='prototype'&&key!=='constructor','VALUE');
        const entry=value[key];
        transferAssert(safeString(key)||encodedIdentity(key,entry,path),'VALUE');
        path.push(key);walk(entry,depth+1);path.pop();
      }
    }else transferAssert(value===null||typeof value==='boolean','VALUE');
  }
  // Internal prepared-fragment validation preserves the original absolute
  // path/depth; the separately signed unit shell still uses full validation.
  if(subtree){path.push(...subtree.path);walk(data,path.length);return data;}
  walk(data);
  const [cards,progress,lesson,nav]=saveKeys.map(k=>data[k]);
  if(cards)for(const card of Object.values(cards)){
    transferAssert(transferObject(card)&&typeof card.h==='string'&&typeof card.p==='string'&&typeof card.m==='string','CARD');
    for(const key of ['seen','wrong','cleanRounds','tier'])if(key in card)transferAssert(transferInt(card[key]),'CARD');
    if('tier' in card)transferAssert(card.tier<=3,'CARD');
    if('upgradeTimes' in card)transferAssert(Array.isArray(card.upgradeTimes)&&card.upgradeTimes.every(entry=>
      transferInt(entry)||(transferObject(entry)&&Object.keys(entry).length===2&&
        transferInt(entry.tier)&&entry.tier>=1&&entry.tier<=3&&transferInt(entry.at))
    ),'CARD');
    if('memorySrs' in card)transferAssert(transferObject(card.memorySrs),'CARD');
  }
  if(progress&&'audioPreferences' in progress){
    const preferences=progress.audioPreferences;
    transferAssert(transferObject(preferences)&&Object.keys(preferences).every(k=>['musicEnabled','music','effects','speech'].includes(k)),'PREFERENCES');
    for(const [key,value] of Object.entries(preferences))transferAssert(key==='musicEnabled'?typeof value==='boolean':typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=1,'PREFERENCES');
  }
  if(progress&&'completed' in progress)transferAssert(transferObject(progress.completed),'PREFERENCES');
  if(lesson){
    if('done' in lesson)transferAssert(transferObject(lesson.done)&&Object.values(lesson.done).every(transferObject),'LESSON');
    if('selected' in lesson)transferAssert(Array.isArray(lesson.selected)&&lesson.selected.every(transferInt),'LESSON');
  }
  if(nav){
    transferAssert(nav.version===1&&transferObject(nav.coverage)&&transferObject(nav.sessions)&&transferInt(nav.unlocked)&&nav.unlocked>=1,'NAV');
    if(Object.hasOwn(nav,'supplementalTurn')){
      const t=nav.supplementalTurn;
      const identity=transferObject(t)&&t.version===1&&transferInt(t.startedAt)&&typeof t.id==='string'&&t.id.startsWith('extra-'+t.startedAt+'-')&&/^extra-\d+-[a-z0-9]{0,10}$/.test(t.id);
      transferAssert(identity,'SUPPLEMENTAL');
      if(t.closed===true)transferAssert(Object.keys(t).length===4,'SUPPLEMENTAL');
      else{
        transferAssert(Object.keys(t).length===6&&Array.isArray(t.targets)&&t.targets.length>=1&&t.targets.length<=6&&transferInt(t.index)&&t.index<=t.targets.length&&Array.isArray(t.results)&&t.results.length>=t.index&&t.results.length<=Math.min(t.index+1,t.targets.length)&&t.results.every(v=>['correct','incorrect','skipped','obsolete'].includes(v)),'SUPPLEMENTAL');
        transferAssert(t.targets.every(x=>transferObject(x)&&Object.keys(x).length===6&&safeIdentityPart(x.id)&&x.id.length<=128&&['reading','context'].includes(x.skill)&&transferInt(x.variant)&&Array.isArray(x.order)&&x.order.length>=2&&x.order.length<=12&&new Set(x.order).size===x.order.length&&x.order.every(n=>transferInt(n)&&n<x.order.length)&&[x.questionKey,x.basis].every(v=>typeof v==='string'&&/^[0-9a-f]{16}$/.test(v)))&&new Set(t.targets.map(x=>x.id)).size===t.targets.length,'SUPPLEMENTAL');
      }
    }
    for(const [id,s] of Object.entries(nav.sessions)){
      transferAssert(transferObject(s)&&s.id===id&&transferObject(s.context)&&Array.isArray(s.activities)&&transferObject(s.boards)&&Array.isArray(s.completed)&&transferInt(s.index)&&transferInt(s.page),'SESSION');
      if(Object.hasOwn(s,'skillAnsweredAt'))transferAssert(transferObject(s.skillAnsweredAt)&&transferObject(s.skillAnswers)&&Object.entries(s.skillAnsweredAt).every(([key,at])=>transferInt(at)&&Object.hasOwn(s.skillAnswers,key)),'SESSION');
      const hasReceipt=Object.hasOwn(s,'screenReceipt');
      if(hasReceipt)transferAssert(validRecallReceipt(s,id),'RECALL');
      const receiptOnly=s.activities.length===0&&s.screenReceipt&&s.screenReceipt.kind!=='cumulative'&&s.finished===true&&s.index===0&&s.page===0&&s.completed.length===0&&Object.keys(s.boards).length===0&&s.screenReceipt.remediation.length===0;
      transferAssert(receiptOnly||s.activities.length>0&&s.index<s.activities.length,'SESSION');
      for(const a of s.activities)transferAssert(transferObject(a)&&['radicals','assembly','characters','words','pairs'].includes(a.key)&&Array.isArray(a.pool),'ACTIVITY');
      for(const b of Object.values(s.boards)){
        transferAssert(transferObject(b),'BOARD');
        if(Object.hasOwn(b,'recallSubstituted')){transferAssert(b.recallSubstituted===true&&hasReceipt&&s.screenReceipt?.kind==='cumulative','RECALL');continue;}
        if(b.reviewSkipped&&!b.tiles)continue;
        if(transferObject(s.compacted)&&b.complete===true&&Object.keys(b).every(k=>k==='complete'||k==='reviewSkipped'))continue;
        for(const key of ['tiles','selected','roundHits','roundHinted','activeWords','assemblyWords','assemblyPieces','assemblySlots'])transferAssert(Array.isArray(b[key]),'BOARD');
      }
    }
  }
  return data;
}
function portableProgress(data){
  validateTransferData(data);
  const json=JSON.stringify({format:'hem-hanzi-progress',version:1,data});
  transferAssert(new Blob([json]).size<=TRANSFER_LIMIT);
  return json;
}
function parsePortableProgress(json){
  transferAssert(new Blob([json]).size<=TRANSFER_LIMIT);
  const archive=JSON.parse(json);
  transferAssert(transferObject(archive)&&archive.format==='hem-hanzi-progress'&&archive.version===1&&Object.keys(archive).length===3);
  return validateTransferData(archive.data);
}
// Accept only known fresh-account defaults. Unknown fields or any genuine
// progress fail closed, including unfinished boards and uncollected mistakes.
function emptyTransferTarget(data){
  if(!transferObject(data)||Object.keys(data).some(k=>!saveKeys.includes(k)))return false;
  const emptyMap=v=>transferObject(v)&&Object.keys(v).length===0;
  const [cards,p,l,n]=saveKeys.map(k=>data[k]);
  const only=(obj,allowed)=>transferObject(obj)&&Object.keys(obj).every(k=>allowed.includes(k));
  return (cards===undefined||emptyMap(cards))&&
    (p===undefined||(only(p,['completed','current','sound','autoDetail','faceDown','matchMode','routeVersion','faceCategory','structureMode','audioPreferences'])&&
      (!('completed' in p)||transferObject(p.completed)&&Object.values(p.completed).every(v=>v===0||v===false))&&
      (!('current' in p)||p.current===0)&&(!('faceDown' in p)||transferObject(p.faceDown)&&Object.values(p.faceDown).every(v=>typeof v==='boolean'))))&&
    (l===undefined||(only(l,['current','mode','selected','done','withPrevious'])&&(!('current' in l)||l.current===1)&&(!('done' in l)||emptyMap(l.done))))&&
    (n===undefined||(only(n,['version','coverage','sessions','lastSession','unlocked','streetStamps','componentPractice','usageMisses'])&&
      n.version===1&&n.unlocked===1&&n.lastSession==null&&['coverage','sessions','streetStamps','componentPractice','usageMisses'].every(k=>!(k in n)||emptyMap(n[k]))));
}
function transferCurrent(){
  return appReady&&!legacyIDBPending()&&!recallCommitInFlight&&!v2Gameplay&&!legacyFailure&&!localPreview&&!upgradeBlocked&&!resetting&&!generationChanged()&&legacyViewCurrent()&&
    (store.getItem('hanzi-active-player')||'guest')===scope&&!location.hash.startsWith('#play/');
}
async function importPortableProgress(data){
  validateTransferData(data);
  if(offlineMode||transportPending||networkOffline()||syncWriteBlocked||!transferCurrent()||scope==='guest'||onlineOwner!==scope)throw Error('transfer-signin');
  const owner=scope,initialEpoch=activeEpoch;
  const current=()=>scope===owner&&onlineOwner===owner&&activeEpoch===initialEpoch&&activeLegacyScope()&&!generationChanged()&&!legacyFailure&&!upgradeBlocked&&legacyViewCurrent()&&!location.hash.startsWith('#play/');
  resetting=true;clearTimeout(timer);
  try{
    while(running)await new Promise(resolve=>setTimeout(resolve,50));
    return await withLegacyReceiptLock(async () => {
    if(!current()||legacyIDB&&!await checkLegacyIDBCurrent())throw Error('transfer-conflict');
    const cloud=await readCloud();
    if(!current())throw Error('transfer-conflict');
    if(!cloud||cloud.preview||cloud.owner!==owner||scope!==owner||store.getItem('hanzi-active-player')!==owner||generationChanged())throw Error('transfer-signin');
    const before=snapshot();
    if(!emptyTransferTarget(before)||!emptyTransferTarget(cloud.data))throw Error('transfer-not-empty');
    const epoch=cloud.receipts?.reset||'';
    if(epoch!==activeEpoch)throw Error('transfer-conflict');
    // Never replace an unresolved incoming install record with an import.
    if(await readMetadata(incomingInstallKey,null))throw Error('transfer-conflict');
    // Use the existing authenticated revision/epoch CAS, not a reset or a
    // cross-account endpoint. No local writes before a confirmed cloud commit.
    const mutation=crypto.randomUUID();
    const imported={...cloud.data,...data};
    // The receiving account's explicitly chosen settings win over an archive.
    const settingsKey='hanzi-garden-progress-v2',saved=before[settingsKey]||{},remote=cloud.data[settingsKey]||{};
    const prefs={...remote.audioPreferences,...saved.audioPreferences};
    if(Object.keys(prefs).length)imported[settingsKey]={...imported[settingsKey],audioPreferences:{...imported[settingsKey]?.audioPreferences,...prefs}};
    const envelope={owner,device,epoch,revision:cloud.revision,mutation,data:imported,...(standaloneHosting?{portableImport:true}:{})};
    const body=JSON.stringify(envelope);
    if(!current()||legacyIDB&&!await checkLegacyIDBCurrent()||!sameSave(snapshot(),before))throw Error('transfer-conflict');
    let response;
    try{response=preparedClouds.has(cloud)?await sendProgressWrite(progressWriteRequest(cloud,envelope)):await cloudRequest({method:'POST',headers:{'Content-Type':'application/json'},body});}
    catch{response=null;}
    if(!response||transientSyncResponse(response)){
      // Network loss or a gateway error can follow a committed import.
      // Verify this exact mutation; never resubmit the archive blindly.
      const check=await readCloud().catch(()=>null);
      if(check?.owner!==owner||check.receipts?.[device]!==mutation||(preparedClouds.has(cloud)?(!sameSave(check.data,imported)||!check.receipts?.reset||check.receipts.reset===epoch):(check.receipts?.reset||'')!==epoch))throw Error('transfer-uncertain');
      response={ok:true};
    }
    if(response.status===409)throw Error('transfer-conflict');
    if(!response.ok)throw Error('write:'+response.status);
    // The server now owns the durable copy. Do not overwrite another tab's
    // newer local changes; ordinary sync will reconcile on reload.
    if(current()&&sameSave(snapshot(),before)){
      try{
        if(!await installIncomingWithRecovery(imported,imported,owner,epoch,false,true))return {local:false};
        if(!activeLegacyScope()||generationChanged())return {local:false};
        await clearMetadata('pending');
      }catch(error){legacyFence(error);return {local:false};}
      return {local:true};
    }
    return {local:false};
    });
  }finally{resetting=false;}
}
// Caller confirms the reset and sets resetting before entering. Use the same
// lock as sync/import so no cooperating tab can overwrite receipt metadata
// between a reset request and its local acknowledgement.
async function resetLegacyProgress(){
  const owner=scope,epochAtStart=activeEpoch;
  const current=()=>scope===owner&&activeEpoch===epochAtStart&&activeLegacyScope()&&!generationChanged()&&!legacyFailure&&!upgradeBlocked&&legacyViewCurrent();
  while(running)await new Promise(resolve=>setTimeout(resolve,50));
  return await withLegacyReceiptLock(async () => {
    if(!current())throw Error('reset-conflict');
    const cloud=await readCloud();
    if(!current()||(cloud?.owner||'guest')!==owner||cloud?.preview)throw Error('reset-conflict');
    if(cloud&&(cloud.receipts?.reset||'')!==epochAtStart)throw Error('reset-conflict');
    const expected=new Map(saveKeys.map(key=>[scoped(key),store.getItem(scoped(key))]));
    let epoch=crypto.randomUUID();
    if(cloud){
      const response=await cloudRequest({method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner})});
      if(!response.ok)throw Error('reset');
      epoch=(await response.json()).epoch;
      if(typeof epoch!=='string'||!epoch)throw Error('reset');
    }
    // A confirmed cloud reset can be recovered on reload. Never clear a
    // different account or newly changed local view using an old response.
    if(!current())throw Error('reset-conflict');
    install({},expected);
    if(legacyIDB)await settleLegacyIDB();
    await clearMetadata('pending');
    if(!activeLegacyScope()||generationChanged())throw Error('reset-conflict');
    await clearMetadata('baseline');
    if(!activeLegacyScope()||generationChanged())throw Error('reset-conflict');
    await clearMetadata(incomingInstallKey);
    if(!activeLegacyScope()||generationChanged())throw Error('reset-conflict');
    store.setItem(scoped('reset-epoch'),epoch);
    location.replace(location.pathname+'#learn');
    location.reload();
  });
}
async function signOutAccount(){
  if(recallCommitInFlight||!appReady||!standaloneHosting||!onlineOwner||scope!==onlineOwner||signingOut||resetting||localPreview||v2Gameplay||legacyFailure)throw Error('signout-unavailable');
  if(location.hash.startsWith('#play/'))throw Error('signout-playing');
  signingOut=true;clearTimeout(timer);
  const owner=scope;
  let success=false;
  try{
    while(running)await new Promise(resolve=>setTimeout(resolve,50));
    // Keep the settings dialog open so incoming progress does not reload it.
    // Confirm the successful sync belongs to this account before revoking.
    for(let attempt=0;attempt<3;attempt++){
      const before=snapshot(),result=await sync();
      if(!result?.synced||result.owner!==owner||scope!==owner||onlineOwner!==owner)throw Error('signout-sync');
      if(!activeLegacyScope()||generationChanged()||legacyFailure||!legacyViewCurrent())throw Error('signout-sync');
      if(!sameSave(snapshot(),before))continue;
      const response=await cloudRequest({method:'POST',headers:{'X-HH-Expected-Owner':owner}},15000,'/auth/google/logout');
      if(!response.ok||(await response.json()).signedIn!==false)throw Error('signout-failed');
      success=true;
      onlineOwner=null;
      if(store.getItem('hanzi-active-player')===owner){revokeOfflineAdmission();store.removeItem('hanzi-active-player');}
      location.replace('/');
      return;
    }
    throw Error('signout-sync');
  }finally{if(!success){signingOut=false;schedule();}}
}
function setupAccountLogout(){
  const group=document.querySelector('#account-settings'),button=document.querySelector('#signout-save'),message=document.querySelector('#signout-status'),dialog=document.querySelector('#settings-dialog');
  group.hidden=!standaloneHosting||!onlineOwner||localPreview||!!v2Gameplay;
  if(group.hidden)return;
  const say=text=>{message.hidden=false;message.textContent=text;};
  dialog.addEventListener('cancel',event=>{if(signingOut)event.preventDefault();});
  button.onclick=async()=>{
    if(signingOut||resetting||document.querySelector('#settings-close').disabled)return;
    if(location.hash.startsWith('#play/')){say('Hãy thoát bàn chơi trước khi đăng xuất.');return;}
    const controls=Array.from(dialog.querySelectorAll('button,input,fieldset')).filter(el=>!el.disabled);
    for(const el of controls)el.disabled=true;
    say('Đang đồng bộ và đăng xuất…');
    try{await signOutAccount();}
    catch(error){
      say('Chưa đăng xuất được. Tiến trình và cài đặt trên máy vẫn được giữ. Kiểm tra kết nối rồi thử lại.');
      for(const el of controls)el.disabled=false;
    }
  };
}
let confirmingProgress=false;
async function confirmProgress(message,label){
  if(confirmingProgress)return false;
  const dialog=document.getElementById?.('progress-confirm');
  if(!dialog?.showModal)return confirm(message);
  const owner=scope,epoch=activeEpoch;
  confirmingProgress=true;
  try{
    dialog.querySelector('p').textContent=message;
    dialog.querySelector('[value="accept"]').textContent=label;
    dialog.returnValue='';
    await new Promise(resolve=>{
      dialog.addEventListener('close',resolve,{once:true});
      dialog.showModal();
    });
    return dialog.returnValue==='accept'&&scope===owner&&activeEpoch===epoch&&
      activeLegacyScope()&&!generationChanged()&&!legacyFailure&&!resetting&&!signingOut&&!recallCommitInFlight;
  }finally{confirmingProgress=false;}
}
function setupProgressTransfer(){
  const dialog=document.querySelector('#settings-dialog'),group=document.querySelector('#progress-transfer');
  const download=document.querySelector('#export-progress'),upload=document.querySelector('#import-progress'),file=document.querySelector('#progress-file'),message=document.querySelector('#progress-transfer-status'),close=document.querySelector('#settings-close');
  // V2 recovery is owner-bound and remains gated; do not offer an unsafe
  // legacy import into an active V2 account or a standalone preview.
  group.hidden=!!v2Gameplay||localPreview;
  if(group.hidden)return;
  let busy=false,downloadUrl=null,downloadOwner=null;
  const link=document.querySelector('#progress-download-link');
  const say=text=>{message.textContent=text;message.hidden=false;message.scrollIntoView?.({block:'nearest'})};
  const ready=()=>{if(!transferCurrent()){say('Hãy thoát bàn chơi hoặc mở lại ứng dụng trước khi chuyển tiến trình.');return false}return true};
  const setBusy=value=>{busy=value;download.disabled=upload.disabled=close.disabled=value};
  function clearDownload(){
    if(downloadUrl)URL.revokeObjectURL(downloadUrl);
    downloadUrl=null;downloadOwner=null;link.hidden=true;link.removeAttribute('href');link.removeAttribute('download');
  }
  dialog.addEventListener('close',clearDownload);
  // Keep the real download anchor inside the active modal. An anchor added
  // to the inert document body may not activate in an installed iOS PWA.
  link.onclick=event=>{
    if(!downloadUrl||downloadOwner!==scope||!ready()){event.preventDefault();clearDownload();return;}
    say('File đã được chuẩn bị. Kiểm tra mục Tệp / Tải về của trình duyệt.');
  };
  download.onclick=async()=>{
    if(busy||!ready())return;
    clearDownload();
    try{
      const json=portableProgress(snapshot());
      const name='hem-hanzi-progress-'+new Date().toISOString().slice(0,10)+'.json';
      downloadUrl=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      downloadOwner=scope;link.href=downloadUrl;link.download=name;link.hidden=false;
      say('File sao lưu đã được chuẩn bị.');
      const shareFile=shareableFile(json,name);
      if(shareFile){
        setBusy(true);
        try{
          // Invoke immediately in the user's click, before any await or timer.
          await navigator.share({files:[shareFile]});
          say('Đã chuyển file đến bảng chia sẻ. Nếu chọn Lưu vào Tệp, hãy kiểm tra file trong ứng dụng Tệp.');
        }catch(error){
          say(error?.name==='AbortError'?'Đã hủy chia sẻ. Bấm Tải file tiến trình để thử lại hoặc dùng đường tải bên dưới.':'Không mở được bảng chia sẻ. Bấm đường tải bên dưới hoặc mở Hẻm Hanzi bằng Safari.');
        }finally{setBusy(false)}
        return;
      }
      // Preserve ordinary desktop download and leave a real link available
      // when the browser silently ignores programmatic download activation.
      link.click();
    }catch{
      clearDownload();
      say('Không tạo được file tiến trình hợp lệ. Dữ liệu học vẫn được giữ nguyên.');
    }
  };
  upload.onclick=()=>{
    if(busy||!ready())return;
    if(scope==='guest'||onlineOwner!==scope||offlineMode||transportPending||networkOffline()){say('Đăng nhập và kết nối mạng trước khi nhập file.');return;}
    file.click();
  };
  dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault()});
  file.onchange=async()=>{
    const selected=file.files?.[0];file.value='';
    if(!selected||busy||!ready())return;
    setBusy(true);
    try{
      if(selected.size>TRANSFER_LIMIT)throw Error('invalid-transfer');
      const data=parsePortableProgress(await selected.text());
      if(!await confirmProgress('Nhập tiến trình từ file này vào tài khoản đang đăng nhập? Chỉ tài khoản chưa có tiến trình mới được nhập.','Nhập tiến trình')||!ready())return;
      say('Đang nhập tiến trình…');
      const result=await importPortableProgress(data);
      if(!result.local){say('Đã lưu file vào tài khoản. Mở lại ứng dụng để đồng bộ bản trên thiết bị.');return;}
      say('Đã nhập tiến trình vào tài khoản. Đang mở lại…');
      location.reload();
    }catch(error){
      const messages={'transfer-not-empty':'Tài khoản này đã có tiến trình. Không nhập để tránh ghi đè dữ liệu.','transfer-signin':'Không xác nhận được tài khoản nhận. Hãy đăng nhập lại.','transfer-conflict':'Tiến trình vừa thay đổi. Mở lại ứng dụng rồi kiểm tra trước khi nhập.','transfer-uncertain':'Chưa xác nhận được kết quả. Mở lại ứng dụng để kiểm tra trước khi thử lại.','write:413':'File vượt quá dung lượng đồng bộ. Tiến trình hiện tại vẫn được giữ.'};
      say(messages[error?.message]|| (error?.message?.startsWith('write:')||error?.message?.startsWith('read:')?'Chưa nhập được tiến trình. Kiểm tra kết nối hoặc phiên đăng nhập.':'File không hợp lệ hoặc chưa nhập được. Không tự động ghi đè tiến trình.'));
    }finally{setBusy(false);}
  };
}

// Explicit update transaction. Never clear either the durable save or its
// pending mutation, and never depend on a successful cloud upload to reload.
function waitShellState(worker,states,timeout=60000){
  return new Promise((resolve,reject)=>{
    let timer;
    const done=()=>{clearTimeout(timer);worker.removeEventListener('statechange',check);};
    const check=()=>{if(states.includes(worker.state)){done();resolve(worker.state);}else if(worker.state==='redundant'){done();reject(Error('update-failed'));}};
    timer=setTimeout(()=>{done();reject(Error('update-timeout'));},timeout);
    worker.addEventListener('statechange',check);check();
  });
}
function waitShellController(service,worker,timeout=30000){
  if(!service.controller||service.controller===worker)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const finish=()=>{clearTimeout(timer);service.removeEventListener('controllerchange',check);};
    const check=()=>{if(service.controller===worker){finish();resolve();}};
    const timer=setTimeout(()=>{finish();reject(Error('update-timeout'));},timeout);
    service.addEventListener('controllerchange',check);check();
  });
}
function boundedShellUpdate(registration){
  let deadline;
  return Promise.race([registration.update(),new Promise((_,reject)=>{deadline=setTimeout(()=>reject(Error('update-timeout')),60000);})]).finally(()=>clearTimeout(deadline));
}
function shellMessage(worker,data,timeout=10000){
  return new Promise((resolve,reject)=>{
    const channel=new MessageChannel();
    const finish=()=>{clearTimeout(timer);channel.port1.close();};
    const timer=setTimeout(()=>{finish();reject(Error('update-timeout'));},timeout);
    channel.port1.onmessage=e=>{finish();resolve(e.data);};
    try{worker.postMessage(data,[channel.port2]);}catch(error){finish();reject(error);}
  });
}
function legacyReaderRequired(){
  return standaloneHosting&&!localPreview&&(!!legacyIDB||rawStore.getItem(legacyIDBRequiredKey)==='1'||rawStore.getItem(legacyIDBSentinelKey(scope))!==null||!!findLegacyIDBMarker(scope));
}
function compatibleLegacyReader(info){
  return Array.isArray(info?.legacyStorageReaders)&&info.legacyStorageReaders.includes(1);
}
async function requireLiveLegacyReader(release=''){
  if(!legacyReaderRequired())return;
  const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),5000);
  try{
    const r=await fetch('/hh-release.json?storage='+Date.now().toString(36),{credentials:'omit',cache:'no-store',signal:controller.signal});
    if(!r.ok)throw Error('update-reader-unknown');
    const manifest=await r.json();
    if(!/^[a-f0-9]{64}$/.test(manifest?.release||'')||release&&manifest.release!==release)throw Error('stale');
    if(!compatibleLegacyReader(manifest))throw Error('update-reader-incompatible');
    return manifest;
  }finally{clearTimeout(deadline);}
}
async function requireWorkerLegacyReader(worker,release=''){
  if(!legacyReaderRequired()&&!release)return;
  const info=await shellMessage(worker,{type:'hh-shell-info'});
  if(release&&info?.release!==release)throw Error('stale');
  if(legacyReaderRequired()&&!compatibleLegacyReader(info))throw Error('update-reader-incompatible');
}
// A browser can install a stale/downgraded waiting worker on its own.
// If a newer compatible release is advertised, make that exact worker
// eligible to replace it; never activate the stale worker as a shortcut.
async function resolveLegacyUpdateWorker(registration,worker,release){
  if(!legacyReaderRequired()||!worker)return worker;
  let info=await shellMessage(worker,{type:'hh-shell-info'});
  if((!release||info?.release===release)&&compatibleLegacyReader(info))return worker;
  if(release&&info?.release===release)throw Error('update-reader-incompatible');
  const target=await requireLiveLegacyReader(release);
  if(!target)throw Error('update-reader-incompatible');
  await boundedShellUpdate(registration);
  const deadline=Date.now()+60000;
  while(Date.now()<deadline){
    const candidate=registration.waiting||registration.installing||registration.active;
    if(candidate&&(candidate.state==='installed'||candidate.state==='activated')){
      info=await shellMessage(candidate,{type:'hh-shell-info'},3000).catch(()=>null);
      if(info?.release===target.release){
        if(!compatibleLegacyReader(info))throw Error('update-reader-incompatible');
        return candidate;
      }
    }
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw Error('update-not-ready');
}
function shellUpdateEligible(){
  return (appReady?canRefresh():upgradeBlocked||globalThis.hhBootAssetRecovery===true)&&!legacyInstallInProgress&&!legacyReloadPending&&!recallCommitInFlight&&!resetting&&!signingOut&&!legacyFailure&&!legacyDraft&&!legacyIDBPending()&&!v2Gameplay&&
    activeLegacyScope()&&!generationChanged()&&legacyViewCurrent();
}
function shellUpdateSafe(){return shellUpdateEligible()&&!running;}
async function applyShellUpdate(release=''){
  if(shellUpdateInProgress)return {message:'Đang cập nhật…'};
  if(!shellUpdateEligible())return {message:'Hoàn tất lượt học đang chạy rồi bấm cập nhật.'};
  if(networkOffline())return {message:'Cần có mạng để cập nhật.'};
  const overlay=document.getElementById('app-loading'),label=document.getElementById('app-loading-status'),retry=document.getElementById('app-loading-retry');
  shellUpdateInProgress=true;
  clearTimeout(timer);timer=null;clearTimeout(recoveryTimer);recoveryTimer=null;
  if(overlay&&label){if(overlay.dataset)overlay.dataset.hhPhase='update';overlay.hidden=false;label.textContent='Đang cập nhật Hẻm Hanzi…';if(retry)retry.hidden=true;}
  let reloading=false,activating=null,holdOverlay=false;
  const service=navigator.serviceWorker;
  try{
    // Let an already-started receipt transaction settle; block new syncs.
    const deadline=Date.now()+40000;
    while(running&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,200));
    if(!shellUpdateSafe())throw Error('update-busy');
    const registration=service&&await service.getRegistration();
    if(registration){
      const oldActive=registration.active;
      if(!registration.waiting&&!registration.installing){await requireLiveLegacyReader(release);await boundedShellUpdate(registration);}
      let worker=registration.waiting||registration.installing;
      if(worker&&worker.state!=='installed'&&worker.state!=='activated')await waitShellState(worker,['installed','activated']);
      worker=registration.waiting||worker;
      worker=await resolveLegacyUpdateWorker(registration,worker,release);
      if(worker&&worker.state==='installed'){
        if(!shellUpdateSafe())throw Error('update-busy');
        // A downgraded worker may otherwise activate successfully but boot a
        // shell unable to read this device's durable data. Older workers
        // without the capability handshake are not safe activation targets.
        if(legacyReaderRequired())await requireWorkerLegacyReader(worker,release);
        if(!shellUpdateSafe())throw Error('update-busy');
        const result=await shellMessage(worker,{type:'hh-activate-shell',release,...(legacyReaderRequired()?{requiredLegacyStorageReader:1}:{})});
        if(result?.result!=='accepted')throw Error(result?.result||'update-failed');
        activating=worker;
        // Once accepted, do not expose a stale document during activation.
        // The current worker may have to verify/migrate a large media cache.
        await waitShellState(worker,['activated'],180000);
        await waitShellController(service,worker);
      }else if(worker?.state==='activated'){
        await requireWorkerLegacyReader(worker,release);
        await waitShellController(service,worker);
      }else{
        // The update can have activated naturally on an uncontrolled page.
        // Reload only if the active release is known to be the expected one.
        const active=registration.active;
        if(!active||active===oldActive&&!release)throw Error('update-not-ready');
        await requireWorkerLegacyReader(active,release);
      }
    }else if(service?.controller){throw Error('update-not-ready');}
    else await requireLiveLegacyReader(release);
    reloading=true;location.reload();return {reloading:true};
  }catch(error){
    if(activating&&activating.state!=='redundant'){
      // skipWaiting has already been accepted. A slow activation must not
      // let the old app resume with a mismatched new controller. Keep the
      // existing overlay and finish automatically when the worker is ready.
      holdOverlay=true;
      const finish=()=>{
        if(reloading||activating.state!=='activated'||service.controller&&service.controller!==activating)return;
        reloading=true;activating.removeEventListener('statechange',finish);service.removeEventListener('controllerchange',finish);location.reload();
      };
      activating.addEventListener('statechange',finish);service.addEventListener('controllerchange',finish);
      if(label)label.textContent='Đang hoàn tất cập nhật Hẻm Hanzi…';
      if(retry){retry.hidden=false;retry.disabled=false;retry.textContent='Thử lại';retry.onclick=finish;}
      finish();return {pending:true};
    }
    return {incompatible:error?.message==='update-reader-incompatible',message:error?.message==='other-windows'?'Đang có Hẻm Hanzi mở ở cửa sổ khác. Đóng cửa sổ đó rồi thử lại.':
      error?.message==='update-busy'?'Hoàn tất lượt học đang chạy rồi cập nhật.':error?.message==='update-reader-incompatible'?'Phiên bản này chưa hỗ trợ bản lưu hiện tại. Giữ nguyên phiên bản đang dùng.':'Chưa cập nhật được. Bản lưu trên máy vẫn được giữ.'};
  }finally{
    if(!reloading&&!holdOverlay){
      shellUpdateInProgress=false;
      if(legacyFailure)showLegacyFailure();else if(overlay){if(overlay.dataset)delete overlay.dataset.hhPhase;if(appReady)overlay.hidden=true;}
      if(offlineMode||transportPending)retryTransport();else schedule();
    }
  }
}

// Prepare versioned static assets independently of gameplay and cloud sync.
// The service worker never receives any account identifier or progress.
function setupOfflineShell(){
  const label=document.querySelector('#offline-media-status');
  if(!label||!standaloneHosting||localPreview||!offlineAdmissionCurrent()||typeof navigator==='undefined'||!navigator.serviceWorker)return;
  label.hidden=false;
  label.textContent='Đang chuẩn bị nội dung ngoại tuyến…';
  let activeWorker=null,complete=false,warming=false,shellRegistration=null,lastUpdateCheck=0,mediaRetryAt=0;
  const checkForUpdate=()=>{
    if(networkOffline()||!shellRegistration?.update||Date.now()-lastUpdateCheck<300000)return;
    lastUpdateCheck=Date.now();
    // Foreground resumes on iOS may retain the existing registration. Ask
    // for a recheck; activation still requires the explicit update action.
    Promise.resolve().then(()=>requireLiveLegacyReader()).then(()=>shellRegistration.update()).then(()=>window.watchShellUpdate?.(shellRegistration)).catch(()=>{});
  };
  const warm=()=>{
    if(warming||complete||!activeWorker||Date.now()<mediaRetryAt)return;
    const recoveryPause=mediaRecoveryPauseRemaining();
    if(recoveryPause>0){
      label.textContent='Tạm dừng tải nội dung ngoại tuyến để ưu tiên tiến trình';
      try{activeWorker.postMessage({type:'hh-progress-storage-pressure',pauseMs:recoveryPause});}catch{}
      return;
    }
    warming=true;activeWorker.postMessage({type:'hh-warm-learning-media',download:!networkOffline()});
  };
  navigator.serviceWorker.addEventListener('message',event=>{
    const data=event.data;
    if(data?.type!=='hh-offline-media'||!Number.isSafeInteger(data.done)||!Number.isSafeInteger(data.total)||!Number.isSafeInteger(data.failed)||data.total<0||data.done<0||data.failed<0||data.done+data.failed>data.total)return;
    const limited=Number.isSafeInteger(data.onDemand)&&data.onDemand>0;
    label.textContent=data.done===data.total?(navigator.serviceWorker.controller?(limited?'HSK1 đã sẵn sàng ngoại tuyến · Các cấp sau tải theo nhu cầu':'Đã sẵn sàng học ngoại tuyến'):'Đã tải nội dung · Mở lại app để dùng ngoại tuyến'):data.done+data.failed===data.total?(data.quota?'Ưu tiên dung lượng cho tiến trình · Nội dung ngoại tuyến tải chưa đủ':'Nội dung ngoại tuyến tải chưa đủ · Tiếp tục khi có mạng'):'Đang tải nội dung ngoại tuyến · '+Math.floor(100*data.done/Math.max(1,data.total))+'%';
    if(data.done+data.failed===data.total){complete=data.done===data.total;warming=false;if(data.quota&&!complete)mediaRetryAt=Date.now()+300000;}
  });
  const attach=async()=>{
    try{
      const registration=await navigator.serviceWorker.getRegistration();
      if(registration?.active){shellRegistration=registration;activeWorker=registration.active;window.watchShellUpdate?.(registration);warm();}
      if(networkOffline()){if(!activeWorker)label.textContent='Chưa tải nội dung ngoại tuyến';return;}
      await requireLiveLegacyReader();
      const registered=await navigator.serviceWorker.register('/pwa-shell-sw.js',{scope:'/',updateViaCache:'none'});
      shellRegistration=registered;lastUpdateCheck=Date.now();
      window.watchShellUpdate?.(registered);
      activeWorker=(await navigator.serviceWorker.ready).active;warm();
    }catch{label.textContent='Chưa chuẩn bị xong nội dung ngoại tuyến · Thử lại khi có mạng';}
  };
  addEventListener('online',()=>{warming=false;attach();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!networkOffline()){warming=false;warm();checkForUpdate();}});
  addEventListener('pageshow',checkForUpdate);
  attach();
}
// Read a small public manifest from the network, never from the pinned SW
// shell. No auth cookie, save data, cache clearing, or forced activation.
function releaseMismatch(manifest){
  if(!/^[a-f0-9]{64}$/.test(manifest?.release||''))return null;
  const release=document.querySelector('meta[name="hh-shell-release"]')?.getAttribute?.('content');
  if(/^[a-f0-9]{64}$/.test(release||''))return release!==manifest.release;
  // An uncontrolled or older online shell has no full release stamp.
  // Compare all known content-hashed scripts and styles when available.
  const loaded={...window.HH_ASSET_VERSIONS};
  for(const e of document.querySelectorAll?.('script[src],link[rel="stylesheet"][href]')||[]){
    const src=e.getAttribute('src')||e.getAttribute('href')||'';
    const m=/^([a-zA-Z0-9_-]+\.(?:js|css))\?v=([a-f0-9]{12})$/.exec(src);
    if(m)loaded[m[1]]=m[2];
  }
  const assets=manifest.assets;
  if(!assets||typeof assets!=='object'||Array.isArray(assets))return null;
  const known=Object.entries(loaded).filter(([file,hash])=>/^[a-f0-9]{12}$/.test(hash)&&/^[a-f0-9]{12}$/.test(assets[file]||''));
  if(!known.length)return null;
  if(known.some(([file,hash])=>assets[file]!==hash))return true;
  return null; // same visible hashes do not prove the entire shell/media release
}
function setupLiveReleaseMonitor(){
  if(!standaloneHosting||localPreview||!offlineAdmissionCurrent())return;
  let checking=false,lastCheck=-Infinity;
  const check=async()=>{
    if(checking||document.hidden||networkOffline()||Date.now()-lastCheck<30000)return;
    checking=true;lastCheck=Date.now();
    const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),5000);
    try{
      const response=await fetch('/hh-release.json?probe='+Date.now().toString(36),{credentials:'omit',cache:'no-store',signal:controller.signal});
      if(!response.ok)return;
      const manifest=await response.json();
      const mismatch=releaseMismatch(manifest);
      if(mismatch===true)window.noteLiveRelease?.(manifest.release);
      else if(mismatch===false)window.clearLiveRelease?.();
    }catch{}finally{clearTimeout(deadline);checking=false;}
  };
  addEventListener('pageshow',check);
  addEventListener('online',check);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
  setInterval(check,300000);
  return check();
}
// Report only stable, non-personal diagnostic codes. A failed script must
// not be followed by scripts that depend on its partially initialized state.
function bootFailureCode(error,stage){
  if(stage==='SYNC'){
    const match=/^(read|write):(\d{3})$/.exec(error?.message||'');
    if(match){const reason=safeWriteReason(error?.progressReason)||(/^(?:CF1102|CF1105)$/.test(error?.providerCode||'')?error.providerCode:'');return 'SYNC-'+match[1].toUpperCase()+'-'+match[2]+(reason?'-'+reason:'')+(/^(BEGIN|FRAGMENT|COMMIT)$/.test(error?.writePath||'')?'-'+error.writePath:'');}
    if(error?.message==='recall-merge-conflict')return 'SYNC-RECALL-CONFLICT';
    if(error?.message==='sync-revision-inconsistent')return 'SYNC-REVISION-CONFLICT';
    if(error?.message==='identity')return 'SYNC-IDENTITY';
    if(error?.message==='busy')return 'SYNC-REVISION-BUSY';
    if(error?.message==='metadata-blocked')return 'SYNC-METADATA-BLOCKED';
    if(error?.message==='metadata-conflict')return 'SYNC-METADATA-CONFLICT';
    if(['SecurityError','InvalidStateError','NotAllowedError'].includes(error?.name))return 'SYNC-STORAGE-ACCESS';
    if(quotaError(error))return 'SYNC-STORAGE';
    if(error?.name==='SyntaxError')return 'SYNC-FORMAT';
    if(error?.lockWait)return 'SYNC-LOCK-TIMEOUT';
    if(error?.name==='AbortError')return error.syncOperation==='read'?'SYNC-READ-TIMEOUT':error.syncOperation==='write'?'SYNC-WRITE-TIMEOUT':'SYNC-TIMEOUT';
    if(error?.name==='TypeError'&&(error.syncOperation==='read'||error.syncOperation==='write'))return 'SYNC-'+error.syncOperation.toUpperCase()+'-NETWORK';
    return 'SYNC-FAILED';
  }
  if(quotaError(error))return 'BOOT-STORAGE-QUOTA';
  if(['SecurityError','NotAllowedError'].includes(error?.name))return 'BOOT-STORAGE-ACCESS';
  if(error?.name==='InvalidStateError')return 'BOOT-STORAGE-UNAVAILABLE';
  return stage;
}
// Open only an owner/epoch-bound copy previously admitted by successful
// online sync. An uncertain account journal or incoming install stays fenced.
async function openVerifiedOffline(){
  if(!offlineAdmissionCurrent()||legacyFailure)return false;
  try{await activateLegacyIDB(scope);}catch(error){legacyFence(error);return false;}
  if(!await checkOfflineIncomingRecovery())return false;
  try{
    const owner=scope,epoch=activeEpoch;
    const base=await readMetadata('baseline',null);
    if(!transferObject(base)||!offlineAdmissionCurrent()||scope!==owner||activeEpoch!==epoch)return false;
    if(legacyIDB&&!await checkLegacyIDBCurrent())return false;
    const data=snapshot();
    if(Object.keys(data).length)validateTransferData(data);
    // If the cache has lost a saved partition, never start an empty account.
    if(Object.keys(base).some(k=>!Object.hasOwn(data,k)))return false;
    onlineOwner=owner;offlineMode=true;offlineStatus();
    if(browserOffline())reportSyncDiagnostic(null,'BROWSER-OFFLINE');
    return true;
  }catch{return false;}
}
// First login and explicit server denial still require the verified online
// bootstrap. Only a transport failure may use the last verified local copy.
async function bootLegacySync(){
 for(;;){
  if(networkOffline()&&standaloneHosting){
   if(await openVerifiedOffline())return true;
   if(legacyFailure)return false;
   showAppLoadingError('SYNC-OFFLINE-LOGIN');return false;
  }
  if(legacyFailure)return false;
  try{
   const result=await sync(true);
   if(result?.synced||result?.backgroundWrite)rememberOfflineAdmission();
   return !legacyFailure&&!legacyReloadPending;
  }
  catch(error){
   syncError(error);
   if(legacyFailure)return false;
   if(standaloneHosting&&offlineTransport(error)&&await openVerifiedOffline())return true;
   if(!standaloneHosting&&!upgradeBlocked){
    if(!await checkOfflineIncomingRecovery())return false;
    migrateLegacyGuest();return true;
   }
   showAppLoadingError(bootFailureCode(error,'SYNC'));
   if(upgradeBlocked||!transientSyncTransport(error)&&!(/^(read|write):(502|503|504)$/.test(error?.message||'')&&!error.progressReason))return false;
   const retry=document.getElementById('app-loading-retry');
   const label=document.getElementById('app-loading-status');
   retry.disabled=false;
   await new Promise(resolve=>{retry.onclick=()=>{
    retry.disabled=true;label.textContent='Đang đồng bộ…';resolve();
   };});
  }
 }
}
function loadBootScript(src,version,retryToken=''){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const query=bootScriptQuery(version,retryToken);
    script.src=src+'.js'+query;
    let done=false,deadline;
    const finish=error=>{
      if(done)return;done=true;clearTimeout(deadline);
      window.removeEventListener('error',onRuntimeError,true);
      script.onload=script.onerror=null;
      if(error)reject(error);else resolve();
    };
    const onRuntimeError=event=>{
      // Script evaluation errors fire on window, even when the element loads.
      // Do not treat unrelated image/audio resource errors as bootstrap failures.
      if(event.filename&&event.filename.split('?')[0].endsWith('/'+src+'.js'))
        finish(Error('BOOT-RUNTIME-'+src));
    };
    window.addEventListener('error',onRuntimeError,true);
    script.onload=()=>finish();
    script.onerror=()=>finish(Error('BOOT-LOAD-'+src));
    deadline=setTimeout(()=>{script.remove();finish(Error('BOOT-LOAD-'+src));},20000);
    document.body.append(script);
  });
}
// Content hashes from index.html; a changed file always gets a new URL.
function bootScriptVersion(src){return globalThis.HH_ASSET_VERSIONS?.[src+'.js']||'unversioned';}
function bootRetryToken(){const token=new URLSearchParams(location.search||'').get('hhRetry')||'';return /^[a-z0-9]{1,20}$/.test(token)?token:'';}
function bootScriptQuery(version,retryToken){return '?v='+encodeURIComponent(version)+(retryToken?'&retry='+encodeURIComponent(retryToken):'');}
// Startup still executes scripts one by one; fetch them in parallel while sync runs.
// Only content-hashed URLs are preloaded, so a reused response is always current.
function preloadBootScripts(){
  if(!globalThis.HH_ASSET_VERSIONS||typeof document?.createElement!=='function'||!document.head)return;
  const retryToken=bootRetryToken();
  for(const [file,version] of Object.entries(globalThis.HH_ASSET_VERSIONS)){
    const link=document.createElement('link');
    link.rel='preload';link.as='script';link.href=file+bootScriptQuery(version,retryToken);
    document.head.append(link);
  }
}
let bootStage='INIT';
(async()=>{
  if(globalThis.hhEntryFailed)return;
  if(STORAGE_V2_GAMEPLAY_ENABLED){
    const {openLocalGameplayV2,progressStorageError}=await import('./storage-gameplay-v2.mjs');
    v2Gameplay=await openLocalGameplayV2({storage:rawStore,device,confirmClaim:()=>confirm('Chuyển tiến trình khách trên thiết bị này vào tài khoản vừa đăng nhập?'),onState:state=>{
      if(state.error){status(state.error.code==='gameplay-action-failed'?'Lượt chơi bị gián đoạn · Mở lại từ bản đã lưu':progressStorageError(state.error));document.querySelector('#sync-now').hidden=false;}
      else if(state.pending)status('Đang lưu trên thiết bị…');
      else status('Đã lưu trên thiết bị này');
    },onVersionChange:()=>{status('Tiến độ đang được mở ở phiên khác · Mở lại trước khi tiếp tục');}});
    // Prevent user events while a failed or pending commit is unresolved.
    // Keep retry accessible. Timers can still update the draft and queue writes.
    for(const type of ['click','keydown','input','change','submit']){
      document.addEventListener(type,event=>{
        const state=v2Gameplay.state();
        if((state.pending||state.error)&&!event.target.closest?.('#sync-now, #system-notice button')){
          event.preventDefault();event.stopImmediatePropagation();
        }
      },true);
    }
    addEventListener('beforeunload',event=>{
      const state=v2Gameplay.state();
      if(state.pending||state.error){event.preventDefault();event.returnValue='';}
    });
    scope=store.getItem('hanzi-active-player')||'guest';
    onlineOwner=scope==='guest'?null:scope;
    status('Đã lưu trên thiết bị này');
  }else{
    bootStage='SYNC';
    if(!await bootLegacySync())return;
    if(!localPreview&&!standaloneHosting)migrateLegacyMusic();
  }
  // On constrained connections prioritize verified account/progress over
  // the twenty script downloads; cache-hashed scripts still preload in parallel.
  try{preloadBootScripts();}catch{}
  document.querySelector('#signin-save').hidden=localPreview||!!onlineOwner;
  if(!v2Gameplay){
    for(const type of ['click','keydown','input','change','submit','dragstart','drop'])document.addEventListener(type,event=>{
      if((shellUpdateInProgress||legacyInstallInProgress||legacyReloadPending||legacyFailure||legacyIDBPending())&&!event.target.closest?.('#app-loading-retry, #app-loading-backup, #app-loading-backup-link, #app-loading-reclaim')){event.preventDefault();event.stopImmediatePropagation();}
    },true);
    addEventListener('beforeunload',event=>{if(legacyFailure||legacyIDBPending()){event.preventDefault();event.returnValue='';}});
  }
  // Recover an interrupted preview transaction before loading any gameplay object.
  if(localPreview&&!v2Gameplay&&store.getItem(scoped('recall-commit-v1'))!==null){
    const {createRecallCommitProtocol}=await import('./recall-commit.js?v=review-conflict-1');
    const recovered=await localRecallHost(createRecallCommitProtocol()).recover();
    if(recovered.status!=='applied'&&recovered.status!=='empty')throw Error('recall-preview-recovery-conflict');
  }
  if(!v2Gameplay)captureLegacyView();
  const enableAccountRecall=SMART_REVIEW_ACCOUNT_ENABLED&&!localPreview&&!v2Gameplay&&!!onlineOwner&&typeof navigator.locks?.request==='function';
  if(SMART_REVIEW_PREVIEW_ENABLED&&localPreview&&!v2Gameplay||enableAccountRecall){
    const [{recallEngine},{createSmartReview},{createRecallCommitProtocol},{createCumulativeRecall}]=await Promise.all([
      import('./active-recall.js'),import('./smart-review.js?v=review-conflict-1'),import('./recall-commit.js?v=review-conflict-1'),import('./cumulative-recall.js')]);
    const review=createSmartReview(recallEngine);
    const protocol=createRecallCommitProtocol();
    smartReviewRuntime={review,protocol,engine:recallEngine,cumulative:createCumulativeRecall(recallEngine,review),checkpoint:enableAccountRecall?accountRecallCheckpoint({owner:scope,epoch:activeEpoch}):typeof navigator.locks?.request==='function'?localRecallCheckpoint():null,accountCommit:enableAccountRecall?accountRecallHost({owner:scope,epoch:activeEpoch}):null,localCommit:!enableAccountRecall&&typeof navigator.locks?.request==='function'?(()=>{const host=localRecallHost(protocol);return {readSnapshot:host.readSnapshot,commit:draft=>commitLocalRecallDraft(host,draft)};})():null};
  }
  const memoryRegistry=v2Gameplay?(await import('./storage-legacy-registry.mjs')).legacyIdentityRegistry():null;
  for(const src of ['compound-notes','learning','curriculum','study-cards','hsk-data','mandarin-recordings','context-data','app','hsk','radical-notes','character-structure-data','character-structures','fsrs-vendor','memory-srs','rewards','navigation','han-viet','card-gallery','context-practice','feedback']){
    const version=bootScriptVersion(src);
    bootStage='BOOT-'+src;
    await loadBootScript(src,version,bootRetryToken());
    if(src==='memory-srs'&&memoryRegistry)srsSetIdentityRegistry(memoryRegistry);
  }
  bootStage='FINALIZE';
  if(v2Gameplay)await v2Gameplay.settled();
  if(legacyIDB)await settleLegacyIDB();
  if(legacyFailure)return;
  appReady=true;
  activeEpoch=store.getItem(scoped('reset-epoch')) || '';
  setupProgressTransfer();
  setupAccountLogout();
  reportSyncDiagnostic();
  setupOfflineShell();
  setupLiveReleaseMonitor();
  const reset=document.querySelector('#reset-progress');
  if(v2Gameplay&&scope!=='guest'){reset.hidden=true;reset.disabled=true;} // Authenticated reset remains gated; guest reset is local only.
  reset.onclick=async()=>{
    if(standaloneHosting)return;
    if(v2Gameplay){
      if(resetting||!canRefresh()||!await confirmProgress(scope==='guest'?'Xoá toàn bộ tiến trình học của khách trên thiết bị này?':'Xoá toàn bộ tiến trình học của tài khoản này trên máy và bản đồng bộ?','Xoá tiến trình'))return;
      resetting=true;reset.disabled=true;clearTimeout(timer);
      try{await v2Gameplay.resetAccount({confirmed:true,safeToRefresh:true});location.replace(location.pathname+'#learn');location.reload();}
      catch{status('Chưa xác nhận được việc xoá tiến trình · Mở lại để kiểm tra');document.querySelector('#sync-now').hidden=false;}
      return;
    }
    if(recallCommitInFlight||resetting || !await confirmProgress(scope==='guest'
      ? 'Xoá toàn bộ tiến trình học của khách trên thiết bị này?'
      : 'Xoá toàn bộ tiến trình học của tài khoản này trên máy và bản đồng bộ?','Xoá tiến trình'))return;
    resetting=true;
    reset.disabled=true;
    clearTimeout(timer);
    try{
      await resetLegacyProgress();
    }catch{
      status('Chưa xác nhận được việc xoá tiến trình. Kiểm tra kết nối và thử lại.');
      resetting=false;
      reset.disabled=false;
    }
  };
  addEventListener('pageshow',resumeCachedPage);
  addEventListener('storage',event=>{
    if(!v2Gameplay&&standaloneHosting&&!localPreview&&legacyIDBKeys(scope).includes(event.key)&&!legacyFailure){
      if(legacyIDB){if(!legacyIDBIdentity(legacyIDB)||!legacyIDBSourceCurrent(scope,legacyIDB.manifest))legacyFence(Error('legacy-idb-stale'));}
      else if(event.newValue?.startsWith(legacyIDBPrefix))requestLegacyReload('legacy-recovery-required');
    }
    if((v2Gameplay||standaloneHosting)&&event.key==='hanzi-active-player'&&event.newValue!==scope){
      if(v2Gameplay){v2Gameplay.close();location.reload();}else requestLegacyReload('legacy-identity-changed');
      return;
    }
    if(event.key===scoped('reset-epoch') && generationChanged()){
      if(v2Gameplay)location.reload();else requestLegacyReload('legacy-reset-changed');
    }
  });
  let manualSync=false;
  document.querySelector('#sync-now').onclick=async()=>{
    if(manualSync||legacyFailure)return;
    manualSync=true;
    try{
    if(v2Gameplay){if(['gameplay-action-failed','reset-recovery-required','generation-changed','stale-view'].includes(v2Gameplay.state().error?.code)){location.reload();return}await v2Gameplay.retry().then(()=>sync()).catch(syncError);return}
    status('Đang đồng bộ…');await sync(false,true).catch(syncError)
    }finally{manualSync=false;}
  };
  addEventListener('hashchange',()=>{if(canRefresh())schedule()});
  // A timed-out or offline write is held locally; retry it when the network may be back.
  const resumeSync=()=>{if(networkOffline()||upgradeBlocked)return;
    if(offlineMode||transportPending||/^WRITE-(?:TIMEOUT|NETWORK)$/.test(syncWriteBlocked)){
      if(!running&&!recallCommitInFlight&&recoveryTimer===null)retryTransport();
      return;
    }
    schedule();
  };
  addEventListener('online',()=>{serverReachableWhileOffline=false;resumeSync();});
  addEventListener('offline',()=>{serverReachableWhileOffline=false;if(offlineAdmissionCurrent()){offlineMode=true;clearTimeout(timer);clearTimeout(recoveryTimer);recoveryTimer=null;reportSyncDiagnostic(null,'BROWSER-OFFLINE');offlineStatus();}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeSync()});
  // iOS can retain an incorrect offline indication until Wi-Fi is toggled.
  // A single bounded probe/minute while visible can recover without that step.
  // Authenticating/guest/uncertain transactions keep their existing fences.
  setInterval(()=>{if(document.hidden)return;
    if(networkOffline()&&offlineAdmissionCurrent()&&!running&&!recallCommitInFlight&&(!syncWriteBlocked||/^WRITE-(TIMEOUT|NETWORK)$/.test(syncWriteBlocked))&&!legacyFailure&&!resetting&&!signingOut&&!upgradeBlocked){sync(false,true).catch(syncError);return;}
    resumeSync();
  },60000);
  if(legacyFailure)showLegacyFailure();else {
    if(offlineMode)offlineStatus();else if(syncWriteBlocked)status('Đã lưu trên máy · Chờ đồng bộ');
    globalThis.hhMarkAppReady?.();
    document.getElementById('app-loading').hidden = true;
    if(offlineMode||transportPending||syncWriteBlocked)retryTransport();
    if(bootSyncPending){bootSyncPending=false;schedule();}
  }
})().catch(error => {
  console.error('Could not start Hẻm Hanzi', error);
  if(legacyFailure)showLegacyFailure();else showAppLoadingError(/^BOOT-(?:LOAD|RUNTIME)-[a-z0-9-]+$/.test(error?.message||'')?error.message:bootFailureCode(error,bootStage));
});
