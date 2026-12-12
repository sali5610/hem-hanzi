const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const app=makeApp();
app.run(`
const speechCalls=[];
window.speechSynthesis={getVoices:()=>[{lang:'zh-CN',name:'Mandarin',localService:true}],speak:u=>speechCalls.push(u.text),cancel(){},resume(){}};
SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
for(const card of allData){
 $('#detail').close();
 showDetail(card);
 $('#listen').onclick({currentTarget:$('#listen')});
}
`);
assert.equal(app.run('speechCalls.length'),app.run('allData.length'));
assert.ok(app.run('speechCalls.every(text=>typeof text==="string" && text.length>0)'));
console.log('Every card listen button reaches speech synthesis with nonempty text');

app.run("speak('宀'); speak('宀，家'); speak('面包')");
assert.deepEqual(Array.from(app.run('speechCalls.slice(-3)')), ['棉', '棉，家', '面包']);

app.run(`
for(const [h,p] of [['觉','jiào'],['觉','jué'],['什','shén'],['便','pián'],['只','zhī'],['漂','piào'],['相','xiàng'],['睡觉','shuìjiào']]) {
 const card=allData.find(card=>card.h===h && card.p===p);
 $('#detail').close();
 showDetail(card);
 $('#listen').onclick({currentTarget:$('#listen')});
}
`);
assert.deepEqual(Array.from(app.run('speechCalls.slice(-8)')), ['叫','决','神','骈','之','票','像','睡觉']);
app.run("stopSpeech();for (const card of [{h:'兴',p:'xìng'},{h:'兴',p:'xīng'},{h:'高兴',p:'gāoxìng'},{h:'认识',p:'rènshi'},{h:'识',p:'shí'},{h:'一',p:'yī'}]) speakCards([card])");
assert.deepEqual(Array.from(app.run('speechCalls.slice(-6)')), ['幸','星','高兴','认识','时','衣']);

// Changing or restarting a board must stop its previous pronunciation.
// Keep the normal detail-card auto-reading dedupe in the shared player.
app.run("speak('你好');startLesson(1)");
assert.equal(app.run('activeSpeech'),null,'entering a board interrupts the previous route');
app.run("speak('你好');restartBoard()");
assert.equal(app.run('activeSpeech'),null,'restarting a board stops the old reading');
app.run("speak('你好');loadPlay(playSession.id)");
assert.equal(app.run('activeSpeech'),null,'replacing a board stops the old reading');
app.run("speak('你好');go('#collection')");
assert.equal(app.run('activeSpeech'),null,'leaving a board stops the old reading');
console.log('Board and route pronunciation cancellation PASS');
