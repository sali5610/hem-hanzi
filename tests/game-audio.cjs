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
 stopSpeech() { context.activeSpeech = null; }, progress: {sound: true}, combo: 3, setTimeout, clearTimeout, gameStorage:{setItem(){}}
};
vm.createContext(context);
vm.runInContext(source.slice(0, source.indexOf('const $=')), context);
assert.equal(context.window.navigator.audioSession.type, 'playback');
vm.runInContext(source.slice(source.indexOf('const gameSounds'), source.indexOf('// Completion is tied')), context);
(async () => {
 assert.equal(vm.runInContext('gameSounds.size',context),10);
 assert.equal(vm.runInContext("gameSounds.has('match')",context),false);
 await context.gameTone('match');assert.equal(played.length,0);
 await context.soundEffect(true);assert.equal(played.length,0);
 await context.gameTone('paper');
 assert.match(played.at(-1), /warm-paper\.wav\?v=1$/);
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
  suspend(){this.state='suspended';return Promise.resolve()}
 }
 const lifecycle={};
 const ctx={Audio,window:{AudioContext:Context},document:{hidden:false,addEventListener(n,fn){lifecycle[n]=fn}},progress:{sound:true},activeSpeech:null,stopSpeech(){},setTimeout,clearTimeout,gameStorage:{setItem(){}},fetch:()=>new Promise(resolve=>resolvers.push(resolve))};
 vm.createContext(ctx);
 vm.runInContext(source.slice(source.indexOf('const gameSounds'),source.indexOf('// Completion is tied')),ctx);
 assert.equal(resolvers.length,10);
 assert.equal(await ctx.gameTone('tap'),false);
 for(const resolve of resolvers)resolve({ok:true,arrayBuffer:()=>Promise.resolve('decoded')});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(fired.length,0,'cold cue must not fire after loading');
 assert.equal(await ctx.gameTone('tap'),true);
 assert.equal(fired.length,1);
 await ctx.soundEffect(true);assert.equal(fired.length,1);
 assert.equal(vm.runInContext('currentCue',ctx),null,'correct answer stops preceding interaction cue');
 await ctx.soundEffect(false);assert.equal(fired.length,2,'wrong answer retains cue');
 vm.runInContext("setAudioLevel('effects',.25)",ctx);
 assert.equal(vm.runInContext('effectGain.gain.value',ctx),.25);
 ctx.document.hidden=true;lifecycle.visibilitychange();assert.equal(vm.runInContext('audioContext.state',ctx),'suspended');
 ctx.document.hidden=false;lifecycle.visibilitychange();assert.equal(vm.runInContext('audioContext.state',ctx),'running');
 assert.equal(await ctx.gameTone('tap'),true);
 vm.runInContext("audioContext.state='interrupted';audioContext.resume=()=>new Promise(()=>{})",ctx);
 assert.equal(await ctx.gameTone('tap'),true,'plain media fallback when resume is stuck');
 assert.equal(vm.runInContext('gameSounds.size',ctx),1);
 console.log('WebAudio preload, stale cue suppression and live gain PASS');
})().catch(error=>{console.error(error);process.exitCode=1});

// All tile modes use the same last-selection silence, including word assembly.
assert.match(source,/if\(!completesSelection\)gameTone\(/);
assert.equal((source.match(/soundEffect\(true\);if\(mixerLevels\.speech>0\)speakCards\(/g)||[]).length,2,'both matching and character assembly use silent success followed by pronunciation');


// Shared pronunciation callbacks: only natural completion unlocks a listening quiz.
{
 const {makeApp}=require('./game-harness.cjs');
 const speech=makeApp();
 speech.run("var audioEvents=[],mockMedia=[];var Audio=class{constructor(){mockMedia.push(this)}play(){return Promise.resolve()}pause(){this.paused=true}};var audioButton={dataset:{},textContent:'Nghe'};var finishAudio=()=>audioEvents.push('done');var interruptAudio=r=>audioEvents.push(r);");
 speech.run("playCardRecordings(['ni3'],audioButton,finishAudio,interruptAudio);var staleMediaEnd=mockMedia.at(-1).onended;stopSpeech();staleMediaEnd()");
 assert.deepEqual(Array.from(speech.run('audioEvents')),['interrupted']);
 speech.run("playCardRecordings(['ni3'],audioButton,finishAudio,interruptAudio);mockMedia.at(-1).onended()");
 assert.deepEqual(Array.from(speech.run('audioEvents')),['interrupted','done']);
 speech.run("playCardRecordings(['ni3'],audioButton,finishAudio,interruptAudio);mockMedia.at(-1).onerror()");
 assert.equal(speech.run('audioEvents.at(-1)'),'failed');
 speech.run("playCardRecordings(['ni3'],audioButton,finishAudio,interruptAudio);setAudioLevel('speech',0)");
 assert.equal(speech.run('audioEvents.at(-1)'),'interrupted');
 speech.run("speak('你好',audioButton,finishAudio,interruptAudio)");
 assert.equal(speech.run('audioEvents.at(-1)'),'muted');
 speech.run("setAudioLevel('speech',1);playCardRecordings(['ni3'],audioButton,finishAudio,interruptAudio)");
 speech.advance(20001);
 assert.equal(speech.run('audioEvents.at(-1)'),'failed');
 assert.equal(speech.run("audioEvents.filter(x=>x==='done').length"),1);
 console.log('Shared pronunciation: successful completion, cancellation, stale media end, failure, mute and timeout.');
}
