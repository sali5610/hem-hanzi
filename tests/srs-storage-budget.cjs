// Actual legacy storage adapter, mixed retained history, lossless merge and
// PWA-like midnight navigation without reloading. No account or database I/O.
const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const before=new Date(2026,11,26,23,59).getTime(),after=before+120000;
const app=makeApp(new Map(),'#learn',null,{adaptive:true,legacyStorage:true,now:before}),r=app.run;
assert.equal(r('gameStorage.atomicActions'),true);
assert.equal(r('srsRetainsEvidence()'),false,'legacy atomic writes are not Storage V2');
const measured=JSON.parse(r(`JSON.stringify((()=>{
 let compact,retained;
 for(let i=0;i<48;i++){
  const at=srsFold(retained)?.[0]??Date.now(),e=[at,'capacity-'+i,i%7===0?1:3,'self-rating'];
  compact=srsObserve(compact,e);retained=srsObserve(retained,e,true);
 }
 if(JSON.stringify(srsFold(compact))!==JSON.stringify(srsFold(retained)))throw Error('FSRS state changed');
 return {compact,retained};
})())`));
assert.equal(measured.compact.events.length,8);
assert.equal(Object.keys(measured.retained.observations).length,48);
assert(!measured.compact.observations);
const bytes=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
assert(bytes(measured.compact)<bytes(measured.retained));
console.log('48 exact review events:',bytes(measured.retained),'retained bytes →',bytes(measured.compact),'bounded legacy bytes; exact FSRS state.');
// Existing maps are not truncated or rewritten. A subsequent valid legacy
// answer is appended once, as an event array, not again as a duplicate key.
r(`var priorHistory=${JSON.stringify(measured.retained)},newEvent=[srsFold(priorHistory)[0],'after-map',3,'self-rating'],mixed=srsObserve(priorHistory,newEvent);
 var oracle=srsObserve(priorHistory,newEvent,true);`);
assert(r('JSON.stringify(mixed.observations)===JSON.stringify(priorHistory.observations)'));
assert(r('mixed.events.length===priorHistory.events.length+1'));
assert(r('JSON.stringify(srsFold(mixed))===JSON.stringify(srsFold(oracle))'));
r(`var targetCard=cardFor('你好');book['你好']={...targetCard,seen:2,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:Date.now()-864e5,memorySrs:{meaning:mixed}};persist();`);
const restore=makeApp(app.storage,'#learn',null,{adaptive:true,legacyStorage:true,now:before});
assert.equal(restore.run("JSON.stringify(srsFold(book['你好'].memorySrs.meaning))"),r('JSON.stringify(srsFold(mixed))'));
// Two devices diverge on the same skill. Test the real save merger, not a
// replacement utility: raw retained evidence survives both merge directions.
const result=JSON.parse(r(`JSON.stringify((()=>{
 const time=Date.now(),e=[time,'shared',3,'assembly'],f=[time,'shared',1,'hint'],g=[time+864e5,'phone',3,'game'],h=[time+2*864e5,'tablet',3,'game'];
 const left={base:null,events:[],observations:{[JSON.stringify(e)]:e,[JSON.stringify(g)]:g}};
 const right={base:null,events:[f,h],observations:{[JSON.stringify(f)]:f}};
 const wrap=history=>({'hanzi-garden-v1':{'好':{h:'好',memorySrs:{assembly:history}}}});
 const merged=mergeSave(wrap({base:null,events:[]}),wrap(left),wrap(right)),reverse=mergeSave(wrap({base:null,events:[]}),wrap(right),wrap(left));
 const history=merged['hanzi-garden-v1']['好'].memorySrs.assembly;
 return {history,canonical:srsCanonicalHistory(history),equal:JSON.stringify(history)===JSON.stringify(reverse['hanzi-garden-v1']['好'].memorySrs.assembly)};
})())`));
assert(result.equal);assert.equal(Object.keys(result.history.observations).length,3);
assert.equal(result.canonical.events.length,3);assert.equal(result.canonical.events[0][2],1,'failure wins same board');
assert(result.canonical.events.some(e=>e[1]==='phone'));assert(result.canonical.events.some(e=>e[1]==='tablet'));
console.log('Mixed existing retained + legacy array histories: both device events kept, same-board failure wins, reload parity.');

// Real game finish before midnight, then a different unfinished game.
// The app stays open; a fresh non-play route after midnight compacts only
// yesterday's finished render cache. Preserve all cards, grades, plans,
// completion bits, timestamps and the unfinished checkpoint.
r("startAdaptiveDueTurn([{id:'你好',card:targetCard,rows:[{skill:'face'}]}]);pick(0);pick(1)");
app.flush();r("$('#grade-yes').click()");
assert(r('playSession.finished'));
const finishedId=r('playSession.id');
r("go('#review/due')");
assert(!r(`navigationData.sessions[${JSON.stringify(finishedId)}].compacted`),'same-day cache remains');
r(`var otherCard=cardFor('好');book['好']={...otherCard,seen:2,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:Date.now()-864e5};persist();startAdaptiveDueTurn([{id:'好',card:otherCard,rows:[{skill:'face'}]}]);pick(0);go('#review/due');`);
const activeId=r('playSession.id');
assert(!r(`navigationData.sessions[${JSON.stringify(activeId)}].finished`));
const snapshot=JSON.parse(r('JSON.stringify(navigationData.sessions)')),bookBefore=r('JSON.stringify(book)');
r(`Date.now=()=>${after};go('#review')`);
const compacted=JSON.parse(r('JSON.stringify(navigationData.sessions)'));
assert(compacted[finishedId].compacted);
assert.deepEqual(compacted[activeId],snapshot[activeId]);
for(const key of ['context','activities','completed','skillAnswers','skillAnsweredAt','updated','finished'])assert.deepEqual(compacted[finishedId][key],snapshot[finishedId][key]);
assert(Object.values(compacted[finishedId].boards).every(b=>b.complete&&!b.tiles));
assert.equal(r('JSON.stringify(book)'),bookBefore);
assert(bytes(compacted[finishedId])<bytes(snapshot[finishedId]));
const reopened=makeApp(app.storage,'#review/due',null,{adaptive:true,legacyStorage:true,now:after});
assert.equal(reopened.run(`currentDueTurn().id`),activeId);
console.log('PWA midnight without reload: finished session',bytes(snapshot[finishedId]),'→',bytes(compacted[finishedId]),'bytes; unfinished game survives and resumes.');
