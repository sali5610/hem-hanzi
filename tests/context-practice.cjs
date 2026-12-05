const {makeApp}=require('./game-harness.cjs');
const fs=require('fs'),assert=require('assert');const app=makeApp();
app.run(fs.readFileSync('public/context-data.js','utf8'));
assert(app.run('usageGroups.length >= 38'));
assert(app.run('usageGroups.flatMap(g=>g.questions).length >= 97'));
assert(app.run('hskLessons.every(l => usageGroups.some(g => g.words.some(w => hskCards.some(c => c.lesson === l.id && c.h === w.h))))'));
assert(app.run('usageGroups.find(g => g.id === "intent").questions.some(q => q.answers.includes("想") && q.answers.includes("要"))'));
assert(app.run('usageGroups.every(g=>g.questions.every(q=>q.answers.length&&q.answers.every(a=>g.words.some(w=>w.h===a))))'));
assert.equal(app.run('usageGroups[0].questions[2].answers.length'),2);
assert(!app.run('usageGroups[0].questions[3].answers.includes("没关系")'));
app.run(`document.createElement=()=>({setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false}});`);
app.run("var usageClick; document.querySelector('#usagepage').addEventListener=(event, handler)=>{if(event==='click')usageClick=handler};");
app.run(fs.readFileSync('public/context-practice.js','utf8'));
assert(app.run('renderLesson(hskCards.find(d=>d.h==="对不起")).includes("Dễ nhầm cách dùng")'));
for (const group of app.run('usageGroups')) {
  app.run('renderUsagePage("#review/usage")');
  assert(app.elements.get('#usagepage').innerHTML.includes('#review/usage/' + group.id), group.id);
  for (const word of group.words) {
    assert(app.run('renderLesson(hskCards.find(c => c.h === '+JSON.stringify(word.h)+') || lessonRadicalCards.get('+JSON.stringify(word.h)+')).includes('+JSON.stringify('data-open-usage="'+group.id+'"')+')'), word.h);
  }
}
assert(!app.run('renderLesson(hskCards.find(d=>d.h==="妈妈")).includes("Dễ nhầm cách dùng")'));
console.log('Context groups, accepted alternatives, invalid alternative and card integration passed.');
app.run("renderReview()");
assert(app.elements.get('#reviewpage').innerHTML.includes('class="herb-drawer"'));
assert(app.elements.get('#reviewpage').innerHTML.includes('Bắt mạch dùng từ'));
assert(!app.elements.get('#reviewpage').innerHTML.includes('usage-entry'));
console.log('Context entry uses the shared medicine drawer, without a detached review panel.');

const shapes = app.run("usageGroups.filter(g => g.kind === 'shape')");
assert(shapes.some(g => ['午','牛','车'].every(h => g.words.some(w => w.h === h))));
for (const group of shapes) {
  assert(group.words.every(w => group.questions.some(q => q.answers.length === 1 && q.answers[0] === w.h)));
  app.run('renderUsagePage(' + JSON.stringify('#review/usage/'+group.id) + ')');
  assert(app.elements.get('#usagepage').innerHTML.includes('Luyện nhận mặt chữ'));
}

assert(shapes.some(g => ['日','月'].every(h => g.words.some(w => w.h === h))));

assert(shapes.some(g => ['土','士','生'].every(h => g.words.some(w => w.h === h))));

const radicalHTML = app.run("renderLesson(lessonRadicalCards.get('几'))");
assert(radicalHTML.includes('data-open-usage="shape-table-legs"'));
assert(!radicalHTML.includes('data-open-usage="count"'));
assert(app.run("renderLesson(hskCards.find(c => c.h === '几')).includes('data-open-usage=\\\"count\\\"')"));

const menu = () => app.elements.get('#usagepage').innerHTML;
const selectFilter = id => app.run('usageClick({target:{closest:()=>({dataset:{usageFilter:'+JSON.stringify(id)+'},hasAttribute:()=>false})}})');
app.run('renderUsagePage("#review/usage")');
assert(menu().includes('data-usage-filter="all" aria-pressed="true"'));
selectFilter('shape');
assert(menu().includes('data-usage-filter="shape" aria-pressed="true"'));
assert(menu().includes('/shape-earth-scholar-life'));
assert(!menu().includes('/polite'));
app.run('renderUsagePage("#review/usage/shape-earth-scholar-life");renderUsagePage("#review/usage")');
assert(menu().includes('data-usage-filter="shape" aria-pressed="true"'));
selectFilter('usage');
assert(menu().includes('/polite'));
assert(!menu().includes('/shape-earth-scholar-life'));
selectFilter('all');
assert(menu().includes('/polite') && menu().includes('/shape-earth-scholar-life'));
app.run('renderUsagePage("#review/usage?lesson=1")');
assert(!menu().includes('/price'));
console.log('Usage filter chips: selection, return to menu, and lesson scope passed.');

const sheng = app.run("renderLesson(hskCards.find(c => c.h === '生' && c.lesson === 1))");
for (const id of ['shape-king-life', 'shape-earth-scholar-life']) {
  assert(sheng.includes('data-open-usage="' + id + '">Phân biệt nét chữ</button>'));
}
