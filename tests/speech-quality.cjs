const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
const timers=new Map(),events=[],media=[],tts=[],gainRoutes=[];
let timer=0;
class Audio {
 constructor(src){this.src=src;this.paused=true;media.push(this);}
 play(){this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 load(){}
}
const c={Audio,document:{hidden:false,addEventListener(){}},window:{speechSynthesis:{getVoices:()=>[],speak:u=>tts.push(u),cancel(){}}},
 SpeechSynthesisUtterance:class{constructor(text){this.text=text}},progress:{sound:true},gameStorage:{setItem(){}},clearTimeout:id=>timers.delete(id),setTimeout:(fn,delay)=>{timers.set(++timer,{fn,delay});return timer;},$:()=>({textContent:''})};
vm.createContext(c);
vm.runInContext(app.slice(app.indexOf('const gameSounds'),app.indexOf('function renderPath()')),c);
const run=s=>vm.runInContext(s,c);
run("speechAudioHooks.pauseMusic=()=>{};speechAudioHooks.resumeMusic=()=>{}");
c.events=events;c.gainRoutes=gainRoutes;
run("speechAudioHooks.pauseMusic=()=>events.push('pause');speechAudioHooks.resumeMusic=()=>events.push('resume')");
assert.equal(run("recordingOutputScale({numberOfChannels:1,getChannelData:()=>[.1,-.4]})"),1);
run("var dcSignal=Float32Array.from({length:24000},(_,i)=>.06+.25*Math.sin(i*2*Math.PI*180/24000));var cleanSignal=Float32Array.from({length:24000},(_,i)=>.25*Math.sin(i*2*Math.PI*180/24000));var cleanCopy=cleanSignal.slice();var corrected={sampleRate:24000,numberOfChannels:2,length:24000,getChannelData:i=>i?cleanSignal:dcSignal};conditionRecordingBuffer(corrected)");
assert.ok(Math.abs(run("dcSignal.reduce((a,b)=>a+b,0)/dcSignal.length"))<.001);
assert.equal(run("cleanSignal.every((x,i)=>x===cleanCopy[i])"),true,'unbiased channel unchanged');
assert.ok(run("Math.max(...dcSignal)-Math.min(...dcSignal)")>.48,'preserve speech-frequency signal');
let waveBlob=null,revoked=[];
c.Blob=Blob;c.URL={createObjectURL:blob=>{waveBlob=blob;return 'blob:corrected'},revokeObjectURL:url=>revoked.push(url)};
assert.equal(run("recordingWaveURL(corrected,.5)"),'blob:corrected');
assert.equal(waveBlob.type,'audio/wav');
assert.equal(waveBlob.size,44+24000*2*2);
assert.ok(Math.abs(run("recordingOutputScale({numberOfChannels:2,getChannelData:i=>i?[1.1]:[.2]})")-Math.pow(10,-3/20)/1.1)<1e-8);
run("playCardRecordings(['ni3'],null);");
assert.equal(media.at(-1).volume,Math.pow(10,-3/20));
assert.deepEqual(events,['pause']);
run("setAudioLevel('speech',.5)");
assert.equal(media.at(-1).volume,.5*Math.pow(10,-3/20));
const oldEnd=media.at(-1).onended;media.at(-1).onended();
assert.equal(run('activeSpeech'),null);
run("speak('你好')");
oldEnd();
assert.equal(run('activeSpeech.utterance.text'),'你好');
assert.equal(tts.at(-1).pitch,1);
assert.equal(tts.at(-1).volume,.5*Math.pow(10,-3/20));
tts.at(-1).onend();
for(const [id,t] of [...timers])if(t.delay===150){timers.delete(id);t.fn();}
assert.deepEqual(events,['pause','pause','resume']);
run("setAudioLevel('speech',0);playCardRecordings(['ni3'],null)");
assert.equal(run('activeSpeech'),null);
run("setAudioLevel('speech',1);audioContext={state:'running',destination:{},createGain:()=>({gain:{value:1},connect(){},disconnect(){events.push('gain-disconnect')}}),createMediaElementSource:()=>({connect(g){gainRoutes.push(g)},disconnect(){events.push('source-disconnect')}})};playCardRecordings(['ni3'],null)");
assert.equal(gainRoutes.at(-1).gain.value,Math.pow(10,-3/20));
run("audioContext.state='interrupted';setAudioLevel('speech',.25)");
assert.equal(gainRoutes.at(-1).gain.value,.25*Math.pow(10,-3/20));
assert.equal(media.at(-1).volume,1,'routed media does not apply volume twice');
run("stopSpeech()");
assert.ok(events.includes('source-disconnect')&&events.includes('gain-disconnect'));
run("audioBackground()");
for(const [id,t] of [...timers])if(t.delay===150){timers.delete(id);t.fn();}
assert.equal(events.filter(x=>x==='resume').length,1);
console.log('Speech output: headroom, no boost, isolated requests, neutral TTS, stale callback, media route and lifecycle PASS');

(async()=>{
 const frames=new Float32Array([0,.5,-.5,0]);
 c.testBuffer={sampleRate:24000,numberOfChannels:1,length:4,getChannelData:()=>frames};
 c.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)});
 run("audioForeground();audioContext={state:'interrupted',decodeAudioData:async()=>testBuffer,resume:()=>Promise.resolve(),destination:{}};playCardRecordings(['test'],null)");
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(media.at(-1).src,'blob:corrected');
 assert.equal(run('activeSpeech.outputScale'),1);
 run('stopSpeech()');assert.deepEqual(revoked,['blob:corrected']);
 console.log('DC correction preserves clean channels and speech-frequency signal; transient corrected WAV fallback and cleanup PASS');
})().catch(error=>{console.error(error);process.exitCode=1;});

run(`var offsetTest=(a,b)=>{
 const channels=[a,b].map(i=>{const data=new Float32Array(1000);if(i!==null)data[i]=.00005;return data});
 return recordingStartOffset({sampleRate:1000,length:1000,numberOfChannels:2,getChannelData:i=>channels[i]});
}`);
for(const [a,b,expected] of [[0,400,0],[249,400,0],[400,250,.15],[300,null,.2],[900,950,.4],[null,null,0]]){
 assert(Math.abs(run('offsetTest('+a+','+b+')')-expected)<1e-8);
}
