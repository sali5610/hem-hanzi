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
    if(k==='characters'&&s.characterBoardVersion){
     if(b.length>(s.characterBoardVersion===1?6:12)||new Set(b.map(c=>c.h)).size!==b.length)throw Error('Invalid character board');
     if(ctx.type==='lesson'&&b.length<4)throw Error('Short lesson board '+ctx.ids);
     if(new Set(b.map(cardImage)).size!==b.length)throw Error('Duplicate art on character board');
    }else if(recognition(k)&&b.some((c,j)=>b.slice(j+1).some(d=>visualConflict(c,d))))throw Error('Ambiguous recognition board');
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

// Non-radical shapes remain assembly pieces only.
{
 const app=makeApp(),run=app.run;
 run(`(()=>{
  const target={type:'review',ids:[],reviewIds:['识'],origin:'#review'};
  const contexts=[...hskLessons.map(l=>lessonContext(l.id)),...[1,4,7,10,13].map(i=>({type:'challenge',ids:[i,i+1,i+2]})),{type:'mix',ids:[1,2,3]},target,{...target,dueBatch:true,relatedDue:2}];
  for(const ctx of contexts){
   const s=makeSession(ctx),g=groupsForSession(s);
   if(g.radicals.flat().some(d=>d.componentOnly||!lessonRadicalCards.has(radicalByForm.get(d.h)||d.h)))throw Error('Non-radical in Game 1');
   if(!g.assembly.flat().every(playableAssemblyTask))throw Error('Stroke task');
   if(ctx.reviewIds&&!g.assembly.flat().some(t=>t.h==='识'&&t.parts.includes('只')))throw Error('Lost assembly');
  }
  const s=makeSession(target),a=s.activities.find(a=>a.key==='radicals'),shape=assemblyShapeCard('只');
  s.componentPlanVersion=1;a.pool.push(shape);
  const g=packedCurriculumGroups(s),i=s.activities.indexOf(a),k=g.radicals.findIndex(b=>b.includes(shape)),real=g.radicals[k].find(d=>!d.componentOnly);
  if(!real)throw Error('Need mixed fixture');
  s.index=i;s.page=k*2;
  s.boards[boardKey(s)]={tiles:[shape,real,shape,real].map(d=>({d,done:d===shape})),selected:[1],matched:1,roundHits:[shape],lastMatch:{d:shape},pendingMatchPreview:{d:shape}};
  navigationData.sessions[s.id]=s;navPersist();
 })()`);
 const restored=makeApp(app.storage);
 restored.run(`(()=>{
  const s=getSession('review-practice'),g=groupsForSession(s),b=s.boards[boardKey(s)];
  if(g.radicals.flat().some(d=>d.componentOnly)||b.tiles.length!==2||b.selected[0]!==0||b.matched||b.pendingMatchPreview)throw Error('Stale shape');
  for(const pos of packedPositions(s)){
   if(!groupAvailable(s,s.activities[pos.index].key,pos.page))throw Error('Blocked after restore');
   s.boards[pos.index+':'+pos.page]={complete:true};
  }
 })()`);
 console.log('Radical-only recognition, assembly and v1 resume passed');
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

// Cross-lesson collisions and the actual lesson 8 saved/new page boundaries.
{
 const {run}=makeApp();
 run(`(()=>{
  const images=new Map();
  for(const {id} of hskLessons){
   const s=makeSession(lessonContext(id)),a=s.activities.find(a=>a.key==='characters');
   const boards=activityBoards(a,s);
   if(activityPages(a,s)!==boards.length*2)throw Error('Missing matching format');
   for(const c of a.pool){
    const asset=cardImage(c);
    if(!asset||images.has(asset)&&images.get(asset)!==c.h)throw Error('Shared character illustration '+c.h);
    images.set(asset,c.h);
   }
  }
  const s=makeSession(lessonContext(8));
  const old={...s};delete old.characterBoardVersion;
  if(groupsForSession(old).characters[1].map(c=>c.h).join('')!=='生看')throw Error('Saved board moved');
  playSession=s;s.index=s.activities.findIndex(a=>a.key==='characters');
  const boards=groupsForSession(s).characters;
  for(const [i,b] of boards.entries()){
   for(const page of [2*i,2*i+1]){
    lessonPage=page;
    if(lessonChunk('characters').map(cardId).join()!==b.map(cardId).join())throw Error('Format mismatch');
   }
  }
  const pair=boards.flat().filter(c=>['医','生'].includes(c.h));
  tiles=pair.map((d,key)=>({d,key,image:true}));
  if(!tiles.some(t=>boardArt(t).includes('professional-badge.webp'))||!tiles.every(t=>boardArt(t).includes('<img')))throw Error('Missing illustration');
  for(const [a,b,close] of [['professional-badge','part-533b',true],['first-symptom','part-75c5',true],['l7-70b9','part-949f',false],['surname-hu','l7-5206',false],
   ['modern-am','modern-pm',false],['part-4eca','part-6628',true],['part-8bfb','part-4e60',false],
   ['part-7c73','part-996d',false],['part-679c','modern-approved-scene-apple',true],
   ['part-9762','part-6761',true],['part-6821','l8-5b66-6821',false]]){
   tiles=[a,b].map((name,key)=>({d:hskCards.find(c=>cardImage(c)==='hsk/'+name),key,image:true}));
   for(const tile of tiles){
    const html=boardArt(tile);
    if(!html.includes('<img')||html.includes('scene-caption')!==close)throw Error('Scene cue '+a+' '+b);
   }
  }
  const activeTimeSession=playSession;
  for(const saved of [s,old]){
   playSession=saved;
   tiles=[...schoolArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.map(t=>t.d.h).join('/')!=='学生/老师/同学/学校/上课/下课/学习/读书/写/小学/中学/大学/校/读/习/生/院'||tiles.some(t=>!boardArt(t).includes('.webp?v=school-20261228')||boardArt(t).includes('scene-caption')))throw Error('School artwork');
   tiles=[...foodArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.map(t=>t.d.h).join('/')!=='米/饭/米饭/饺/饺子/包子/面/面条儿/饭'||tiles.some(t=>!boardArt(t).includes('.webp?v=food-20261228')||boardArt(t).includes('scene-caption')))throw Error('Food artwork');
   tiles=[...marketArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.map(t=>t.d.h).join('/')!=='苹果/水果/果/多/少/斤/买/卖/钱'||tiles.some(t=>!boardArt(t).includes('.webp?v=market-20261228')||boardArt(t).includes('scene-caption')))throw Error('Market artwork');
   tiles=[...transportArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.map(t=>t.d.h).join('/')!=='车/出租车/开车/坐/坐/火车/飞机/机场/大兴机场'||tiles.some(t=>!boardArt(t).includes('.webp?v=transport-20261228')||boardArt(t).includes('scene-caption')))throw Error('Transport artwork');
   tiles=[...calendarArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.map(t=>t.d.h).join('/')!=='昨天/今天/明天/星期/月/期/去年/今/明年'||tiles.some(t=>!boardArt(t).includes('.webp?v=calendar-20261228')||boardArt(t).includes('scene-caption')))throw Error('Calendar artwork');
   tiles=[...medicalArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.length!==9||!tiles.some(t=>t.d.h==='医'&&t.d.lesson===11)||tiles.some(t=>!boardArt(t).includes('.webp?v=medical-20261228')||boardArt(t).includes('scene-caption')))throw Error('Medical artwork');
   tiles=[...timeArtwork].map((path,key)=>({d:hskCards.find(c=>cardImage(c)===path),key,image:true}));
   if(tiles.length!==18||tiles.slice(9).map(t=>t.d.h).join('-')!=='上-午-下-早-早上-早-时-间-现')throw Error('Time artwork count');
   for(const tile of tiles){
    const html=boardArt(tile);
    if(!html.includes('.webp?v=time-20261228')||html.includes('scene-caption'))throw Error('Time picture hidden');
   }
  }
  playSession=activeTimeSession;
  const assets=new Set(hskCards.map(cardImage));
  for(const asset of [...captionScenes.flatMap(group=>[...group]),...shortSceneCues.keys()]){
   if(!assets.has(asset))throw Error('Unknown caption asset '+asset);
  }
  for(const cue of shortSceneCues.values())if(!cue||cue.length>18||/\\p{Script=Han}/u.test(cue))throw Error('Invalid caption '+cue);
  if(characterBoards(Array.from('一二三四五六七八九十百千万两',h=>({h}))).map(b=>b.length).join()!=='7,7')throw Error('Unbalanced tail');
  if(characterBoards(Array.from('一二三四五六七八九十百千万两',h=>({h})),undefined,6).map(b=>b.length).join()!=='5,5,4')throw Error('Unbalanced legacy tail');
  if(characterBoards([{h:'班'},{h:'班'}]).length!==2)throw Error('Identical written prompts');
 })()`);
 console.log('Character matching: distinct artwork, paired formats, restored lesson 8, balanced tail.');
}
