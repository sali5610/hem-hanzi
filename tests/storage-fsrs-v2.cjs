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
 // Reviewed aliases share a projection without changing source history.
 const {legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 c.registry=legacyIdentityRegistry();c.gameStorage={atomicActions:true,retainsSrsEvidence:true};c.cardId=x=>x.senseId||x.h;
 run('srsSetIdentityRegistry(registry)');
 c.book={'水':{h:'水',senseId:'水',seen:2,nextReviewAt:t+day,memorySrs:{face:{base:null,events:[[t,'old-water',3,'self-rating']]}}},
 '水-12':{h:'水',senseId:'水-12',seen:1,nextReviewAt:t+2*day},
 '家':{h:'家',senseId:'家',seen:1,nextReviewAt:t+day},
 '家-4':{h:'家',senseId:'家-4',seen:1,nextReviewAt:t+2*day}};
 assert.equal(run("srsIdentity('水',book['水'])"),run("srsIdentity('水-12',book['水-12'])"));
 assert.notEqual(run("srsIdentity('家',book['家'])"),run("srsIdentity('家-4',book['家-4'])"));
 const legacyWater=JSON.stringify(c.book['水'].memorySrs);
 assert.equal(run("srsProjection(book['水-12'],['face'],1800000000000).rows[0].reviews"),1);
 c.e=[run("srsProjection(book['水'],['face'],1800000000000).due"),'alias-review',3,'self-rating'];
 assert.equal(run("srsRecordItem(book['水-12'],'face',e,book['水-12'].nextReviewAt)"),true);
 assert.equal(JSON.stringify(c.book['水'].memorySrs),legacyWater);
 assert.equal(run("srsProjection(book['水'],['face'],1800000000000).rows[0].reviews"),2);
 assert.equal(run("srsProjection(book['水-12'],['face'],1800000000000).due"),run("srsProjection(book['水'],['face'],1800000000000).due"));
 c.entries=['水','水-12','家','家-4'].map(id=>({id,item:c.book[id],card:c.book[id],skills:['face']}));
 assert.equal(run('srsUniqueEntries(entries).length'),3);
 c.e=[c.e[0]+1,'early-alias',3,'self-rating'];assert.equal(run("srsRecordItem(book['水'],'face',e,0)"),false);
 assert.equal(run("srsProjection(book['家-4'],['face'],1800000000000).rows[0].retrievability"),null);
 // Contradictory compacted checkpoints are retained but not double counted.
 const first=run("srsFold(book['水'].memorySrs.face)");
 const second=run("srsFold(srsSharedItem(book['水']).memorySrs.face)");
 c.book['水'].memorySrs.face={base:[first[9],'old-water',Array.from(first)],events:[]};
 c.book['水-12'].memorySrs.face={base:[second[9],'alias-review',Array.from(second)],events:[]};
 assert.equal(run("srsProjection(book['水'],['face'],1800000000000).rows[0].historyConflict"),true);
 assert.equal(run("srsProjection(book['水'],['face'],1800000000000).complete"),false);
 assert.equal(run("srsProjection(book['水-12'],['face'],1800000000000).due"),second[0]);
 // Deadline filtering must exactly match the full projection, including
 // unknown skills, same-sense aliases, changes to fallback and history.
 c.entries=['水','水-12','家','家-4'].map(id=>({id,item:c.book[id],card:c.book[id],skills:['face','meaning']}));
 c.times=[t-1,t,t+day,t+500*day];
 const compareDue=()=>run(`times.every(now=>{
  const full=srsUniqueEntries(entries).flatMap(e=>{
   const rows=srsProjection(e.item,e.skills,now).rows.filter(r=>r.due<=now);
   if(!rows.length)return [];
   const known=rows.filter(r=>r.retrievability!==null);
   return [{id:e.id,card:e.card,rows,due:Math.min(...rows.map(r=>r.due)),risk:known.length?Math.min(...known.map(r=>r.retrievability)):null}];
  }).sort((a,b)=>Number(a.risk===null)-Number(b.risk===null)||(a.risk===null?0:a.risk-b.risk)||a.due-b.due||(a.id<b.id?-1:a.id>b.id?1:0));
  return JSON.stringify(full)===JSON.stringify(srsDueCandidates(entries,now));
 })`);
 assert(compareDue());
 c.book['水-12'].memorySrs={face:{base:null,events:[[t+10*day,'updated-other-alias',1,'self-rating']]}};
 c.book['水-12'].memoryLegacyDue=t-100;
 assert(compareDue());
 c.book['水'].memorySrs={face:{base:null,events:[]}};
 assert(compareDue());
 assert.equal(run('SRS_ACTIVE'),true);
 console.log('V2 FSRS retained observations PASS: 48 reviews, exact legacy preservation, stable records, roundtrip, concurrent replay, first failure precedence');
})().catch(e=>{console.error(e);process.exitCode=1});
