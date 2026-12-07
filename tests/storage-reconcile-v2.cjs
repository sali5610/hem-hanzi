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
 console.log('V2 reconciliation PASS: legacy receipt proof, unproven/epoch guard, guest disjoint merge, ambiguous counters retained');
})().catch(e=>{console.error(e);process.exitCode=1});
