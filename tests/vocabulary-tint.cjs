const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp();
assert.equal(run("vocabularyTint(hskCards.find(c=>c.h==='学生'))"),' vocab-tint vocab-people');
assert.equal(run("vocabularyTint(hskCards.find(c=>c.h==='学'&&c.lesson===11))"),' vocab-tint vocab-verb');
assert.equal(run("vocabularyTint(hskCards.find(c=>c.senseId==='家-9'))"),' vocab-tint vocab-measure');
assert.equal(run("vocabularyTint({h:'口',kind:'radical',category:'noun',pos:'Danh từ'})"),'');
assert.equal(run("vocabularyTint({h:'口',kind:'character',category:'grammar',pos:'Thành phần chữ'})"),'');
run("playSession={context:{type:'lesson',lesson:1},finished:false};mode=1;variant='open';practice=false;progress.faceCategory='vocabulary'");
const tint=()=>run("matchVocabularyTint(hskCards.find(c=>c.h==='学生'))");
assert.equal(tint(),' vocab-tint vocab-people');
assert.match(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生'},0).cls"),/vocab-people/);
assert.match(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'học sinh',image:true},0).cls"),/vocab-people/);
assert.doesNotMatch(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'学生',done:true},0).cls"),/vocab-tint/);
for(const m of [0,2,3,4]){run('mode='+m);assert.equal(tint(),'')}
run("mode=1;variant='memory'");assert.equal(tint(),'');
run("variant='open';practice=true");assert.equal(tint(),'');
run("practice=false;progress.faceCategory='radicals'");assert.equal(tint(),'');
run("progress.faceCategory='vocabulary'");
for(const type of ['review','mix','challenge']){run("playSession.context.type="+JSON.stringify(type));assert.equal(tint(),'')}
run("playSession.context.type='lesson';playSession.finished=true");assert.equal(tint(),'');
run("playSession.finished=false;navigationData.coverage[1]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(1,a.key)]))");assert.equal(tint(),'');
assert.doesNotMatch(run("tileAppearance({d:hskCards.find(c=>c.h==='学生'),text:'học sinh',image:true},0).cls"),/vocab-tint/);
run("renderLessonPage(1)");
assert.match(run("$('#lessonpage').innerHTML"),/class="vocab-tint vocab-people" data-syllabus="学生"/);
console.log('Vocabulary tint: semantic categories and neutral quiz modes.');
