const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const fresh=makeApp().run;
fresh('startLesson(1)');
const boards='JSON.stringify(activityBoards(activeActivity()).map(board=>board.map(cardId)))';
for(const setup of ['activeActivity().pool=activeActivity().pool.slice(0,3)','activeActivity().boardBreaks=[3]']){
 const old=makeApp();
 old.run('startLesson(1);'+setup+";playSession.boards['0:0'].complete=true;playSession.completed=['radicals'];navigationData.coverage[1]={radicals:[activeActivity().pool[0].h]};navPersist()");
 const restored=makeApp(old.storage).run;
 restored("playSession=getSession('lesson-1');configureSession()");
 assert.equal(restored(boards),fresh(boards));
 assert.equal(restored("playSession.completed.includes('radicals')"),false);
 assert.equal(restored("Boolean(playSession.boards['0:0'])"),false);
 assert.equal(restored('navigationData.coverage[1].radicals.length'),1);
}
console.log(fresh('activityBoards(activeActivity()).map(board=>board.length)'));
