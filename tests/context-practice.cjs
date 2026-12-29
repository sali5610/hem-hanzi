const {makeApp}=require('./game-harness.cjs');
const fs=require('fs'),assert=require('assert');const app=makeApp();
const hasCardGroup=(html,id)=>[...html.matchAll(/data-open-usage="([^"]+)"/g)].some(m=>m[1].split(' ').includes(id));

app.run(fs.readFileSync('public/context-data.js','utf8'));
assert(app.run('usageGroups.length >= 38'));
assert(app.run('usageGroups.flatMap(g=>g.questions).length >= 97'));
assert(app.run('hskLessons.every(l => usageGroups.some(g => g.words.some(w => hskCards.some(c => c.lesson === l.id && c.h === w.h))))'));
assert(app.run('usageGroups.find(g => g.id === "intent").questions.some(q => q.answers.includes("想") && q.answers.includes("要"))'));
assert(app.run('usageGroups.every(g=>g.questions.every(q=>q.answers.length&&q.answers.every(a=>g.words.some(w=>w.h===a))))'));
assert.equal(app.run('usageGroups[0].questions[2].answers.length'),2);
assert(!app.run('usageGroups[0].questions[3].answers.includes("没关系")'));
app.run(`var cardUsageDialog,cardUsageClick,openUsageClick,cardUsageFeedback={innerHTML:''};
document.createElement=()=>cardUsageDialog={setAttribute(){},addEventListener(event,handler){if(event==='click')cardUsageClick=handler},querySelector(sel){return sel==='.usage-feedback'?cardUsageFeedback:null},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false}};
document.addEventListener=(event,handler)=>{if(event==='click')openUsageClick=handler};`);
app.run("var usageClick; document.querySelector('#usagepage').addEventListener=(event, handler)=>{if(event==='click')usageClick=handler};");
app.run(fs.readFileSync('public/context-practice.js','utf8'));
assert(app.run('renderLesson(hskCards.find(d=>d.h==="对不起")).includes("Dễ nhầm cách dùng")'));
for (const group of app.run('usageGroups')) {
  app.run('renderUsagePage("#review/usage")');
  assert(app.elements.get('#usagepage').innerHTML.includes('#review/usage/' + group.id), group.id);
  for (const word of group.words) {
    assert(hasCardGroup(app.run('renderLesson(hskCards.find(c => c.h === '+JSON.stringify(word.h)+') || lessonRadicalCards.get('+JSON.stringify(word.radical||word.h)+'))'),group.id),word.h);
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
assert(hasCardGroup(radicalHTML,'shape-table-legs'));
assert(!hasCardGroup(radicalHTML,'count'));
assert(hasCardGroup(app.run("renderLesson(hskCards.find(c => c.h === '几'))"),'count'));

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
  assert(hasCardGroup(sheng,id));
}

 // All shape groups must ask meaning + reading directly, with no preview, hinting
 // group title, or pinyin in the options. Verify the actual shared renderer.
 const clickUsage = (dataset={},attribute='') => app.run('usageClick({target:{closest:()=>({dataset:'+JSON.stringify(dataset)+',hasAttribute:key=>key==='+JSON.stringify(attribute)+'})}})');
 app.run(`var feedbackNode={innerHTML:''}; document.querySelector('#usagepage').querySelector=selector=>selector==='.usage-feedback'?feedbackNode:{focus(){}};`);
 for (const group of shapes) {
  app.run('renderUsagePage('+JSON.stringify('#review/usage/'+group.id)+')');
  assert(menu().includes('<div class="usage-comparison shape-comparison">'),group.id);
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
   assert(feedback.includes('<div class="usage-comparison shape-comparison">'),group.id);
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
 assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(card)+')'),'degree-hen-tai'));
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
 assert(hasCardGroup(html,'shape-enclosure-mouth'),h);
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
const trioLink='shape-again-script-woman';
for(const h of ['又','文','女']){
 const entries=app.run('[lessonRadicalCards.get('+JSON.stringify(h)+'),...hskCards.filter(c=>c.h==='+JSON.stringify(h)+')]');
 assert(entries[0],h);assert(entries.length>1,h);
 for(const entry of entries)assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(entry)+')'),trioLink),h);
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

// Catalog-wide shape audit: every selected confusion group remains covered and every option resolves to an existing card or explicit radical form.
const auditedShapeGroups=[["shape-wrap-blade","勹刀"],["shape-together-question-room","同问间司"],
 [
  "shape-blade-strength-nine",
  "刀力九"
 ],
 [
  "shape-person-enter",
  "人入八"
 ],
 [
  "shape-seven-spoon",
  "七匕"
 ],
 [
  "shape-open-frames",
  "冂冖凵匚"
 ],
 [
  "shape-conceal-box",
  "匚匸"
 ],
 [
  "shape-cliff-roof-sickness",
  "厂广疒"
 ],
 [
  "shape-roof-cave",
  "宀冖穴"
 ],
 [
  "shape-day-speech-eye-self",
  "日曰目自"
 ],
 [
  "shape-white-hundred",
  "白百"
 ],
 [
  "shape-field-electric-village",
  "田电里"
 ],
 [
  "shape-moon-use",
  "月用"
 ],
 [
  "shape-tree-grain",
  "木禾"
 ],
 [
  "shape-dry-thousand-noon",
  "干千午"
 ],
 [
  "shape-jade-king",
  "玉王"
 ],
 [
  "shape-dog-too",
  "犬太"
 ],
 [
  "shape-dart-halberd",
  "弋戈"
 ],
 [
  "shape-evening-bones",
  "夕歹"
 ],
 [
  "shape-table-nine",
  "几九"
 ],
 [
  "shape-stop-correct",
  "止正"
 ],
 [
  "shape-father-lines",
  "父爻"
 ],
 [
  "shape-claw-melon",
  "爪瓜"
 ],
 [
  "shape-cow-sheep-half",
  "牛羊半"
 ],
 [
  "shape-stone-after",
  "石后"
 ],
 [
  "shape-hand-hair",
  "手毛"
 ],
 [
  "shape-half-wood-slice",
  "爿片"
 ],
 [
  "shape-west-wine-four",
  "西酉四"
 ],
 [
  "shape-dish-blood",
  "皿血"
 ],
 [
  "shape-stand-sound-spicy",
  "立音辛"
 ],
 [
  "shape-sound-fragrance",
  "音香"
 ],
 [
  "shape-non-leek",
  "非韭"
 ],
 [
  "shape-rain-two",
  "雨两"
 ],
 [
  "shape-see-shell-head",
  "见贝页"
 ],
 [
  "shape-traditional-see-shell-head",
  "見貝頁"
 ],
 [
  "shape-walk-foot",
  "走足"
 ],
 [
  "shape-ice-water",
  "冫氵"
 ],
 [
  "shape-side-hand-dog-heart",
  "扌犭忄"
 ],
 [
  "shape-person-step",
  "亻彳"
 ],
 [
  "shape-altar-clothes",
  "礻衤"
 ],
 [
  "shape-corpse-door",
  "尸户"
 ],
 [
  "shape-step-tap",
  "夂攵"
 ],
 [
  "shape-together-open",
  "同回"
 ],
 [
  "shape-friend-have",
  "友有"
 ],
 [
  "shape-learn-feel",
  "学觉"
 ],
 [
  "shape-bright-friends",
  "明朋"
 ],
 [
  "shape-that-which",
  "那哪"
 ],
 [
  "shape-present-play",
  "现玩"
 ],
 [
  "shape-high-bright-commerce",
  "高亮商"
 ],
 [
  "shape-public-divide",
  "公分"
 ],
 [
  "shape-now-meet",
  "今会"
 ],
 [
  "shape-first-origin",
  "先元"
 ],
 [
  "shape-country-return",
  "国回"
 ],
 [
  "shape-cloth-middle",
  "巾中"
 ],
 [
  "shape-door-fight",
  "門鬥"
 ]
];
const allShapeOptions=app.run('usageGroups.filter(g=>g.kind==="shape").flatMap(g=>g.words)');
for(const w of allShapeOptions){
 const source=app.run('hskCards.find(c=>c.h==='+JSON.stringify(w.h)+')||lessonRadicalCards.get('+JSON.stringify(w.radical||w.h)+')');
 assert(source,'Unknown shape option '+w.h);
 if(w.radical)assert.equal(app.run('radicalByForm.get('+JSON.stringify(w.h)+')'),w.radical,w.h);
}
for(const [id,expected] of auditedShapeGroups){
 const group=shapes.find(g=>g.id===id);assert(group,id);
 assert.equal(group.words.map(w=>w.h).join(''),expected,id);
 assert.equal(group.questions.length,group.words.length,id);
 for(const w of group.words){
  const base=w.radical||w.h;
  const entries=app.run('[lessonRadicalCards.get('+JSON.stringify(base)+'),...hskCards.filter(c=>c.h==='+JSON.stringify(w.h)+')].filter(Boolean)');
  assert(entries.length,id+':'+w.h);
  for(const entry of entries)assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(entry)+')'),id),id+':'+w.h);
 }
}
app.run('var unlockAuditOriginal=unlockedLesson;unlockedLesson=()=>true');
for(const lesson of app.run('hskLessons.map(l=>l.id)')){
 app.run('renderUsagePage("#review/usage?lesson='+lesson+'")');selectFilter('shape');
 for(const [id] of auditedShapeGroups){
  const group=shapes.find(g=>g.id===id);
  const expected=app.run('('+JSON.stringify(group)+').words.some(w=>hskLessons.find(l=>l.id==='+lesson+').radicals.includes(w.radical||w.h)||hskCards.some(c=>c.lesson==='+lesson+'&&c.h===w.h))');
  assert.equal(menu().includes('/'+id+'?lesson='+lesson),expected,id+':'+lesson);
 }
}
app.run('unlockedLesson=unlockAuditOriginal');
console.log('Catalog shape audit: '+auditedShapeGroups.length+' added groups, explicit radical variant links, all 15 lesson menus.');

// Usage audit: every added group is reachable from actual catalog cards and relevant lesson menus.
const auditedUsageIds=["make-work","make-sit","at-again","have-again","copula-matter","third-person","like-love","pretty-looking","work-shift","class-lesson","demonstratives","demonstratives-plural","place-variants","morning-am","morning-evening","now-progress","number-name","read-look","hot-cold","meal-food","year-age"];
app.run('var unlockUsageAuditOriginal=unlockedLesson;unlockedLesson=()=>true');
for(const id of auditedUsageIds){
 const group=app.run('usageGroups.find(g=>g.id==='+JSON.stringify(id)+')');assert(group,id);
 assert.notEqual(group.kind,'shape');
 app.run('renderUsagePage("#review/usage")');selectFilter('usage');assert(menu().includes('/'+id),id);
 selectFilter('shape');assert(!menu().includes('/'+id),id);
 for(const w of group.words){
  const entries=app.run('hskCards.filter(c=>c.h==='+JSON.stringify(w.h)+')');assert(entries.length,w.h);
  for(const entry of entries)assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(entry)+')'),id),id+':'+w.h);
 }
 for(const lesson of app.run('hskLessons.map(l=>l.id)')){
  app.run('renderUsagePage("#review/usage?lesson='+lesson+'")');selectFilter('usage');
  const expected=app.run('('+JSON.stringify(group)+').words.some(w=>hskCards.some(c=>c.lesson==='+lesson+'&&c.h===w.h))');
  assert.equal(menu().includes('/'+id+'?lesson='+lesson),expected,id+':'+lesson);
 }
 app.run('renderUsagePage('+JSON.stringify('#review/usage/'+id)+')');
 assert(menu().includes('Luyện tình huống'),id);clickUsage({},'data-usage-start');
 let score=0;
 for(let i=0;i<group.questions.length;i++){
  const escapeScene=s=>s.replace(/[&<>"\']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\'":"&#39;"}[ch]));
  const q=group.questions.find(q=>menu().includes(escapeScene(q.scene)));assert(q,id);
  const wrong=group.words.find(w=>!q.answers.includes(w.h));
  const answer=i===0&&wrong?wrong.h:q.answers[q.answers.length-1];
  clickUsage({usageAnswer:answer});const ok=q.answers.includes(answer);if(ok)score++;
  assert(app.run('feedbackNode.innerHTML').includes(ok?'Đúng tình huống!':'Chưa hợp tình huống này'),id);
  clickUsage({},'data-usage-next');
 }
 assert(menu().includes(score+' / '+group.questions.length+' câu đúng'),id);
}
app.run('unlockedLesson=unlockUsageAuditOriginal');
console.log('Usage audit: '+auditedUsageIds.length+' new groups, all card links, 15 lesson scopes, correct/incorrect and alternate answers.');

// Shared confusion-driven game distractors: learned cards only, no duplicate answers, exact target multiplicity.
const smart=makeApp();smart.run(fs.readFileSync('public/context-data.js','utf8'));
smart.run(`var ownedForDistractors=(h,radical=false)=>{const c=radical?lessonRadicalCards.get(h):hskCards.find(d=>d.h===h);if(!c)throw Error(h);book[cardId(c)]={...c,seen:1};};
 for(const h of ['土','木','力','刀','女','文','又','口','囗','水','犬','手'])ownedForDistractors(h,true);
 for(const h of ['作','坐','日','月','人','男','女','同','问','间','友','朋','好'])ownedForDistractors(h);
`);
const options=s=>Array.from(smart.run(s));
assert(options("assemblyDistractors({h:'妈',parts:['女','马']})").some(h=>h==='文'||h==='又'));
assert(options("assemblyDistractors({h:'加',parts:['力','口']})").includes('刀'));
assert(options("assemblyDistractors({h:'打',parts:['扌','丁']})").includes('犭'));
assert(!options("assemblyDistractors({h:'打',parts:['扌','丁']})").some(h=>h==='手'||h==='扌'));
assert(options("wordDistractors({h:'做饭'},['做','饭'])").includes('作'));
assert(options("wordDistractors({h:'同学'},['同','学'])").includes('问'));
assert(options("wordDistractors({h:'女朋友'},['女','朋友'])").includes('男'));
assert(!options("wordDistractors({h:'妈妈'},['妈','妈'])").includes('妈'));
assert(options("wordDistractors({h:'做饭'},['做','饭'])").every(h=>smart.run('acquired().some(d=>!d.radical&&d.h==='+JSON.stringify(h)+')')));
const emptyDistractors=makeApp();emptyDistractors.run(fs.readFileSync('public/context-data.js','utf8'));
assert.equal(emptyDistractors.run("wordDistractors({h:'你好'},['你','好']).length"),0);
assert.equal(emptyDistractors.run("assemblyDistractors({h:'好',parts:['女','子']}).length"),0);
// The actual Game 3 board still contains repeated correct tiles and never extra copies of them.
smart.run("startContext({type:'mix',ids:[1],origin:'#review'},'words');activeWords=[hskCards.find(d=>d.h==='妈妈')];wordIndex=0;newWord()");
assert.equal(smart.run("tiles.filter(t=>t.text==='妈').length"),2);
assert(smart.run("tiles.length<=5&&tiles.every(t=>t.d.h==='妈妈')"));
console.log('Smart distractors: learned alternatives, shape/usage groups, radical forms, exact repeated word tiles and empty pools.');

// The new radical comparison feeds the shared Game 2 distractor ranking in both directions.
const wrapApp=makeApp();wrapApp.run(fs.readFileSync('public/context-data.js','utf8'));
wrapApp.run("for(const h of ['勹','刀','土','木']){const c=lessonRadicalCards.get(h);book[cardId(c)]={...c,seen:1}}");
assert(wrapApp.run("assemblyDistractors({h:'包',parts:['勹','己']}).includes('刀')"));
assert(wrapApp.run("assemblyDistractors({h:'分',parts:['八','刀']}).includes('勹')"));
assert.equal(wrapApp.run("confusionRank('刀',['勹'],'assembly')"),100);
assert.equal(wrapApp.run("confusionRank('勹',['刀'],'assembly')"),100);
console.log('Bao/Dao: radical links, shape quiz and reciprocal assembly distractors.');

// Phonetic catalog and renderer: same sound never becomes a bare listening question.
assert.deepEqual(Array.from(app.run("soundReadings('Lǜ / lǚ')")),['lǜ','lǚ']);
assert.equal(app.run("soundBase('lǜ')"),'lü');
assert(app.run("soundNear('shì','sì')"));
assert(!app.run("soundNear('shì','sǐ')"));
assert(app.run("soundNear('shí','shì')"));
const sg=app.run('buildSoundGroups(hskCards)');
assert(sg.some(g=>g.soundMode==='same'&&['是','事'].every(h=>g.words.some(w=>w.h===h))));
assert(sg.some(g=>g.soundMode==='tone'&&g.words.some(w=>w.p==='shí')&&g.words.some(w=>w.p==='shì')));
assert.equal(new Set(sg.map(g=>g.id)).size,sg.length);
assert(app.run("buildSoundGroups(hskCards).every(g=>g.words.every(w=>w.cards.every(c=>!c.radical&&!c.legacyAlias&&soundCardMatch(w,c))))"));
assert.equal(app.run("soundQuestions(buildSoundGroups(hskCards).find(g=>g.soundMode==='same'&&g.words.some(w=>w.h==='是')&&g.words.some(w=>w.h==='事')),[]).length"),0);

app.run('renderUsagePage("#review/usage")');selectFilter('sound');
assert(menu().includes('So âm chữ')&&menu().includes('/sound-')&&!menu().includes('/polite'));
const same=sg.find(g=>g.soundMode==='same'&&g.words.some(w=>w.h==='是')&&g.words.some(w=>w.h==='事'));
const tone=sg.find(g=>g.soundMode==='tone'&&g.words.some(w=>w.p==='shí')&&g.words.some(w=>w.p==='shì'));
for(const group of [same,tone]){
 const known=group.words.flatMap(w=>w.cards);
 const qs=app.run('soundQuestions('+JSON.stringify(group)+','+JSON.stringify(known)+')');
 assert(qs.length>=2,group.id);
 assert(qs.every(q=>q.options.some(o=>o.value===q.answer)&&new Set(q.options.map(o=>o.value)).size===q.options.length));
 if(group.soundMode==='same')assert(qs.every(q=>q.clue));
 else assert(qs.every(q=>q.key&&q.options.every(o=>!/\p{Script=Han}/u.test(o.label))));
 for(const w of group.words)assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(w.cards[0])+')'),group.id));
 app.run('renderUsagePage('+JSON.stringify('#review/usage/'+group.id)+')');
 assert(menu().includes('Luyện so âm'));
}
console.log('Phonetic practice: '+sg.length+' catalog groups, exact/near/tone normalization, scoped question helper, no bare homophone ambiguity, filter and card links.');
// Comparison must work even when no vocabulary is acquired; normal game
// distractor acquisition, question identity, audio gate and SRS stay unchanged.
{
 app.run('var comparisonOriginalBook=book;book={};var comparisonBookBefore=JSON.stringify(book);');
 assert.equal(app.run('acquired().length'),0);
 for(const group of [same,tone,...sg.filter(g=>['sandhi','prosody'].includes(g.soundMode))]){
  app.run('renderUsagePage('+JSON.stringify('#review/usage/'+group.id)+')');
  assert(menu().includes('data-usage-start>Luyện so âm'),group.id);
  assert(menu().includes('<div class="usage-comparison">'),group.id);
  assert(!/Chỉ luyện từ đã học|Chưa đủ thẻ đã học/.test(menu()),group.id);
  clickUsage({},'data-usage-start');
  assert(menu().includes('data-usage-answer='),group.id);
  assert.equal(app.run('JSON.stringify(book)'),app.run('comparisonBookBefore'));
 }
 app.run('book=comparisonOriginalBook');
}

app.run('var soundFixtureGroup=buildSoundGroups(hskCards).find(g=>g.soundMode==="tone"&&g.words.some(w=>w.p==="shí")&&g.words.some(w=>w.p==="shì"));var originalAcquired=acquired;');
app.run('for(const w of soundFixtureGroup.words)for(const c of w.cards)book[cardId(c)]={...c,seen:1};');
app.run('var Audio=function(){};var savedRecordingPlayer=playCardRecordings;var soundPlaybackDone;playCardRecordings=(keys,button,done)=>{soundPlaybackDone=done;};var soundStatusNode={textContent:""};document.querySelector("#usagepage").querySelector=s=>s===".usage-feedback"?feedbackNode:s==="[data-usage-audio-status]"?soundStatusNode:{focus(){}};');
// Direct renderer calls bypass navigation's show/hide handling.
app.run('document.querySelector("#usagepage").hidden=false;renderUsagePage("#review/usage/"+soundFixtureGroup.id)');
app.run("var usageCues=[];var oldUsageTone=gameTone;gameTone=kind=>usageCues.push(kind)");
clickUsage({},'data-usage-start');
assert(menu().includes('Nghe và chọn âm đúng'));
assert(menu().includes('data-usage-listen'));
assert(menu().includes('class="usage-strip"'));
assert(!menu().includes('Khác thanh ·'));
const firstOption=menu().match(/data-usage-answer="([^"]+)"/)[1];
app.run('feedbackNode.innerHTML=""');
clickUsage({usageAnswer:firstOption});
assert.equal(app.run('feedbackNode.innerHTML'),'');
clickUsage({},'data-usage-listen');
assert.equal(app.run('feedbackNode.innerHTML'),'');
app.run('soundPlaybackDone()');
clickUsage({usageAnswer:firstOption});
assert(/Đúng rồi!|Nghe và đối chiếu lại/.test(app.run('feedbackNode.innerHTML')));
assert.match(app.run("usageCues.join(',')"),/^opening,tap,(right|wrong)$/);app.run("gameTone=oldUsageTone");
assert(app.run('Object.keys(navigationData.usageMisses[soundFixtureGroup.id]).length')===1);
clickUsage({},'data-usage-next');
app.run('feedbackNode.innerHTML="";soundPlaybackDone()');
const secondOption=menu().match(/data-usage-answer="([^"]+)"/)[1];
clickUsage({usageAnswer:secondOption});
assert.equal(app.run('feedbackNode.innerHTML'),'');
app.run('playCardRecordings=savedRecordingPlayer;');
console.log('Sound quiz event flow: playback completion gate, grading, stale completion rejection.');

// All catalog groups: every question has learned options and one answer key.
app.run('var allSoundKnown=hskCards.filter(c=>!c.legacyAlias&&!c.radical);');
const catalogAudit=app.run('buildSoundGroups(hskCards).map(g=>({id:g.id,mode:g.soundMode,questions:soundQuestions(g,allSoundKnown)}))');
let sentenceCount=0, questionCount=0;
for(const group of catalogAudit){
 for(const q of group.questions){
  questionCount++;
  assert(q.options.length>=2&&q.options.length<=4,group.id);
  assert.equal(q.options.filter(o=>o.value===q.answer).length,1,group.id);
  if(q.id.startsWith('sentence:')){
   sentenceCount++;
   assert(q.speech&&q.masked.includes('＿')&&!q.masked.includes(q.answer),group.id);
   assert(q.clue,group.id);
  }
 }
}
assert(sentenceCount>0,'Reviewed sentences are used in sound practice');
app.run('unlockedLesson=()=>true');
for(const lesson of app.run('hskLessons.map(l=>l.id)')){
 app.run('renderUsagePage("#review/usage?lesson='+lesson+'")');
 if(menu().includes('data-usage-filter="sound"')){
  selectFilter('sound');
  for(const group of sg){
   const present=group.words.some(w=>w.cards.some(c=>c.lesson===lesson));
   assert.equal(menu().includes('/'+group.id+'?lesson='+lesson),present,group.id+':'+lesson);
  }
 }
}
console.log('Phonetic full catalog audit:',sg.length,'groups,',questionCount,'questions including',sentenceCount,'sense-linked sentences.');

// Sense-specific acquisition and conservative distractors.
assert(app.run("soundGlossOverlap('làm; chế tạo','làm (một việc hoặc hoạt động)')"));
assert(!app.run("soundGlossOverlap('là','việc; chuyện')"));
app.run("var soundDoing=hskCards.filter(c=>c.h==='做'&&!c.support);");
assert(app.run("soundDoing.length>=2"));
assert(app.run("soundLearnedSenses({h:'做',p:'zuò',cards:soundDoing},[soundDoing[0]]).length===1"));
assert(app.run("soundLearnedSenses({h:'做',p:'zuò',cards:soundDoing},[soundDoing[0]])[0].lesson===soundDoing[0].lesson"));
const senseAudit=app.run('buildSoundGroups(hskCards).filter(g=>g.soundMode==="same").every(g=>soundQuestions(g,allSoundKnown).every(q=>q.options.every(o=>o.value===q.answer||g.words.some(w=>w.h===o.value&&soundLearnedSenses(w,allSoundKnown).length))))');
assert(senseAudit);
assert(app.run('buildSoundGroups(hskCards).every(g=>{const qs=soundQuestions(g,allSoundKnown);return new Set(qs.map(q=>q.id)).size===qs.length;})'));
console.log('Sound sense audit: learned identity, gloss overlap exclusion, learned alternatives and stable unique question IDs.');

// Contextual pronunciation differs from the citation pinyin on a component card.
const soundContextCard=(h,host)=>app.run('hskCards.find(c=>c.wordComponent&&c.h==='+JSON.stringify(h)+'&&c.exampleWord==='+JSON.stringify(host)+')');
for(const [h,host,p] of [['西','东西','xi'],['西','西安','xī'],['友','朋友','you'],['友','小朋友','yǒu'],['候','时候','hou'],['识','认识','shi'],['一','一下','yí'],['一','一些','yì'],['不','不要','bú'],['得','觉得','de']]){
 const card=soundContextCard(h,host);assert(card,h+host);
 assert.deepEqual(Array.from(app.run('soundCardReadings('+JSON.stringify(card)+')')),[p],h+host);
}
for(const host of ['哪儿','这儿','面条儿','好玩儿','有点儿','一点儿']){
 const word=app.run('hskCards.find(c=>!c.support&&c.h==='+JSON.stringify(host)+')');assert(word,host);
 // The curriculum deliberately creates one component per glyph per lesson.
 // 一点儿 shares the lesson-12 儿 component already introduced by 有点儿.
 const card=soundContextCard('儿',host)||(host==='一点儿'?soundContextCard('儿','有点儿'):null);
 assert(card&&card.lesson===word.lesson,host);
 assert.equal(app.run('soundCardReadings('+JSON.stringify(card)+').length'),0,host);
 // Test the host pronunciation rule independently without creating a new learning card.
 assert.equal(app.run('soundCardReadings('+JSON.stringify({...card,exampleWord:host})+').length'),0,host);
}
assert(app.run("!soundSenseConflict({h:'他们',m:'họ (nhóm có nam)'},{h:'她们',m:'họ (toàn nữ)'})"));
assert(app.run("soundSenseConflict({h:'做',m:'làm; chế tạo'},{h:'作',m:'làm'})"));
const corrected=app.run('buildSoundGroups(hskCards).filter(g=>g.soundMode==="same").flatMap(g=>soundQuestions(g,allSoundKnown))');
assert(corrected.some(q=>q.answer==='在'&&q.clue.includes('đang')));
assert(corrected.some(q=>q.answer==='再'&&q.clue.includes('thêm lần')));
assert(corrected.filter(q=>q.answer==='他们'||q.answer==='她们').some(q=>q.options.some(o=>o.value==='他们')&&q.options.some(o=>o.value==='她们')));
assert(corrected.some(q=>q.answer==='哥'&&q.masked==='＿＿'));
assert(!corrected.some(q=>q.answer==='西'&&q.id.includes('东西')&&q.why.includes('xī')));
console.log('Contextual sound audit: neutral tones, sandhi, erhua, distinct senses, pronoun contrast, repeated characters.');

// Third-tone sandhi: recorded whole words only, not isolated fake tone 2.
const sandhi=app.run('buildSoundGroups(hskCards).find(g=>g.soundMode==="sandhi")');
assert(sandhi&&sandhi.words.length===10);
const sandhiQs=app.run('soundQuestions(buildSoundGroups(hskCards).find(g=>g.soundMode==="sandhi"),allSoundKnown)');
assert.equal(sandhiQs.length,10);
for(const q of sandhiQs){
 const w=sandhi.words.find(w=>q.id==='sandhi:'+w.h);
 assert(w);
 assert.equal(q.key,[...w.h].map(h=>h.codePointAt(0).toString(16)).join('-'));
 assert.equal(q.answer,['你好','水果','哪里','可以','有点儿'].includes(w.h)?'2':'3');
 assert(q.why.includes(w.written)&&q.why.includes(w.spoken));
 assert.equal(q.options.length,4);
 assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(w.cards[0])+')'),sandhi.id));
}
assert.equal(app.run('soundQuestions(buildSoundGroups(hskCards).find(g=>g.soundMode==="sandhi"),[]).length'),0);
assert.equal(app.run('soundQuestions(buildSoundGroups(hskCards).find(g=>g.soundMode==="sandhi"),[hskCards.find(c=>c.h==="你好")]).length'),1);
app.run('for(const w of buildSoundGroups(hskCards).find(g=>g.soundMode==="sandhi").words)for(const c of w.cards)book[cardId(c)]={...c,seen:1};renderUsagePage("#review/usage/sound-third-tone-sandhi")');
clickUsage({},'data-usage-start');
assert(menu().includes('Nghe và chọn thanh của âm đầu'));
assert(menu().includes('data-usage-listen'));
assert(!menu().includes('Pinyin gốc:'));
assert(menu().includes('data-usage-answer="2"')&&menu().includes('data-usage-answer="3"'));
assert(menu().includes('disabled'));
console.log('Third-tone practice: 5 sandhi and 5 control words, full recording keys, scoped helper, card links and hidden answers.');

// Whole-word neutral-tone and 一/不 listening groups, with non-neutral controls.
const prosodyGroups=app.run('buildSoundGroups(hskCards).filter(g=>g.soundMode==="prosody")');
assert.equal(prosodyGroups.length,2);
for(const g of prosodyGroups){
 const qs=app.run('soundQuestions('+JSON.stringify(g)+',allSoundKnown)');
 assert.equal(qs.length,g.words.length);
 assert.equal(app.run('soundQuestions('+JSON.stringify(g)+',[]).length'),0);
 for(const q of qs){
  assert.equal(q.options.length,4);
  assert(q.options.some(o=>o.value==='0'));
  assert(q.options.some(o=>o.value===q.answer));
  assert(q.key&&q.prompt.includes('âm thứ'));
  assert(app.run('recordedMandarin.has('+JSON.stringify(q.key)+')'));
 }
 for(const w of g.words)assert(hasCardGroup(app.run('renderLesson('+JSON.stringify(w.cards[0])+')'),g.id));
}
const neutralGroup=prosodyGroups.find(g=>g.id==='sound-neutral-tone');
const yiBuGroup=prosodyGroups.find(g=>g.id==='sound-yi-bu');
assert.equal(neutralGroup.words.length,51);
assert.equal(yiBuGroup.words.length,6);
for(const [h,position,answer] of [['东西',2,'0'],['对不起',2,'0'],['怎么样',2,'0'],['小朋友',3,'3'],['牛奶',2,'3'],['学生',2,'1']]){
 const w=neutralGroup.words.find(w=>w.h===h);assert(w,h);assert.equal(w.position,position);assert.equal(w.answer,answer);
}
for(const [h,answer] of [['一些','4'],['一点儿','4'],['一下','2'],['一半','2'],['不客气','2'],['不要','2']])assert.equal(yiBuGroup.words.find(w=>w.h===h).answer,answer,h);
app.run('for(const g of buildSoundGroups(hskCards).filter(g=>g.soundMode==="prosody"))for(const w of g.words)for(const c of w.cards)book[cardId(c)]={...c,seen:1};renderUsagePage("#review/usage/sound-neutral-tone")');
clickUsage({},'data-usage-start');
assert(menu().includes('Nghe và chọn thanh của âm thứ'));
assert(menu().includes('data-usage-listen'));
assert(menu().includes('Âm nhẹ'));
assert(menu().includes('disabled'));
console.log('Prosody practice: recorded neutral-tone words, controls and 一/不; position, keys, acquisition, card links and answer gate.');

// Listening UI lifecycle: duplicate taps, stale callbacks, replay, failure, mute and retry.
app.run('var qaPlays=0,qaDone,qaInterrupted;var qaOriginal=playCardRecordings;playCardRecordings=(keys,b,done,interrupted)=>{qaPlays++;qaDone=done;qaInterrupted=interrupted;};renderUsagePage("#review/usage/"+soundFixtureGroup.id)');
clickUsage({},'data-usage-start');
const qaOption=menu().match(/data-usage-answer="([^"]+)"/)[1];
app.run('feedbackNode.innerHTML=""');
clickUsage({},'data-usage-listen');
clickUsage({},'data-usage-listen');
assert.equal(app.run('qaPlays'),1);
clickUsage({usageAnswer:qaOption});
assert.equal(app.run('feedbackNode.innerHTML'),'');
app.run('qaInterrupted("failed")');
assert(app.run('soundStatusNode.textContent').includes('Chưa phát'));
clickUsage({usageAnswer:qaOption});assert.equal(app.run('feedbackNode.innerHTML'),'');
clickUsage({},'data-usage-listen');assert.equal(app.run('qaPlays'),2);
app.run('var qaStaleDone=qaDone;qaDone()');
clickUsage({},'data-usage-listen');assert.equal(app.run('qaPlays'),3);
app.run('qaStaleDone()');
clickUsage({usageAnswer:qaOption});assert.equal(app.run('feedbackNode.innerHTML'),'');
app.run('mixerLevels.speech=0;qaInterrupted("interrupted")');
assert(app.run('soundStatusNode.textContent').includes('Bật âm lượng'));
clickUsage({},'data-usage-listen');assert.equal(app.run('qaPlays'),3);
app.run('mixerLevels.speech=1');
clickUsage({},'data-usage-listen');assert.equal(app.run('qaPlays'),4);
app.run('qaDone()');
clickUsage({usageAnswer:qaOption});assert(/Đúng rồi!|Nghe và đối chiếu lại/.test(app.run('feedbackNode.innerHTML')));
clickUsage({},'data-usage-next');
clickUsage({},'data-usage-listen');
app.run('var qaLateDone=qaDone;renderUsagePage("#review/usage");qaLateDone();playCardRecordings=qaOriginal');
assert(menu().includes('data-usage-filter'));
console.log('Listening lifecycle: duplicate tap suppression, failed/muted retry, replay gate, stale completion and menu exit.');

// Every card uses at most one entry per comparison kind; every original ID stays reachable.
for(const card of app.run('[...hskCards,...lessonRadicalCards.values()]')){
 const html=app.run('renderLesson('+JSON.stringify(card)+')');
 for(const title of ['Dễ nhầm mặt chữ','Dễ nhầm cách dùng','Dễ nhầm âm đọc'])assert((html.match(new RegExp('<h3>'+title+'</h3>','g'))||[]).length<=1,card.h+': '+title);
}
const tong=app.run('renderLesson(hskCards.find(c=>c.h==="同"))');
assert.equal((tong.match(/<h3>Dễ nhầm mặt chữ<\/h3>/g)||[]).length,1);
assert(tong.includes('回')&&tong.includes('问')&&tong.includes('间')&&tong.includes('司'));
console.log('Comparison entries grouped for every character and radical; original IDs preserved.');


// A rule drill is not a sound-alike set: verify the actual shared card reader
// across the catalogue, including neutral-tone controls and mixed groups.
const contrastGroups=sg.filter(g=>['same','tone'].includes(g.soundMode));
const ruleGroups=sg.filter(g=>['sandhi','prosody'].includes(g.soundMode));
const sectionFor=(html,title)=>html.match(new RegExp('<section class="usage-entry"><h3>'+title+'</h3>(.*?)</section>','s'))?.[1]||'';
const idsFor=section=>section.match(/data-open-usage="([^"]+)"/)?.[1].split(' ')||[];
const termsFor=section=>[...section.matchAll(/<span class="usage-term[^"]*"><span lang="zh-CN">([^<]+)<\/span>([^<]*)<\/span>/g)].map(m=>m[1]+m[2]);
let comparedCards=0,ruleCards=0;
for(const card of app.run('[...hskCards,...lessonRadicalCards.values()]')){
 const source=JSON.stringify(card),html=app.run('renderLesson('+source+')');
 const readings=app.run('soundCardReadings('+source+')');
 const expected=groups=>groups.filter(g=>!card.radical&&g.words.some(w=>w.h===card.h&&readings.includes(w.p)));
 const contrasts=expected(contrastGroups),rules=expected(ruleGroups);
 const contrast=sectionFor(html,'Dễ nhầm âm đọc'),rule=sectionFor(html,'Luyện phát âm');
 assert.deepEqual(idsFor(contrast),contrasts.map(g=>g.id),card.h+' contrast IDs');
 assert.deepEqual(idsFor(rule),rules.map(g=>g.id),card.h+' rule IDs');
 assert.deepEqual(termsFor(contrast),[...new Set(contrasts.flatMap(g=>g.words.map(w=>w.h+' · '+w.p)))],card.h+' sound-alikes');
 assert.equal(termsFor(rule).length,0,card.h+' rule list must not dump other vocabulary');
 assert(!rule||rules.every(g=>rule.includes(g.title)),card.h+' practice labels');
 assert.equal((html.match(/<h3>Luyện phát âm<\/h3>/g)||[]).length,rules.length?1:0);
 if(contrasts.length)comparedCards++;
 if(rules.length)ruleCards++;
}
for(const h of ['不客气','什么','名字','没关系','女朋友','爸爸','妈妈','早上','牛奶','学生','你好']){
 const html=app.run('renderLesson(hskCards.find(c=>c.h==='+JSON.stringify(h)+'))');
 assert.equal(sectionFor(html,'Dễ nhầm âm đọc'),'',h);
 assert(sectionFor(html,'Luyện phát âm'),h);
}
const pluralHtml=app.run('renderLesson(hskCards.find(c=>c.h==="他们"))');
const pluralContrast=sectionFor(pluralHtml,'Dễ nhầm âm đọc');
assert(termsFor(pluralContrast).includes('她们 · tāmen')&&termsFor(pluralContrast).includes('它们 · tāmen'));
assert(!pluralContrast.includes('不客气')&&!pluralContrast.includes('妈妈'));
assert(idsFor(sectionFor(pluralHtml,'Luyện phát âm')).includes('sound-neutral-tone'));
const pairedHtml=app.run("(()=>{const a=hskCards.find(c=>c.h==='他们'),b=hskCards.find(c=>c.h==='妈妈');return renderLesson(a,[a,b]);})()");
assert.deepEqual(termsFor(sectionFor(pairedHtml,'Dễ nhầm âm đọc')),termsFor(pluralContrast));
assert.equal((pairedHtml.match(/<h3>Luyện phát âm<\/h3>/g)||[]).length,1);
const politeSoundIds=idsFor(sectionFor(app.run('renderLesson(hskCards.find(c=>c.h==="不客气"))'),'Luyện phát âm'));
assert.deepEqual(politeSoundIds,['sound-neutral-tone','sound-yi-bu']);
app.run('openUsageClick({target:{closest:()=>({dataset:{openUsage:'+JSON.stringify(politeSoundIds.join(' '))+'}})}})');
const politeMenu=app.run('cardUsageDialog.innerHTML');
assert(politeMenu.includes('data-usage-group="sound-neutral-tone"')&&politeMenu.includes('data-usage-group="sound-yi-bu"'));
assert(!politeMenu.includes('data-usage-group="sound-third-tone-sandhi"')&&!politeMenu.includes('不客气'));

assert(app.run("knowledgeCatalogue().edges.filter(e=>e.type==='pronunciation-practice').every(e=>['sandhi','prosody'].includes(knowledgeCatalogue().get(e.to).soundMode))"));
assert(app.run("knowledgeCatalogue().edges.filter(e=>e.type==='confusable-with').every(e=>!['sandhi','prosody'].includes(knowledgeCatalogue().get(e.to).soundMode))"));
assert(app.run("knowledgeCatalogue().edges.some(e=>e.type==='pronunciation-practice')"));
app.run('renderUsagePage("#review/usage")');selectFilter('sound');
const neutralMenu=menu().match(/<a href="#review\/usage\/sound-neutral-tone"[^>]*>(.*?)<\/a>/s)?.[1]||'';
assert(neutralMenu.includes('51 từ luyện nghe')&&!neutralMenu.includes('不客气'));
console.log('Sound comparison separation: '+comparedCards+' contrast cards, '+ruleCards+' pronunciation-practice cards; direct groups, exact terms, preserved exercises and no rule-list spillover.');

// Open the actual combined shape action, no second group picker, and preserve original question IDs.
const tongShapeIds=[...tong.matchAll(/data-open-usage="([^"]+)"/g)].map(m=>m[1]).find(ids=>ids.split(' ').every(id=>id.startsWith('shape-')));
assert(tongShapeIds.split(' ').length>1);
app.run('openUsageClick({target:{closest:()=>({dataset:{openUsage:'+JSON.stringify(tongShapeIds)+'}})}})');
assert(app.run('cardUsageDialog.innerHTML').includes('Luyện nhận mặt chữ'));
const shapeCount=app.run('usageGroups.filter(g=>'+JSON.stringify(tongShapeIds.split(' '))+'.includes(g.id)).reduce((n,g)=>n+g.questions.length,0)');
app.run("cardUsageClick({target:{closest:()=>({dataset:{},hasAttribute:a=>a==='data-usage-start'})}})");
assert(app.run('cardUsageDialog.innerHTML').includes('Câu 1 / '+shapeCount));
assert(!app.run('cardUsageDialog.innerHTML').includes('data-usage-group='));
console.log('Combined shape entry starts one round with original comparison questions.');
