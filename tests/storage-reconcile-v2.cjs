const assert=require('node:assert/strict');
(async()=>{
 const {planLegacyReconciliation,planGuestClaim}=await import('../public/storage-reconcile-v2.mjs');
 const {legacyToRecords}=await import('../public/storage-model-v2.mjs');
 const {legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 const k='hanzi-garden-progress-v2',book='hanzi-garden-v1',device='11111111-1111-1111-1111-111111111111';
 const records=save=>legacyToRecords(save,legacyIdentityRegistry(),{}).records;
 const baseline={[k]:{xp:1}},sent={[k]:{xp:2}},local={[k]:{xp:3}};
 const cap={owner:'a',epoch:'e',save:local,sync:{baseline,pending:{id:'m',local:sent}}};
 const snap={owner:'a',epoch:'e',revision:7,records:records(sent),legacyProof:{device,epoch:'e',revision:7,mutation:'m'}};
 let p=planLegacyReconciliation(cap,snap,device);assert.equal(p.conflicts.length,0);assert.equal(p.save[k].xp,3);
 assert.equal(planLegacyReconciliation(cap,{...snap,legacyProof:null},device).conflicts[0].reason,'legacy-pending-unproven');
 assert.equal(planLegacyReconciliation(cap,snap,'wrong').conflicts[0].reason,'legacy-pending-unproven');
 assert.equal(planLegacyReconciliation(cap,{...snap,epoch:'new'},device).conflicts[0].reason,'legacy-epoch-or-owner');
 assert.equal(planLegacyReconciliation({...cap,sync:{}},snap,device).conflicts[0].reason,'legacy-baseline-required');
 const a={[book]:{a:{h:'水',tier:2}}},b={[book]:{b:{h:'火',tier:3}}};
 p=planGuestClaim({owner:'guest',save:a},{owner:'a',save:b,records:records(b),metadata:{}});assert.equal(p.conflicts.length,0);assert.equal(p.save[book].a.tier,2);assert.equal(p.save[book].b.tier,3);
 p=planGuestClaim({owner:'guest',save:sent},{owner:'a',save:sent,records:records(sent),metadata:{}});assert(p.conflicts.some(c=>c.reason==='counter-evidence-required'));
 // A small old device with an acknowledged partial ancestor must not
 // reorder the remote root and create a second spurious wire operation.
 const wide={[book]:{water:{h:'水',tier:2}},'hanzi-match-navigation-v1':{sessions:{}},[k]:{xp:2}};
 const expected=structuredClone(wide);expected[k].xp=3;
 const ordered=planLegacyReconciliation(cap,{...snap,records:records(wide)},device);
 assert.equal(ordered.conflicts.length,0);
 assert.deepEqual(Object.keys(ordered.save),Object.keys(expected));
 assert.deepEqual(ordered.records,records(expected));
 assert.deepEqual(ordered.patch,{puts:records(expected).filter(r=>r.path.length===1&&r.path[0]===k),deletes:[]});
 assert.equal(ordered.inverse.puts.length,1);
 // Legacy recovery metadata is not an ordinary sync baseline. Refuse
 // migration/claim without mutating or guessing at the interrupted source.
 const {captureLegacyLocal,captureLegacyWithMetadata}=await import('../public/storage-local-v2.mjs');
 const prefix='hanzi-user:a:',marker='incoming-install-v1';
 const raw=new Map([[prefix+k,'{"xp":27}'],['hanzi-user:b:'+marker,'{}']]);
 const storage={getItem:key=>raw.get(key)??null};
 const makeFactory=values=>{
  const reads=[];let closed=0;
  return {reads,closed:()=>closed,open(name){
   assert.equal(name,'hanzi-sync-metadata');
   const request={};queueMicrotask(()=>{
    request.result={objectStoreNames:{contains:n=>n==='metadata'},transaction(n,mode){
     assert.equal(n,'metadata');assert.equal(mode,'readonly');
     const tx={objectStore:()=>({get(key){
      reads.push(key);const req={};queueMicrotask(()=>{req.result=values.get(key);req.onsuccess()});return req;
     }})};
     queueMicrotask(()=>queueMicrotask(()=>tx.oncomplete()));return tx;
    },close(){closed++}};
    request.onsuccess();
   });return request;
  }};
 };
 for(const value of [{version:1,owner:'a',before:[],after:[]},null]){
  const factory=makeFactory(new Map([[prefix+marker,value]]));
  await assert.rejects(captureLegacyWithMetadata(storage,'a',{factory}),{code:'legacy-incoming-recovery-required'});
  assert.ok(factory.reads.includes(prefix+marker));assert.equal(factory.closed(),1);
  assert.equal(raw.get(prefix+k),'{"xp":27}');
 }
 raw.set(prefix+marker,'{}');
 assert.throws(()=>captureLegacyLocal(storage,'a'),{code:'legacy-incoming-recovery-required'});
 raw.delete(prefix+marker);
 const clean=await captureLegacyWithMetadata(storage,'a',{factory:makeFactory(new Map([[prefix+'baseline',{[k]:{xp:25}}],['hanzi-user:b:'+marker,{}]]))});
 assert.equal(clean.save[k].xp,27);assert.equal(clean.sync.baseline[k].xp,25);
 assert.equal(Object.hasOwn(clean.sync,marker),false);
 assert.throws(()=>captureLegacyLocal(storage,'b'),{code:'legacy-incoming-recovery-required'});
 console.log('V2 reconciliation PASS: legacy receipt proof, unproven/epoch guard, guest disjoint merge, ambiguous counters retained');
})().catch(e=>{console.error(e);process.exitCode=1});
