const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
for(const [activity,card,delay] of [['characters','好',200],['words','你好',200]]){
 const {run,advance}=makeApp();
 run("window.matchMedia=()=>({matches:true});startContext({type:'review',ids:[1],reviewIds:["+JSON.stringify(card)+"],origin:'#review'},"+JSON.stringify(activity)+")");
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
run("window.matchMedia=()=>({matches:true});startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'characters');progress.autoDetail=true;pick(0);pick(1)");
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
