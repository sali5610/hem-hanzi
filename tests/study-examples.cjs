const assert = require('node:assert/strict');
const {makeApp} = require('./game-harness.cjs');
const {run} = makeApp();

// Same characters appear in several lessons and component cards.
run('lessonState.current=15');
const html = run("renderLesson({...cardFor('子'),radical:true},null)");
const characters = Array.from(html.matchAll(/<summary><b lang="zh-CN">([^<]+)/g), match => match[1]);
assert.deepEqual(new Set(characters),new Set(['字','孩','好','学']));
assert.equal(characters.length,new Set(characters).size,'radical examples must not repeat between the primary list and knowledge links');
assert(!characters.includes('子'),'a radical is not an example of itself');
for(const detail of [html,run("renderLesson(cardFor('爸'),null)")])assert.doesNotMatch(detail,/knowledge-relations|Liên kết kiến thức/);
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
assert.match(run('renderLesson('+JSON.stringify(eight)+',null)'), /<b lang="zh-CN">六<\/b><span lang="zh-Latn">liù<\/span><span class="example-meaning">sáu<\/span>/);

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


// Every curriculum example has an explicit lexical-sense target, and the
// entire active vocabulary and component catalog resolves in the same reader.
{
 const app=makeApp(),run=app.run;
 const data=JSON.parse(run(`JSON.stringify({
  cards:hskCards.filter(c=>!c.radical&&(!c.support||c.wordComponent)).map(c=>({id:cardId(c),lesson:c.lesson,part:!!c.wordComponent,rows:cardSentenceRows(c),html:renderLesson(c)})),
  patterns:hskLessons.flatMap(l=>l.patternGroups.flatMap(g=>g.examples.map(row=>({lesson:l.id,h:row[0],targets:cardSentenceTargets[l.id+'|'+row[0]]})))),
  targets:[...cardSentenceIndex.keys()],
  extras:cardExtraSentenceRows.length
 })`));
 assert.equal(data.cards.filter(c=>!c.part).length,347);
 assert.equal(data.cards.filter(c=>c.part).length,285);
 assert.equal(data.patterns.length,314);
 assert.equal(data.extras,82);
 for(const card of data.cards){
  assert(card.rows.length>=2,card.id+' @ '+card.lesson+' lacks examples');
  assert(card.rows.every(([h,p,m])=>h.trim()&&p.trim()&&m.trim()),card.id+' incomplete example');
  const keys=card.rows.map(r=>run('sentenceContentKey('+JSON.stringify(r[0])+')'));
  assert.equal(new Set(keys).size,keys.length,card.id+' duplicate sentence');
  assert.equal((card.html.match(/class="sentence-example"/g)||[]).length,card.rows.length,card.id+' renderer truncated rows');
 }
 const ids=new Set(data.cards.filter(c=>!c.part).map(c=>c.id));
 for(const {lesson,h,targets} of data.patterns){
  assert(targets?.length&&targets.every(id=>ids.has(id)),lesson+' '+h+' unlinked');
  for(const id of targets){
   const card=data.cards.find(c=>!c.part&&c.id===id);
   assert(card.rows.some(row=>run('sentenceContentKey('+JSON.stringify(row[0])+')===sentenceContentKey('+JSON.stringify(h)+')')),id+' missing shared example '+h);
  }
 }
 // All generated intermediate words use an independent usage, not a
 // substring of their longer parent expression (e.g. 出租 vs 出租车).
 const intermediate=JSON.parse(run(`JSON.stringify(uniqueCards(hskCards.filter(c=>!c.support&&c.kind==='word').flatMap(wordPrerequisites)).filter(c=>c.support).map(c=>({id:cardId(c),rows:cardSentenceRows(c),html:renderLesson(c)})))`));
 assert.equal(intermediate.length,9);
 for(const card of intermediate){assert(card.rows.length>=2,card.id);assert.equal((card.html.match(/class="sentence-example"/g)||[]).length,card.rows.length);}
 const examples=id=>JSON.parse(run('JSON.stringify(cardSentenceRows(cardFor('+JSON.stringify(id)+')).map(r=>r[0]))'));
 const exact=(id,h)=>examples(id).some(row=>run('sentenceContentKey('+JSON.stringify(row)+')===sentenceContentKey('+JSON.stringify(h)+')'));
 for(const [yes,no,sentence] of [
  ['在-7','在-11','我在学校。'],['在-8','在-7','我在学校吃午饭。'],['在-11','在-8','我在开车呢。'],
  ['想','想-6','我很想妈妈。'],['想-6','想','我想买牛奶。'],
  ['要-11','要-13','明天我要上班。'],['要-13','要-15','我要一杯水。'],['要-15','要-11','去北京要三个小时。'],
  ['了-12','了-14','天气热了。'],['了-14','了-12','我吃了两个鸡蛋。'],
  ['再-12','再-13','我先回家，再吃饭。'],['再-13','再-12','请再看一下。'],
  ['天-12','天-12-day','天有点儿冷。'],['天-12-day','天-12','三天后我回家。'],
  ['上-14-board','上-14-school','我们现在上火车吧。'],['上-14-school','上-14-board','我女儿明年上中学。'],
  ['家-4','家-9','你家有几口人？'],['家-9','家-4','学校前边是一家书店。'],
  ['号-6','号','你的手机号是多少？'],['号','号-6','今天几号？'],
  ['对','对-11','对，我是学生。'],['对-11','对','他对我说：「我今天要和小朋友玩。」']
 ]){assert(exact(yes,sentence),yes+' missing '+sentence);assert(!exact(no,sentence),no+' wrong sense '+sentence);}
 // A sentence with two occurrences in different roles can legitimately be shared.
 assert(exact('在-7','姐姐和妹妹在家，她们在学汉语。'));
 assert(exact('在-11','姐姐和妹妹在家，她们在学汉语。'));
 // Distinguish independent use from characters inside unrelated compounds.
 assert(!exact('好','你唱的歌很好听。'));
 assert(!exact('人','妈妈去买些菜。'));
 assert(!exact('读-11','这个字怎么读？'));
 assert(exact('知道-11','你知不知道那家饭店在哪里？'));
 assert(exact('上课-7','我下午上了两节课。'));
 const support=run("hskCards.find(c=>c.wordComponent&&c.h==='觉'&&c.exampleWord==='睡觉')");
 assert(support);
 assert(run('cardSentenceRows('+JSON.stringify(support)+').some(row=>row[0].includes("睡觉"))'));
 const restored=makeApp(app.storage);
 assert.equal(restored.run("cardSentenceRows({h:'又',senseId:'又-repeat-13',hsk:true}).length"),examples('又-13').length);
 assert.deepEqual(JSON.parse(restored.run("JSON.stringify(cardSentenceRows({h:'在',senseId:'在-11',lesson:11,hsk:true}))")),JSON.parse(run("JSON.stringify(cardSentenceRows(cardFor('在-11')))")));
 assert(run("renderLesson(cardFor('我')).includes('more-sentence-examples')"));
 // Exercise the shared sentence audio handler, including an expanded example.
 run(`globalThis.exampleAudioCalls=[];speak=(text,button)=>exampleAudioCalls.push([text,button.dataset.example]);globalThis.extraAudioButton={dataset:{example:'我想学中文。'},closest:()=>({querySelector:()=>({textContent:'我想学中文。'})})};bindExampleAudio({querySelectorAll:()=>[extraAudioButton]});extraAudioButton.onclick();`);
 assert.deepEqual(JSON.parse(run('JSON.stringify(exampleAudioCalls)')),[['我想学中文。','我想学中文。']]);
 console.log('Shared sentences: 347 vocabulary senses, 285 contextual components, 9 intermediate words, all 314 lesson examples; uncapped reader, audio, sense isolation and saved-card recovery.');
}

 // Expanded sentences are not source annotations. Preserve the separate
 // source panel on single characters and no source panel on compound words.
 {
 const {run}=makeApp();
 const html=run("renderLesson(cardFor('学生'))");
 assert.match(html, /<details class="more-sentence-examples">/);
 assert.doesNotMatch(html, /lesson-sources|structure-credit/);
 const short=run("sentencesHTML([['你好！','Nǐ hǎo!','Xin chào!','你好！']],{expandable:true})");
 assert.doesNotMatch(short, /more-sentence-examples/);
 const single=run("renderLesson(cardFor('我'))");
 assert.match(single, /<details class="lesson-sources">/);
 assert.match(single, /<details class="more-sentence-examples">/);
 }

// All shared examples start plain. Only the requested line changes.
{
 const examples=run(`[...new Set([...Array.from(cardSentenceIndex.values()).flat().map(x=>x.row||x),...hskSentences,...Object.values(radicalLessons).flatMap(x=>x.sentences),...Object.values(wordLessons).flatMap(x=>x.sentences),...Object.values(characterSentences).flat()].map(r=>r[0]))]`);
 const render=run('sentenceExampleRowsHTML');
 for(const h of examples){
  const html=render([[h,'','',h]]);
  assert(html.includes('lang="zh-CN">'+h+'</div>'),h);
  assert(html.includes('class="sentence-toggle"')&&html.includes('aria-pressed="false"'),h);
  assert.equal(html.match(/<template>(.*?)<\/template>/)[1].replace(/<[^>]*>/g,''),h);
 }
 assert(!render([['未收录的例句。','','','']]).includes('sentence-toggle'));
 const toggle=run('toggleSentenceStructure');
 function fixture(h){
  let pressed='false',content=h;
  const line={get textContent(){return content.replace(/<[^>]*>/g,'')},set textContent(v){content=v},replaceChildren(v){content=v}};
  const button={closest:()=>({querySelector:()=>line}),nextElementSibling:{content:{cloneNode:()=>render([[h,'','',h]]).match(/<template>(.*?)<\/template>/)[1]}},getAttribute:()=>pressed,setAttribute:(k,v)=>pressed=v};
  return ()=>{toggle(button);return [pressed,content]};
 }
 const a=fixture('这是我爸爸和妈妈。'),b=fixture('爸爸下班了。');
 assert.match(a()[1],/pattern-object/);
 assert.match(b()[1],/pattern-clause-divider/);
 assert.deepEqual(a(),['false','这是我爸爸和妈妈。']);
 assert.deepEqual(b(),['false','爸爸下班了。']);
 console.log('Sentence toggle coverage:',examples.length);
}
