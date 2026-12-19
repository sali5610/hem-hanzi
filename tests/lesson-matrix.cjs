// Phase 3 interaction matrix: all 15 lessons through the real handlers, then replay, mix, challenge and due.
// Every board: size cap, unambiguous pairs, complete word and assembly pieces, taught radicals.
// Every board: one wrong move first (no progress), hint on the first board of each activity,
// one partial-selection reload per lesson (rotating activity), then a correct solve.
const assert=require('node:assert/strict')
const {makeApp}=require('./game-harness.cjs')
let app=makeApp(),run=s=>app.run(s)
const stats={boards:0,wrong:0,hints:0,reloads:0,checks:0}
const ok=(cond,msg)=>{stats.checks++;assert(cond,msg)}

function detail(){run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()")}

function invariants(where){
 const r=JSON.parse(run(`JSON.stringify((()=>{
  const out={mode,limit:REVIEW_BOARD_LIMIT,problems:[]}
  if(mode===4){
   out.size=assemblyWords.length
   const taught=new Set(hskLessons.filter(l=>l.id<=(playSession.context.lesson||15)).flatMap(l=>poolFor('radicals',lessonContext(l.id))).map(c=>radicalByForm.get(c.h)||c.h))
   for(const t of assemblyWords){
    const branches=knowledgeComponentMap(t.h).branches.get(t.h)||[]
    for(const g of t.parts){const radical=branches.find(p=>p.glyph===g)?.radical||radicalByForm.get(g)
     if(radical&&lessonRadicalCards.has(radical)&&playSession.context.type==='lesson'&&!taught.has(radical))out.problems.push('untaught radical '+g+' in '+t.h)}
   }
  }else if(mode===3){
   out.size=activeWords.length
  }else{
   out.size=tiles.length/2
   tiles.forEach((t,i)=>{const n=tiles.filter((u,j)=>j!==i&&matchingTiles(t,u)).length;if(n!==1)out.problems.push('tile '+i+' '+(t.text||t.d?.h)+' matches '+n)})
  }
  return out})())`))
 ok(r.size>0&&r.size<=r.limit,where+' board size '+r.size)
 ok(r.problems.length===0,where+' '+r.problems.slice(0,5).join('; '))
 return r.mode
}

function wrongMove(where,mode){
 const before=run('matched')
 const moved=run(`(()=>{
  if(mode===4){const t=assemblyWords[assemblyIndex];const ids=assemblyPieces.map(p=>p.id)
   const wrong=assemblyPieces.find(p=>!t.parts.includes(p.h))
   const slots=t.parts.map((h,i)=>assemblyPieces.find(p=>p.h===h&&true).id)
   if(wrong)slots[0]=wrong.id;else if(t.parts.length>1&&t.parts[0]!==t.parts[1])slots.reverse();else return false
   if(new Set(slots).size!==slots.length)return false
   assemblySlots=slots;checkAssembly();return true}
  if(mode===3){const need=wordTiles(activeWords[wordIndex]),used=[]
   const order=[...need];if(order.length>1&&order[0]!==order[1])order.reverse();else{const other=tiles.findIndex(t=>!t.done&&!need.includes(t.text));if(other<0)return false;order[0]=tiles[other].text}
   for(const h of order){const i=tiles.findIndex((t,i)=>!t.done&&t.text===h&&!used.includes(i));if(i<0)return false;used.push(i)}
   selected=[];used.forEach(pick);return true}
  selected=[];const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&!matchingTiles(tiles[i],t))
  if(j<0)return false;pick(i);pick(j);return true})()`)
 app.flush()
 if(!moved)return
 stats.wrong++
 ok(run('matched')===before,where+' wrong move must not score')
 if(mode!==4)ok(run('selected.length')===0&&!run('locked'),where+' wrong move must release selection')
}

function partialReload(where,mode){
 const hash=run('location.hash')
 if(mode===4)run('chosenPiece=assemblyPieces.find(p=>p.h===assemblyWords[assemblyIndex].parts[0]).id;placeAssembly(0)')
 else run(`selected=[];pick(tiles.findIndex(t=>!t.done))`)
 const state=run(mode===4?'JSON.stringify([assemblySlots,assemblyPieces.map(p=>p.id),assemblyIndex,matched])':'JSON.stringify([selected,tiles.map(t=>[t.key,!!t.done]),matched])')
 app=makeApp(app.storage,hash);stats.reloads++
 ok(run('currentView')==='play',where+' reload stays in play')
 const after=run(mode===4?'JSON.stringify([assemblySlots,assemblyPieces.map(p=>p.id),assemblyIndex,matched])':'JSON.stringify([selected,tiles.map(t=>[t.key,!!t.done]),matched])')
 ok(after===state,where+' partial selection survives reload')
 if(mode!==4)run('selected=[];render()')
}

// Pieces are generated per assembly task and per word: check each one when it is on screen.
function pieceCheck(mode,where){
 const problem=run(mode===4?`(()=>{const t=assemblyWords[assemblyIndex],have=assemblyPieces.map(p=>p.h);for(const g of t.parts){const i=have.indexOf(g);if(i<0)return 'missing piece '+g+' for '+t.h;have.splice(i,1)}return ''})()`
  :`(()=>{const w=activeWords[wordIndex],have=tiles.filter(t=>!t.done).map(t=>t.text);for(const h of wordTiles(w)){const i=have.indexOf(h);if(i<0)return 'word '+w.h+' lacks '+h;have.splice(i,1)}return ''})()`)
 ok(!problem,where+' '+problem)
}
function solve(mode,where){
 if(mode===4){while(run('matched<total()')){pieceCheck(4,where);run("{const t=assemblyWords[assemblyIndex],used=new Set();assemblySlots=t.parts.map(h=>{const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id});checkAssembly();continueAssembly();if($('#detail').open)$('#continue').click()}");app.flush();detail()}}
 else if(mode===3){while(run('matched<total()')){pieceCheck(3,where);run("{selected=[];for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>!t.done&&t.text===h&&!selected.includes(i)))}");app.flush();detail()}}
 else while(run('matched<total()')){run("{selected=[];const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j)}");app.flush();detail()}
 app.flush();detail()
}

function playBoard(where,{reload=false,hint=false}={}){
 const mode=invariants(where)
 stats.boards++
 wrongMove(where,mode)
 if(hint){const before=run('matched');run("$('#hint').onclick()");app.flush();detail();stats.hints++;ok(run('matched')>=before,where+' hint')}
 if(reload&&run('matched<total()'))partialReload(where,mode)
 solve(mode,where)
 ok(run('matched===total()'),where+' board complete')
}

function playUntil(label,done,{reloadActivity=-1}={}){
 let guard=0,lastKey='',activityIndex=-1,reloaded=false
 while(!run(done)){
  const key=run('activeActivity()?.key||mode')
  const first=key!==lastKey
  if(first){lastKey=key;activityIndex++}
  playBoard(label+' '+key+' page '+run('playSession.page'),{hint:first,reload:!reloaded&&activityIndex===reloadActivity&&(reloaded=true)})
  if(!run(done))run("$('#nextstage').onclick()")
  app.flush()
  if(++guard>80)throw Error(label+' stalled')
 }
}

for(let n=1;n<=15;n++){
 run(`go('#learn');startLesson(${n})`)
 playUntil('lesson '+n,`lessonComplete(${n})`,{reloadActivity:(n-1)%4})
 ok(run(`ACTIVITY_DEFS.every(a=>activityComplete(${n},a.key))`),'lesson '+n+' activities complete')
 ok(run(`hskCards.filter(c=>c.lesson===${n}&&!c.support).every(c=>book[cardId(c)]?.seen>0||book[cardId(c)]?.cleanRounds>0)`),'lesson '+n+' cards seen')
 if(n<15)ok(run(`unlockedLesson(${n+1})`),'lesson '+(n+1)+' unlocked')
}
console.log('Matrix lessons 1–15:',stats.boards,'boards,',stats.wrong,'wrong moves,',stats.hints,'hints,',stats.reloads,'reloads')

// Replay keeps completion and plays through the same handlers.
run("go('#learn');startLesson(4)")
ok(run("playSession.context.type")==='lesson','replay is a lesson session')
playUntil('replay 4','playSession.finished')
ok(run('lessonComplete(4)'),'replay keeps completion')

for(const [label,ctx] of [['mix',"{type:'mix',ids:[13,14,15],origin:'#review'}"],['challenge',"{type:'challenge',ids:[1,2,3],origin:'#learn'}"]]){
 run(`go('#review');startContext(${ctx})`)
 playUntil(label,'playSession.finished')
}

// Due review: make a handful of studied cards due, start the first planned group and play it through.
// Legacy: make a handful of cards due and start the first planned group. FSRS: let time pass until cards are due.
if(run('SRS_ACTIVE')){run('var shifted=Date.now()+90*864e5;Date.now=()=>shifted');run("go('#review/due');startDueTurn()")}
else{run(`for(const c of hskCards.filter(c=>c.lesson<=2&&!c.support).slice(0,6))book[cardId(c)].nextReviewAt=1;navPersist()`);run("go('#review/due');startDueTurn(pendingDueGroups()[0].map(cardId))")}
ok(run("playSession.context.type")==='review','due turn started')
playUntil('due','playSession.finished')

console.log('Lesson matrix OK',stats.boards,'boards ·',stats.wrong,'wrong moves ·',stats.hints,'hints ·',stats.reloads,'reloads ·',stats.checks,'checks')
