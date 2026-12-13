const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp();
assert.equal(run("vocabularyTint(hskCards.find(c=>c.h==='学生'))"),' vocab-tint vocab-people');
assert.equal(run("vocabularyTint(hskCards.find(c=>c.h==='学'&&c.lesson===11))"),' vocab-tint vocab-verb');
assert.equal(run("vocabularyTint(hskCards.find(c=>c.senseId==='家-9'))"),' vocab-tint vocab-measure');
assert.equal(run("vocabularyTint({h:'口',kind:'radical',category:'noun',pos:'Danh từ'})"),'');
assert.equal(run("vocabularyTint({h:'口',kind:'character',category:'grammar',pos:'Thành phần chữ'})"),'');
run("playSession={context:{type:'lesson',lesson:1},finished:false};mode=1;variant='open';practice=false;progress.faceCategory='vocabulary'");
const tint=(image=false)=>run("matchVocabularyTint({d:hskCards.find(c=>c.h==='学生'),image:"+image+"})");
const faces=(text,image)=>{assert.equal(tint(false),text);assert.equal(tint(true),image)};
const colored=' vocab-tint vocab-people';
faces('',colored);
assert.doesNotMatch(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生'},0).cls"),/vocab-tint/);
assert.match(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'học sinh',image:true},0).cls"),/vocab-people/);
assert.doesNotMatch(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生',done:true},0).cls"),/vocab-tint/);
for(const m of [0,2,3,4]){run('mode='+m);faces('','')}
run("mode=1;variant='memory'");faces('','');
run("variant='open';practice=true");faces('',colored);
run("practice=false;progress.faceCategory='radicals'");faces('','');
run("progress.faceCategory='vocabulary'");
for(const type of ['review','mix','challenge']){
 run("playSession.context.type="+JSON.stringify(type));faces('',colored);
 assert.doesNotMatch(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生'},0).cls"),/vocab-tint/);
 assert.match(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'học sinh',image:true},0).cls"),/vocab-people/);
 assert.doesNotMatch(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'học sinh',image:true,done:true},0).cls"),/vocab-tint/);
}
run("playSession.context.type='lesson';playSession.finished=true");faces('',colored);
run("playSession.finished=false;navigationData.coverage[1]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(1,a.key)]))");faces('',colored);
run("playSession=null;practice=true");faces('',colored);
run("renderLessonPage(1)");
assert.match(run("$('#lessonpage').innerHTML"),/class="vocab-tint vocab-people" data-syllabus="学生"/);
run("mode=0;variant='memory';selected=[]");
assert.equal(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生'},0).cls"),run("tileAppearance({d:hskCards.find(c=>c.h==='学'),text:'学'},0).cls"));
run("selected=[0]");
assert.match(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生'},0).cls"),/long-text/);
console.log('Vocabulary tint: meaning-only learning/review, neutral hidden and quiz faces.');
