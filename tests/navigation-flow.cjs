const assert=require('assert');
const {makeApp}=require('./game-harness.cjs');
let app=makeApp(),run=s=>app.run(s);
assert.equal(run('currentView'),'learn');assert.equal(run('studiedLesson(3)'),false);run('startLesson(3)');assert.equal(run('currentView'),'play');assert.equal(run('studiedLesson(3)'),false);run("go('#learn')");assert.equal(run('unlockedLesson(2)'),true);
run('startLesson(1)');assert.equal(run('currentView'),'play');assert.equal(run('activeActivity().key'),'radicals');
// A hidden mismatch and a position hint must not change memory records.
assert(run('isHiddenMemoryBoard()'));
const memoryBefore=run('JSON.stringify(book)');
run('pick(0);pick(tiles.findIndex(t=>t.key!==tiles[0].key))');
app.flush();
assert.equal(run('JSON.stringify(book)'),memoryBefore);
run("$('#hint').onclick()");
app.flush();
assert.equal(run('JSON.stringify(book)'),memoryBefore);
// A due, previously missed card stays due after a successful hidden match.
{
 const test=makeApp(), play=test.run;
 play("startLesson(1);const target=tiles[0].d;book[target.h]={...target,seen:3,tier:2,lastQualifiedAt:1,nextReviewAt:2,needsReview:true,upgradeTimes:[]};pick(0);pick(tiles.findIndex((t,i)=>i>0&&t.key===tiles[0].key))");
 test.flush();
 assert.equal(play('book[target.h].tier'),2);
 assert.equal(play('book[target.h].nextReviewAt'),2);
 assert.equal(play('book[target.h].lastQualifiedAt'),1);
 assert.equal(play('book[target.h].needsReview'),true);
 assert(play('matched===1'));
}
// A partial memory flip survives navigation and reload, including tile order.
run('pick(0)');const flipped=run('JSON.stringify(tiles)'),token=run('roundToken');run("go('#lesson/1')");assert.equal(run('currentView'),'lesson');run('startLesson(1)');assert.equal(run('selected[0]'),0);assert.equal(run('JSON.stringify(tiles)'),flipped);assert.equal(run('roundToken'),token);
// Persist a successful match before its animation timer resolves. Restore exactly once.
run('pick(tiles.findIndex((t,i)=>i!==selected[0]&&t.key===tiles[selected[0]].key))');const xp=run('progress.xp');assert.equal(run("queuedTransition.kind"),'match');
app=makeApp(app.storage,'#play/lesson-1');assert.equal(run('matched'),1);assert.equal(run('tiles.filter(t=>t.done).length'),2);assert.equal(run('progress.xp'),xp);assert.equal(run('roundToken'),token);
function finishPage(){
 const mode=run('mode');if(mode===4){while(run('matched<total()')){run("{const t=assemblyWords[assemblyIndex],used=new Set();assemblySlots=t.parts.map(h=>{const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id});checkAssembly();continueAssembly();if($('#detail').open)$('#continue').click()}");app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");}}
 else if(mode===3){while(run('matched<total()')){run("{const answer=activeWords[wordIndex].h;for(const h of wordTiles(activeWords[wordIndex])){pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)))}}");app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");}}
 else {while(run('matched<total()')){run("{selected=[];const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&t.key===tiles[i].key);pick(i);pick(j)}");app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");}}
}
assert.equal(run('typeof switchRecognitionFormat'),'undefined','recognition mode is not user-switchable');
assert.equal(run("$('#matchtype').hidden"),false);
assert.equal(run("$('#matchtype').textContent"),'Úp · Chữ – chữ');
assert.equal(run('mode'),0);
assert.equal(run('matched'),1);assert.equal(run('roundToken'),token);
finishPage();run("$('#nextstage').onclick()");assert.equal(run('mode'),1);
assert.equal(run("$('#matchtype').textContent"),'Ngửa · Chữ – hình');
finishPage();run("$('#nextstage').onclick()");assert.equal(run('activeActivity().key'),'assembly');
assert.equal(run('activityComplete(1,"radicals")'),false);
for(let n=1;n<=15;n++){
 if(n>1)run(`startLesson(${n})`);
 let guard=0;while(!run(`lessonComplete(${n})`)){finishPage();if(!run(`lessonComplete(${n})`))run("$('#nextstage').onclick()");if(++guard>50)throw Error('Activity progression stalled');}
 assert.equal(run(`lessonCount(${n})`),4);if(n<15)assert.equal(run(`unlockedLesson(${n+1})`),true);
 console.log('Lesson',n,': all four activities required, all pages accounted for');
}
run("go('#review');startContext({type:'mix',ids:[1,2,3],origin:'#review'})");assert.equal(run('playSession.activities.length'),4);assert.equal(run('total()')<=12,true);
run("go('#learn');startContext({type:'challenge',ids:[1,2,3],origin:'#learn'})");assert.equal(run('hints'),1);
// URL navigation and study-card Back return to the exact board without points duplication.
run('pick(0)');const before=run('JSON.stringify(tiles)');run("showDetail(cardFor('好'))");assert(run("location.hash.startsWith('#card/')"));run('history.back()');assert.equal(run('currentView'),'play');assert.equal(run('JSON.stringify(tiles)'),before);assert.equal(run('selected.length'),1);
run("go('#collection')");assert.equal(run('currentView'),'collection');run('history.back()');assert.equal(run('currentView'),'play');
// Explicit collection entry (tab, notebook, garden, legacy filter entry) starts at top.
 // Browser Back and card close retain the parent scroll and expanded collection rows.
{
 const nav=makeApp(),r=nav.run;
 r("$('#notebook').onclick();window.scrollY=860;collectionRows=21;go('#review');window.scrollY=450");
 r("history.back()");
 assert.equal(r('currentView'),'collection');
 assert.equal(r('window.scrollY'),860);
 assert.equal(r('collectionRows'),21);
 r("showDetail(cardFor('好'));window.scrollY=0;history.back()");
 assert.equal(r('window.scrollY'),860);
 assert.equal(r('collectionRows'),21);
 r("go('#learn');window.scrollY=700");
 r("$('#mainnav [data-nav=\\\"collection\\\"]').onclick({button:0,preventDefault(){}})");
 assert.equal(r('currentView'),'collection');
 assert.equal(r('window.scrollY'),0);
 assert.equal(r('collectionRows'),21);
 r("window.scrollY=900;$('#mainnav [data-nav=\\\"collection\\\"]').onclick({button:0,preventDefault(){}})");
 assert.equal(r('window.scrollY'),0);
 r("window.scrollY=800;go('#learn');$('#garden').onclick()");
 assert.equal(r('window.scrollY'),0);
 r("window.scrollY=600;go('#review');openCollection('all')");
 assert.equal(r('window.scrollY'),0);
 console.log('PASS: explicit collection entry starts at top; history/detail Back retains scroll and rows.');
}
// Partial word and assembly interactions survive a full app reload.
run("go('#learn');startLesson(2,'assembly')");
run('chosenPiece=assemblyPieces.find(p=>p.h===assemblyWords[assemblyIndex].parts[0]).id;placeAssembly(0)');
const slots=run('JSON.stringify(assemblySlots)'),pieces=run('JSON.stringify(assemblyPieces)');
app=makeApp(app.storage,'#play/lesson-2');assert.equal(run('JSON.stringify(assemblySlots)'),slots);assert.equal(run('JSON.stringify(assemblyPieces)'),pieces);
run("go('#lesson/2');startLesson(2,'words')");run('pick(tiles.findIndex(t=>t.text===activeWords[wordIndex].h[0]))');
const wordBoard=run('JSON.stringify(tiles)');app=makeApp(app.storage,'#play/lesson-2');assert.equal(run('selected.length'),1);assert.equal(run('JSON.stringify(tiles)'),wordBoard);
run("go('#collection');startContext({type:'review',selection:true,reviewIds:['好'],ids:[1],origin:'#collection'})");
assert.equal(run("playSession.context.selection"),true);assert.equal(run("playSession.activities.find(a=>a.key==='characters').pool.length"),1);assert.equal(run("playSession.activities.find(a=>a.key==='characters').pool[0].h"),'好');
console.log('PASS: partial assembly and word restoration; selected-card review scope.');
const legacy=makeApp(new Map(),'#learn',{current:3,done:{1:{0:true,1:true,2:true},2:{0:true,1:true,2:true}},selected:[3]});assert.equal(legacy.run('unlockedLesson(3)'),true);assert.equal(legacy.run('lessonComplete(1)'),false);
console.log('PASS: routes, reload, pending-match recovery, no duplicate XP, partial flips, switching activities, coverage, preserved legacy access, mix, challenge and browser Back.');
