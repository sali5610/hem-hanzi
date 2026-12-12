const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp(new Map(),'#learn',null,{legacyStorage:true});
// Foundation: verify actual curriculum pools and dependencies, not merely
// static lesson fields. Cross-lesson introductions are deliberate.
const catalogue=JSON.parse(run(`JSON.stringify((()=>{
 const errors=[],support=new Map(),crossLesson=[];
 const keys=['radicals','assembly','characters','words'];
 for(const l of hskLessons){
  const ctx=lessonContext(l.id),s=makeSession(ctx),groups=groupsForSession(s);
  const chars=poolFor('characters',ctx),words=poolFor('words',ctx);
  for(const w of words)for(const h of w.h)if(!chars.some(c=>c.h===h))errors.push(['character',l.id,cardId(w),h]);
  for(const key of keys){
   const pool=poolFor(key,ctx),seen=new Set();
   for(const c of pool){
    const coverage=coverageKey(c,key);
    if(seen.has(coverage))errors.push(['coverage',l.id,key,coverage]);
    seen.add(coverage);
    if(!c.radical&&!hskCards.some(x=>cardId(x)===cardId(c)))support.set(cardId(c),c.h);
   }
  }
  for(const w of words)for(const p of wordPrerequisites(w)){
   const node=groups.nodes.words.flat().find(n=>n.id===cardId(w));
   const dep=node?.deps.find(n=>n.key==='words'&&n.id===cardId(p));
   if(!dep||!words.some(x=>cardId(x)===cardId(p)))errors.push(['prerequisite',l.id,cardId(w),cardId(p)]);
   else {
    const from=groups.locations.get(dep),to=groups.locations.get(node);
    if(!from||!to||from.batch>to.batch||from.page>to.page||
      (from.page===to.page&&groups.nodes.words[to.page].indexOf(dep)>=groups.nodes.words[to.page].indexOf(node)))errors.push(['order',l.id,cardId(w),cardId(p)]);
   }
   if(!w.prerequisiteOnly&&p.lesson>w.lesson)crossLesson.push([w.h,p.h]);
  }
 }
 return {errors,support:[...support.keys()].sort(),crossLesson};
})())`));
assert.deepEqual(catalogue.errors,[]);
assert.deepEqual(catalogue.support,['一点','出租','关系','好玩','售货','客气','服务','有点','面条'].sort(),'review generated support identity changes explicitly');
assert.deepEqual(catalogue.crossLesson.map(x=>x.join('/')).sort(),['女朋友/朋友','男朋友/朋友','西安饭店/西安','西安饭店/饭店'].sort());
const coverage=JSON.parse(run(`JSON.stringify((()=>{
 const prior=navigationData.coverage;
 try{
  const cards=lessonCharacters([7]).filter(c=>c.h==='班');
  const ids=cards.map(cardId),all=targetsFor(7,'characters'),other=all.filter(x=>!ids.includes(x));
  const a=cards.find(c=>cardId(c)==='班-class-7'),b=cards.find(c=>cardId(c)==='part-7-班');
  navigationData.coverage={7:{characters:other.slice()}};
  recordLessonCoverage(7,'characters',[a]);
  const onlyClass=activityComplete(7,'characters'),afterClass=[...navigationData.coverage[7].characters];
  recordLessonCoverage(7,'characters',[b]);
  const both=activityComplete(7,'characters');
  navigationData.coverage={7:{characters:[...other,'班']}};
  const historical=activityComplete(7,'characters'),unchanged=navigationData.coverage[7].characters.includes('班')&&!navigationData.coverage[7].characters.includes('班-class-7');
  return {ids,onlyClass,afterClass,both,historical,unchanged,assembly:coverageKey(a,'assembly'),oldSnapshot:coverageKey({h:'班',senseId:'part-7-班'},'characters')};
 }finally{navigationData.coverage=prior}
})())`));
assert.equal(coverage.ids.length,2);
assert.equal(coverage.onlyClass,false);
assert.ok(coverage.afterClass.includes('班-class-7'));
assert.ok(!coverage.afterClass.includes('part-7-班'));
assert.equal(coverage.both,true);
assert.equal(coverage.historical,true);
assert.equal(coverage.unchanged,true);
assert.equal(coverage.assembly,'班');
assert.equal(coverage.oldSnapshot,'part-7-班');
console.log('Catalogue prerequisites and independent recognition coverage; historical coverage preserved PASS');

(async()=>{
 const {legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 const {buildIdentityRegistry,seedIdentity,lessonIdentity,legacyToRecords,recordsToLegacy}=await import('../public/storage-model-v2.mjs');
 const {HSK1_IDENTITY}=await import('../public/storage-identity-hsk1.mjs');
 const {LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,LEGACY_RADICAL_FORMS}=await import('../public/storage-legacy-catalog.mjs');
 const data=JSON.parse(run('JSON.stringify([...hskCards,...lessonRadicalCards.values()])'));
 const forms=JSON.parse(run('JSON.stringify([...radicalByForm])'));
 const registry=buildIdentityRegistry(data,forms),frozen=legacyIdentityRegistry();
 assert.deepEqual(registry.conflicts,[]);
 const liveIds=[...new Set(data.filter(c=>!c.radical).map(c=>c.senseId||c.h))].sort();
 assert.deepEqual(liveIds,Object.keys(HSK1_IDENTITY.cards).sort());
 assert.deepEqual(liveIds,[...new Set(LEGACY_CARD_DESCRIPTORS.map(d=>d[0]))].sort());
 assert.deepEqual([...new Set(data.filter(c=>c.radical).map(c=>c.h))].sort(),[...LEGACY_RADICALS].sort());
 assert.deepEqual(forms.map(x=>JSON.stringify(x)).sort(),LEGACY_RADICAL_FORMS.map(x=>JSON.stringify(x)).sort());
 for(const id of liveIds)assert.equal(registry.resolve(id),frozen.resolve(id),id);
 // Nine synthesized support words are real legacy acquisition IDs outside
 // the frozen HSK1 card list. Retain them losslessly, do not guess aliases.
 const supportBook=Object.fromEntries(catalogue.support.map(h=>[h,{h,kind:'word',support:true,seen:2,tier:1,nextReviewAt:1234}]));
 const save={'hanzi-garden-v1':supportBook,'hanzi-match-navigation-v1':{version:1,coverage:{7:{characters:['班']}},sessions:{}}};
 const bundle=legacyToRecords(save,frozen);
 for(const id of catalogue.support){
  assert.equal(frozen.resolve(id,supportBook[id]),seedIdentity('legacy',id));
  assert.ok(bundle.records.some(r=>r.kind==='card'&&r.path.at(-1)===id&&r.cardId===seedIdentity('legacy',id)));
 }
 assert.deepEqual(recordsToLegacy(bundle).save,save);
 // Future lessons need a level/edition namespace. No inferred cross-level
 // equivalence: explicit globalSenseId only; duplicate conflicting IDs fail closed.
 const a={h:'示',kind:'character',senseId:'future-a',globalSenseId:seedIdentity('character','future-sense-a')};
 const b={...a,senseId:'future-b',globalSenseId:seedIdentity('character','future-sense-b')};
 const c={...b,senseId:'future-a'};
 const future=buildIdentityRegistry([a,b,c]);
 assert.deepEqual(future.conflicts,['future-a']);
 assert.equal(future.resolve('future-a'),seedIdentity('legacy','future-a'));
 assert.equal(future.resolve('future-b'),b.globalSenseId);
 assert.equal(new Set(Array.from({length:6},(_,i)=>lessonIdentity('course','edition',i+1,1))).size,6);
 console.log('Frozen HSK1 registry parity, generated support round-trip, future lesson namespace and conflicting IDs PASS');
})().catch(error=>{console.error(error);process.exitCode=1});
