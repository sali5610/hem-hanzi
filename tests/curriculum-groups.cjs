const assert = require('node:assert/strict');
const {run} = require('./game-harness.cjs').makeApp();
const results = run(`[
 ...hskLessons.map(l=>lessonContext(l.id)),
 {type:'mix',ids:[1,2,3]},
 {type:'challenge',ids:[1,2,3]},
 {type:'review',dueBatch:true,ids:[],reviewIds:['你好']}
].map(ctx=>{
 const s=makeSession(ctx);playSession=s;
 const groups=groupsForSession(s);
 const pages=s.activities.reduce((n,a)=>n+activityPages(a,s),0);
 let visited=0,firstAssembly=-1,lastRadical=-1;
 while(true){
  const key=s.activities[s.index].key, at=s.index+':'+s.page;
  if(!groupAvailable(s,key,s.page)||s.boards[at]?.complete)throw Error(at);
  if(key==='radicals')lastRadical=visited;
  if(key==='assembly'&&firstAssembly===-1)firstAssembly=visited;
  s.boards[at]={complete:true};visited++;
  const next=nextPosition();if(!next)break;
  Object.assign(s,next);
 }
 return {visited,pages,firstAssembly,lastRadical,withinLimit:s.activities.every(a=>groups[a.key].every(b=>b.length<=12))};
})`);
for(const result of results){
 assert.equal(result.visited,result.pages);
 assert(result.withinLimit);
}
assert(results[0].firstAssembly>0 && results[0].firstAssembly<results[0].lastRadical);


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
