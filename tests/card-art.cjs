const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {run} = require('./game-harness.cjs').makeApp();
const cards = run('[...hskCards,...hskCards.flatMap(wordPrerequisites),...lessonRadicalCards.values()].map(d=>[d.h,art(d),cardImage(d)])');
for (const [glyph, html, asset] of cards) {
 assert.match(html, /<img /, glyph);
 assert.ok(fs.existsSync(path.join(__dirname, '../public/assets', asset + '.webp')), glyph);
}
assert.equal(run("cardImage({h:'面条',kind:'word',support:true,hsk:true,lesson:5})"), 'hsk/l5-9762-6761-513f');
assert.ok(cards.filter(([h,,a])=>h==='一' && !a.startsWith('radicals/')).every(([,,a])=>a==='hsk/numeral-brush-1'));
console.log(cards.length + ' card illustrations resolved');
assert.equal(run("cardImage(hskCards.find(c=>c.h==='哪些'))"), 'hsk/l14-54ea-4e9b');
assert.equal(run("cardImage(hskCards.find(c=>c.h==='汉字'))"), 'hsk/l14-6c49-5b57');

for(const [glyph,meaning,image] of [['水','nước','hsk/l12-6c34'],['书','sách','hsk/l9-4e66']]){
 const cards=run('hskCards').filter(c=>c.wordComponent&&c.h===glyph&&c.m===meaning);
 assert(cards.length>0);
 for(const card of cards)assert.equal(run('cardImage('+JSON.stringify(card)+')'),image);
}

 // Retired vocabulary IDs must never introduce a nonexistent generic part asset.
 for(const id of ['又-13','又-repeat-13']){
  const saved=JSON.stringify({h:'又',senseId:id,m:'lại'});
  assert.equal(run('cardImage('+saved+')'),'hsk/u53c8-repeat-approved',id);
  assert.match(run('art('+saved+')'),/u53c8-repeat-approved\.webp/);
  assert.equal(run('cardImage(cardFor('+JSON.stringify(id)+'))'),'hsk/u53c8-repeat-approved');
 }
 assert.equal(run("cardImage({h:'又',radical:true})"),'radicals/29');
 assert.equal(run("componentArt.has('又')"),false);
 console.log('Legacy vocabulary art: both 又 IDs and separate radical preserved.');
