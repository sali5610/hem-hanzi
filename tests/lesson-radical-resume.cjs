const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const boards='JSON.stringify(activityBoards(activeActivity()).map(board=>board.map(cardId)))';
// Only pre-P3.3 sessions participate in legacy curriculum migration.
const legacyStart=`{const s=makeSession(lessonContext(1),'all',true);
 setPackedStart(s);navigationData.sessions[s.id]=s;navPersist();go(sessionLink(s));}`;
const fresh=makeApp().run;
fresh(legacyStart);
assert.equal(fresh('playSession.componentPlanVersion'),undefined);
for(const setup of ['activeActivity().pool=activeActivity().pool.slice(0,3)','activeActivity().boardBreaks=[3]']){
 const old=makeApp();
 old.run(legacyStart+setup+";playSession.boards['0:0'].complete=true;playSession.completed=['radicals'];navigationData.coverage[1]={radicals:[activeActivity().pool[0].h]};navPersist()");
 const restored=makeApp(old.storage).run;
 restored("playSession=getSession('lesson-1');configureSession()");
 assert.equal(restored("playSession.componentPlanVersion"),undefined);
 assert.equal(restored(boards),fresh(boards));
 assert.equal(restored("playSession.completed.includes('radicals')"),false);
 assert.equal(restored("Boolean(playSession.boards['0:0'])"),false);
 assert.equal(restored('navigationData.coverage[1].radicals.length'),1);
}
// A genuine new session must retain its component plan and partial board.
const current=makeApp();
current.run('startLesson(1);pick(0);savePlayState()');
assert.equal(current.run('playSession.componentPlanVersion'),2);
assert.equal(current.run('activeActivity().pool.every(d=>d.radical&&!d.componentOnly)'),true);
assert.equal(current.run('selected.length'),1);
const snapshot=current.run("JSON.stringify(getSession('lesson-1'))");
const plan=current.run(boards);
const reload=makeApp(current.storage).run;
assert.equal(reload("JSON.stringify(getSession('lesson-1'))"),snapshot);
reload("playSession=getSession('lesson-1');configureSession()");
assert.equal(reload(boards),plan);
assert.equal(reload("playSession.boards[boardKey()].selected.length"),1);
console.log('Legacy radical pool repair and versioned component checkpoint preservation PASS');
