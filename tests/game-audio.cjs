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
  this.src = src;this.paused=true;this.readyState=4;
  assert.ok(fs.existsSync(path.join(__dirname, '../public', src.split('?')[0])), src);
 }
 play() { this.paused=false;played.push(this.src); return Promise.resolve(); }
 pause() { this.paused=true;paused++; }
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
 assert.equal(vm.runInContext('gameSounds.size',context),11);
 await context.gameTone('match');
 assert.match(played.at(-1), /warm-match\.wav\?v=1$/);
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
 assert.match(played.at(-1), /warm-tap\.wav\?v=1$/);
 context.progress.sound = false;
 await context.gameTone('wrong');
 assert.equal(played.length, 2);
 context.progress.sound = true;
 await context.gameTone('wrong');
 assert.match(played.at(-1), /warm-wrong\.wav\?v=1$/);
 vm.runInContext("setAudioLevel('effects',0)",context);
 const count=played.length;
 await context.gameTone('tap');assert.equal(played.length,count);
 vm.runInContext("setAudioLevel('effects',.4);gameSounds.get('tap').readyState=1",context);
 assert.equal(await context.gameTone('tap'),false);assert.equal(played.length,count);
 vm.runInContext("gameSounds.get('tap').readyState=4",context);
 await context.gameTone('tap');assert.equal(vm.runInContext("gameSounds.get('tap').volume",context),.4);
 assert.equal(vm.runInContext('mixerLevels.speech',context),1);
 console.log('Game sounds honor visibility and saved preferences and play again after returning.');
})().catch(error => { console.error(error); process.exitCode = 1; });

(async()=>{
 const assert=require('node:assert/strict');
 const fired=[];
 const resolvers=[];
 class Context {
  constructor(){this.state='running';this.destination={}}
  createGain(){return {gain:{value:1},connect(){}}}
  decodeAudioData(bytes){return Promise.resolve(bytes)}
  createBufferSource(){return {connect(){},start(){fired.push(this.buffer)},stop(){}}}
  resume(){this.state='running';return Promise.resolve()}
 }
 const ctx={Audio,window:{AudioContext:Context},document:{hidden:false,addEventListener(){}},progress:{sound:true},activeSpeech:null,stopSpeech(){},fetch:()=>new Promise(resolve=>resolvers.push(resolve))};
 vm.createContext(ctx);
 vm.runInContext(source.slice(source.indexOf('const gameSounds'),source.indexOf('function soundEffect')),ctx);
 assert.equal(resolvers.length,11);
 assert.equal(await ctx.gameTone('tap'),false);
 for(const resolve of resolvers)resolve({ok:true,arrayBuffer:()=>Promise.resolve('decoded')});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(fired.length,0,'cold cue must not fire after loading');
 assert.equal(await ctx.gameTone('tap'),true);
 assert.equal(fired.length,1);
 vm.runInContext("setAudioLevel('effects',.25)",ctx);
 assert.equal(vm.runInContext('effectGain.gain.value',ctx),.25);
 vm.runInContext("audioContext.state='suspended'",ctx);
 console.log('WebAudio preload, stale cue suppression and live gain PASS');
})().catch(error=>{console.error(error);process.exitCode=1});
