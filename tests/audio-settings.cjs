const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {makeApp} = require('./game-harness.cjs');
const html = fs.readFileSync('public/index.html','utf8');
const panel = html.match(/<dialog id="settings-dialog"[\s\S]*?<\/dialog>/)[0];
assert.equal((html.match(/id="sound"/g)||[]).length,1);
assert.match(panel,/id="sound"/);
assert.match(panel,/data-lane-sound/);
for(const channel of ['music','effects','speech'])assert.match(panel,new RegExp('data-volume="'+channel+'"'));
assert.doesNotMatch(html.match(/<div class="toolbar">[\s\S]*?<\/div>/)[0],/id="sound"/);
const app=makeApp();
app.run("$('#sound').checked=false;$('#sound').onchange()");
assert.equal(app.run('progress.sound'),false);
assert.equal(JSON.parse(app.storage.get('hanzi-garden-progress-v2')).sound,false);
app.run("$('#sound').checked=true;$('#sound').onchange()");
assert.equal(app.run('progress.sound'),true);
assert.equal(JSON.parse(app.storage.get('hanzi-garden-progress-v2')).sound,true);
app.run("setAudioLevel('speech',0.35);setAudioLevel('effects',0);setAudioLevel('music',0.6);saveAudioPreference('musicEnabled',false)");
assert.deepEqual(JSON.parse(app.storage.get('hanzi-garden-progress-v2')).audioPreferences,{speech:0.35,effects:0,music:0.6,musicEnabled:false});
const restored=makeApp(app.storage);
assert.equal(restored.run('mixerLevels.music'),0.6);
assert.equal(restored.run('mixerLevels.effects'),0);
assert.equal(restored.run('mixerLevels.speech'),0.35);
assert.equal(restored.run('progress.audioPreferences.musicEnabled'),false);
const nodes = Object.fromEntries(['#settings-dialog','#settings-audio-status','#open-settings','#settings-close','#sound','#appnotice'].map(s=>[s,{}]));
const dialog=nodes['#settings-dialog'];
dialog.open=false;dialog.showModal=()=>{dialog.open=true};dialog.close=()=>{dialog.open=false};
const input={checked:true,matches:s=>s==='[data-lane-sound]'};
const listeners={}; const values=new Map([['player:lane-audio','off']]);
let plays=0,pauses=0;
class Audio { constructor(){this.paused=true} play(){plays++;this.paused=false;return Promise.resolve()} pause(){pauses++;this.paused=true} }
const context={Audio,setTimeout,clearTimeout,mixerLevels:{music:1,effects:1,speech:1},unlockAudio(){},setMediaVolume(a,c){a.volume=this.mixerLevels?.[c]??1},progress:{sound:false},saveAudioPreference(k,v){context.progress.audioPreferences={...context.progress.audioPreferences,[k]:v}},activeSpeech:null,speechAudioHooks:{},scoped:k=>'player:'+k,localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},document:{hidden:false,querySelector:s=>nodes[s],querySelectorAll:s=>s==='[data-lane-sound]'?[input]:[],addEventListener:(n,fn)=>(listeners[n]??=[]).push(fn)}};
vm.createContext(context);
vm.runInContext(fs.readFileSync('public/feedback.js','utf8'),context);
assert.equal(input.checked,false);
assert.equal(plays,0);
nodes['#open-settings'].onclick();
assert.equal(dialog.open,true);assert.equal(nodes['#sound'].checked,false);
input.checked=true;listeners.change[0]({target:input});
assert.equal(plays,1);assert.equal(context.progress.audioPreferences.musicEnabled,true);assert.equal(context.progress.sound,false);
input.checked=false;listeners.change[0]({target:input});
assert.equal(pauses,1);assert.equal(context.progress.audioPreferences.musicEnabled,false);
nodes['#settings-close'].onclick();
assert.equal(dialog.open,false);
nodes['#open-settings'].onclick();assert.equal(input.checked,false);
// Cloud account preference wins over stale browser music fallback.
context.progress.audioPreferences={musicEnabled:true};const before=plays;
vm.runInContext(fs.readFileSync('public/feedback.js','utf8'),context);
assert.equal(input.checked,true);assert.equal(plays,before+1);
console.log('Global audio settings: one entry point, independent preferences, persistence and reopening PASS');

// Music already playing must stop for speech, and must not resume between
// recordings or after the user turns the music preference off.
(async()=>{
 await new Promise(resolve=>setImmediate(resolve));
 const beforePause=pauses,beforePlay=plays;
 context.activeSpeech={};context.speechAudioHooks.pauseMusic();
 assert.equal(pauses,beforePause+1);
 context.activeSpeech=null;context.speechAudioHooks.resumeMusic();
 assert.equal(plays,beforePlay+1);
 await new Promise(resolve=>setImmediate(resolve));
 context.activeSpeech={};context.speechAudioHooks.pauseMusic();
 input.checked=false;listeners.change.at(-1)({target:input});
 const disabledPlays=plays;context.activeSpeech=null;context.speechAudioHooks.resumeMusic();
 assert.equal(plays,disabledPlays);
 console.log('Music pauses during speech and respects disabled preference on resume PASS');
})().catch(error=>{console.error(error);process.exitCode=1;});
