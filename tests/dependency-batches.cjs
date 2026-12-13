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
assert.equal(run(`(()=>{const g=groupsForSession({...makeSession(lessonContext(1),'all',true),groupPlanVersion:1});
 return JSON.stringify([...new Set(g.batchNumbers.words)].map(n=>g.words.reduce((sum,b,i)=>sum+(g.batchNumbers.words[i]===n?b.length:0),0)))})()`),'[4,5,2]');
assert.equal(run("groupAvailable(makeSession(lessonContext(1)),'words',0)"),false);
const previous=makeApp();
previous.run(`{const s=makeSession(lessonContext(1),'all',true);delete s.groupPlanVersion;
 s.boards['0:0']={complete:true};navigationData.sessions[s.id]=s;navPersist()}`);
const restored=makeApp(previous.storage);
assert.equal(restored.run("getSession('lesson-1').groupPlanVersion"),undefined);
assert.equal(restored.run("getSession('lesson-1').boards['0:0'].complete"),true);
console.log('Dependency batches: all lessons and challenge sets, cap, coverage, matching safety, unlock sequence and legacy checkpoint preservation.');

const summary=run(`(()=>{
 const result=[];
 for(const version of [1,2]){
  const g=groupsForSession({...makeSession(lessonContext(2),'all',true),groupPlanVersion:version});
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
 const s=makeSession(lessonContext(2),'all',true);s.groupPlanVersion=1;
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

// P3.3: all fresh assembly pieces are taught or already acquired, without stroke cards or SRS changes.
{
 const app=makeApp(),run=app.run;
 const count=run(`(()=>{
  let count=0;
  for(const ctx of [...hskLessons.map(l=>lessonContext(l.id)),...[1,4,7,10,13].map(i=>({type:'challenge',ids:[i,i+1,i+2],origin:'#learn'}))]){
   const s=makeSession(ctx),g=groupsForSession(s),known=knownAssemblyShapes();
   for(const group of g.nodes.assembly)for(const node of group){
    if(!playableAssemblyTask(node.card))throw Error('Stroke in assembly '+node.card.h);
    for(const [i,h] of node.card.parts.entries())if(!assemblyPartRadical(node.card,i)&&!known.has(h)){
     const dep=node.deps.find(d=>d.card.componentOnly&&d.card.h===h);
     if(!dep||g.locations.get(dep).batch>g.locations.get(node).batch)throw Error('Missing component '+node.card.h+' '+h);
     count++;
    }
   }
  }
  return count;
 })()`);
 assert(count>0);
 run(`{
  const s=makeSession(lessonContext(1)),i=s.activities.findIndex(a=>a.key==='radicals'),g=groupsForSession(s);
  const page=2*g.radicals.findIndex(b=>b.some(d=>d.componentOnly));
  const shape=g.radicals[page/2].find(d=>d.componentOnly);
  const before=JSON.stringify(book);record(shape,false);record(shape,true);
  if(JSON.stringify(book)!==before)throw Error('Component SRS changed');
  recordLessonCoverage(1,'radicals',[shape]);
  if(lessonCoverageSet(1,'radicals').has(shape.h))throw Error('Fake coverage');
  s.index=i;s.page=page;s.boards[i+':'+page]={complete:true,format:'text',roundHits:[shape]};
  navigationData.sessions[s.id]=s;navPersist();
 }`);
 const saved=run("JSON.stringify(getSession('lesson-1'))");
 const restored=makeApp(app.storage);
 assert.equal(restored.run("JSON.stringify(getSession('lesson-1'))"),saved,'Versioned component checkpoint changed on reload');
 assert.equal(restored.run("assemblyShapeCard('乛')===null&&assemblyShapeCard('𠃌')===null&&assemblyShapeCard('亻')===null"),true);
 console.log('P3.3: '+count+' explicit shape dependencies; saved plan and SRS isolation passed');
}

// Shape-only recognition in review opens the existing detail without a recall grade.
{
 const app=makeApp(),run=app.run;
 run(`(()=>{
  const s=makeSession({type:'review',ids:[1],reviewIds:[cardId(cardFor('你'))],origin:'#review'}),g=groupsForSession(s);
  s.index=s.activities.findIndex(a=>a.key==='radicals');s.page=2*g.radicals.findIndex(b=>b.some(d=>d.componentOnly))+1;
  navigationData.sessions[s.id]=s;navPersist();go(sessionLink(s));
  const first=tiles.findIndex(t=>t.d.componentOnly),second=tiles.findIndex((t,j)=>j!==first&&matchingTiles(tiles[first],t));
  if(first<0||second<0)throw Error('Missing component pair');
  const before=JSON.stringify(book);pick(first);pick(second);settleTransition();
  if(JSON.stringify(book)!==before||playSession.pendingGrade||!roundHits.some(d=>d.componentOnly)||!$('#detail').open||!$('#review-grade').hidden)throw Error('Component review mutation');
  if(!$('#detailbody').innerHTML.includes('Nhận diện hình dạng'))throw Error('Missing component detail');
 })()`);
}

// P3.4: evidence survives a partial due-board replacement, but never an unacknowledged match.
{
 const {run}=makeApp();
 run(`(()=>{
  const s=makeSession(lessonContext(1)),g=groupsForSession(s),i=s.activities.findIndex(a=>a.key==='radicals'),k=g.radicals.findIndex(b=>b.some(d=>d.componentOnly)),shape=g.radicals[k].find(d=>d.componentOnly),p=i+':'+2*k,q=i+':'+(2*k+1);
  const check=(expected,message)=>{if(knownAssemblyShapes().has(shape.h)!==expected)throw Error(message)};
  s.boards[p]={complete:true,format:'text',roundHits:[shape]};navigationData.sessions[s.id]=s;check(false,'One format');
  s.boards[q]={complete:true,format:'image',roundHits:[shape]};check(true,'Unfinished session');
  s.reviewReplacedBoards={[p]:[s.boards[p]]};s.boards[p]={complete:true,reviewSkipped:true};check(true,'Archived board');
  s.reviewReplacedBoards[p]=[{complete:false,format:'text',roundHits:[shape],tiles:[{done:true,d:shape},{done:true,d:shape}]}];check(true,'Archived partial board');
  s.reviewReplacedBoards[p][0].pendingMatchPreview={d:shape};check(false,'Unacknowledged match');
  delete s.reviewReplacedBoards[p][0].pendingMatchPreview;s.reviewReplacedBoards[p][0].tiles[0].done=false;check(false,'Incomplete match');
 })()`);
}
// Starting a fresh session or choosing a page must not write the outgoing board to it.
{
 const {run}=makeApp();
 run(`(()=>{startLesson(1);pick(0);const old=playSession,key=boardKey(old),snap=JSON.stringify(captureBoard());startLesson(1,'radicals',0);
 if(JSON.stringify(old.boards[key])!==snap||selected.length!==1)throw Error('Same-board resume');
 old.finished=true;startLesson(1);if(playSession===old||navigationData.sessions[old.id]===old||selected.length)throw Error('Outgoing board overwrote new session');})()`);
}

// P3.6: complete manual and related-due turns using the actual answer,
// acknowledgment, grade and next-board handlers rather than marking boards done.
for(const context of [{type:'review',ids:[1],reviewIds:['你','你好'],origin:'#review'},
 {type:'review',dueBatch:true,relatedDue:2,started:true,ids:[],reviewIds:['你好'],origin:'#review/due'}]){
 const {run}=makeApp();
 const result=run(`(()=>{
  const ctx=${JSON.stringify(context)},s=makeSession(ctx);if(ctx.dueBatch)s.id='due-turn-fixture';
  setPackedStart(s);navigationData.sessions[s.id]=s;navPersist();go(sessionLink(s));let boards=0,answers=0;
  while(!s.finished){
   if(++boards>40||total()<=0||total()>12)throw Error('Invalid board');let guard=0;
   while(matched<total()||$('#detail').open||(mode===4&&assemblyRevealed)){
    if(++guard>100)throw Error('Board stalled');
    if($('#detail').open){$(s.pendingGrade?'#grade-yes':'#continue').click();continue}
    if(mode===4&&assemblyRevealed){continueAssembly();continue}
    if(mode===4){const t=assemblyWords[assemblyIndex],used=new Set();for(const [i,h] of t.parts.entries()){const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);chosenPiece=p.id;placeAssembly(i)}checkAssembly()}
    else if(mode===3){for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));settleTransition()}
    else{const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j);settleTransition()}
    answers++;
   }
   if(!captureBoard().complete||pendingMatchPreview||s.pendingGrade)throw Error('Checkpoint not acknowledged');
   if(!s.finished)$('#nextstage').onclick();
  }
  return {boards,answers};
 })()`);
 assert(result.boards>=4&&result.answers>=4);
}

// Fresh single-activity boards follow the same no-stroke rule, but explicitly
// legacy reconstruction retains the original pool and board indices.
{
 const {run}=makeApp();
 run(`(()=>{let rejected=[];
 for(const l of hskLessons){const ctx=lessonContext(l.id),old=makeSession(ctx,'assembly',true),fresh=makeSession(ctx,'assembly');const a=old?.activities[0].pool||[],b=fresh?.activities[0].pool||[];
 if(!b.every(playableAssemblyTask)||b.length!==a.filter(playableAssemblyTask).length)throw Error('Direct assembly pool');
 rejected.push(...a.filter(t=>!playableAssemblyTask(t)).map(t=>t.h));}
 if(!rejected.length)throw Error('No legacy fixture');const ctx={type:'review',ids:[1],reviewIds:[rejected[0]],origin:'#review'};
 if(makeSession(ctx,'assembly')||!makeSession(ctx,'assembly',true)?.activities[0].pool.some(t=>!playableAssemblyTask(t)))throw Error('Legacy compatibility');
 })()`);
}
// Resume a completed current mix board without writing its snapshot into
// the next board, even when the request starts inside that mix.
{
 const {run}=makeApp();
 run(`(()=>{const ctx={type:'mix',ids:[1],origin:'#review'};navigationData.coverage[1]={radicals:[targetsFor(1,'radicals')[0]]};startContext(ctx);const s=playSession,pos=boardKey();let guard=0;
 while(matched<total()||$('#detail').open){if(++guard>80)throw Error('Mix stalled');if($('#detail').open){$(s.pendingGrade?'#grade-yes':'#continue').click();continue}const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>i!==j&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j);settleTransition()}
 const old=JSON.stringify(s.boards[pos]);if(!s.boards[pos].complete)throw Error('Old board incomplete');startContext(ctx);
 if(boardKey()===pos||JSON.stringify(s.boards[pos])!==old||s.boards[boardKey()].complete)throw Error('Mix resume overwritten');})()`);
}
