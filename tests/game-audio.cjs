const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
const listeners = {};
const played = [];
let paused = 0;
class Audio {
 constructor(src) {
  this.src = src;
  assert.ok(fs.existsSync(path.join(__dirname, '../public', src.split('?')[0])), src);
 }
 play() { played.push(this.src); return Promise.resolve(); }
 pause() { paused++; }
}
const context = {
 Audio, document: {hidden: false, addEventListener(name, fn) { listeners[name] = fn; }},
 window: {navigator: {audioSession: {}}}, activeSpeech: null,
 stopSpeech() { context.activeSpeech = null; }, progress: {sound: true}, combo: 3
};
vm.createContext(context);
vm.runInContext(source.slice(0, source.indexOf('const $=')), context);
assert.equal(context.window.navigator.audioSession.type, 'playback');
vm.runInContext(source.slice(source.indexOf('const gameSounds'), source.indexOf('function soundEffect')), context);
(async () => {
 await context.gameTone('match');
 assert.match(played.at(-1), /game-match-1\.mp3\?v=2$/);
 context.activeSpeech = {};
 await context.gameTone('tap');
 assert.equal(played.length, 1);
 context.document.hidden = true;
 listeners.visibilitychange();
 assert.equal(paused, 1);
 await context.gameTone('tap');
 assert.equal(played.length, 1);
 context.document.hidden = false;
 listeners.visibilitychange();
 await context.gameTone('tap');
 assert.match(played.at(-1), /game-tap\.mp3\?v=2$/);
 context.progress.sound = false;
 await context.gameTone('wrong');
 assert.equal(played.length, 2);
 context.progress.sound = true;
 await context.gameTone('wrong');
 assert.match(played.at(-1), /game-wrong\.mp3\?v=2$/);
 console.log('Game sounds honor visibility and saved preferences and play again after returning.');
})().catch(error => { console.error(error); process.exitCode = 1; });
