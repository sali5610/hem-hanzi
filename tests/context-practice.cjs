const {makeApp}=require('./game-harness.cjs');
const fs=require('fs'),assert=require('assert');const app=makeApp();
app.run(fs.readFileSync('public/context-data.js','utf8'));
assert.equal(app.run('usageGroups.length'),21);
assert.equal(app.run('usageGroups.flatMap(g=>g.questions).length'),55);
assert(app.run('usageGroups.every(g=>g.questions.every(q=>q.answers.length&&q.answers.every(a=>g.words.some(w=>w.h===a))))'));
assert.equal(app.run('usageGroups[0].questions[2].answers.length'),2);
assert(!app.run('usageGroups[0].questions[3].answers.includes("没关系")'));
app.run(`document.createElement=()=>({setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false}});`);
app.run(fs.readFileSync('public/context-practice.js','utf8'));
assert(app.run('renderLesson(hskCards.find(d=>d.h==="对不起")).includes("Dễ nhầm với")'));
for (const group of app.run('usageGroups')) {
  app.run('renderUsagePage("#review/usage")');
  assert(app.elements.get('#usagepage').innerHTML.includes('#review/usage/' + group.id), group.id);
  for (const word of group.words) {
    assert(app.run('renderLesson(hskCards.find(c => c.h === '+JSON.stringify(word.h)+')).includes('+JSON.stringify('data-open-usage="'+group.id+'"')+')'), word.h);
  }
}
assert(!app.run('renderLesson(hskCards.find(d=>d.h==="妈妈")).includes("Dễ nhầm với")'));
console.log('Context groups, accepted alternatives, invalid alternative and card integration passed.');
app.run("renderReview()");
assert(app.elements.get('#reviewpage').innerHTML.includes('class="herb-drawer"'));
assert(app.elements.get('#reviewpage').innerHTML.includes('Bắt mạch dùng từ'));
assert(!app.elements.get('#reviewpage').innerHTML.includes('usage-entry'));
console.log('Context entry uses the shared medicine drawer, without a detached review panel.');
