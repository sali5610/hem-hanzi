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

 // All shape groups must ask meaning + reading directly, with no preview, hinting
 // group title, or pinyin in the options. Verify the actual shared renderer.
 const clickUsage = (dataset={},attribute='') => app.run('usageClick({target:{closest:()=>({dataset:'+JSON.stringify(dataset)+',hasAttribute:key=>key==='+JSON.stringify(attribute)+'})}})');
 app.run(`var feedbackNode={innerHTML:''}; document.querySelector('#usagepage').querySelector=selector=>selector==='.usage-feedback'?feedbackNode:{focus(){}};`);
 for (const group of shapes) {
  app.run('renderUsagePage('+JSON.stringify('#review/usage/'+group.id)+')');
  assert(menu().includes('<details><summary>Xem bảng so sánh</summary>'),group.id);
  clickUsage({},'data-usage-start');
  const seen=new Set();
  for(let i=0;i<group.questions.length;i++){
   const html=menu();
   assert(html.includes('Chọn đúng mặt chữ'),group.id);
   assert(!/Nhìn kỹ chữ mẫu|Che chữ mẫu|data-shape-recall|shape-sample/.test(html),group.id);
   const prompt=html.match(/<p class="shape-prompt"><strong>(.*?)<\/strong> · (.*?)<\/p>/);
   assert(prompt,group.id);
   assert(!/\p{Script=Han}/u.test(prompt[1]+prompt[2]),group.id);
   const target=group.words.find(w=>w.meaning===prompt[1]&&w.p===prompt[2]);
   assert(target,group.id);
   seen.add(target.h);
   const options=[...html.matchAll(/data-usage-answer="([^"]+)"><b lang="zh-CN">([^<]+)<\/b><\/button>/g)];
   assert.equal(options.length,group.words.length,group.id);
   assert(options.every(m=>m[1]===m[2]),group.id);
   const answer=i===0?group.words.find(w=>w.h!==target.h).h:target.h;
   clickUsage({usageAnswer:answer});
   const feedback=app.run('feedbackNode.innerHTML');
   assert(feedback.includes(i===0?'Nhìn lại nét khác nhau':'Đúng mặt chữ!'),group.id);
   assert(feedback.includes(target.h),group.id);
   assert(feedback.includes('Xem lại nét khác nhau'),group.id);
   clickUsage({},'data-usage-next');
  }
  assert.equal(seen.size,group.words.length,group.id);
  assert(menu().includes((group.questions.length-1)+' / '+group.questions.length+' câu đúng'),group.id);
 }
 app.run('renderUsagePage("#review/usage/polite")');
 clickUsage({},'data-usage-start');
 assert(menu().includes('Có thể có nhiều cách nói phù hợp.'));
 assert(!menu().includes('shape-prompt'));
 console.log('Shape recognition: '+shapes.length+' groups, direct retrieval, wrong/correct feedback, coverage and unchanged situation mode.');

// 很 and 太 must be reachable from both cards and both lesson scopes, and count valid alternatives.
const degree=app.run('usageGroups.find(g=>g.id==="degree-hen-tai")');
assert.deepEqual(Array.from(degree.words,w=>w.h),['很','太']);
assert.equal(degree.questions.length,5);
app.run('var originalUnlockForDegree=unlockedLesson;unlockedLesson=()=>true');
for(const lesson of [2,3]){
 app.run('renderUsagePage("#review/usage?lesson='+lesson+'")');
 assert(menu().includes('/degree-hen-tai?lesson='+lesson));
}
app.run('unlockedLesson=originalUnlockForDegree');
for(const h of ['很','太']){
 const card=app.run('hskCards.find(c=>c.h==='+JSON.stringify(h)+')');
 assert.equal(card.pos,'Phó từ');assert.equal(card.category,'grammar');
 assert(app.run('renderLesson('+JSON.stringify(card)+')').includes('data-open-usage="degree-hen-tai"'));
}
app.run('renderUsagePage("#review/usage/degree-hen-tai")');
assert(menu().includes('Luyện tình huống') && menu().includes('Phó từ · Xám'));
clickUsage({},'data-usage-start');
for(let i=0;i<degree.questions.length;i++){
 const q=degree.questions.find(q=>menu().includes(q.scene));assert(q);
 const answer=q.answers.length===2?'太':q.answers[0]==='很'?'太':q.answers[0];
 clickUsage({usageAnswer:answer});
 assert(app.run('feedbackNode.innerHTML').includes(q.answers.includes(answer)?'Đúng tình huống!':'Chưa hợp tình huống này'));
 clickUsage({},'data-usage-next');
}
assert(menu().includes('4 / 5 câu đúng'));
console.log('Degree comparison: both cards and lesson scopes, valid alternative and wrong feedback.');

// Compare the visually near-identical enclosure and mouth radicals via the shared shape route.
const enclosure=shapes.find(g=>g.id==='shape-enclosure-mouth');
assert(enclosure);
assert.deepEqual(Array.from(enclosure.words,w=>w.h),['囗','口']);
for(const h of ['囗','口']){
 const entry=app.run('lessonRadicalCards.get('+JSON.stringify(h)+')');
 assert(entry,h);
 const html=app.run('renderLesson('+JSON.stringify(entry)+')');
 assert(html.includes('data-open-usage="shape-enclosure-mouth">Phân biệt nét chữ</button>'),h);
}
app.run('var originalUnlockForEnclosure=unlockedLesson;unlockedLesson=()=>true');
for(const lesson of [2,12]){
 app.run('renderUsagePage("#review/usage?lesson='+lesson+'")');
 selectFilter('shape');
 assert(menu().includes('/shape-enclosure-mouth?lesson='+lesson));
 selectFilter('usage');
 assert(!menu().includes('/shape-enclosure-mouth?lesson='+lesson));
}
app.run('unlockedLesson=originalUnlockForEnclosure');
console.log('Enclosure/mouth: radical cards, lesson 2/12, shape-only filters and shared shape quiz verified.');

// The three-way shape group is reachable from all matching radical and vocabulary cards.
const trio=shapes.find(g=>g.id==='shape-again-script-woman');
assert(trio);
assert.deepEqual(Array.from(trio.words,w=>w.h),['又','文','女']);
const trioLink='data-open-usage="shape-again-script-woman">Phân biệt nét chữ</button>';
for(const h of ['又','文','女']){
 const entries=app.run('[lessonRadicalCards.get('+JSON.stringify(h)+'),...hskCards.filter(c=>c.h==='+JSON.stringify(h)+')]');
 assert(entries[0],h);assert(entries.length>1,h);
 for(const entry of entries)assert(app.run('renderLesson('+JSON.stringify(entry)+')').includes(trioLink),h);
}
const trioLessons=app.run('hskLessons.filter(l=>l.radicals.some(h=>["又","文","女"].includes(h))||hskCards.some(c=>c.lesson===l.id&&["又","文","女"].includes(c.h))).map(l=>l.id)');
assert(trioLessons.includes(1)&&trioLessons.includes(13));
app.run('var originalUnlockForTrio=unlockedLesson;unlockedLesson=()=>true');
for(const lesson of trioLessons){
 app.run('renderUsagePage("#review/usage?lesson='+lesson+'")');
 selectFilter('shape');assert(menu().includes('/shape-again-script-woman?lesson='+lesson));
 selectFilter('usage');assert(!menu().includes('/shape-again-script-woman?lesson='+lesson));
}
app.run('unlockedLesson=originalUnlockForTrio');
console.log('又/文/女: radical and vocabulary links, all relevant lesson scopes, shape filter and shared quiz.');
