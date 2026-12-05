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

// Three approved sheet cells formerly included the next panel at the bottom.
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
for(const [lesson,glyph,word,scene,sha] of [
 [2,'起','对不起','rise','388633898b6db647568da42ad615a21737e693f9'],
 [2,'对','对不起','facing','d17a552fe3f3b92d884ea2cb8ae127f59d6db227'],
 [6,'东','东西','belongings','4bb7d13859bbad1c7e2a7026bdcab8247bbb5a8b']
]){
 const asset='hsk/modern-approved-scene-'+scene;
 const bytes=readFileSync(join(__dirname,'../public/assets',asset+'.webp'));
 // Pin the visually reviewed lossless crop; a reintroduced sheet edge changes the blob.
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha,scene);
 const card=run('hskCards.find(c=>c.lesson==='+lesson+' && c.h==='+JSON.stringify(glyph)+' && c.exampleWord==='+JSON.stringify(word)+')');
 assert(card,scene);
 for(const snapshot of [card,{...card,componentImage:'stale-image'}]){
  const json=JSON.stringify(snapshot);
  assert.equal(run('cardImage('+json+')'),asset,scene);
  for(const cls of ['', 'tile-art'])assert(run('art('+json+','+JSON.stringify(cls)+','+(cls===''?'true':'false')+')').includes(asset+'.webp?v=scene-crop-1'),scene);
 }
}
console.log('Approved scene crops: all three reviewed assets, game/detail cache versions and restored cards verified.');
