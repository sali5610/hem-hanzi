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
