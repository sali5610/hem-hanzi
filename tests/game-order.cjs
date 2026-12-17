const assert=require('node:assert/strict');
const {run,flush}=require('./game-harness.cjs').makeApp();
// V2 permits mixed word lengths in one group, but short prerequisites must still precede longer words.
for(let lesson=1;lesson<=15;lesson++){
 for(const type of ['lesson','challenge','mix']){
  const ctx={type,lesson,ids:[lesson]};
  assert.equal(run(`(()=>{const s=makeSession(${JSON.stringify(ctx)});return s.activities.every((a,i)=>(
   !i||s.activities[i-1].group<=a.group)&&
   (a.key!=='characters'||a.pool.every(d=>d.h.length===1))&&
   (a.key!=='words'||activityBoards(a,s).every(b=>b.every((d,j)=>d.h.length>=2&&(!j||b[j-1].h.length<=d.h.length)))))})()`),true,JSON.stringify(ctx));
 }
}
for(let lesson=1;lesson<=15;lesson++){
 for(const type of ['lesson','challenge','mix']){
  const ctx={type,lesson,ids:[lesson]};
  assert.equal(run(`(()=>{const s=makeSession(${JSON.stringify(ctx)}),g=groupsForSession(s);return g.nodes.words.flat().every(n=>n.deps.every(dep=>{
   const a=g.locations.get(dep),b=g.locations.get(n);
   if(!a||!b||a.batch>b.batch)return false;
   if(dep.key!=='words'||a.batch<b.batch)return true;
   return a.page<b.page||(a.page===b.page&&g.nodes.words[a.page].indexOf(dep)<g.nodes.words[b.page].indexOf(n));
  }))})()`),true,JSON.stringify(ctx));
 }
}
run("var session=makeSession({type:'review',dueBatch:true,ids:[],reviewIds:['星期日','没关系','西安饭店'],origin:'#review'});session.id='order-test';navigationData.sessions[session.id]=session;go(sessionLink(session))");
let steps=0;
while(!run('playSession.finished')){
 if(++steps>500)throw Error('Did not finish');
 if(run("$('#detail').open")){run("$('#grade-yes').click()");continue}
 if(run('matched===total()&&!assemblyRevealed')){run("$('#continue-round').click()");continue}
 run(`if(mode===3){for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)))}
 else if(mode===4){const used=new Set();assemblySlots=assemblyWords[assemblyIndex].parts.map(h=>{const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id});checkAssembly();continueAssembly()}
 else{const i=tiles.findIndex(t=>!t.done);pick(i);pick(tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(tiles[i],t)))}`);
 flush();
}
assert.equal(run("wordTiles(cardFor('西安饭店')).join('+')"),'西安+饭店');
console.log('15 lessons, challenges, mixes and complete due turn passed');

for(let lesson=1;lesson<=15;lesson++){
 assert.equal(run(`(()=>{const s=makeSession(lessonContext(${lesson}));const pool=s.activities.find(a=>a.key==='radicals').pool;return pool.every(d=>d.componentOnly?cardId(d)==='shape-'+d.h&&!!assemblyShapeCard(d.h):lessonRadicalCards.get(d.h)?.senseId===cardId(d))&&new Set(pool.map(d=>d.h)).size===pool.length})()`),true);
}
assert.equal(run("characterPath([cardFor('妈')]).pieces.some(d=>d.h==='馬')"),true);
assert.equal(run("lessonPath([1]).tasks.some(d=>d.h==='您' && d.parts.length>=2)"),true);
