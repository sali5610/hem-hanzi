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
  createBuffer(channels,length,rate){
   const samples=new Float32Array(length);
   return {getChannelData:()=>samples};
  }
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
 // iOS can leave the context interrupted with a resume that never settles. The next tap closes it
 // and plays the decoded cue on a fresh graph instead of staying silent until the app restarts.
 vm.runInContext("var stuckContext=audioContext;stuckContext.close=()=>{stuckContext.closed=true;return Promise.resolve()};stuckContext.state='interrupted';stuckContext.resume=()=>new Promise(()=>{})",ctx);
 const cues=fired.length;
 assert.equal(await ctx.gameTone('tap'),true,'cue plays after an interruption');
 assert.equal(vm.runInContext('audioContext!==stuckContext&&stuckContext.closed===true&&audioContext.state',ctx),'running','interrupted graph replaced by a fresh one');
 assert.equal(fired.length,cues+1,'cue played on the new graph with its decoded buffer');
 // A resume that silently never reaches running marks the graph stale; the following tap renews it.
 vm.runInContext("var silent=audioContext;silent.close=()=>Promise.resolve();silent.state='suspended';silent.resume=()=>new Promise(()=>{});unlockAudio()",ctx);
 await new Promise(r=>setTimeout(r,800));
 assert.equal(vm.runInContext('audioGraphStale',ctx),true,'stuck resume marks the graph stale');
 await ctx.gameTone('tap');
 assert.equal(vm.runInContext('audioContext!==silent&&audioGraphStale===false',ctx),true,'next tap renews the stale graph');
 assert.deepEqual([0,3,4,5].map(n=>ctx.scoreCue(n,5)),['paper','round','clear','perfect']);
 for(const name of ['opening','right','clear','perfect']){
  assert.equal(await ctx.gameTone(name),true);
  const data=fired.at(-1).getChannelData(0);
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
  assert(data.some(v=>Math.abs(v)>.05));
 }
 ctx.activeSpeech={};const before=fired.length;
 await ctx.gameTone('right');assert.equal(fired.length,before);
 ctx.activeSpeech=null;
 vm.runInContext("setAudioLevel('speech',0)",ctx);
 await ctx.soundEffect(true);assert.equal(fired.length,before+1);
 vm.runInContext("setAudioLevel('effects',0)",ctx);
 await ctx.gameTone('perfect');assert.equal(fired.length,before+1);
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

// Phase 2 — exercise actual speech routing, including isolated component readings.
{
 const {run}=require('./game-harness.cjs').makeApp();
 run("var spoken=[],audioKeys=[],Audio=undefined;speak=(text)=>spoken.push(text);playCardRecordings=keys=>audioKeys.push(...keys)");
 for(const [h,p,expected] of [['占','zhān','沾'],['冄','rǎn','染'],['雔','chóu','愁'],['睘','qióng','穷'],['攸','yōu','优'],['亥','hài','害'],['丁','dīng','叮'],['令','lìng','另'],['采','cǎi','彩'],['丙','bǐng','饼']]){
  run('speakCards('+JSON.stringify([{h,p}])+')');
  assert.equal(run('spoken.at(-1)'),expected,h);
 }
 run("speakCards([{h:'占',p:'zhàn'}]);speakCards([{h:'占用',p:'zhànyòng'}]);");
 assert.deepEqual(Array.from(run('spoken.slice(-2)')),['占','占用']);
 run("Audio=class{};speakCards([{h:'学',p:'xué'}])");
 assert.equal(run('audioKeys.at(-1)'),'xue2');
 const report=run(`(()=>{
  const pool=[...hskCards,...lessonRadicalCards.values()].filter(c=>!c.componentOnly);
  for(const c of pool){
   if(!cardImage(c)||!recordedMandarin.has(recordingKey(c)))throw Error(c.h+' missing media mapping');
   if(c.wordComponent && lessonExampleWord(c) && cardImage(c)===cardImage(lessonExampleWord(c)))throw Error(c.h+' reused host image');
  }
  const byImage=new Map();let pairs=0,duplicates=0;
  for(const c of pool){
   const key=cardImage(c), prior=byImage.get(key)||[];
   for(const other of prior){
    if(c.h===other.h)continue;
    pairs++;
    if(recognitionBoards([c,other],12,true).length!==2)throw Error('shared image on fresh board');
    tiles=[c,other].map((d,i)=>({d,key:String(i),text:d.h,image:true}));
    mode=1;variant='memory';selected=[];
    if(tileAppearance(tiles[0],0).label!=='Ô úp 1')throw Error('hidden clue');
    selected=[0,1];
    const labels=tiles.map((t,i)=>tileAppearance(t,i).label);
    if(labels[0]===labels[1])throw Error('duplicate restored clue '+c.h);
    for(const [i,t] of tiles.entries()){
     if(!boardArt(t).includes(escapeText(labels[i]))||/\\p{Script=Han}/u.test(labels[i]))throw Error('invalid restored clue '+c.h);
    }
    if(labels[0]!==quizMeaning(c))duplicates++;
   }
   prior.push(c);byImage.set(key,prior);
  }
  return [pool.length,pairs,duplicates];
 })()`);
 assert(report[0]>0&&report[1]>0&&report[2]>0);
 console.log('Media mappings, shared-image pairs, disambiguated pairs',...report);
}
