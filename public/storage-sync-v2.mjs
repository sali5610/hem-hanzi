// Transport-only V2 sync: opt-in caller; existing gameplay not switched.
const enc=new TextEncoder();
async function hash(v){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',v))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function error(code){const e=new Error(code);e.code=code;return e;}
const key=r=>JSON.stringify(r.path);
export function createSyncTransport(fetcher=globalThis.fetch.bind(globalThis)){
 async function request(path,options={}){
  let r,body;
  try{r=await fetcher(path,{credentials:'same-origin',cache:'no-store',...options});body=await r.json();}
  catch(e){if(e instanceof TypeError){const offline=new TypeError('sync-network-unavailable',{cause:e});offline.code='sync-network-unavailable';throw offline;}throw e;}
  if(!r.ok)throw error(body.error||'sync-http-'+r.status);
  if(body.version!==2)throw error('invalid-sync-response');
  return body;
 }
 const query=(path,p)=>request(path+'?'+new URLSearchParams(p));
 async function getRecord(generation,epoch,revision,id,owner){
  const args={generation,revision:String(revision),record:id};
  const first=await query('/api/progress/v2',args),m=first.manifest;
  if((owner!==undefined&&first.owner!==owner)||first.generation!==generation||first.resetEpoch!==epoch||first.revision!==revision||!m||m.record_id!==id||!Number.isSafeInteger(m.bytes)||m.bytes<1||m.bytes>12000000||!Number.isSafeInteger(m.parts)||m.parts<0||m.parts>64)throw error('record-manifest');
  let bytes;
  if(m.parts===0){if(first.encoding!=='json'||typeof first.data!=='string')throw error('record-format');bytes=enc.encode(first.data);}
  else{
   bytes=new Uint8Array(m.bytes);let offset=0;
   for(let i=0;i<m.parts;i++){
    const p=i===0?first:await query('/api/progress/v2',{...args,part:String(i)});
    if((owner!==undefined&&p.owner!==owner)||p.revision!==revision||p.generation!==generation||p.resetEpoch!==epoch||p.manifest?.digest!==m.digest||p.manifest?.record_id!==id||p.encoding!=='base64')throw error('record-changed');
    const b=Uint8Array.from(atob(p.data),c=>c.charCodeAt(0));
    if(!b.length||b.length>262144||offset+b.length>bytes.length||(i<m.parts-1&&b.length!==262144))throw error('record-chunk');
    bytes.set(b,offset);offset+=b.length;
   }
   if(offset!==bytes.length)throw error('record-length');
  }
  if(bytes.length!==m.bytes||await hash(bytes)!==m.digest||await hash(enc.encode(m.path_json))!==id)throw error('record-checksum');
  const record=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(key(record)!==m.path_json||record.kind!==m.kind)throw error('record-identity');
  return record;
 }
 // Hash independent inline records in small bounded groups. Validate the
 // whole manifest order before reading any page; never publish a partial page.
 // Non-inline records stay serial to bound memory and network fan-out.
 async function verifyPage(manifests,after,generation,epoch,revision,owner){
  let next=after;
  for(const m of manifests){
   const id=m.record_id;
   if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id)||id<=next||!Number.isSafeInteger(m.bytes)||m.bytes<1||m.bytes>12000000)throw error('snapshot-cursor');
   next=id;
  }
  const records=[];
  for(let i=0;i<manifests.length;){
   const m=manifests[i];
   if(typeof m.inline_json!=='string'){records.push(await getRecord(generation,epoch,revision,m.record_id,owner));i++;continue;}
   const batch=[];
   while(i<manifests.length&&batch.length<16&&typeof manifests[i].inline_json==='string')batch.push(manifests[i++]);
   const checked=await Promise.all(batch.map(async m=>{
    const bytes=enc.encode(m.inline_json);
    if(m.parts!==0||bytes.length!==m.bytes)throw error('record-checksum');
    const [dataDigest,pathDigest]=await Promise.all([hash(bytes),hash(enc.encode(m.path_json))]);
    if(dataDigest!==m.digest||pathDigest!==m.record_id)throw error('record-checksum');
    const record=JSON.parse(m.inline_json);
    if(key(record)!==m.path_json||record.kind!==m.kind)throw error('record-identity');
    return record;
   }));
   records.push(...checked);
  }
  return {next,records};
 }
 return {
  async discover(owner){
   const info=await query('/api/progress/v2',{discover:'1'});
   if((owner!==undefined&&info.owner!==owner)||typeof info.owner!=='string'||!info.owner||typeof info.generation!=='string'||!info.generation||typeof info.resetEpoch!=='string'||!Number.isSafeInteger(info.revision)||info.revision<0||!Number.isSafeInteger(info.cursor)||info.cursor<0)throw error('snapshot-identity');
   return {owner:info.owner,generation:info.generation,epoch:info.resetEpoch,revision:info.revision,cursor:info.cursor};
  },
  async discoverLegacy(owner,device){
   const info=await query('/api/progress/v2',{discover:'1',...(device?{legacyDevice:device}:{})});
   if(info.owner!==owner||typeof info.generation!=='string'||!info.generation||typeof info.resetEpoch!=='string'||!Number.isSafeInteger(info.revision)||info.revision<0||!Number.isSafeInteger(info.cursor)||info.cursor<0)throw error('snapshot-identity');
   return {owner,generation:info.generation,epoch:info.resetEpoch,revision:info.revision,cursor:info.cursor,legacyProof:info.legacyProof??null};
  },
  async reset(owner,intent){
   return request('/api/progress/v2/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,...intent})});
  },
  // Bounded streaming for an empty new device. No aggregate record cap:
  // a verified revision/epoch and a monotonically advancing cursor fence
  // every page. The caller must stage, never expose incomplete state.
  async streamSnapshot(owner,{identity,after='',onPage}={}){
   if(!identity||identity.owner!==owner||typeof onPage!=='function')throw error('snapshot-identity');
   const {generation,epoch,revision,cursor}=identity;
   const same=x=>x.owner===owner&&x.generation===generation&&x.resetEpoch===epoch&&x.revision===revision&&x.cursor===cursor;
   let previous=after;
   do{
    const page=await query('/api/progress/v2',{generation,revision:String(revision),after:previous,limit:'200',inline:'1',stream:'1'});
    if(!same(page)||!Array.isArray(page.records)||page.records.length>200)throw error('snapshot-changed');
    const {next,records}=await verifyPage(page.records,previous,generation,epoch,revision,owner);
    if(page.next!==null&&(!records.length||page.next!==next))throw error('snapshot-cursor');
    await onPage({after:previous,next,records,complete:page.next===null});
    previous=next;
    if(page.next===null)break;
   }while(true);
   const end=await query('/api/progress/v2',{discover:'1'});
   if(!same(end))throw error('snapshot-changed');
  },
  async snapshot(owner,{legacyDevice}={}){
   if(typeof owner!=='string'||!owner||owner==='guest')throw error('invalid-owner');
   const discovery={discover:'1',...(legacyDevice?{legacyDevice}:{})};
   const info=await query('/api/progress/v2',discovery);
   const {generation,revision,resetEpoch:epoch,cursor}=info;
   if(info.owner!==owner||typeof generation!=='string'||!generation||typeof epoch!=='string'||!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(cursor)||cursor<0)throw error('snapshot-identity');
   let after='',records=[],bytesTotal=0;
   for(;;){
    const page=await query('/api/progress/v2',{generation,revision:String(revision),after,limit:'50',inline:'1'});
    if(page.owner!==owner||page.generation!==generation||page.resetEpoch!==epoch||page.revision!==revision||page.cursor!==cursor||!Array.isArray(page.records)||page.records.length>50)throw error('snapshot-changed');
    // Keep the existing aggregate limits: this path materializes everything
    // for reconciliation/reset/recovery, unlike durable streamed bootstrap.
    if(records.length+page.records.length>100000)throw error('snapshot-too-large');
    for(const m of page.records){
     if(!Number.isSafeInteger(m.bytes)||m.bytes<1||m.bytes>12000000)throw error('snapshot-cursor');
     bytesTotal+=m.bytes;if(bytesTotal>134217728)throw error('snapshot-too-large');
    }
    const verified=await verifyPage(page.records,after,generation,epoch,revision,owner);
    after=verified.next;records.push(...verified.records);
    if(page.next===null)break;
    if(!page.records.length||page.next!==after)throw error('snapshot-cursor');
   }
   // Detect changes during final page/chunk fetch, not merely between pages.
   const end=await query('/api/progress/v2',discovery);
   if(end.owner!==owner||end.generation!==generation||end.resetEpoch!==epoch||end.revision!==revision||end.cursor!==cursor||JSON.stringify(end.legacyProof)!==JSON.stringify(info.legacyProof))throw error('snapshot-changed');
   return {owner,generation,epoch,revision,cursor,records,...(legacyDevice?{legacyProof:info.legacyProof??null}:{})};
  },
  async push(wire){
   const raw=JSON.stringify(wire),bytes=enc.encode(raw),opCount=wire.puts.length+wire.deletes.length;
   const post=(path,body)=>request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   if(opCount<=20&&bytes.length<=1048576){
    try{return await post('/api/progress/v2/sync',wire);}catch(e){if(e.code!=='batch-too-large')throw e;}
   }
   if(opCount>512||bytes.length>16777216)throw error('batch-too-large');
   const {generation,epoch,baseRevision,mutationId}=wire,partCount=Math.ceil(bytes.length/262144);
   const header={generation,epoch,baseRevision,mutationId,requestDigest:await hash(bytes),bytes:bytes.length,partCount,opCount};
   const send=(action,extra={})=>post('/api/progress/v2/sync/large',{...header,action,...extra});
   const receipt=r=>r.mutationId===mutationId&&r.requestDigest===header.requestDigest&&r.revision===baseRevision+1;
   let result=await send('begin');if(receipt(result))return result;
   if(result.status!=='staging'||!Array.isArray(result.ordinals)||!Number.isSafeInteger(result.nextOp)||result.nextOp<0||result.nextOp>opCount||result.ordinals.some(i=>!Number.isSafeInteger(i)||i<0||i>=partCount))throw error('upload-response');
   const uploaded=new Set(result.ordinals);
   for(let ordinal=0;ordinal<partCount;ordinal++)if(!uploaded.has(ordinal)){
    const part=bytes.subarray(ordinal*262144,(ordinal+1)*262144);let data='';
    for(let i=0;i<part.length;i+=8192)data+=String.fromCharCode(...part.subarray(i,i+8192));
    const r=await send('part',{ordinal,data:btoa(data)});if(receipt(r))return r;
    if(r.status!=='staging')throw error('upload-response');
   }
   let next=result.nextOp;
   while(next<opCount){
    result=await send('prepare');if(receipt(result))return result;
    if(result.status!=='staging'||!Number.isSafeInteger(result.nextOp)||result.nextOp<=next||result.nextOp>opCount)throw error('prepare-response');
    next=result.nextOp;
   }
   return send('publish');
  },
  async pull(view,base){
   const {generation,epoch}=view;
   let after=base.cursor,target=null,latest=new Map();
   do{
    const page=await query('/api/progress/v2/sync',{generation,epoch,after:String(after),limit:'50',...(target?{revision:String(target.revision)}:{})});
    if(page.generation!==generation||page.epoch!==epoch||page.revision<base.revision||page.cursor<after||(target&&(page.revision!==target.revision||page.cursor!==target.cursor)))throw error('change-page');
    target=page;
    for(const row of page.changes){if(row.cursor!==after+1||!['put','delete'].includes(row.operation)||!/^[a-f0-9]{64}$/.test(row.record_id))throw error('change-gap');after=row.cursor;latest.set(row.record_id,row.operation);}
    if(page.next===null){if(after!==page.cursor)throw error('change-gap');break;}
    if(page.next!==after)throw error('change-cursor');
   }while(true);
   const localIds=new Map();
   for(const r of view.records)localIds.set(await hash(enc.encode(key(r))),key(r));
   const puts=[],deletes=[];
   for(const [id,op] of latest){if(op==='put')puts.push(await getRecord(generation,epoch,target.revision,id));else if(localIds.has(id))deletes.push(localIds.get(id));}
   return {generation,epoch,baseRevision:base.revision,baseCursor:base.cursor,revision:target.revision,cursor:target.cursor,puts,deletes};
  },
  getRecord
 };
}
export async function flushOne(repo,transport,{owner,generation,epoch}){
 const wire=await repo.prepareSyncMutation(owner,generation,epoch);
 if(!wire)return false;
 // Persisted wire is retried byte-for-byte; conflicts/network failures retain it.
 const receipt=await transport.push(wire);
 await repo.acknowledgeSyncMutation(owner,wire,receipt);
 return true;
}

// Retry the exact head first. Only the server's explicit revision-conflict
// response proves the old wire was not applied. Lost responses remain queued.
export async function syncWithRebase(repo,transport,view,{safeToRefresh=false}={}){
 const {owner,generation,epoch}=view;
 const wire=await repo.prepareSyncMutation(owner,generation,epoch);
 if(!wire)return {status:'empty'};
 try{const receipt=await transport.push(wire);await repo.acknowledgeSyncMutation(owner,wire,receipt);return {status:'acknowledged'};}
 catch(e){
  if(e.code!=='revision-conflict')throw e;
  if(!safeToRefresh)return {status:'deferred'};
  const context=await repo.rebaseContext(view);
  if(JSON.stringify(context.entries[0]?.wire)!==JSON.stringify(wire))throw error('stale-view');
  const delta=await transport.pull({...view,records:context.records},context.base);
  return repo.rebaseRejected(view,context,delta,{code:e.code,wire},{safeToRefresh});
 }
}
