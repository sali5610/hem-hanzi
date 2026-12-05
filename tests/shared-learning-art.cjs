const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {join}=require('node:path');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const approved='hsk/modern-classroom-learning';
const rows=run("hskCards.filter(c=>c.h==='学')");
assert(rows.length>=6);
assert(existsSync(join(__dirname,'../public/assets',approved+'.webp')));
for(const row of rows){
 const current=JSON.stringify(row);
 const saved=JSON.stringify({...row,image:'l11-5b66',componentImage:'part-5b66'});
 for(const card of [current,saved]){
  assert.equal(run('cardImage('+card+')'),approved, row.lesson);
  assert.match(run('art('+card+', "", true)'),/modern-classroom-learning\.webp/);
  assert.match(run('art('+card+', "tile-art")'),/modern-classroom-learning\.webp/);
 }
 if(row.wordComponent){
  assert.equal(run('wordPartImage('+current+')'),approved);
  assert.notEqual(run('cardImage(lessonExampleWord('+current+'))'),approved);
 }
}
const gallery=run("cardContexts(hskCards.find(c=>c.h==='学'))");
assert(gallery.length>=6);
for(const row of gallery)assert.equal(run('cardImage('+JSON.stringify(row)+')'),approved);
assert.equal(run("cardImage({h:'学',p:'xué',m:'học',lesson:99,support:true,componentImage:'part-5b66'})"),approved);
assert.notEqual(run("cardImage(cardFor('学校-8'))"),approved);
assert.notEqual(run("cardImage(cardFor('学习-9'))"),approved);
assert.notEqual(run("cardImage(cardFor('会'))"),approved);
console.log('Approved 学 illustration: '+rows.length+' catalog contexts, '+gallery.length+' gallery contexts, restored cards, game and detail; compound and 会 artwork preserved.');
