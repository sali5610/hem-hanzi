const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const qa=run(`(()=>{
 const cases=hskLessons.map(l=>lessonContext(l.id));
 cases.push(...[1,4,7,10,13].map(i=>({type:'challenge',ids:[i,i+1,i+2],origin:'#learn'})));
 const results=[];
 for(const ctx of cases){
  const s=makeSession(ctx),g=groupsForSession(s);
  const old=groupsForSession({...s,groupPlanVersion:1});
  const singletonCount=plan=>s.activities.reduce((sum,a)=>{const totals=new Map();plan[a.key].forEach((b,i)=>{const n=plan.batchNumbers[a.key][i];totals.set(n,(totals.get(n)||0)+b.length)});return sum+(a.pool.length>1?[...totals.values()].filter(n=>n===1).length:0)},0);
  if(singletonCount(g)>singletonCount(old))throw Error('More singleton groups: '+ctx.ids);
  for(const a of s.activities){
   const k=a.key,batches=new Map();
   const ids=g[k].flat().map(cardId).sort(),expected=a.pool.map(cardId).sort();
   if(JSON.stringify(ids)!==JSON.stringify(expected))throw Error('Lost or duplicated cards: '+ctx.ids+' '+k);
   for(let i=0;i<g[k].length;i++){
    const b=g[k][i],num=g.batchNumbers[k][i];
    batches.set(num,(batches.get(num)||0)+b.length);
    if(recognition(k)&&b.some((c,j)=>b.slice(j+1).some(d=>visualConflict(c,d))))throw Error('Ambiguous recognition board');
    if(k==='words'&&b.some((c,j)=>j&&b[j-1].h.length>c.h.length))throw Error('Long word before short word');
   }
   if([...batches.values()].some(n=>n>12))throw Error('Group exceeds 12 cards');
   const html=lessonGroupChoices(s,a);
   if((html.match(/class="activity-row group-choice"/g)||[]).length!==batches.size)throw Error('Subround exposed as independent group');
  }
  for(const n of g.nodes.words.flat()){
   if(n.deps.some(d=>g.locations.get(d).batch>g.locations.get(n).batch))throw Error('Future prerequisite');
  }
  const first=packedNextPosition(s);
  if(!first)throw Error('Missing starting position');
  let count=0;
  for(let p=first;p;p=packedNextPosition(s)){
   if(!groupAvailable(s,s.activities[p.index].key,p.page))throw Error('Locked round selected');
   s.boards[p.index+':'+p.page]={complete:true};count++;
  }
  if(count!==packedPositions(s).length)throw Error('Deadlock in '+ctx.ids);
  results.push(count);
 }
 return results;
})()`);
assert.equal(qa.length,20);
// Real Lesson 1: three coherent learning groups instead of fragmented rank buckets.
assert.equal(run(`(()=>{const g=groupsForSession({...makeSession(lessonContext(1)),groupPlanVersion:1});
 return JSON.stringify([...new Set(g.batchNumbers.words)].map(n=>g.words.reduce((sum,b,i)=>sum+(g.batchNumbers.words[i]===n?b.length:0),0)))})()`),'[4,5,2]');
assert.equal(run("groupAvailable(makeSession(lessonContext(1)),'words',0)"),false);
const previous=makeApp();
previous.run(`{const s=makeSession(lessonContext(1));delete s.groupPlanVersion;
 s.boards['0:0']={complete:true};navigationData.sessions[s.id]=s;navPersist()}`);
const restored=makeApp(previous.storage);
assert.equal(restored.run("getSession('lesson-1').groupPlanVersion"),undefined);
assert.equal(restored.run("getSession('lesson-1').boards['0:0'].complete"),true);
console.log('Dependency batches: all lessons and challenge sets, cap, coverage, matching safety, unlock sequence and legacy checkpoint preservation.');

const summary=run(`(()=>{
 const result=[];
 for(const version of [1,2]){
  const g=groupsForSession({...makeSession(lessonContext(2)),groupPlanVersion:version});
  const counts=new Map();
  g.radicals.forEach((b,i)=>{const n=g.batchNumbers.radicals[i];counts.set(n,(counts.get(n)||0)+b.length)});
  result.push([...counts.values()]);
 }
 return JSON.stringify(result);
})()`);
console.log('Lesson 2 radical groups old/new:',summary);
const [oldSizes,newSizes]=JSON.parse(summary);
assert(newSizes.every(n=>n>=2&&n<=12),'Lesson 2 has an avoidable singleton radical group: '+summary);
assert.equal(newSizes.reduce((a,b)=>a+b,0),oldSizes.reduce((a,b)=>a+b,0));
// 37 independent items, including an already completed first batch.
run(`{
 const keys=['radicals','assembly','characters','words'];
 const nodes=Array.from({length:37},(_,i)=>({key:'radicals',card:{h:String(i)},deps:[]}));
 const batches=[nodes.slice(0,12),nodes.slice(12,24),nodes.slice(24,36),nodes.slice(36)]
  .map(radicals=>({radicals,assembly:[],characters:[],words:[]}));
 const prefix=JSON.stringify(batches[0]);
 balanceCurriculumBatches(batches,nodes,keys,12,1);
 if(JSON.stringify(batches[0])!==prefix)throw Error('Played prefix changed');
 if(batches.some(b=>b.radicals.length===1||b.radicals.length>12))throw Error('Singleton tail');
 if(new Set(batches.flatMap(b=>b.radicals)).size!==37)throw Error('Missing radical');
}`);
const saved=makeApp();
saved.run(`{
 const s=makeSession(lessonContext(2));s.groupPlanVersion=1;
 const g=groupsForSession(s),i=s.activities.findIndex(a=>a.key==='radicals');
 for(let p=0;p<g.batchNumbers.radicals.filter(n=>n===1).length*2;p++)s.boards[i+':'+p]={complete:true};
 navigationData.sessions[s.id]=s;navPersist();
}`);
const savedBefore=saved.run("JSON.stringify(getSession('lesson-2').boards)");
const oldFirst=saved.run("JSON.stringify(groupsForSession(getSession('lesson-2')).radicals[0].map(cardId))");
const migrated=makeApp(saved.storage);
assert.equal(migrated.run("getSession('lesson-2').groupPlanVersion"),2);
assert.equal(migrated.run("JSON.stringify(getSession('lesson-2').boards)"),savedBefore);
assert.equal(migrated.run("JSON.stringify(groupsForSession(getSession('lesson-2')).radicals[0].map(cardId))"),oldFirst);
console.log('Balanced singleton tail and saved prefix migration checked.');
