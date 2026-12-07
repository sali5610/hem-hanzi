// Transport-only V2 sync: opt-in caller; existing gameplay not switched.
const enc=new TextEncoder();
async function hash(v){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',v))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function error(code){const e=new Error(code);e.code=code;return e;}
const key=r=>JSON.stringify(r.path);
export function createSyncTransport(fetcher=globalThis.fetch.bind(globalThis)){
 async function request(path,options={}){
  const r=await fetcher(path,{credentials:'same-origin',cache:'no-store',...options});
  const body=await r.json();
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
 return {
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
    for(const m of page.records){
     const id=m.record_id;
     if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id)||id<=after||!Number.isSafeInteger(m.bytes)||m.bytes<1||m.bytes>12000000)throw error('snapshot-cursor');
     after=id;bytesTotal+=m.bytes;
     if(records.length>=100000||bytesTotal>134217728)throw error('snapshot-too-large');
     let record;
     if(typeof m.inline_json==='string'){
      const bytes=enc.encode(m.inline_json);
      if(m.parts!==0||bytes.length!==m.bytes||await hash(bytes)!==m.digest||await hash(enc.encode(m.path_json))!==id)throw error('record-checksum');
      record=JSON.parse(m.inline_json);
      if(key(record)!==m.path_json||record.kind!==m.kind)throw error('record-identity');
     }else record=await getRecord(generation,epoch,revision,id,owner);
     records.push(record);
    }
    if(page.next===null)break;
    if(!page.records.length||page.next!==after)throw error('snapshot-cursor');
   }
   // Detect changes during final page/chunk fetch, not merely between pages.
   const end=await query('/api/progress/v2',discovery);
   if(end.owner!==owner||end.generation!==generation||end.resetEpoch!==epoch||end.revision!==revision||end.cursor!==cursor||JSON.stringify(end.legacyProof)!==JSON.stringify(info.legacyProof))throw error('snapshot-changed');
   return {owner,generation,epoch,revision,cursor,records,...(legacyDevice?{legacyProof:info.legacyProof??null}:{})};
  },
  async push(wire){return request('/api/progress/v2/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(wire)});},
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
