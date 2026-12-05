const fs=require('fs'),assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp();
assert.equal(run('hskCards.filter(d=>!d.support&&!d.proper&&!d.supplemental).length'),333);
assert.equal(run('hskCards.filter(d=>d.proper).length'),12);
// The extra adverb is not a textbook entry; keep the historical ID readable but out of new lessons.
assert.equal(run("hskCards.filter(d=>d.h==='又'&&d.lesson===13&&!d.support).length"),1);
assert.equal(run("lessonCharacters([13]).filter(d=>d.h==='又').length"),1);
assert.equal(run("cardFor('又-13').supplemental"),true);
assert.equal(run("cardFor('又-repeat-13').legacyAlias"),true);
assert.equal(run("cardImage(cardFor('又-repeat-13'))"),'hsk/u53c8-repeat-approved');
assert.equal(run("cardContexts(cardFor('又-13')).filter(d=>!d.support&&d.h==='又').length"),1);
run('hskCards.forEach(d=>{studyHeader(d);renderLesson(d)});');
for(const n of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]){
 run(`lessonState.current=${n};lessonState.mode='lesson';lessonState.withPrevious=false;`);
 assert(run("poolFor('characters',lessonContext(lessonState.current)).every(d=>d.h.length===1&&(!d.support||d.wordComponent))"));
 assert(run("poolFor('words',lessonContext(lessonState.current)).every(w=>[...w.h].every(h=>poolFor('characters',lessonContext(lessonState.current)).some(c=>c.h===h)))"));
 assert(run("poolFor('words',lessonContext(lessonState.current)).every(d=>d.h.length>=2&&d.h.length<=4)"));
 run("poolFor('radicals',lessonContext(lessonState.current)).forEach(d=>{studyHeader(d);renderLesson(d)})");
}
for (const card of run('hskCards.filter(d => d.lesson >= 7 && !d.support)')) {
 const asset = require('path').join(__dirname, '../public/assets/hsk', card.image + '.webp');
 assert(fs.existsSync(asset), 'Missing illustration: ' + card.h);
 assert(card.example.includes(card.h), 'Missing contextual example: ' + card.h);
}
for (const [lesson, h] of [[12, '天'], [14, '上']]) {
 const homographs = run(`hskCards.filter(c => c.lesson === ${lesson} && c.h === '${h}' && !c.support)`);
 assert.equal(homographs.length, 2);
 assert.equal(new Set(homographs.map(c => c.coverageId)).size, 2);
 assert.equal(new Set(homographs.map(c => c.image)).size, 2);
}
const sleepAndFeel = run("hskCards.filter(c => c.wordComponent && c.h === '觉').map(c => [c.p, art(c)])");
assert.equal(new Set(sleepAndFeel.map(row => row[0])).size, 2);
assert.equal(new Set(sleepAndFeel.map(row => row[1].match(/src="([^"]+)"/)[1])).size, 2);
run("lessonState.current=3;lessonState.selected=[3]");
assert(run("['他','她','男','女'].every(h=>lessonCharacters([3]).some(c=>c.h===h))"));
assert(run("['男朋友','女朋友'].every(h=>poolFor('words',lessonContext(lessonState.current)).some(c=>c.h===h))"));
assert(fs.existsSync(require('path').join(__dirname,'../public/assets/hsk/boyfriend.webp')));
// Saved boards can hold an old compound image on several different characters.
const parts = run("hskCards.filter(d => d.wordComponent).map(d => ({h:d.h, art:art({...d,image:'old-shared-picture'})}))");

for (const {h, art} of parts) {
 const src = art.match(/src="([^"]+)"/)[1];
 assert(fs.existsSync(require('path').join(__dirname, '../public', src.split('?')[0])), 'Missing character art: ' + h);
 // Several components can share their example word’s scene; board conflict handling is tested in card-gallery.cjs.

}
// Every single character must resolve in study cards and from older collection entries.
const singleCards = run("hskCards.filter(d => d.h.length === 1).map(d => [d.h, studyHeader(d), art({h:d.h, senseId:d.senseId, m:d.m})])");
for (const [h, ...views] of singleCards) {
 for (const html of views) {
  const src = html.match(/<img[^>]*src="([^"]+)"/)?.[1];
  assert(src && fs.existsSync(require('path').join(__dirname, '../public', src.split('?')[0])), 'No visible illustration for ' + h);
 }
}
console.log('PASS: 333 vocabulary entries, 12 proper nouns, study-card rendering, single-character vocabulary, word lengths, all radical cards.');
