const assert=require('node:assert/strict');
(async()=>{
 const {mergeSaveV2,recordDelta,applyRecordDelta,reconstructSyncBase,planRebase}=await import('../public/storage-rebase-v2.mjs');
 const {legacyToRecords}=await import('../public/storage-model-v2.mjs');
 const {legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 const k='hanzi-garden-v1',n='hanzi-match-navigation-v1',p='hanzi-garden-progress-v2';
 const b={[k]:{a:{h:'水',tier:1},b:{h:'火',tier:1}},[n]:{sessions:{s:{boards:{a:{tiles:[1]}},pendingGrade:{card:'a'}}}},[p]:{xp:1}};
 const l=structuredClone(b),r=structuredClone(b);l[k].a.tier=2;r[k].b.tier=3;
 let result=mergeSaveV2(b,l,r);assert.equal(result.conflicts.length,0);assert.equal(result.save[k].a.tier,2);assert.equal(result.save[k].b.tier,3);
 const reg=legacyIdentityRegistry(),records=x=>legacyToRecords(x,reg,{}).records;
 const entry={...recordDelta(records(b),records(l)),inverse:recordDelta(records(l),records(b))};
 const view={save:l,records:records(l),metadata:{}};
 assert.deepEqual(recordDelta(reconstructSyncBase(view,[entry]),records(b)),{puts:[],deletes:[]});
 const plan=planRebase(view,[entry],recordDelta(records(b),records(r)));assert.equal(plan.conflicts.length,0);assert.deepEqual(plan.save,result.save);
 assert.deepEqual(applyRecordDelta(records(r),plan.patch).sort((a,b)=>JSON.stringify(a.path).localeCompare(JSON.stringify(b.path))),plan.records.sort((a,b)=>JSON.stringify(a.path).localeCompare(JSON.stringify(b.path))));
 assert.throws(()=>reconstructSyncBase(view,[{puts:entry.puts,deletes:entry.deletes}]),e=>e.code==='missing-inverse');
 l[n].sessions.s.pendingGrade.rating=3;r[n].sessions.s.boards.a.tiles=[2];
 assert(mergeSaveV2(b,l,r).conflicts.some(x=>x.reason==='session-diverged'));
 const a=structuredClone(b),c=structuredClone(b);a[p].xp=2;c[p].xp=2;
 assert(mergeSaveV2(b,a,c).conflicts.some(x=>x.reason==='counter-evidence-required'));
 c[p].xp=4;assert(mergeSaveV2(b,a,c).conflicts.some(x=>x.reason==='counter-evidence-required'));
 const d=structuredClone(b),e=structuredClone(b);d[k].a.memorySrs={face:{events:[[1,'x',3,0]]}};e[k].a.memorySrs={face:{events:[[1,'x',1,0]]}};
 assert(mergeSaveV2(b,d,e).conflicts.some(x=>x.reason==='skill-evidence-diverged'));
 const f=structuredClone(b),g=structuredClone(b);delete f[k].a;g[k].a.tier=9;assert(mergeSaveV2(b,f,g).conflicts.length);
 // Preserve remote sibling order in nested maps as well as the root,
 // append local-only siblings, and keep deletion/conflict semantics.
 const ancestor={group:{old:1}},mine={group:{old:2,localOnly:4}},cloud={group:{remoteFirst:3,old:1}};
 const ordered=mergeSaveV2(ancestor,mine,cloud);
 assert.equal(ordered.conflicts.length,0);
 assert.deepEqual(Object.keys(ordered.save.group),['remoteFirst','old','localOnly']);
 assert.deepEqual(ordered.save.group,{remoteFirst:3,old:2,localOnly:4});
 const removed=mergeSaveV2(ancestor,{group:{}},cloud);
 assert.equal(removed.conflicts.length,0);
 assert.deepEqual(removed.save.group,{remoteFirst:3});
 console.log('V2 rebase PASS: independent cards, inverse reconstruction, session/skill/counter ambiguity, delete/edit retained');
})().catch(e=>{console.error(e);process.exitCode=1});
