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
for(const m of [0,2,3,4]){run('mode='+m);assert.equal(tint(),'')}
run("mode=1;variant='memory'");assert.equal(tint(),'');
run("variant='open';practice=true");assert.equal(tint(),'');
run("practice=false;progress.faceCategory='radicals'");assert.equal(tint(),'');
run("progress.faceCategory='vocabulary'");
for(const type of ['review','mix','challenge']){run("playSession.context.type="+JSON.stringify(type));assert.equal(tint(),'')}
run("playSession.context.type='lesson';playSession.finished=true");assert.equal(tint(),'');
run("playSession.finished=false;lessonState.done[1]={0:true,1:true,2:true}");assert.equal(tint(),'');
console.log('Vocabulary tint: semantic categories and neutral quiz modes.');
