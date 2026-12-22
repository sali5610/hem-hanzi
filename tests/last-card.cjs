const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
for(const [activity,card,delay] of [['characters','好',200],['words','你好',200]]){
 const {run,advance}=makeApp();
 run("window.matchMedia=q=>({matches:!/prefers-reduced-motion/.test(q)});startContext({type:'review',ids:[1],reviewIds:["+JSON.stringify(card)+"],origin:'#review'},"+JSON.stringify(activity)+")");
 if(activity==='assembly'){
  run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly()");
 }else if(activity==='words'){
  run("for(const h of activeWords[0].h)pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)))");
 }else run('pick(0);pick(1)');
 assert.equal(run("$('.last-match').classList.contains('popup-visible')"),true);
 advance(delay-1);
 assert.equal(run("$('#detail').open"),false);
 advance(1);
 assert.equal(run("$('#detail').open"),true);
 run("$('#grade-yes').click()");
 assert.equal(run("$('#round-actions').hidden"),false);
 assert.equal(run("$('.last-match').classList.contains('popup-visible')"),true,activity);
 advance(4999-delay);
 assert.equal(run("$('.last-match').classList.contains('popup-visible')"),true,activity);
 advance(1);
 assert.equal(run("$('.last-match').classList.contains('popup-visible')"),false,activity);
}
const {run,advance}=makeApp();
run("window.matchMedia=q=>({matches:!/prefers-reduced-motion/.test(q)});startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'characters');progress.autoDetail=true;pick(0);pick(1)");
advance(200);
assert.equal(run("$('#detail').open"),true);
run("showRoundResults()");
assert.equal(run("$('#complete').open"),false);
advance(10000);
assert.equal(run("$('#detail').open"),true);
run("$('#grade-yes').click()");
assert.equal(run("$('#detail').open"),false);
assert.equal(run("$('#round-actions').hidden"),false);
console.log('Final-match card keeps its full lifetime; detailed card stays until explicitly closed.');

{
 const app=makeApp(),run=app.run;
 run('startLesson(1)');
 assert.equal(run("$('.last-match').hidden"),true);
 run("pick(0);pick(tiles.findIndex((t,i)=>i>0&&t.key===tiles[0].key))");
 app.flush();
 assert.equal(run("$('.last-match').hidden"),false);
 const reopened=makeApp(app.storage,run('location.hash'));
 assert.equal(reopened.run("$('.last-match').hidden"),false);
 assert.match(run("renderLesson(cardFor('好'))"),/play-card-notes/);
 run("go('#collection')");
 assert.doesNotMatch(run("renderLesson(cardFor('好'))"),/play-card-notes/);
}

for (const [activity, card] of [['characters', '好'], ['words', '你好']]) {
 const app = makeApp();
 const {run} = app;
 run(`
 const plays = [];
 Audio = class {
  play(){plays.push(this.src);return Promise.resolve()}
  pause(){this.paused=true}
 };
 startContext({type:'review',ids:[1],reviewIds:[${JSON.stringify(card)}],origin:'#review'},${JSON.stringify(activity)});
 if (mode === 3) {
  for (const h of activeWords[0].h) pick(tiles.findIndex((tile,i)=>tile.text===h&&!selected.includes(i)));
 } else {pick(0);pick(1)}
 const matchReading = activeSpeech;
 speakCards([lastMatch.d]);
 `);
 app.advance(200);
 run("$('#listen').onclick({currentTarget:$('#listen')})");
 assert.equal(run('plays.length'), 1, activity);
 assert.equal(run('activeSpeech === matchReading && !matchReading.audio.paused'), true, activity);
 run("matchReading.audio.onended(); $('#listen').onclick({currentTarget:$('#listen')})");
 assert.equal(run('plays.length'), 2, activity);
 assert.equal(run('plays[0] === plays[1]'), true, activity);
}

// The first match starts one source only, even if opening the card prepares
// the same recording while decoding is still in flight.
(async () => {
 const app = makeApp();
 app.run(`
 const starts = [], downloads = [];
 let finishDecode;
 fetch = url => {
  downloads.push(url);
  return Promise.resolve({ok:true,arrayBuffer:async()=>({})});
 };
 Audio = class {
  play(){throw Error('Unexpected media fallback')}
 };
 audioContext = {
  state:'running', destination:{},
  decodeAudioData:()=>new Promise(resolve=>{finishDecode=resolve}),
  createGain:()=>({gain:{},connect(){},disconnect(){}}),
  createBufferSource:()=>({
   connect(){},disconnect(){},stop(){},
   start(){starts.push(this)}
  })
 };
 startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'characters');
 pick(0);pick(1);
 `);
 app.advance(200);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(app.run('downloads.length'),1);
 assert.equal(app.run('starts.length'),0);
 app.run('finishDecode({})');
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(app.run('starts.length'),1);
 assert.equal(app.run('activeSpeech.source === starts[0]'),true);
 app.run('starts[0].onended()');
 assert.equal(app.run('activeSpeech'),null);
 assert.equal(app.run('starts.length'),1);
 console.log('First correct match plays one decoded recording through card opening.');
})().catch(error=>{console.error(error);process.exitCode=1});

// Compact quick cards never duplicate compound explanations; the full reader retains them.
{
 const {run}=makeApp();
 run("mode=3;var france=hskCards.find(d=>d.h==='法国');updateQuick(france,null)");
 assert.doesNotMatch(run("$('#quickcard').innerHTML"),/Vì sao ghép như vậy|Mẹo nhớ/);
 assert.match(run("$('#quickcard').innerHTML"),/法国/);
 assert.match(run("renderLesson(france)"),/Vì sao ghép như vậy/);
 assert.match(run("renderLesson(france)"),/Mẹo nhớ/);
}
// Tap the just-matched card during the animation: use the same full reader and review grading.
{
 const app=makeApp();const {run}=app;
 run("startContext({type:'review',ids:[1],reviewIds:['你好'],origin:'#review'},'words');for(const h of activeWords[0].h)pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));$('#quickdetail').click()");
 assert.equal(run("$('#detail').open"),true);
 assert.equal(run("$('#review-grade').hidden"),false);
 assert.equal(run("playSession.pendingGrade"),'你好');
 app.advance(200);
 assert.equal(run("$('#detail').open"),true);
 run("$('#grade-yes').click()");
 assert.equal(run("pendingMatchPreview"),null);
 assert.equal(run("$('#round-actions').hidden"),false);
}
// Reload before and after the match animation in a non-due practice session.
for(const delay of [0,200]){
 const app=makeApp();const {run}=app;
 run("startContext({type:'mix',ids:[1],origin:'#review'},'words');for(const h of wordTiles(activeWords[0]))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)))");
 const expected=run('lastMatch.d.h');app.advance(delay);
 const restored=makeApp(app.storage,run('location.hash'));
 assert.equal(restored.run("$('#detail').open"),true,delay);
 assert.equal(restored.run('pendingMatchPreview.d.h'),expected);
 restored.run("$('#continue').click()");
 assert.equal(restored.run('pendingMatchPreview'),null);
 const again=makeApp(restored.storage,restored.run('location.hash'));
 assert.equal(again.run("$('#detail').open"),false,delay);
}
console.log('Quick cards compact; early taps retain review grading; full match preview survives reload.');

// P3.5: same multiset, wrong order versus a wrong piece, including intermediate chunks.
{
 const {run}=makeApp();
 assert.match(run("wordCorrection(cardFor('你好'),['好','你'])"),/thứ tự/);
 assert.match(run("wordCorrection(cardFor('你好'),['你','你'])"),/chưa phù hợp/);
 assert.match(run("wordCorrection(cardFor('大学生'),['生','大学'])"),/thứ tự/);
 run(`(()=>{startContext({type:'review',ids:[1],reviewIds:['你好'],origin:'#review'},'words');
 const pieces=wordTiles(activeWords[0]);pick(-1);pick(999);if(selected.length)throw Error('Invalid tile');
 for(const h of [...pieces].reverse())pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));
 if(!$('#status').textContent.includes('thứ tự')||matched!==0)throw Error('Wrong order feedback');settleTransition();
 for(const h of pieces)pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));settleTransition();
 if(!$('#detail').open||matched!==1||!playSession.pendingGrade)throw Error('Correct retry');})()`);
}
