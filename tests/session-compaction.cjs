// Finished sessions from before today drop board snapshots at boot and keep results, receipts and shape evidence.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {makeApp}=require('./game-harness.cjs')
const NAV='hanzi-match-navigation-v1'
let app=makeApp(),run=s=>app.run(s)
function finishPage(){
 const mode=run('mode')
 const after=()=>{app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()")}
 if(mode===4)while(run('matched<total()')){run("{const t=assemblyWords[assemblyIndex],used=new Set();assemblySlots=t.parts.map(h=>{const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id});checkAssembly();continueAssembly();if($('#detail').open)$('#continue').click()}");after()}
 else if(mode===3)while(run('matched<total()')){run("{selected=[];for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>!t.done&&t.text===h&&!selected.includes(i)))}");after()}
 else while(run('matched<total()')){run("{selected=[];const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j)}");after()}
}
function playLesson(n){run(`go('#learn');startLesson(${n})`);let g=0;while(!run(`lessonComplete(${n})`)){finishPage();if(!run(`lessonComplete(${n})`))run("$('#nextstage').onclick()");app.flush();if(++g>80)throw Error('stalled '+n)}}
for(const n of [1,2,3,4])playLesson(n)
// Lesson 5 left half-way: an unfinished session must stay exact.
run("go('#learn');startLesson(5)");finishPage();app.flush()
run("go('#learn')")
const yesterday=Date.now()-2*864e5
run(`for(const id of ['lesson-1','lesson-2','lesson-4'])navigationData.sessions[id].updated=${yesterday}
 navigationData.sessions['lesson-4'].context.adaptiveSrs=true
 navigationData.sessions['lesson-2'].boards['0:0']={complete:true,recallSubstituted:true}
 navPersist()`)
const nav=()=>JSON.parse(app.storage.get(NAV))
const before=nav()
const shapes=run('JSON.stringify([...knownAssemblyShapes()].sort())')
const results=run("JSON.stringify([book,navigationData.coverage,lessonState.done,[1,2,3,4].map(lessonComplete)])")
// What the learner sees for finished lessons: street/cover progress, lesson heading and the lesson activity menu.
const view=()=>run("JSON.stringify([1,2].map(n=>[lessonActivityProgress(n),completionText(n),(renderLessonPage(n),$('#lessonpage').innerHTML.match(/data-(?:group|activity)[^>]*>|Đã học|Chưa mở/g))]))")
const seen=view()
assert(before.sessions['lesson-1'].boards&&Object.keys(before.sessions['lesson-1'].boards).length>3,'fixture has boards')
assert(JSON.parse(shapes).length>0,'fixture acknowledges at least one non-radical shape')

app=makeApp(app.storage)
const after=nav(),size=x=>JSON.stringify(x).length
const s1=after.sessions['lesson-1'],s2=after.sessions['lesson-2']
assert.equal(s1.compacted.version,2)
assert.deepEqual(Object.keys(s1.boards).sort(),Object.keys(before.sessions['lesson-1'].boards).filter(k=>before.sessions['lesson-1'].boards[k].complete).sort(),'completion marks kept')
assert(Object.values(s1.boards).every(b=>JSON.stringify(b)==='{"complete":true}'||JSON.stringify(b)==='{"complete":true,"reviewSkipped":true}'),'marks only')
assert.equal(s1.compacted.boards,Object.keys(before.sessions['lesson-1'].boards).length)
assert.equal(JSON.stringify(s2.boards['0:0']),'{"complete":true,"recallSubstituted":true}','recall substitution mark kept')
assert(!after.sessions['lesson-3'].compacted&&size(after.sessions['lesson-3'])===size(before.sessions['lesson-3']),'today stays whole')
assert(!after.sessions['lesson-4'].compacted,'adaptive session left alone')
assert.equal(JSON.stringify(after.sessions['lesson-5']),JSON.stringify(before.sessions['lesson-5']),'unfinished session exact')
for(const id of ['lesson-1','lesson-2']){
 const a=after.sessions[id],b=before.sessions[id]
 for(const k of Object.keys(b))if(!['boards','reviewReplacedBoards'].includes(k))assert.equal(JSON.stringify(a[k]),JSON.stringify(b[k]),id+' keeps '+k)
}
assert(size(s1)<size(before.sessions['lesson-1'])*.2,'lesson-1 shrinks by more than 80%: '+size(s1)+' vs '+size(before.sessions['lesson-1']))
assert.equal(run('JSON.stringify([...knownAssemblyShapes()].sort())'),shapes,'shape evidence unchanged')
assert.equal(view(),seen,'progress, heading and lesson menu unchanged')
{const now=JSON.parse(run("JSON.stringify([book,navigationData.coverage,lessonState.done,[1,2,3,4].map(lessonComplete)])")),was=JSON.parse(results)
 const diff=[];['book','coverage','lessonState','complete'].forEach((n,i)=>{if(JSON.stringify(now[i])!==JSON.stringify(was[i])){if(n==='book'){for(const k of new Set([...Object.keys(now[0]),...Object.keys(was[0])]))if(JSON.stringify(now[0][k])!==JSON.stringify(was[0][k]))diff.push('book.'+k+' '+JSON.stringify(was[0][k])?.slice(0,160)+' → '+JSON.stringify(now[0][k])?.slice(0,160))}else {if(n==='lessonState'){for(const k of new Set([...Object.keys(now[2]),...Object.keys(was[2])]))if(JSON.stringify(now[2][k])!==JSON.stringify(was[2][k]))diff.push('lessonState.'+k+' '+JSON.stringify(was[2][k])?.slice(0,200)+' → '+JSON.stringify(now[2][k])?.slice(0,200))}else diff.push(n)}}})
 assert.deepEqual(diff.slice(0,6),[],'results unchanged')}
// A session compacted by version 1 (marks dropped) is repaired on the next boot.
{
 const v1=JSON.parse(app.storage.get(NAV));v1.sessions['lesson-1'].boards={};v1.sessions['lesson-1'].compacted.version=1
 app.storage.set(NAV,JSON.stringify(v1));app=makeApp(app.storage)
 const fixed=nav().sessions['lesson-1']
 assert.equal(fixed.compacted.version,2)
 assert(run("lessonActivityProgress(1).every(a=>a.done===a.total)"),'v1 session shows complete progress again')
 assert.equal(view(),seen,'v1 repair restores the same view')
}
// Second boot changes nothing.
const once=app.storage.get(NAV);app=makeApp(app.storage);assert.equal(app.storage.get(NAV),once,'idempotent')
// Portable export validation accepts compacted sessions.
const server=fs.readFileSync('worker/portable-progress-validation.mjs','utf8')
const extract=s=>s.slice(s.indexOf('const TRANSFER_LIMIT='),s.indexOf('  return data;',s.indexOf('const TRANSFER_LIMIT='))+'  return data;'.length).replace('export function','function')
const validate=vm.runInNewContext("const saveKeys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];\n"+extract(server)+"\n}\nvalidateTransferData;")
const compactedOnly={...after,sessions:{'lesson-1':s1}}
assert.doesNotThrow(()=>validate({[NAV]:compactedOnly}))
// Sync: a compacted copy wins over an untouched full copy; a newer remote replay still wins.
const mergeSave=vm.runInNewContext(fs.readFileSync('public/save-merge.js','utf8')+'\nmergeSave;')
const cBase={[NAV]:before},cLocal={[NAV]:after},pick1=x=>JSON.stringify(x[NAV].sessions['lesson-1'])
assert.equal(pick1(mergeSave(cBase,cLocal,cBase)),JSON.stringify(s1),'local compaction wins over untouched remote')
assert.equal(pick1(mergeSave(cBase,cBase,cLocal)),JSON.stringify(s1),'remote compaction wins over untouched local')
const replay=JSON.parse(JSON.stringify(cBase));replay[NAV].sessions['lesson-1'].updated=Date.now();replay[NAV].sessions['lesson-1'].finished=false
assert.equal(mergeSave(cBase,cLocal,replay)[NAV].sessions['lesson-1'].finished,false,'newer remote replay wins')
// A bookmarked old #play route cannot restore a completion-only snapshot or create a new grade.
const afterCompactionBook=app.storage.get('hanzi-garden-v1')
assert.doesNotThrow(()=>run("go(sessionLink(getSession('lesson-1')))"))
assert(run("currentView!=='play'"),'compacted session returns to its origin')
assert.equal(app.storage.get('hanzi-garden-v1'),afterCompactionBook,'stale route does not regrade')
// Replay and later lessons still work after compaction.
run("go('#learn');startLesson(1)");assert.equal(run("playSession.id"),'lesson-1');assert(run('total()>0'))
run("go('#learn')");playLesson(6);assert(run('lessonComplete(6)'))
console.log('Session compaction OK',size(before.sessions['lesson-1']),'→',size(s1),'bytes for lesson 1; results, shapes, receipts, sync and export preserved')
