const assert=require('node:assert/strict');
// Legacy tier and group rules stay covered: they are the rollback path after FSRS activation.
const {makeApp:harnessApp}=require('./game-harness.cjs');
const makeApp=(existing,initial,legacy,options={})=>harnessApp(existing,initial,legacy,{adaptive:false,...options});
// Time travel must remain local to one app and use one clock for timestamps and calendar dates.
{
 const hostNow=Date.now;
 const a=makeApp(),b=makeApp();
 const fixed=Date.UTC(2040,0,2,12);
 a.run('Date.now=()=>'+fixed);
 assert.equal(a.run('Date.now()'),fixed);
 assert.equal(a.run('new Date().getTime()'),fixed);
 assert.equal(a.run('Date()===new Date().toString()'),true);
 assert.equal(a.run('new Date(Date.now()).toDateString()===new Date().toDateString()'),true);
 assert.equal(a.run('new Date(0).getTime()'),0);
 assert.equal(a.run('Date.UTC(2040,0,2,12)'),fixed);
 assert.equal(a.run('Date.parse("2040-01-02T12:00:00Z")'),fixed);
 assert.equal(a.run('new Date() instanceof Date'),true);
 assert.equal(Date.now,hostNow);
 assert.ok(Math.abs(b.run('Date.now()')-Date.now())<1000);
 const fresh=makeApp();
 assert.ok(Math.abs(fresh.run('Date.now()')-Date.now())<1000);
 assert.ok(Math.abs(fresh.run('new Date().getTime()')-Date.now())<1000);
}

for(const type of ['review','mix']){
 let app=makeApp();
 let run=app.run;
 run("startContext({type:"+JSON.stringify(type)+",ids:[1],reviewIds:['好'],origin:'#review'},'characters')");
 let pages=0;
 while(run("currentView==='play'")){
  while(run('matched<total()')){
   run("{const i=tiles.findIndex(t=>!t.done);const j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(t,tiles[i]));pick(i);pick(j)}");
   app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
  }
  assert.equal(run("$('#complete').open"),false);
  assert.equal(run("$('#round-actions').hidden"),false);
  assert.equal(run("$('#review-cheer').hidden"),!run("playSession.finished"),"only the completed batch celebrates");
  if(pages===0||run('playSession.finished')){
   const hash=run('location.hash');
   app=makeApp(app.storage,hash);
   run=app.run;
   assert.equal(run("$('#complete').open"),false);
   assert.equal(run("$('#round-actions').hidden"),false);
   assert.equal(run("$('#review-cheer').hidden"),true,"restore never replays the celebration");
  }
  run("var celebrationCount=0;gameTone=kind=>{if(kind==='finish'||kind==='round')celebrationCount++}");
  assert.equal(run('celebrationCount'),0);
  run("$('#show-results').onclick()");
  run("$('#show-results').onclick()");
  assert.equal(run('celebrationCount'),0,'muted or restored result does not replay a cue');
  assert.equal(run("$('#complete').open"),true);
  run("$('#nextstage').onclick()");
  assert.equal(run("$('#complete').open"),false);
  if(++pages>20)throw Error('Review did not finish');
 }
 assert.equal(run('currentView'),'review');
}
console.log('Round results wait for an explicit click in review, mix and restored turns.');

function openActivity(run,activity){
 run("navigationData.coverage[1]={};");
 run(`for(const def of ACTIVITY_DEFS){if(def.key===${JSON.stringify(activity)})break;navigationData.coverage[1][def.key]=targetsFor(1,def.key)}`);
 run(`{const s=makeSession(lessonContext(1));navigationData.sessions[s.id]=s;for(let i=0;i<s.activities.length&&s.activities[i].key!==${JSON.stringify(activity)};i++){for(let p=0;p<activityPages(s.activities[i],s);p++)s.boards[i+':'+p]={complete:true}}}`);
 run(`startLesson(1,${JSON.stringify(activity)})`);
}
for(const activity of ['assembly','words']){
 let app=makeApp();
 let run=app.run;
 openActivity(run,activity);
 assert.equal(run("$('#board').hidden"),false);
 assert.equal(run("$('#round-actions').hidden"),true);
 if(activity==='assembly'){
  run('checkAssembly()');
 }else{
  run('pick(0)');
 }
 assert.equal(run("$('#continue-round').hidden"),true);
 run("if(mode!==4){selected=[];render()}");
 while(run('matched<total()')){
  run(`if(mode===4){
   const used=new Set();
   assemblySlots=assemblyWords[assemblyIndex].parts.map(h=>{
    const piece=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));
    used.add(piece.id);
    return piece.id;
   });
   checkAssembly();continueAssembly();
  }else if(mode===3){
   for(const h of activeWords[wordIndex].h)pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));
  }else{
   const i=tiles.findIndex(t=>!t.done);
   const j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(t,tiles[i]));
   pick(i);pick(j);
  }`);
  app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
 }
 for(let restored=0;restored<2;restored++){
  assert.equal(run("$('#board').hidden && $('#prompt').hidden"),true);
  assert.equal(run("$('#round-actions').hidden || $('#continue-round').hidden || $('#complete').open"),false);
  assert.equal(run("$('#continue-round').textContent"),run("$('#nextstage').textContent"));
  if(!restored){
   app=makeApp(app.storage,run('location.hash'));
   run=app.run;
  }
 }
 const previous=run('boardKey()');
 run("$('#continue-round').click()");
 if(run('currentView')!=='play')continue;
 assert.notEqual(run('boardKey()'),previous);
 assert.equal(run("$('#board').hidden || $('#prompt').hidden"),false);
 assert.equal(run("$('#round-actions').hidden"),true);
}
console.log('Games 2 and 3 clear completed boards on play and reload, then advance directly from the table.');

{
 const app=makeApp();
 const {run}=app;
 run(`startLesson(1,'radicals');
 progress.autoDetail=true;
 displayCard=()=>{throw Error('Cannot render card')};
 console={error(){}};
 $('#sound').checked=true;
 window.speechSynthesis={speaking:true, cancel(){throw Error('Cannot cancel speech')}};
 `);
 while(run('matched<total()')){
  run(`{
   const i=tiles.findIndex(t=>!t.done);
   const j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
   pick(i);pick(j);
  }`);
  app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
  assert.equal(run("queuedTransition===null && !$('#detail').open"),true);
  if(run('matched<total()'))assert.equal(run('locked'),false);
 }
 assert.equal(run("$('#round-actions').hidden"),false);
}

{
 const {run}=makeApp();
 run('lessonComplete=()=>true');
 for(const lesson of [3,6,9,12,15]){
  run(`{
   const action=nextSessionAction({context:{type:'lesson',lesson:${lesson},origin:'#learn'}});
   if(!action.challenge)throw Error('Missing challenge');
   action.open();
  }`);
  assert.equal(run('playSession.context.type'),'challenge');
  assert.equal(run('playSession.context.ids.join(",")'),[lesson-2,lesson-1,lesson].join(','));
  assert.equal(run('nextSessionAction(playSession).label'),lesson===15?'Về Phố HSK1':'Học bài '+(lesson+1)+' →');
 }
 assert.equal(run("nextSessionAction({context:{type:'lesson',lesson:2}}).label"),'Học bài 3 →');
}

{
 const {run}=makeApp();
 const sizes=expr=>Array.from(run(expr));
 assert.deepEqual(sizes("spreadRounds(Array.from({length:13}),10).map(b=>b.length)"),[7,6]);
 assert.deepEqual(sizes("spreadRounds(Array.from({length:14}),12,2).map(b=>b.length)"),[8,6]);
 assert.deepEqual(sizes("recognitionBoards(Array.from('一二三四五六七八九十百千万',h=>({h})),12,false,true).map(b=>b.length)"),[7,6]);
 assert.deepEqual(sizes("recognitionBoards([{h:'行'},{h:'行'}],12,false,true).map(b=>b.length)"),[1,1]);
 assert.deepEqual(sizes("recognitionBoards(Array.from('一二三四五六七八九',h=>({h})),8).map(b=>b.length)"),[8,1]);
}

{
 const app=makeApp();
 openActivity(app.run,'words');
 app.run(`
 const targets=playSession.activities[playSession.index].pool;
 roundHits=targets;
 matched=total();
 pendingFinish=round;
 go('#learn');`);
 assert.equal(app.run("activityComplete(1,'words')"),true);
 const restored=makeApp(app.storage);
 assert.equal(restored.run("activityComplete(1,'words')"),true);
}

{
 const app=makeApp();
 const {run}=app;
 run("startLesson(1,'radicals'); progress.autoDetail=true");
 const boardRoute=run('location.hash');
 while(run('matched<total()')){
  run(`{
   const i=tiles.findIndex(t=>!t.done);
   const j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
   pick(i);pick(j);
  }`);
  app.flush();
  assert.equal(run("$('#detail').open"),true);
  assert.equal(run('location.hash'),boardRoute);
  run("$('#continue').click()");
  assert.equal(run("$('#detail').open"),false);
  assert.equal(run('location.hash'),boardRoute);
 }
 assert.equal(run("$('#round-actions').hidden"),false);
}

{
 const {run}=makeApp();
 run("startLesson(9,'radicals'); go('#learn')");
 assert.match(run("$('#learnpage').innerHTML"),/shop-lit/);
 run("startContext({type:'challenge',ids:[1,2,3],origin:'#learn',returnToStreet:true})");
 assert.equal(run('nextSessionAction(playSession).label'),'Về Phố HSK1');
 run('nextSessionAction(playSession).open()');
 assert.doesNotMatch(run("$('#learnpage').innerHTML"),/shop-lit/);
 assert.match(run("$('#learnpage').innerHTML"),/href="#play\/lesson-9">Tiếp tục/);
}

{
 const {run}=makeApp();
 assert.doesNotMatch(run('streetGate([1,2,3])'),/gate-lit/);
 run('lessonComplete=()=>true');
 assert.match(run('streetGate([1,2,3])'),/street-gate gate-lit/);
 run("navigationData.streetStamps={'1-2-3':true}");
 assert.doesNotMatch(run('streetGate([1,2,3])'),/gate-lit/);
 run("startContext({type:'challenge',ids:[1,2,3],origin:'#learn',returnToStreet:true})");
 assert.match(run('streetGate([1,2,3])'),/street-gate gate-lit/);
}

{
 const {run}=makeApp();
 run(`studiedCards=()=>new Set(['你好']);
 studiedLesson=()=>false;
 needsReview=()=>[cardFor('你好')];
 go('#review');`);
 assert.match(run("$('#reviewpage').innerHTML"),/Bắt đầu lượt ôn · 1 từ/);
 run("go('#review/due');$('#startneeded').click()");
 assert.equal(run('currentView'),'play');
 assert.deepEqual(Array.from(run('playSession.context.reviewIds')),['你好']);
 assert.equal(run("activeActivity().key==='radicals' && total()>0 && total()<=12"),true);
 assert.equal(run("makeSession({type:'review',ids:[],reviewIds:[]})"),null);
}

{
 const {run}=makeApp();
 for(const lesson of [1,2,3,5,6,7,8,10,11,12,13,14,15]){
  const result=run(`(()=>{
   const pool=poolFor('words',lessonContext(${lesson}));
   return pool.every((card,index)=>wordPrerequisites(card).every(part=>
    pool.findIndex(candidate=>cardId(candidate)===cardId(part))<index
    &&pool.some(candidate=>cardId(candidate)===cardId(part))));
  })()`);
  assert.equal(result,true,'prerequisite order in lesson '+lesson);
 }
 const words=Array.from(run("poolFor('words',lessonContext(2)).map(d=>d.h)"));
 assert.equal(words[words.indexOf('没关系')-1],'关系');
 assert.equal(run("targetsFor(2,'words').includes('关系')"),false);
 assert.equal(run("poolFor('words',lessonContext(2)).some(d=>d.h==='不起')"),false);
}

{
 let app=makeApp();
 let {run}=app;
 run(`{
  const cards=uniqueCards([...lessonRadicalCards.values()]).slice(0,120);
  const now=Date.now();
  cards.forEach((card,index)=>{
   book[cardId(card)]={...card,seen:1,tier:0,memoryVersion:1,upgradeTimes:[],
    lastQualifiedAt:now-3*86400000,nextReviewAt:now-2*86400000+index};
  });
  studiedCards=()=>new Set(cards.map(coverageKey));
  persist();
  const legacy=makeSession({type:'review',ids:[1],reviewIds:cards.map(cardId),origin:'#review'});
  legacy.id='review';
  navigationData.sessions.review=legacy;
  navPersist();
  go('#play/review');
 }`);
 assert.equal(run('currentView'),'review');
 assert.match(run("$('#reviewpage').innerHTML"),/120 từ đến hạn/);
 run("go('#review/due');$('#startneeded').click()");
 const ids=Array.from(run("playSession.context.reviewIds"));
 assert.equal(ids.length,12);
 const turn=run("playSession.id");
 const match=()=>{run("{const i=tiles.findIndex(t=>!t.done);const j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(t,tiles[i]));pick(i);pick(j)}");app.flush()};
 match();
 app=makeApp(app.storage,run('location.hash'));run=app.run;
 assert.equal(run("$('#detail').open"),true);
 run("$('#grade-no').click()");
 const forgotten=run("Object.keys(playSession.recall.answers)[0]");
 const tomorrow=run("book[playSession.context.reviewIds.find(id=>playSession.recall.answers[id])].nextReviewAt");
 run("Date.now=()=>"+(tomorrow+1000)+";go('#review');startDueTurn()");
 assert.equal(run("playSession.id"),turn);
 assert.deepEqual(Array.from(run("playSession.context.reviewIds")),ids);
 while(run("matched<total()")){match();run("$('#grade-yes').click()")}
 run("$('#continue-round').click()");
 while(run("matched<total()")){match();run("$('#grade-yes').click()")}
 assert.equal(run('book['+JSON.stringify(forgotten)+'].nextReviewAt'),tomorrow);
 assert.match(run("$('#due-summary').innerHTML"),/11<.strong><small>Đã nhớ.*1<.strong><small>Cần luyện/);

}

{
 let app=makeApp();
 let {run}=app;
 const enableLessons=()=>run('studiedLesson=()=>true');
 const selectAll=()=>run("startContext({type:'mix',ids:hskLessons.map(l=>l.id).reverse()})");
 const finishBoard=()=>{
  while(run('matched<total()')){
   run(`{
    const i=tiles.findIndex(t=>!t.done);
    const j=tiles.findIndex((t,n)=>n!==i&&matchingTiles(t,tiles[i]));
    pick(i);pick(j);
   }`);
   app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
  }
 };
 assert.equal(run('makeSession({type:"mix",ids:[]})'),null);
 enableLessons();
 selectAll();
 assert.equal(run('mode'),0);
 assert.equal(run("$('#matchtype').hidden"),true);
 assert.equal(run(`(()=>{
  const activity=activeActivity(), boards=activityBoards(activity);
  return activity.key==='radicals' && boards.every(b=>b.length<=12)
   && boards.flat().length===activity.pool.length;
 })()`),true);

 finishBoard();
 assert.equal(run("$('#continue-round').textContent"),'Ôn lượt nữa');

 run("$('#leaveplay').click()");
 const origin=run('location.hash');
 assert.match(origin,/#review\/mix\?mix=1,2,3/);
 app=makeApp(app.storage,origin);
 run=app.run;
 enableLessons();
 selectAll();
 assert.equal(run('playSession.page'),1);
 assert.equal(run('matched'),0);
 assert.match(run("$('#lesson').textContent"),/Bàn 2\//);
 run("pick(0);$('#leaveplay').click()");
 app=makeApp(app.storage,origin);
 run=app.run;
 enableLessons();
 selectAll();
 assert.equal(run('playSession.page'),1);
 assert.equal(run('selected[0]'),0);
}

// Completion cue fires once, follows the sound preference, and waits for speech.
{
 const app=makeApp(),run=app.run;
 run("var cueLog=[];gameTone=kind=>cueLog.push(kind);progress.sound=true;activeSpeech=null;round++;prepareCompletionCue('round')");
 assert.equal(run("cueLog.join(',')"),'round');
 run("playCompletionCue();prepareCompletionCue('finish')");
 assert.equal(run("cueLog.join(',')"),'round');
 run("round++;activeSpeech={};prepareCompletionCue('finish')");
 assert.equal(run("cueLog.join(',')"),'round');
 run("activeSpeech=null");app.advance(120);
 assert.equal(run("cueLog.join(',')"),'round,finish');
 run("playCompletionCue();round++;prepareCompletionCue('finish',true);playCompletionCue()");
 assert.equal(run("cueLog.join(',')"),'round,finish');
 run("round++;progress.sound=false;prepareCompletionCue('finish');playCompletionCue()");
 assert.equal(run("cueLog.join(',')"),'round,finish');
}

// Every cabinet drawer has a route; no drawer begins an activity on entry.
{
 const {run}=makeApp();
 run("go('#review')");
 for(const key of ['due','mistakes','mix','usage'])assert.ok(run("$('#reviewpage').innerHTML").includes('#review/'+key));
 assert.doesNotMatch(run("$('#reviewpage').innerHTML"),/id="mixdrawer"|id="startneeded"|id="startmistakes"/);
 for(const key of ['due','mistakes','mix']){
  run("go('#review/"+key+"')");
  assert.equal(run("$('#reviewpage').hidden"),true);
  assert.equal(run("$('#reviewdrawerpage').hidden"),false);
  assert.match(run("$('#reviewdrawerpage').innerHTML"),/class="herb-back" href="#review"/);
  assert.equal(run('currentView'),'review');
  run("history.back()");
  assert.equal(run("$('#reviewpage').hidden"),false);
 }
 run("go('#review?mix=1,2')");
 assert.equal(run("$('#reviewdrawerpage').hidden"),false);
 assert.match(run("$('#reviewdrawerpage').innerHTML"),/id="mixdrawer"/);
}

{
 // A shared radical is collected once even when encountered in several lessons.
 // Due words still have their complete assembly tasks, without standalone
 // reviews of collected prerequisites that are not targets of this batch.
 let app=makeApp();
 let {run}=app;
 run(`{
  const targets=[cardFor('你好'),cardFor('好')];
  const radicals=characterPath(targets.flatMap(d=>[...d.h].map(h=>cardFor(h)))).pieces;
  if(radicals.length<2)throw Error('Fixture needs distinct prerequisites');
  const now=Date.now();
  for(const d of [...radicals,...targets]){
   book[cardId(d)]={...d,seen:2,tier:1,memoryVersion:1,upgradeTimes:[],
    lastQualifiedAt:now,nextReviewAt:d.radical?now+86400000:now-1000};
  }
  const due={type:'review',dueBatch:true,ids:[],reviewIds:targets.map(cardId),origin:'#review/due'};
  const fresh=makeSession({...due});
  if(fresh.activities.some(a=>a.key==='radicals'))throw Error('Collected future radicals repeated');
  if(!fresh.activities.find(a=>a.key==='assembly')?.pool.some(d=>d.h==='好'&&d.parts.length>=2))
   throw Error('Assembly lost its pieces');
  // All boards remain reachable even without Game 1.
  const positions=packedPositions(fresh);
  for(let p=packedNextPosition(fresh);p;p=packedNextPosition(fresh)){
   if(!groupAvailable(fresh,fresh.activities[p.index].key,p.page))throw Error('Locked board');
   fresh.boards[p.index+':'+p.page]={complete:true};
  }
  if(Object.keys(fresh.boards).length!==positions.length)throw Error('Due session deadlock');
  // A radical actually due in this batch appears exactly once, even if
  // several characters need it. Another overdue radical is left for its own batch.
  const selected=radicals[0],other=radicals[1];
  book[cardId(selected)].nextReviewAt=now-1000;
  book[cardId(other)].nextReviewAt=now-1000;
  const mixed=makeSession({...due,reviewIds:[...due.reviewIds,cardId(selected)]});
  const pool=mixed.activities.find(a=>a.key==='radicals').pool;
  if(pool.length!==1||cardId(pool[0])!==cardId(selected))throw Error('Wrong radical targets');
  const first=packedNextPosition(mixed);
  if(mixed.activities[first.index].key!=='radicals')throw Error('Due radical prerequisite bypassed');
  const regular=makeSession({type:'review',ids:[1],reviewIds:due.reviewIds,origin:'#review'});
  if(!regular.activities.find(a=>a.key==='radicals')?.pool.some(d=>cardId(d)===cardId(other)))
   throw Error('Manual review changed');
  // A newly added unlearned prerequisite must still be introduced.
  delete book[cardId(other)];
  const newlyAdded=makeSession({...due});
  if(!newlyAdded.activities.find(a=>a.key==='radicals')?.pool.some(d=>cardId(d)===cardId(other)))
   throw Error('Unlearned prerequisite skipped');
  // Preserve the existing plan and checkpoints rather than reshuffling a saved turn.
  const saved=regular;
  saved.context.dueBatch=true;saved.context.started=true;saved.id='due-existing-fixture';
  saved.boards['0:0']={complete:true};
  navigationData.sessions[saved.id]=saved;persist();navPersist();
 }`);
 const before=run("JSON.stringify(getSession('due-existing-fixture').activities)");
 app=makeApp(app.storage);
 assert.equal(app.run("JSON.stringify(getSession('due-existing-fixture').activities)"),before);
 assert.equal(app.run("getSession('due-existing-fixture').boards['0:0'].complete"),true);
 console.log('Due radical scheduling: collected future/other-batch prerequisites skipped, due and new radicals retained, assembly reachable, existing checkpoints unchanged.');
}

{
 const {run}=makeApp();
 const result=run(`(()=>{
  const cards=[...hskCards,...lessonRadicalCards.values()];
  for(const card of cards){
   const clue=quizMeaning(card);
   if(!clue || /\\p{Script=Han}/u.test(clue))throw Error('Leaked glyph: '+cardId(card)+' '+clue);
   if(!/\\p{Script=Han}/u.test(card.m)&&clue!==card.m)throw Error('Changed clean meaning: '+cardId(card));
  }
  const shen=hskCards.find(d=>d.lesson===2&&d.h==='什'&&d.wordComponent);
  const legacyShen=hskCards.find(d=>d.lesson===2&&d.h==='什'&&!d.wordComponent);
  if(!legacyShen||quizMeaning(legacyShen)!=='âm shén trong từ hỏi “cái gì?”')throw Error('Legacy shen clue');
  if(!shen.m.includes('什么')||quizMeaning(shen)!=='âm shén trong từ hỏi “cái gì?”')throw Error('Bad reported case');
  if(!renderLesson(shen).includes('什么'))throw Error('Lost study context');
  if(/\\p{Script=Han}/u.test(quizMeaning({h:'假',p:'jiǎ',m:'ghép với 设 thành 假设'})))throw Error('Unsafe unknown clue');
  const task=characterPath([shen]).tasks.find(t=>t.h==='什');
  if(!task)throw Error('Missing assembly task');
  assemblyWords=[task];assemblyIndex=0;assemblyRevealed=false;
  assemblyPieces=task.parts.map((h,id)=>({h,id}));assemblySlots=task.parts.map(()=>null);
  renderAssembly();
  if($('#prompt').innerHTML.includes('什')||$('#prompt').innerHTML.includes('么'))throw Error('Assembly prompt leaks answer');
  if(!$('#prompt').innerHTML.includes('shén'))throw Error('Pinyin lost');
  const word=cardFor('什么');
  activeWords=[{...word,m:'cái gì; 什么'}];wordIndex=0;paintWordPrompt();
  if($('#prompt').innerHTML.includes('>cái gì; 什么<'))throw Error('Word prompt leaks answer');
  if(/\\p{Script=Han}/u.test(artClue(shen,true)))throw Error('Fallback leaks answer');
  return cards.length;
 })()`);
 assert(result>600);
 console.log('Quiz prompts: checked '+result+' vocabulary/radical cards, assembly, word prompt, fallback and retained study context.');
}

{
 const app=makeApp(),run=app.run;
 // Capture the actual outgoing page before either hash navigation or the app's go().
 run("window.scrollTo(0,640);location.hash='#lesson/1'");
 assert.equal(run('window.scrollY'),0);
 run("window.scrollTo(0,480);go('#review/usage')");
 assert.equal(run('window.scrollY'),0);
 run("history.back()");
 assert.equal(run('window.scrollY'),480);
 run("go('#learn')");
 assert.equal(run('window.scrollY'),640);
 run("go('#lesson/2')");
 assert.equal(run('window.scrollY'),0);
 run("go('#collection');collectionRows=24;window.scrollTo(0,960)");
 run("showDetail(cardFor('好'))");
 assert.equal(run("location.hash.startsWith('#card/')"),true);
 run("window.scrollTo(0,0);history.back()");
 assert.equal(run('window.scrollY'),960);
 assert.equal(run('collectionRows'),24);
 run("showDetail(cardFor('好'));$('#continue').click()");
 assert.equal(run('window.scrollY'),960);
 run("go('#review');go('#collection')");
 assert.equal(run('window.scrollY'),960);
 assert.equal(run('collectionRows'),24);
 // Completed board results return to the board's original position.
 run("startLesson(1);window.scrollTo(0,380);showRoundResults()");
 assert.equal(run('window.scrollY'),0);
 run("hideRoundResults()");
 assert.equal(run('window.scrollY'),380);
 console.log('Route scroll: first entry, app/browser Back, card close, collection rows and result return.');
}


// Shared SRS across review drawers: prune only the unfinished external targets.
{
 const app=makeApp(),run=app.run;
 run(`{
  const cards=uniqueCards([...lessonRadicalCards.values()]).slice(0,5);
  const now=Date.now();
  for(const card of cards)book[cardId(card)]={...card,seen:1,tier:0,memoryVersion:1,upgradeTimes:[],lastQualifiedAt:now-86400000,nextReviewAt:now-1};
  studiedCards=()=>new Set(cards.map(coverageKey));
  persist();go('#review/due');startDueTurn();
 }`);
 const id=run('playSession.id');
 const own=run(`{const i=tiles.findIndex(t=>!t.done);const j=tiles.findIndex((t,n)=>i!==n&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j);cardId(tiles[i].d)}`);
 app.flush();run("$('#grade-yes').click()");
 const external=run(`playSession.context.reviewIds.find(id=>id!==${JSON.stringify(own)}&&tiles.some(t=>cardId(t.d)===id))`);
 assert.ok(external,'fixture has two targets on the partial board');
 run("go('#review/mistakes')");
 run(`gradeDueRecall(${JSON.stringify(external)},true,'review-mistakes');go('#review/due');startDueTurn()`);
 assert.equal(run('playSession.id'),id);
 assert.equal(run(`playSession.context.reviewIds.includes(${JSON.stringify(external)})`),false);
 assert.equal(run(`playSession.context.reviewIds.includes(${JSON.stringify(own)})`),true);
 assert.equal(run(`tiles.some(t=>cardId(t.d)===${JSON.stringify(external)})`),false);
 assert.equal(run(`tiles.some(t=>cardId(t.d)===${JSON.stringify(own)})`),false);
 assert.ok(run('Object.values(playSession.reviewReplacedBoards).flat().some(b=>b.matched>0)'));
 assert.equal(run(`packedPositions(playSession).filter(p=>!playSession.boards[p.index+':'+p.page]?.complete).some(p=>reviewBoardCards(playSession,p.index,p.page).some(d=>cardId(d)===${JSON.stringify(external)}))`),false);
 const restored=makeApp(app.storage,run('location.hash'));
 assert.equal(restored.run('playSession.id'),id);
 assert.equal(restored.run(`tiles.some(t=>cardId(t.d)===${JSON.stringify(external)})`),false);
}
{
 const {run}=makeApp();
 run(`{
  const card=[...lessonRadicalCards.values()][0],id=cardId(card),now=Date.now();
  book[id]={...card,seen:1,tier:1,memoryVersion:1,upgradeTimes:[],lastQualifiedAt:now-3*86400000,nextReviewAt:now-1,needsReview:true};
  studiedCards=()=>new Set([coverageKey(card)]);
  go('#review/due');startDueTurn();
  var oldDue=playSession.id;
  go('#review/mistakes');
  gradeDueRecall(id,false,'review-mistakes');
  go('#review/due');
 }`);
 assert.equal(run('getSession(oldDue).reviewClosed'),true);
 assert.equal(run('currentDueTurn()'),undefined);
 assert.equal(run('dueReviewCards().length'),0);
 assert.match(run("$('#reviewdrawerpage').innerHTML"),/Đã ôn hết từ đến hạn/);
 run("go('#play/'+oldDue)");
 assert.equal(run('location.hash'),'#review/due');
}
console.log('PASS: externally reviewed targets pruned from suspended due turns; own grades and saved work remain.');


// New related due groups: priority, full coverage, related components and saved plan.
{
 const {run}=makeApp();
 run(`{
  const cards=uniqueCards([cardFor('你好'),cardFor('好'),...lessonRadicalCards.values()]).slice(0,35),now=Date.now();
  cards.forEach((d,i)=>book[cardId(d)]={...d,seen:1,tier:1,nextReviewAt:now-1000-i,needsReview:i===0});
  const groups=planDueGroups(cards,now);
  if(groups.flat().length!==cards.length||new Set(groups.flat().map(cardId)).size!==cards.length||groups.some(g=>g.length>12))throw Error('Invalid due grouping');
  if(cardId(groups[0][0])!==cardId(cards[0])||duePriority(cards[0],now)!==100)throw Error('Urgent target not first');
  const targets=[cardFor('你好'),cardFor('好')];
  const legacy=makeSession({type:'review',dueBatch:true,ids:[],reviewIds:targets.map(cardId)});
  const fresh=makeSession({type:'review',dueBatch:true,relatedDue:1,ids:[],reviewIds:targets.map(cardId)});
  if(!fresh.activities.find(a=>a.key==='radicals')?.pool.length)throw Error('Missing components');
  for(const a of fresh.activities){if(new Set(a.pool.map(cardId)).size!==a.pool.length)throw Error('Repeated prerequisite');}
  const positions=packedPositions(fresh);
  for(let p=packedNextPosition(fresh);p;p=packedNextPosition(fresh))fresh.boards[p.index+':'+p.page]={complete:true};
  if(dueSessionProgress(fresh).percent!==100||Object.keys(fresh.boards).length!==positions.length)throw Error('Unreachable group board');
 }`);
}


// Due workload and grouping v2 use full real curriculum paths, not just target count.
{
 const {run}=makeApp();
 run(`{
  const cards=uniqueCards(hskCards.filter(d=>d.kind==='word'&&!d.support&&d.h.length>=2)).slice(0,40),now=Date.now();
  if(cards.length<25)throw Error('Insufficient compound targets');
  cards.forEach((d,i)=>book[cardId(d)]={...d,seen:1,tier:1,nextReviewAt:now-1000-i,needsReview:i===0});
  const groups=planDueGroups(cards,now);
  const all=groups.flat().map(cardId);
  if(all.length!==cards.length||new Set(all).size!==cards.length||groups.some(g=>g.length>12))throw Error('Coverage or target cap');
  if(!groups[0].some(d=>cardId(d)===cardId(cards[0])))throw Error('Unresolved error not prioritized');
  if(groups.every(g=>g.length===1))throw Error('Excessive singleton groups');
  for(const g of groups){
   const s=duePreviewSession(g),work=duePracticeCount(s);
   if(work!==s.activities.reduce((n,a)=>n+a.pool.length*(recognition(a.key)?2:1),0))throw Error('Workload count');
   if(work>DUE_WORK_LIMIT&&g.length!==1)throw Error('Oversize group');
   if(!s.activities.some(a=>a.key==='words')||!s.activities.some(a=>a.key==='characters'))throw Error('Lost word prerequisites');
   const positions=packedPositions(s);
   for(let p=packedNextPosition(s);p;p=packedNextPosition(s))s.boards[p.index+':'+p.page]={complete:true};
   if(Object.keys(s.boards).length!==positions.length)throw Error('Dependency deadlock');
  }
  const sample=[cards[0],cards[1]],score=dueGroupPriority(sample,now),mean=sample.reduce((n,d)=>n+duePriority(d,now),0)/2;
  if(score<=mean||score>100)throw Error('Peak priority diluted');
  const old=makeSession({type:'review',dueBatch:true,relatedDue:1,ids:[],reviewIds:sample.map(cardId)});
  const before=JSON.stringify(packedPositions(old));
  planDueGroups(cards,now);
  if(JSON.stringify(packedPositions(old))!==before)throw Error('Saved plan changed');
  if(!dueGroupMarkup(groups[0],'Nhóm 1',0).includes('mục luyện'))throw Error('Missing workload label');
 }`);
}


// Due drawer: generated markup, click callbacks and actual group completion.
{
 const app=makeApp(),run=app.run;
 const id=run("(()=>{\n const assert=(x,m)=>{if(!x)throw Error(m)};\n const cards=uniqueCards(hskCards.filter(d=>d.kind==='word'&&!d.support&&d.h.length>=2)).slice(0,10),now=Date.now();\n for(const d of cards)book[cardId(d)]={...d,seen:1,tier:1,memoryVersion:1,upgradeTimes:[],lastQualifiedAt:now-86400000,nextReviewAt:now-1000,needsReview:false};\n studiedCards=()=>new Set(cards.map(coverageKey));persist();\n const page=$('#reviewdrawerpage');\n page.dueTestButtons=[];\n page.querySelectorAll=selector=>selector==='[data-due-group]'?page.dueTestButtons=[...page.innerHTML.matchAll(/<button[^>]*data-due-group=\"(-?\\d+)\"([^>]*)>/g)].map(m=>({dataset:{dueGroup:m[1]},disabled:/disabled/.test(m[2]),click(){if(!this.disabled)this.onclick?.()}})):[];\n go('#review/due');\n assert(page.dueTestButtons.length>1,'No waiting groups');\n const plans=pendingDueGroups();\n assert(page.innerHTML.includes('70%')&&page.innerHTML.includes('30%')&&page.innerHTML.includes('mục luyện'),'Help or workload missing');\n assert(page.innerHTML.includes('due-help-group-bar')&&page.innerHTML.includes('due-help-card-bar')&&page.innerHTML.includes('Tối đa 99%')&&page.innerHTML.includes('100%'),'Priority visual missing');\n assert(page.innerHTML.includes('>36</strong>')&&page.innerHTML.includes('>12</strong>')&&page.innerHTML.includes('không phải xác suất nhớ'),'Workload or interpretation missing');\n const chosen=plans[1].map(cardId);\n page.dueTestButtons[1].click();\n assert(currentView==='play','Group click did not open gameplay');\n assert(JSON.stringify(playSession.context.reviewIds)===JSON.stringify(chosen),'Wrong group selected');\n const id=playSession.id;go('#review/due');\n assert(page.dueTestButtons[0].dataset.dueGroup==='-1'&&!page.dueTestButtons[0].disabled,'Active group missing');\n assert(page.dueTestButtons.slice(1).every(b=>b.disabled),'Waiting group not locked');\n page.dueTestButtons[0].click();\n assert(playSession.id===id,'Resume changed session');\n return id;\n})()");
 let pages=0;
 while(run("currentView==='play'")){
  let moves=0;
  while(run('matched<total()')){
   run(`if(mode===4){
    const used=new Set();
    assemblySlots=assemblyWords[assemblyIndex].parts.map(h=>{
     const p=assemblyPieces.find(p=>p.h===h&&!used.has(p.id));used.add(p.id);return p.id;
    });
    checkAssembly();continueAssembly();
   }else if(mode===3){
    for(const h of wordTiles(activeWords[wordIndex]))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));
   }else{
    const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,j)=>j!==i&&!t.done&&matchingTiles(tiles[i],t));pick(i);pick(j);
   }`);
   app.flush();run("if($('#detail').open)$(playSession.pendingGrade?'#grade-yes':'#continue').click()");
   if(++moves>20)throw Error('Due board did not finish');
  }
  run("if(mode===4||mode===3)$('#continue-round').click();else{$('#show-results').onclick();$('#nextstage').onclick();}");
  if(++pages>30)throw Error('Due group did not finish');
 }
 assert.ok(pages>0);
 assert.equal(run("(id=>{\n const assert=(x,m)=>{if(!x)throw Error(m)};\n const s=getSession(id),page=$('#reviewdrawerpage');\n const progress=dueSessionProgress(s);\n assert(s.finished&&!s.reviewClosed&&progress.percent===100,'Actual group not finished: '+JSON.stringify({finished:s.finished,closed:s.reviewClosed,progress}));\n assert(page.innerHTML.includes('Đã ôn hôm nay')&&page.innerHTML.includes('100% hoàn thành'),'Completed section missing: '+JSON.stringify({today:new Date().toDateString(),updated:new Date(s.updated).toDateString(),progress,html:page.innerHTML.slice(-1600)}));\n assert(page.innerHTML.includes('Lần ôn tiếp theo'),'Future due hint missing');\n assert(page.dueTestButtons.some(b=>b.dataset.dueGroup==='-2'&&b.disabled),'Completed button clickable');\n for(const d of dueReviewCards())book[cardId(d)].nextReviewAt=Date.now()+86400000;\n go('#review/due');\n assert(/id=\"startneeded\"\\s+disabled/.test(page.innerHTML)&&page.innerHTML.includes('Không có nhóm chờ ôn.'),'Empty state incorrect');\n assert(dueReviewCards().length===0,'Due targets unexpectedly remain');\n return true;\n})"+'('+JSON.stringify(id)+')'),true);
}


// Phase 3: a compound chunk is one selectable piece, not two separate glyphs.
{
 const {run}=makeApp();
 run("mode=3;wordIndex=0;activeWords=[hskCards.find(d=>d.h==='大学生'&&d.kind==='word')];newWord()");
 assert.equal(run("JSON.stringify(wordTiles(activeWords[0]))"),'["大学","生"]');
 run("pick(tiles.findIndex(t=>t.text==='大学'))");
 assert.equal(run("$('#answer').textContent"),'大学');
 run("pick(selected[0])");
 assert.equal(run("$('#answer').textContent"),'');
 assert.equal(run('selected.length'),0);
 run("pick(tiles.findIndex(t=>t.text==='大学'))");
 run("playSession=makeSession(lessonContext(11));playSession.index=playSession.activities.findIndex(a=>a.key==='words');restoreBoard(JSON.parse(JSON.stringify(captureBoard())))");
 assert.equal(run('selected.length'),1);
 assert.equal(run("$('#answer').textContent"),'大学');
 run("restoreBoard({...captureBoard(),selected:[tiles.findIndex(t=>t.text==='大学'),tiles.findIndex(t=>t.text==='生')],pending:null})");
 assert.equal(run('selected.length'),0);
 assert.equal(run("$('#answer').textContent"),'');
}

// Structural fallback uses the actual shared modern components, below curated confusions.
{
 const {run}=makeApp();
 assert(run("structuralDistractorRank('问',['间'])")>0);
 assert(run("structuralDistractorRank('大学',['小学'])")>0);
 assert.equal(run("structuralDistractorRank('口',['马'])"),0);
 assert.equal(run("structuralDistractorRank('大学',['学'])"),0);
 assert.equal(run("structuralDistractorRank('问',['问'])"),0);
 assert(run("structuralDistractorRank('大学',['小学'])")<80);
}

// Phase 7: the Activities fallback from single-activity/legacy sessions returns
// to the actual origin, not the generic review hub, and saves the active board.
{
 for(const origin of ['#review/mistakes','#collection','#learn']){
  const {run}=makeApp(undefined,undefined,null,{adaptive:false});
  run(`const target7=cardFor('好');book[cardId(target7)]={...target7,seen:1}
    startContext({type:'review',selection:true,ids:[1],reviewIds:[cardId(target7)],origin:${JSON.stringify(origin)}},'characters')
    if(playSession.groupedCurriculum)throw Error('single activity must use fallback')
    pick(0)`);
  const id=run('playSession.id'),snapshot=run('JSON.stringify(captureBoard().selected)');
  run("$('#playactivities').onclick()");
  assert.equal(run('location.hash'),origin);
  run(`go('#play/'+encodeURIComponent(${JSON.stringify(id)}))`);
  assert.equal(run('JSON.stringify(captureBoard().selected)'),snapshot,'partial selection restored');
 }
 console.log('Phase 7 Activities fallback: origin and partial board preserved');
}

// Screening feedback must distinguish choices, hints, skips, unsupported and stale items.
{
 const {run}=makeApp(undefined,undefined,null,{adaptive:true});
 const observations=[
  {id:'ok',modality:'meaning-to-glyph',outcome:'correct',selfRating:true,support:'choices',qualified:true},
  {id:'hint',modality:'meaning-to-glyph',outcome:'correct',selfRating:true,support:'hint',qualified:false},
  {id:'self',modality:'glyph-to-meaning',outcome:'correct',selfRating:false,support:'choices',qualified:false},
  {id:'wrong',modality:'meaning-to-glyph',outcome:'incorrect',selfRating:false,support:'choices',qualified:false},
  {id:'skip',modality:'meaning-to-glyph',outcome:'skipped',selfRating:false,support:'none',qualified:false}
 ];
 const decision={observations,pass:[{id:'ok'}],remediate:[{reason:'unsupported'}],defer:['stale']};
 const render=d=>run('recallSummary('+JSON.stringify(d)+',{workload:0})');
 const result=render(decision);
 assert.match(result,/1\/5 thẻ vượt qua kiểm tra/);
 assert.match(result,/max="4" value="3"/);
 assert.match(result,/1 câu đúng có gợi ý/);
 assert.match(result,/1 câu đúng nhưng tự báo chưa nhớ/);
 assert.match(result,/1 câu bỏ qua/);
 assert.match(result,/3 thẻ chưa nhớ/);
 assert.match(result,/1 thẻ chưa có câu kiểm tra/);
 assert.match(result,/1 thẻ đã đổi lịch/);
 const skipped=render({...decision,observations:[observations[4]],pass:[]});
 assert.doesNotMatch(skipped,/<progress|0\/0/);
 const empty=render({...decision,observations:[],pass:[]});
 assert.match(empty,/Chưa có thẻ được kiểm tra/);
 assert.doesNotMatch(empty,/<progress|0\/0/);
}
console.log('Adaptive Recall summary: first answers, hints, self-rating, skips and unsupported are distinct.');

// The map describes historical stamps separately from the current attempt.
{
 const {run}=makeApp();
 run("lessonComplete=()=>true;navigationData.streetStamps={'1-2-3':true}");
 assert.match(run('streetLesson(hskLessons[0],0,null)'),/aria-label="[^"]+Đã hoàn thành bài/);
 run("startContext({type:'challenge',ids:[1,2,3],origin:'#learn',returnToStreet:true})");
 assert.match(run('streetGate([1,2,3])'),/Đã vượt qua · Có lượt đang dở/);
 run('lessonComplete=()=>false');
 assert.match(run('streetGate([1,2,3])'),/Đã vượt qua · Hoàn thành ba bài để mở lại/);
}
{
 const {run}=makeApp();
 // DOM double: the same button must be reparented, not removed or redrawn.
 run(`var q74=document.querySelector,homes74=[],old74=[...catStops][0],moved74=null,
  cat74={dataset:{catQuiz:String(old74)},classList:{contains:()=>false},style:{props:{},setProperty(k,v){this.props[k]=v}},querySelector(){return {cloneNode(){return {}}}},remove(){throw Error('Cat removed from map')}};
 document.querySelector=sel=>sel.startsWith('[data-street-stop=')?{prepend(button){homes74.push(sel);moved74=button}}:q74.call(document,sel);
 document.createTextNode=t=>t;
 var book74=JSON.stringify(book),learn74=$('#learnpage').innerHTML;
 catReview({currentTarget:cat74});`);
 assert(run('moved74===cat74 && catStops.size===5 && !catStops.has(old74) && catStops.has(Number(cat74.dataset.catQuiz))'));
 assert(run('Math.floor((old74-1)/3)===Math.floor((Number(cat74.dataset.catQuiz)-1)/3)'));
 assert(run('homes74.length===1 && !!cat74.style.props["--cat-x"] && !!cat74.style.props["--cat-y"]'));
 assert.equal(run("$('#detail').open"),true);
 run("$('#continue').click()");
 assert.equal(run("$('#detail').open"),false);
 assert.equal(run('location.hash'),'#learn');
 assert(run("$('#learnpage').innerHTML===learn74 && JSON.stringify(book)===book74"));
 // Click the same relocated cat again. No more than one per block.
 run('catReview({currentTarget:cat74})');
 assert(run('homes74.length===2 && moved74===cat74 && catStops.size===5'));
 run("$('#continue').click()");
 // If its destination cannot mount, stay visible at the same doorstep.
 run("document.querySelector=sel=>sel.startsWith('[data-street-stop=')?null:q74.call(document,sel);var prior74=cat74.dataset.catQuiz;moveStreetCat(cat74)");
 assert(run('prior74===cat74.dataset.catQuiz && catStops.has(Number(prior74))'));
 // Paperwood's existing private scene moves its original absolute-positioned button.
 run(`var pilotOld74=[...catStops].find(n=>n<=3),pilotCat74={dataset:{catQuiz:String(pilotOld74)},classList:{contains:k=>k==='pw-cat'},style:{}};moveStreetCat(pilotCat74)`);
 assert(run('Number(pilotCat74.dataset.catQuiz)!==pilotOld74 && catStops.size===5 && !!pilotCat74.style.left && !!pilotCat74.style.top'));
}
console.log('Town: historical stamps vs active sessions, cat remains mounted across the actual read-only card overlay and private pilot.');

// DOM reuse and keyboard navigation use the actual assembly handlers, not an
// alternative game. A DOM double counts full board rebuilds on a real task.
{
 const app=makeApp(),{run}=app;
 openActivity(run,'assembly');
 run(`var b75=$('#board'),check75=$('#checkassembly'),help75,slots75=[],pieces75=[],writes75=0,prepares75=0,focus75=null,markup75='';
 function node75(dataset,attrs={},value=''){
  const glyph={textContent:value};return {dataset,disabled:false,textContent:'',attrs:{...attrs},classList:{list:new Set(),toggle(k,on){on?this.list.add(k):this.list.delete(k)}},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},querySelector(){return glyph},focus(){focus75=this}};
 }
 var realQuery75=document.querySelector;
 document.querySelector=sel=>{
  if(sel==='#board [data-piece]:not([disabled])')return pieces75.find(p=>!p.disabled)||null;
  const m=sel.match(/^#board \\[data-slot="(\\d+)"\\]$/);
  if(m)return slots75[+m[1]];
  return realQuery75.call(document,sel);
 };
 Object.defineProperty(b75,'innerHTML',{get(){return markup75},set(v){
  markup75=v;writes75++;
  slots75=v.includes('data-slot=')?assemblySlots.map((id,i)=>node75({slot:String(i)},{},id===null?'＋':assemblyPieces.find(p=>p.id===id).h)):[];
  pieces75=v.includes('data-piece=')?assemblyPieces.map(p=>{const n=node75({piece:String(p.id)},{'aria-pressed':String(chosenPiece===p.id)});n.disabled=assemblySlots.includes(p.id)||locked;return n}):[];
  help75=node75({});check75.disabled=assemblySlots.includes(null)||locked;
 }});
 b75.querySelectorAll=sel=>sel==='[data-slot]'?slots75:sel==='[data-piece]'?pieces75:[];
 b75.querySelector=sel=>sel==='.assembly-help'?help75:null;
 b75.contains=n=>[...slots75,...pieces75,help75,check75].includes(n);
 prepareRecording=()=>{prepares75++};paintedAssembly=null;renderAssembly();
 var firstSlot75=slots75[0],firstPiece75=pieces75.find(p=>assemblyPieces.find(x=>String(x.id)===p.dataset.piece).h===assemblyWords[assemblyIndex].parts[0]);
 appKeyboardFocus=true;firstPiece75.onclick();`);
 assert(run('writes75===1&&prepares75===1&&slots75[0]===firstSlot75&&focus75===firstSlot75'));
 assert.equal(run("firstPiece75.getAttribute('aria-pressed')"),'true');
 run('firstSlot75.onclick()');
 assert(run('writes75===1&&prepares75===1&&firstPiece75.disabled&&firstSlot75.classList.list.has("filled")'));
 assert(run('focus75===pieces75.find(p=>!p.disabled)'));
 assert.match(run("firstSlot75.getAttribute('aria-label')"),/Vị trí .+: /);
 run('firstSlot75.onclick()');
 assert(run('writes75===1&&!firstPiece75.disabled&&focus75===firstSlot75&&firstSlot75.querySelector("b").textContent==="＋"'));
 // The chosen and filled state updates without stale focus or DOM writes.
 run(`for(let i=0;i<assemblySlots.length;i++){
  const p=pieces75.find(n=>!n.disabled&&assemblyPieces.find(x=>String(x.id)===n.dataset.piece).h===assemblyWords[assemblyIndex].parts[i]);
  p.onclick();slots75[i].onclick();
 }`);
 assert(run('writes75===1&&check75.disabled===false&&assemblySlots.every(id=>id!==null)'));
 // Real check advances to the solved view, not a stale assembly-node cache.
 run("window.matchMedia=()=>({matches:true});check75.onclick()");
 assert(run('assemblyRevealed&&writes75===2&&paintedAssembly===null'));
 assert.match(run('markup75'),/assembly-result/);
 // The next task and restore must create a fresh editable board.
 run("assemblyRevealed=false;newAssembly()");
 assert(run('writes75===3&&slots75[0]!==firstSlot75&&assemblySlots.every(id=>id===null)&&check75.disabled'));
}
console.log('Assembly DOM: one build across pick/place/remove and full placement; fresh reveal/task, keyboard focus and disabled state.');

for(const reduced of [false,true]){
 const app=makeApp(),{run}=app;
 run(`startLesson(1,'radicals');window.matchMedia=()=>({matches:${reduced}});var rectReads75=0,query75=document.querySelector;
 document.querySelector=sel=>{const node=query75.call(document,sel);if(/^\\[data-i=/.test(sel))node.getBoundingClientRect=()=>{rectReads75++;return {left:0,top:0,width:100,height:100}};return node};
 var i75=tiles.findIndex(t=>!t.done),j75=tiles.findIndex((t,j)=>j!==i75&&matchingTiles(tiles[i75],t));pick(i75);pick(j75)`);
 assert.equal(run('rectReads75'),reduced?0:2);
 assert.equal(run('queuedTransition.kind'),'match');
 app.advance(0);
 assert.equal(run('queuedTransition===null'),reduced);
 app.flush();
 assert(run('queuedTransition===null&&matched===1'));
 if(run("$('#detail').open"))run("$('#continue').click()");
}
console.log('Reduced motion: zero geometry reads and zero decorative delay, same queued match and checkpoint.');

{
 const {run}=makeApp();
 run(`var a75=$('#board-progress'),attrs75={};a75.setAttribute=(k,v)=>attrs75[k]=v;a75.getAttribute=k=>attrs75[k];
 startLesson(1,'radicals');updateHUD()`);
 assert(run("Number(attrs75['aria-valuemax'])===total()&&attrs75['aria-valuenow']==='0'"));
 run('matched=1;updateHUD()');
 assert.equal(run("attrs75['aria-valuenow']"),'1');
 assert.match(run("attrs75['aria-valuetext']"),/^1 \/ \d+ mục$/);
 run("variant='memory';selected=[];var state75=tileAppearance(tiles[0],0);selected=[0];var face75=tileAppearance(tiles[0],0)");
 assert.equal(run('state75.label'),'Ô úp 1');
 assert.equal(run('state75.lang'),'vi');
 assert.equal(run('face75.lang'),'zh-CN');
}
console.log('Accessible board meter and hidden/visible face language preserve answer secrecy.');
{
 const app=makeApp(),{run}=app;
 run("startLesson(1,'radicals');window.matchMedia=()=>({matches:true});var iWrong75=tiles.findIndex((t,i)=>tiles.some((x,j)=>i!==j&&!matchingTiles(t,x))),jWrong75=tiles.findIndex((t,j)=>j!==iWrong75&&!matchingTiles(tiles[iWrong75],t));pick(iWrong75);pick(jWrong75)");
 assert.equal(run('queuedTransition.kind'),'wrong');
 app.advance(0);
 assert.equal(run('queuedTransition.kind'),'wrong','reduced motion must not skip the learning/error reading time');
 app.advance(649);
 assert.equal(run('queuedTransition.kind'),'wrong');
 app.advance(1);
 assert(run('queuedTransition===null&&!locked&&matched===0'));
}
console.log('Reduced motion retains the full wrong-answer feedback duration.');
