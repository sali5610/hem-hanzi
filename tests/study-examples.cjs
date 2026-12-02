const assert = require('node:assert/strict');
const {makeApp} = require('./game-harness.cjs');
const {run} = makeApp();

// Same characters appear in several lessons and component cards.
run('lessonState.current=15');
const html = run("renderLesson({...cardFor('子'),radical:true},null)");
const characters = Array.from(html.matchAll(/<summary><b lang="zh-CN">([^<]+)/g), match => match[1]);
assert.deepEqual(new Set(characters),new Set(['字','孩','好','学']));
for(const card of run('[...lessonRadicalCards.values()]')){
 const html=run('renderLesson('+JSON.stringify(card)+')');
 assert(html.includes('Chữ chứa bộ này') && html.includes('class="example-chip"'),card.h);
}

const ids=run('[...lessonRadicalCards.keys()]');
assert.equal(ids.length,214);
assert.deepEqual([...run('Object.keys(window.radicalNotes)')].sort(),[...ids].sort());
for(const h of ids){
 const card=run(`lessonRadicalCards.get('${h}')`);
 const [meaning,note]=run(`window.radicalNotes['${h}']`);
 assert.equal(card.m,meaning,h);
 assert(note.trim().length>30,h);
 assert(run(`renderLesson(lessonRadicalCards.get('${h}'))`).includes('class="radical-origin"'),h);
 assert.equal(run(`currentCardContext({...lessonRadicalCards.get('${h}'),m:'cũ'}).m`),meaning);
}
assert(!run("renderLesson(cardFor('好'))").includes('class="radical-origin"'));

const eight = run("lessonRadicalCards.get('八')");
const eightHeader = run('studyHeader('+JSON.stringify(eight)+',null)');
assert.match(eightHeader, /class="summary-glyphs" lang="zh-CN"><span>八<\/span><span>丷<\/span>/);
assert.doesNotMatch(run('renderLesson('+JSON.stringify(eight)+',null)'), /Biến thể:/);
assert.doesNotMatch(run("studyHeader(lessonRadicalCards.get('子'),null)"), /summary-glyphs/);
assert.match(run('renderLesson('+JSON.stringify(eight)+',null)'), /<b lang="zh-CN">六<\/b><span>liù<\/span><span class="example-meaning">sáu<\/span>/);

// Shared rendering removes exact duplicates while retaining different readings and meanings.
const rows = [
  ['好','hǎo','tốt','好'],
  ['好','hǎo','tốt','好'],
  ['好','hào','yêu thích','好'],
  ['好','hǎo','khỏe','好']
];
assert.equal(run('uniqueStudyExamples('+JSON.stringify(rows)+').length'),3);
assert.equal(run('uniqueStudyExamples('+JSON.stringify(rows)+',true).length'),2);
assert.equal(run('studyExamples('+JSON.stringify(rows)+',"Ví dụ").match(/class="example-chip"/g).length'),3);
const sentence = ['你好！','Nǐ hǎo!','Xin chào!','你好！'];
assert.equal(run('sentencesHTML('+JSON.stringify([sentence,sentence])+').match(/class="sentence-example"/g).length'),1);

// Audit every available radical list across all lessons, including older card objects.
for (let lesson=1; lesson<=15; lesson++) {
  const lists = run('lessonState.current='+lesson+';poolFor("radicals",lessonContext('+lesson+')).map(d=>renderLesson(d,null))');
  for (const list of lists) {
    const entries = Array.from(list.matchAll(/<summary>(.*?)<\/summary>/g), match=>match[1]);
    assert.equal(entries.length,new Set(entries).size);
  }
}
console.log('Study examples passed: repeated lessons, components, pronunciations and sentences.');
