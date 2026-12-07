const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const FSRS=require('ts-fsrs'),c={FSRS,console,Date};
vm.createContext(c);
vm.runInContext(fs.readFileSync('public/memory-srs.js','utf8'),c);
const run=s=>vm.runInContext(s,c);
const t=1800000000000,day=86400000;
(async()=>{
 const {legacyToRecords,recordsToLegacy}=await import('../public/storage-model-v2.mjs');
 const {mergeSaveV2,recordDelta}=await import('../public/storage-rebase-v2.mjs');
 const wrap=h=>({'hanzi-garden-v1':{'好':{h:'好',memorySrs:{face:h}}}});
 c.h={base:null,events:[[t,'old',3,'self-rating']]};
 const old=JSON.stringify(c.h);
 // Keep the old history and its position unchanged across dozens of reviews.
 for(let i=0;i<48;i++){
  const state=run('srsFold(h)');c.e=[state[0],'real-'+i,i%7===0?1:3,'self-rating'];
  c.h=run('srsObserve(h,e,true)');
 }
 assert.equal(Object.keys(c.h.observations).length,48);
 assert.equal(JSON.stringify({base:c.h.base,events:c.h.events}),old);
 const before=run('JSON.stringify(srsFold(h))');
 const bundle=legacyToRecords(wrap(c.h),null,{});
 const stable=bundle.records.filter(r=>r.kind==='review-event'&&r.path[4]==='observations');
 assert.equal(stable.length,48);assert.equal(new Set(stable.map(x=>x.eventId)).size,48);
 const restored=recordsToLegacy(bundle).save;
 assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(wrap(c.h))));
 c.h=restored['hanzi-garden-v1']['好'].memorySrs.face;
 assert.equal(run('JSON.stringify(srsFold(h))'),before);
 c.e=[run('srsFold(h)')[9]+1,'early',3,'self-rating'];
 const same=run('srsObserve(h,e,true)');assert.equal(same,c.h);
 // Concurrent good reviews: stable union, replay only one spaced repetition.
 c.base={base:null,events:[[t,'baseline',3,'self-rating']]};
 c.h=c.base;const due=run('srsFold(h)')[0];
 c.e=[due,'phone',3,'self-rating'];const left=run('srsObserve(h,e,true)');
 c.e=[due+1000,'tablet',3,'self-rating'];const right=run('srsObserve(h,e,true)');
 const merged=mergeSaveV2(wrap(c.base),wrap(left),wrap(right));
 assert.deepEqual(merged.conflicts,[]);
 const mh=merged.save['hanzi-garden-v1']['好'].memorySrs.face;
 assert.equal(Object.keys(mh.observations).length,2);
 c.h=mh;const both=run('JSON.stringify(srsFold(h))');c.h=left;assert.equal(run('JSON.stringify(srsFold(h))'),both);
 assert.deepEqual(mergeSaveV2(wrap(c.base),wrap(right),wrap(left)).save,merged.save);
 // Failure and success on the same board both retained; canonical rating is Again.
 c.h={base:null,events:[]};c.e=[t,'shared',3,'assembly'];c.h=run('srsObserve(h,e,true)');
 c.e=[t+1,'shared',1,'hint'];c.h=run('srsObserve(h,e,true)');
 assert.equal(Object.keys(c.h.observations).length,2);
 assert.equal(run('srsCanonicalHistory(h).events[0][2]'),1);
 const delta=recordDelta(bundle.records,legacyToRecords(restored,null,{}).records);assert.deepEqual(delta,{puts:[],deletes:[]});
 assert.equal(run('SRS_ACTIVE'),false);
 console.log('V2 FSRS retained observations PASS: 48 reviews, exact legacy preservation, stable records, roundtrip, concurrent replay, first failure precedence');
})().catch(e=>{console.error(e);process.exitCode=1});
