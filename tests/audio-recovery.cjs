const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('public/app.js','utf8');
const timers=new Map(),media=[],sources=[],events=[];let seq=0;
class Audio{
 constructor(src){this.src=src;this.paused=true;this.readyState=4;media.push(this);}
 play(){this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 load(){}
}
const ctx={Audio,document:{hidden:false,addEventListener(){}},window:{navigator:{}},progress:{sound:true},gameStorage:{setItem(){}},clearTimeout:id=>timers.delete(id),setTimeout:(fn,delay)=>{timers.set(++seq,{fn,delay});return seq;},$:()=>({textContent:''}),events,sources,recordedMandarin:new Set(['ni3','hao3']),hskCards:[{courseKey:'fixture',senseId:'fixture-xue-verb',h:'学',p:'xué',audio:'assets/courses/fixture/xue-verb.mp3'},{courseKey:'fixture',senseId:'fixture-xue-noun',h:'学',p:'xué',audio:'assets/courses/fixture/xue-noun.mp3'}]};
vm.createContext(ctx);
// Use the real card identity function and an isolated catalogue of two senses.
const cardIdSource=fs.readFileSync('public/hsk-data.js','utf8').match(/^function cardId\(card\)\{[^\n]+\}/m)[0];
vm.runInContext(cardIdSource,ctx);
vm.runInContext(src.slice(src.indexOf('const gameSounds'),src.indexOf('function renderPath()')),ctx);
const run=s=>vm.runInContext(s,ctx);
const fire=delay=>{for(const [id,t] of [...timers])if(t.delay===delay&&timers.has(id)){timers.delete(id);t.fn();}};
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 // Imported senses with the same glyph must resolve to separate recording URLs.
 for(const [i,id] of ['verb','noun'].entries()){
  const key=run('recordingKey(hskCards['+i+'])');
  assert.equal(key,'course/fixture-xue-'+id);
  assert.equal(run('recordedMandarin.has('+JSON.stringify(key)+')'),true);
  run('speakCards([hskCards['+i+']])');
  assert.equal(media.at(-1).src,'assets/courses/fixture/xue-'+id+'.mp3');
  media.at(-1).onended();assert.equal(run('activeSpeech'),null);
 }
 run("var oldButton={dataset:{},textContent:'Nghe',isConnected:true};playCardRecordings(['ni3'],oldButton,null,r=>events.push(r));oldButton.isConnected=false;speakCards([{h:'好',p:'hǎo'}])");
 assert.equal(run('activeSpeech.audio.src.includes("hao3")'),true);assert.deepEqual(events,['interrupted']);
 media.at(-1).onended();
 // A pending fetch is shared and bounded, then evicted for a fresh attempt.
 ctx.fetch=()=>new Promise(()=>{});
 run("audioContext={state:'running',decodeAudioData:()=>new Promise(()=>{})};playCardRecordings(['ni3'],null)");
 await flush();fire(2500);await flush();
 assert.equal(run("preparedRecordings.has('ni3')"),false);
 assert.equal(media.at(-1).src.includes('ni3'),true);
 const stale=media.at(-1).onended;fire(3500);
 assert.equal(run('activeSpeech'),null);
 // Next card works, stale completion cannot affect it.
 ctx.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)});
 run("audioContext.state='interrupted';audioContext.resume=()=>new Promise(()=>{});audioContext.decodeAudioData=async()=>({duration:.3});playCardRecordings(['hao3'],null)");
 await flush();stale();assert.equal(run('activeSpeech.audio.src.includes("hao3")'),true);
 const recovered=media.at(-1);recovered.onended();assert.equal(run('activeSpeech'),null);
 // A source started on the graph is cancelled after interruption, not replayed.
 run("audioContext={state:'running',destination:{},createGain:()=>({gain:{value:1},connect(){},disconnect(){}}),createBufferSource:()=>({connect(){},disconnect(){},start(){sources.push(this)},stop(){}}),decodeAudioData:async()=>({duration:.3})};playCardRecordings(['hao3'],null,null,r=>events.push(r))");
 await flush();assert.equal(sources.length,1);
 const staleGraph=sources[0].onended;run("audioContext.state='interrupted';recoverAudioOnGesture()");
 assert.equal(run('activeSpeech'),null);assert.equal(events.at(-1),'interrupted');staleGraph();
 run("window.navigator.userActivation={isActive:true};playCardRecordings(['ni3'],null)");
 assert.equal(media.at(-1).src.includes('ni3'),true,'native playback starts within the new gesture');
 const next=media.at(-1);run("audioContext.state='running';setAudioLevel('speech',.5)");
 assert.equal(run('mediaGains.has(activeSpeech.audio)'),false,'native fallback stays independent of the graph');
 next.onended();assert.equal(run('activeSpeech'),null);
 // A continuous stream of waiting events must not indefinitely renew the
 // native player's startup timeout. Absolute timer is independent of it.
 run("audioContext=null;playCardRecordings(['ni3'],null,()=>events.push('done'),r=>events.push(r))");
 const buffering=media.at(-1);for(let i=0;i<15;i++)buffering.onwaiting();
 assert.equal([...timers.values()].filter(t=>t.delay===20000).length,1);
 fire(20000);assert.equal(run('activeSpeech'),null);assert.equal(events.at(-1),'failed');
 assert.equal(events.filter(x=>x==='done').length,0);
 // Pagehide can precede document.hidden. No new recording, TTS or cue
 // may start until the foreground callback, even with hidden=false.
 run("audioBackground()");const count=media.length;
 run("playCardRecordings(['ni3'],null,null,r=>events.push(r));speak('你好',null,null,r=>events.push(r));gameTone('tap')");
 assert.equal(run('activeSpeech'),null);assert.equal(media.length,count);
 assert.deepEqual(events.slice(-2),['interrupted','interrupted']);
 run("audioForeground();playCardRecordings(['ni3'],null)");
 assert.equal(run('activeSpeech.audio.src.includes("ni3")'),true);
 media.at(-1).onended();assert.equal(run('activeSpeech'),null);
 // A late play promise is attached to the old player only. It cannot
 // keep playing after the route/reading has already been cancelled.
 let release;const previousPlay=Audio.prototype.play;
 Audio.prototype.play=function(){return new Promise(resolve=>{release=()=>{this.paused=false;resolve()}})};
 run("playCardRecordings(['ni3'],null)");const delayed=media.at(-1);
 run("stopSpeech()");release();await flush();assert.equal(delayed.paused,true);
 Audio.prototype.play=previousPlay;
 console.log('Audio recovery: detached controls, bounded cache, stalled playback, interrupted graph, stale events, pagehide fence and late native play PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
