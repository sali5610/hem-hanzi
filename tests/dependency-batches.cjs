const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const qa=run(`(()=>{
 const cases=hskLessons.map(l=>lessonContext(l.id));
 cases.push(...[1,4,7,10,13].map(i=>({type:'challenge',ids:[i,i+1,i+2],origin:'#learn'})));
 const results=[];
 for(const ctx of cases){
  const s=makeSession(ctx),g=groupsForSession(s);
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
assert.equal(run(`(()=>{const g=groupsForSession(makeSession(lessonContext(1)));
 return JSON.stringify([...new Set(g.batchNumbers.words)].map(n=>g.words.reduce((sum,b,i)=>sum+(g.batchNumbers.words[i]===n?b.length:0),0)))})()`),'[4,5,2]');
assert.equal(run("groupAvailable(makeSession(lessonContext(1)),'words',0)"),false);
const previous=makeApp();
previous.run(`{const s=makeSession(lessonContext(1));delete s.groupPlanVersion;
 s.boards['0:0']={complete:true};navigationData.sessions[s.id]=s;navPersist()}`);
const restored=makeApp(previous.storage);
assert.equal(restored.run("getSession('lesson-1').groupPlanVersion"),undefined);
assert.equal(restored.run("getSession('lesson-1').boards['0:0'].complete"),true);
console.log('Dependency batches: all lessons and challenge sets, cap, coverage, matching safety, unlock sequence and legacy checkpoint preservation.');
