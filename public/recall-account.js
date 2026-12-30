/* Account recall commit: cloud-first, using existing progress revision CAS.
 * Host owns authentication, scoped durable metadata, lock and local view.
 * No grade computation, network retries with new mutation, or local install.
 */
export function createAccountRecallCommit({keys,readCloud,readPreflight=readCloud,post,readRecord,writeRecord,clearRecord,current,mutationId,validate,readSnapshot}){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const project=data=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(data,k)?JSON.stringify(data[k]):null]));
 const owns=(cloud,id)=>cloud&&!cloud.preview&&cloud.owner===id.owner&&(cloud.receipts?.reset||'')===id.epoch&&Number.isSafeInteger(cloud.revision)&&cloud.revision>=0;
 const receipt=(data,id)=>data?.['hanzi-match-navigation-v1']?.sessions?.[id]?.screenReceipt;
 const validRecord=(r,id)=>r?.version===1&&same(r.identity,id)&&Number.isSafeInteger(r.revision)&&r.revision>=0&&typeof r.mutation==='string'&&r.mutation.length>0&&r.mutation.length<=64&&typeof r.transactionId==='string'&&r.transactionId.length>0&&r.before&&r.data&&keys.every(k=>Object.hasOwn(r.before,k))&&receipt(r.data,r.transactionId)?.sessionId===r.transactionId;
 async function resolve(record,cloud,id,retry=false){
  if(!validRecord(record,id)||!current(id)||!owns(cloud,id))return {status:'conflict',reason:'identity-or-record'};
  // Receipt in the saved session survives later successful mutations by the
  // same device; compare immutable content instead of grading again.
  const saved=receipt(cloud.data,record.transactionId);
  if(saved){
   if(cloud.revision<=record.revision||!same(saved,receipt(record.data,record.transactionId)))return {status:'conflict',reason:'receipt-diverged'};
   return {status:'applied',cloud,record};
  }
  if(cloud.revision!==record.revision)return {status:'conflict',reason:'revision-changed',cloud,record};
  if(!same(project(cloud.data),record.before)||!same(readSnapshot(),record.before))return {status:'conflict',reason:'snapshot-changed'};
  try{validate(record.data);}catch{return {status:'conflict',reason:'invalid-data'};}
  if(!current(id))return {status:'conflict',reason:'identity-changed'};
  let response,transport;
  try{response=await post(record,retry,cloud);}catch(error){transport=error?.name;}
  if(!current(id))return {status:'uncertain'};
  // Always re-read; a lost response can be a committed write, and a 409
  // can be our previous exact mutation completing first.
  let checked;try{checked=await readCloud();}catch(error){return {status:'uncertain',reason:error?.name==='AbortError'?'read-timeout':'read-failed'};}
  if(!current(id)||!owns(checked,id))return {status:'uncertain'};
  const committed=receipt(checked.data,record.transactionId);
  if(committed&&checked.revision>record.revision&&same(committed,receipt(record.data,record.transactionId)))return {status:'applied',cloud:checked,record};
  if(committed)return {status:'conflict',reason:'receipt-diverged'};
  if(checked.revision!==record.revision)return {status:'conflict',reason:'revision-changed',cloud:checked,record};
  // Definitive rejection with unchanged revision. An ambiguous transport
  // failure retains the exact record for safe CAS recovery on next boot.
  if(response&&[400,401,403,413,426].includes(response.status))return {status:'rejected',cloud:checked,record};
  // Re-enter all guards with fresh server state. Never retry a new grade.
  const transient=transport==='AbortError'||transport==='TypeError'||[502,503,504].includes(response?.status)&&!response.headers?.get('X-HH-Progress-Error');
  if(!retry&&transient&&same(await readRecord(),record))return resolve(record,checked,id,true);
  return {status:'uncertain',reason:transport==='AbortError'?'write-timeout':response?'write-'+response.status:'write-failed'};
 }
 return Object.freeze({
  async begin(id,draft){
   if(!current(id)||await readRecord()||!current(id))return {status:'conflict',reason:'pending-or-identity'};
   // A failed preflight GET cannot have created a receipt or graded a card.
   // Return a retryable result rather than force a reload into failed bootstrap.
   let cloud;
   try{cloud=await readPreflight();}catch(error){
    if(error?.name==='AbortError'||error?.name==='TypeError'||error?.message==='retry-gateway')return {status:'retry',reason:'preflight-network'};
    throw error;
   }
   if(!current(id)||!owns(cloud,id))return {status:'conflict',reason:'identity-or-epoch-changed'};
   if(!same(readSnapshot(),draft.before))return {status:'conflict',reason:'stale-local'};
   if(!same(project(cloud.data),draft.before))return {status:'conflict',reason:'stale-base',cloud};
   if(keys.some(k=>k!=='hanzi-garden-v1'&&k!=='hanzi-match-navigation-v1'&&draft.before[k]!==draft.after[k]))return {status:'conflict',reason:'unexpected-partition'};
   const data={...cloud.data};
   for(const k of keys){if(draft.after[k]===null)delete data[k];else data[k]=JSON.parse(draft.after[k]);}
   try{validate(data);}catch{return {status:'conflict',reason:'invalid-data'};}
   if(!receipt(data,draft.transactionId)||receipt(cloud.data,draft.transactionId))return {status:'conflict',reason:'missing-or-existing-receipt'};
   const record={version:1,identity:{...id},revision:cloud.revision,mutation:mutationId(),transactionId:draft.transactionId,before:{...draft.before},data};
   if(!current(id)||!same(readSnapshot(),draft.before))return {status:'conflict',reason:'stale-local'};
   await writeRecord(record);
   if(!current(id)||!same(await readRecord(),record)||!current(id))return {status:'uncertain'};
   return resolve(record,cloud,id);
  },
  async recover(id,cloud){
   const record=await readRecord();
   if(!record)return {status:'empty',cloud};
   return resolve(record,cloud,id);
  },
  async acknowledge(record,id){
   if(!current(id)||!same(await readRecord(),record)||!current(id))return false;
   await clearRecord();
   return current(id)&&!(await readRecord());
  }
 });
}
