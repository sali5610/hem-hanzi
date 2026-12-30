const assert=require('node:assert/strict');
// Legacy tier and group rules stay covered: they are the rollback path after FSRS activation.
const {makeApp:harnessApp}=require('./game-harness.cjs');
const makeApp=(existing,initial,legacy,options={})=>harnessApp(existing,initial,legacy,{adaptive:false,...options});
for(const initialTier of [0,1,2,3]){
 let app=makeApp();
 let run=app.run;
 run("book['家-7']={...cardFor('家-7'),seen:5,tier:"+initialTier+",memoryVersion:1};book['家-4']={...cardFor('家-4'),seen:5,tier:3,memoryVersion:1};persist();startContext({type:'review',ids:[4,7],reviewIds:['家-7'],origin:'#review'},'assembly')");
 assert.equal(run('cardId(assemblyCard(assemblyWords[0]))'),'家-7');
 assert.equal(run('total()'),1);
 run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id).reverse();checkAssembly()");
 assert.equal(run("book['家-7'].tier"),Math.max(0,initialTier-1));
 assert.equal(run("book['家-4'].tier"),3);
 assert.equal(run("book['家-7'].needsReview"),true);
 assert.equal(run("book['家-7'].wrong"),1);
 assert.equal(run('matched'),0);
 const hash=run('location.hash');
 app=makeApp(app.storage,hash);
 run=app.run;
 run('checkAssembly()');
 assert.equal(run("book['家-7'].tier"),Math.max(0,initialTier-1));
 assert.equal(run("book['家-7'].wrong"),2);
 run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly()");
 app.flush();
 assert.equal(run("book['家-7'].tier"),Math.max(0,initialTier-1));
 assert.equal(run("book['家-7'].needsReview"),true);
 assert.equal(run('matched'),1);
 run("continueAssembly();$('#grade-yes').onclick()");
 assert.equal(run("book['家-7'].needsReview"),true);
 assert.equal(run("book['家-7'].tier"),Math.max(0,initialTier-1));
}
console.log('Wrong assembly submission demotes the reviewed sense once per turn and survives reload.');

// Correct answers reveal the same source-selected roles and meanings inside
// the original frame, and wait for an explicit action across reloads.
for(const finalOnly of [false,true]){
 let app=makeApp(),run=app.run;
 run(`startContext({type:'review',ids:[1,6],reviewIds:${finalOnly?"['家-7']":"['家-7','好']"},origin:'#review'},'assembly')`);
 assert(!run("$('#board').innerHTML").includes('assembly-result'));
 run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly()");
 const html=run("$('#board').innerHTML");
 assert(html.includes('assembly-result'));
 assert(html.includes('liushu-badge'));
 assert(html.includes('part-role'));
 assert(!html.includes('assembly-pieces'));
 assert.equal(run('locked && assemblyRevealed'),true);
 assert.equal(run('captureBoard().complete'),false);
 const hits=run('matched'),index=run('assemblyIndex');
 app.advance(15000);
 assert.equal(run('assemblyIndex'),index);
 assert.equal(run("$('#detail').open"),false);
 run('checkAssembly();hintAssembly();placeAssembly(0)');
 assert.equal(run('matched'),hits);
 app=makeApp(app.storage,run('location.hash'));run=app.run;
 assert.equal(run('assemblyRevealed'),true);
 assert(run("$('#board').innerHTML").includes('assembly-result'));
 assert.equal(run("$('#board').hidden"),false);
 run("$('#nextassembly').click()");
 assert.equal(run('assemblyRevealed'),false);
 if(finalOnly){
  assert.equal(run("$('#detail').open"),true);
  run("$('#grade-yes').onclick()");
  assert.equal(run("$('#round-actions').hidden"),false);
 }
 else{assert.equal(run('assemblyIndex'),index+1);assert(!run("$('#board').innerHTML").includes('assembly-result'));}
}
{
 const {run}=makeApp();
 run("startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'assembly');progress.autoDetail=true;assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly()");
 assert.equal(run("$('#detail').open"),false);
 run('continueAssembly()');
 assert.equal(run("$('#detail').open"),true);
 run("$('#grade-yes').onclick()");
 assert.equal(run("$('#round-actions').hidden"),false);
 const html=run("assemblyResultHTML({h:'家',parts:['宀','豕'],layout:'vertical'},cardFor('家'))");
 assert(html.includes('Hội ý kiêm hình thanh'));
 assert(html.includes('mái nhà'));
 assert(html.includes('data-component-sound="豭"'));
 assert(!html.includes('data-component-sound="豕"'));
 const repeated=run("assemblyResultHTML({h:'林',parts:['木','木'],layout:'horizontal'},cardFor('林'))");
 assert.equal((repeated.match(/class="assembly-solved-slot"/g)||[]).length,2);
  assert(repeated.includes('data-solved-slot="0"')&&repeated.includes('data-solved-slot="1"'));
  const complex=run("assemblyResultHTML({h:'森',parts:['木','木','木'],layout:'structured',slotTree:{layout:'⿱',children:[{}, {layout:'⿰',children:[{},{}]}]},slotLabels:['Trên','Dưới trái','Dưới phải']},cardFor('森'))");
  assert.equal((complex.match(/data-solved-slot=/g)||[]).length,3);
  assert(complex.includes('piece-group stack')&&complex.includes('piece-group row'));
}
console.log('Solved assembly frames show roles/meanings, survive reload and advance only on click.');

{
 const app=makeApp();
 const {run}=app;
 run("startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'assembly')");
 assert.equal(run("assemblyPieces.length"),2);
 run("for(const h of ['目','木','子','女','人']){const c=lessonRadicalCards.get(h);book[cardId(c)]={...c,seen:1}};newAssembly()");
 // Two required pieces and three distinct learned distractors now all fit.
 assert.equal(run("assemblyPieces.length"),5);
 assert(run("assemblyPieces.every(p=>['女','子','目','木','人'].includes(p.h))"));
 assert.equal(run("new Set(assemblyPieces.map(p=>p.h)).size"),5);
 assert.match(run("assemblyCorrection({parts:['木','木','日'],slotLabels:['上','中','下']},['木','日','日'])"),/用|dùng thừa/);
 run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id).reverse();checkAssembly()");
 assert.match(run("$('#status').textContent"),/Đủ mảnh rồi/);
 run("assemblySlots[0]=assemblyPieces.find(p=>!assemblyWords[0].parts.includes(p.h)).id;checkAssembly()");
 const feedback=run("$('#status').textContent");
 assert.match(feedback,/chưa phù hợp/);
 const restored=makeApp(app.storage,run('location.hash'));
 assert.equal(restored.run("$('#status').textContent"),feedback);
 assert.equal(restored.run('JSON.stringify(assemblyPieces)'),run('JSON.stringify(assemblyPieces)'));
}
{
 const {run}=makeApp();
 run("const d=cardFor('好');book[cardId(d)]={...d,seen:2,tier:2};let t=100000;Date.now=()=>t;roundToken='first';rememberAssemblyAttempt(d,'position');rememberAssemblyAttempt(d,'independent');gradeDueRecall(cardId(d),true,'review')");
 assert(run("book[cardId(d)].assemblyRetry && book[cardId(d)].tier===2"));
 run("roundToken='second';t+=86400000;rememberAssemblyAttempt(d,'assisted');rememberAssemblyAttempt(d,'independent')");
 assert.equal(run("assemblyRetention(1).correct"),0);
 assert.equal(run("assemblyRetention(1).total"),1);
 run("roundToken='third';t+=7*86400000;rememberAssemblyAttempt(d,'independent')");
 assert.equal(run("assemblyRetention(7).correct"),1);
 assert.equal(run("book[cardId(d)].assemblyRetry"),false);
}

// P3.5: stale/invalid piece actions must not corrupt a slot; quick detail
// uses the same explicit reveal acknowledgment and review grade as Mở thẻ.
{
 const {run}=makeApp();
 run(`(()=>{startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'assembly');
 const t=assemblyWords[0],first=assemblyPieces.find(p=>p.h===t.parts[0]).id;
 chosenPiece=first;placeAssembly(-1);if(assemblySlots.some(x=>x!==null))throw Error('Invalid slot');
 chosenPiece=999;placeAssembly(0);if(assemblySlots[0]!==null)throw Error('Invalid piece');
 chosenPiece=first;placeAssembly(0);chosenPiece=first;placeAssembly(1);if(assemblySlots[0]!==first||assemblySlots[1]!==null)throw Error('Duplicate placement');
 chosenPiece=null;placeAssembly(0);assemblySlots=t.parts.map(h=>assemblyPieces.find(p=>p.h===h).id).reverse();checkAssembly();
 if(!$('#status').textContent.includes('Đủ mảnh rồi'))throw Error('Position feedback');
 chosenPiece=null;placeAssembly(0);if($('#status').textContent!=='Chọn thành phần để ráp chữ.')throw Error('Stale feedback');
 assemblySlots=t.parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly();const seen=book[cardId(assemblyCard(t))].seen;
 $('#quickdetail').click();if(!$('#detail').open||assemblyRevealed||playSession.pendingGrade!==cardId(assemblyCard(t)))throw Error('Quick detail bypass');
 if(book[cardId(assemblyCard(t))].seen!==seen)throw Error('Duplicate reward');
 $('#grade-yes').click();if(pendingMatchPreview||$('#round-actions').hidden)throw Error('Last card not completed');
 })()`);
}

// P3.6: imported/legacy acquired shape records cannot reintroduce isolated
// strokes as distractors in a modern assembly board.
{
 const {run}=makeApp();
 run(`(()=>{for(const h of ['乛','𠃌'])book[h]={h,p:'',m:'',seen:1};
 const task=characterPath([cardFor('好')]).tasks[0];
 for(let i=0;i<10;i++)if(assemblyDistractors(task).some(h=>singleStrokeAssemblyForms.has(h)))throw Error('Stroke distractor');})()`);
}

// The three modern IDS positions of 那 remain playable, including saved
// positions and retry grading. The solved teaching frame has two regions.
{
 let app=makeApp(),run=app.run;
 run("startContext({type:'review',ids:[9],reviewIds:['那-9'],origin:'#review'},'assembly')");
 assert.equal(run("assemblyWords[0].h"),'那');
 assert.equal(run("assemblyWords[0].parts.join('')"),'刀二阝');
 run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id).reverse();checkAssembly()");
 assert.equal(run('matched'),0);
 run("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly()");
 assert.equal(run('matched'),1);
 assert.equal(run("($('#board').innerHTML.match(/data-solved-slot=/g)||[]).length"),2);
 app=makeApp(app.storage,run('location.hash'));run=app.run;
 assert.equal(run('assemblyRevealed'),true);
 assert.equal(run("assemblyWords[0].parts.join('')"),'刀二阝');
 assert.equal(run("($('#board').innerHTML.match(/data-solved-slot=/g)||[]).length"),2);
 assert(run("$('#board').innerHTML.includes('không phải nghĩa “dao” cộng “hai”')"));
 run("$('#nextassembly').click()");
 assert.equal(run("$('#detail').open"),true);
 run("$('#grade-yes').onclick()");
 assert.equal(run("$('#round-actions').hidden"),false);
}
console.log('Three-position IDS puzzle resumes with two source-reviewed teaching regions.');

// Unsolved clues must never echo the separate pinyin label, even on restored cards.
{
 const {run}=makeApp();
 const rows=run(`[...hskCards,...Object.keys(window.radicalNotes).map(h=>({h,radical:true}))].map(c=>[c.h,c.lesson,c.p,quizMeaning(c)])`);
 for(const [h,lesson,p,clue] of rows){
  assert.ok(clue && clue!==p && !/^(Âm |Nghĩa theo ngữ cảnh)|\p{Script=Han}/u.test(clue),[lesson,h,clue].join(' '));
 }
 for(const [lesson,h,meaning,parts] of [[7,'里','bên trong',['田','土']],[9,'边','mép, cạnh, phía',['辶','力']],[13,'杯','cốc, ly',['木','不']]]){
  const html=run(`(()=>{
   const c=hskCards.find(c=>c.lesson===${lesson}&&c.h==='${h}'&&!c.wordComponent);
   assemblyWords=[{...c,m:'旧',parts:${JSON.stringify(parts)},layout:'horizontal'}];
   assemblyIndex=0;newAssembly();
   return $('#prompt').innerHTML;
  })()`);
  assert.ok(html.includes('<strong>'+meaning+'</strong>'),html);
  assert.doesNotMatch(html,/Âm |\p{Script=Han}/u);
 }
 assert.equal(run("quizMeaning({h:'例',p:'lì',m:'例'})"),'Nghĩa theo ngữ cảnh');
}
