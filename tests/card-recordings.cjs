const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {makeApp} = require('./game-harness.cjs');
const {run} = makeApp();
const base = path.join(__dirname, '../public/assets/mandarin');
for (const key of run('[...recordedMandarin]')) assert.ok(fs.statSync(path.join(base,key+'.mp3')).size > 0,key);
run(`
 const played = [];
 Audio = class {
  play() { played.push(this.src.split('?')[0]); return Promise.resolve() }
  pause() {}
 };
`);
const radicals = run('[...lessonRadicalCards.values()]');
assert.equal(radicals.length,214);
for (const card of radicals) {
 const key = run('recordingKey('+JSON.stringify(card)+')');
 run('displayCard('+JSON.stringify(card)+');$("#listen").onclick({currentTarget:$("#listen")})');
 assert.equal(run('played.at(-1)'), 'assets/mandarin/'+encodeURIComponent(key)+'.mp3', card.h+' '+card.p);
}
run("stopSpeech();speakCards([{h:'觉',p:'jiào'},{h:'觉',p:'jué'}]);activeSpeech.audio.onended()");
assert.deepEqual(Array.from(run('played.slice(-2)')),['assets/mandarin/jiao4.mp3','assets/mandarin/jue2.mp3']);
run("speakCards([{h:'厂',p:'hàn',radical:true}]);const oldAudio=activeSpeech.audio;speakCards([{h:'厂',p:'chǎng'}])");
assert.equal(run('oldAudio.onended'),null);
assert.deepEqual(Array.from(run('played.slice(-2)')),['assets/mandarin/han4.mp3','assets/mandarin/chang3.mp3']);
console.log('214 radical card buttons, polyphonic pairs and interruption passed.');
run(`
 const synthesized = [];
 window.speechSynthesis = {
  getVoices:()=>[{lang:'zh-CN',name:'Mandarin',localService:true}],
  cancel(){}, speak:u=>synthesized.push(u.text)
 };
 SpeechSynthesisUtterance = class {constructor(text){this.text=text}};
`);
const catalog = run('hskCards');
let filesPlayed=0;
for (const card of catalog) {
 const json=JSON.stringify(card);
 const key=run('recordingKey('+json+')');
 const before=run('[played.length,synthesized.length]');
 // Check each catalog entry independently of any previous reading.
 run('stopSpeech(); speakCards(['+json+'])');
 if (run('recordedMandarin.has('+JSON.stringify(key)+')')) {
  assert.equal(run('played.length'),before[0]+1);
  assert.equal(run('played.at(-1)'),'assets/mandarin/'+encodeURIComponent(key)+'.mp3');
  filesPlayed++;
 } else {
  assert.equal(run('synthesized.length'),before[1]+1);
  assert.equal(run('synthesized.at(-1)'),card.h);
 }
}
console.log(filesPlayed+' recordings and '+(catalog.length-filesPlayed)+' whole-card synthesis requests verified.');
for (const card of run('[...hskCards,...allData,...lessonRadicalCards.values()]')) {
 const key=run('recordingKey('+JSON.stringify(card)+')');
 assert.ok(run('recordedMandarin.has('+JSON.stringify(key)+')'),card.h+' '+card.p+' needs a matching audio file');
}

run("speakCards([{h:'攴',p:'pū',radical:true}],$('#listen'));const listeningToPu=activeSpeech;speakCards([{h:'森',p:'sēn'}]);gameTone('finish')");
assert.equal(run('activeSpeech === listeningToPu'),true);
run("activeSpeech.audio.onended()");
assert.equal(run('activeSpeech'),null);
for (const [radical, rows] of run('[...radicalExampleRows]')) {
 for (const [h,p] of rows) {
  const card=JSON.stringify({h,p});
  assert.ok(run('recordedMandarin.has(recordingKey('+card+'))'),radical+' → '+h+' '+p);
 }
}
for (const [h,p,key] of [['靥','yè','ye4'],['靦','tiǎn','tian3']]) {
 run(`{const b={dataset:{example:${JSON.stringify(h)},reading:${JSON.stringify(p)}}};bindExampleAudio({querySelectorAll:()=>[b]});b.onclick()}`);
 assert.equal(run('played.at(-1)'),'assets/mandarin/'+key+'.mp3');
}

run("stopSpeech();prepareRecording({h:'觉',p:'jiào'});speakCards([{h:'觉',p:'jiào'}]);const firstPlayer=activeSpeech.audio;stopSpeech();speakCards([{h:'觉',p:'jiào'}])");
assert.equal(run("activeSpeech.audio !== firstPlayer && activeSpeech.audio.src === firstPlayer.src"),true);


// Even with a local voice installed, all replacement keys must play full MP3s.
const replacements='min2 shuai3 min3 zi1 shuang3 sen1 shi1 4e48 ji2 yu3'.split(' ');
for(const word of '大兴机场 西安饭店 中学生 大学生 女朋友 男朋友 火车站 王老师 胡医生'.split(' ')){
 replacements.push(Array.from(word,c=>c.codePointAt(0).toString(16)).join('-'));
}
const beforeBatch=run('played.length');
run('playCardRecordings('+JSON.stringify(replacements)+')');
for(const key of replacements){
 assert.equal(run('played.at(-1)'),'assets/mandarin/'+key+'.mp3');
 run('activeSpeech.audio.onended()');
}
assert.equal(run('activeSpeech'),null);
assert.equal(run('played.length'),beforeBatch+replacements.length);
