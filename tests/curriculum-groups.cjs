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
