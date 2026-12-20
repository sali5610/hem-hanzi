const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const read=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
// Supply the browser's append operation in the lightweight game harness.
run("$('#lesson-resources').insertAdjacentHTML=function(where,html){this.innerHTML+=html}");
run(read('context-data.js'));
run(read('context-practice.js'));
assert.equal(run(`hskLessons.every(l=>{
 $('#lesson-resources').innerHTML='';
 renderLessonPage(l.id);
 const html=$('#lessonpage').innerHTML, resources=$('#lesson-resources').innerHTML;
 const progress=html.indexOf('class="lesson-section lesson-progress"'),activities=html.indexOf('class="activity-plan lesson-section lesson-activities"'),materials=html.indexOf('id="lesson-resources"');
 const start=html.lastIndexOf('<section',materials);let depth=0,end=-1;
 for(const tag of html.slice(start).matchAll(/<section\\b[^>]*>|<\\/section>/g)){if(tag[0].startsWith('</')){if(--depth===0){end=start+tag.index;break}}else depth++;}
 if(!(progress>=0&&progress<activities&&activities<materials&&materials<end))return false;
 if(!html.slice(activities,materials).includes('Hoạt động trong bài')||!html.slice(materials,end).includes('Nội dung bài'))return false;
 const expected=usageGroups.some(group=>group.words.some(word=>hskCards.some(card=>card.h===word.h&&card.lesson===l.id)));
 return html.includes('Nội dung bài')&&!html.includes('data-component-practice')&&!html.includes('Nhận mặt thành phần chữ')
  && resources.includes('class="lesson-vocabulary usage-lesson-entry"')===expected
  && (!expected||resources.includes('href="#review/usage?lesson='+l.id+'"'));
})`),true);
assert.ok(read('context-practice.js').includes('data-open-usage'));
console.log('Lesson panels: component quiz removed across all lessons; context practice shares vocabulary disclosure and keeps per-lesson navigation.');

assert.ok(read('context-practice.js').includes("document.querySelector('#lesson-resources').insertAdjacentHTML"));
assert.ok(read('town-theme.css').includes('#lessonpage .lesson-activities .group-picker + .group-picker { border-top:0; }'));
// Latin UI text must not fall back to a CJK face before the device's UI font.
// Hanzi lists use an explicit language marker, independent of that fallback.
const readingFace=read('town-theme.css').match(/--reading-face:([^;]+)/)[1];
assert(readingFace.indexOf('system-ui')>=0&&readingFace.indexOf('system-ui')<readingFace.indexOf('var(--hanzi-fallback)'));
assert.match(read('style.css'),/:lang\(zh\)\s*\{\s*font-family:\s*var\(--hanzi-face\)/);


for(const [done,ready,status] of [[true,true,'Đã học'],[false,true,'12 mục'],[false,false,'Chưa mở'],[false,true,'Còn 8 mục']]){
 const html=run('groupChoiceHTML({key:"radicals"},0,2,[{h:"言"},{h:"身"}],'+JSON.stringify(status)+','+done+','+ready+')');
 assert.match(html,new RegExp('data-complete="'+done+'"'));
 assert.ok(html.includes('<span class="activity-heading"><b>Nhóm 2</b><span class="activity-meta">'+status+'</span></span><small lang="zh-CN">言 · 身</small>'));
 assert.equal(html.includes('disabled'),!ready);
}

{
 const app=makeApp(),run=app.run;
 for(const n of [1,2,3,7,15]){
  run(`{const s=makeSession(lessonContext(${n}));navigationData.sessions[s.id]=s;}`);
  const state=()=>JSON.parse(run('JSON.stringify(lessonActivityProgress('+n+'))'));
  const dotHTML=()=>run('streetLesson(hskLessons['+(n-1)+'],0)');
  assert(state().every(a=>a.progress===0));
  assert.equal((dotHTML().match(/<i class="filled"/g)||[]).length,0);
  run(`{const s=getSession('lesson-${n}'),a=s.activities[0],g=activityGroupPages(s,a)[0];s.boards['0:'+g.pages[0]]={matched:1};}`);
  assert(state()[0].progress>0&&state()[0].progress<1);
  assert.match(dotHTML(),/<i class="partial" data-activity="radicals"/);
  run(`{const s=getSession('lesson-${n}'),a=s.activities[0],g=activityGroupPages(s,a)[0];for(const p of g.pages)s.boards['0:'+p]={complete:true};}`);
  assert.equal(state()[0].done,1);
  assert.equal(run(`(()=>{const s=getSession('lesson-${n}');return (lessonGroupChoices(s,s.activities[0]).match(/data-complete="true"/g)||[]).length})()`),1);
  // Completing a later activity must not fill earlier dots by index.
  run(`{const s=getSession('lesson-${n}'),i=s.activities.findIndex(a=>a.key==='words');for(const g of activityGroupPages(s,s.activities[i]))for(const p of g.pages)s.boards[i+':'+p]={complete:true};}`);
  assert.match(dotHTML(),/<i class="filled" data-activity="words"/);
  for(const a of state()){
   const rowCount=run(`(()=>{const s=getSession('lesson-${n}');return (lessonGroupChoices(s,s.activities.find(a=>a.key==='${a.key}')).match(/data-complete="true"/g)||[]).length})()`);
   assert.equal(a.done,rowCount,a.key);
  }
  assert(run('completionText('+n+')').includes('nhóm hoạt động'));
  run(`{const s=getSession('lesson-${n}');for(const p of packedPositions(s))s.boards[p.index+':'+p.page]={complete:true};navPersist();}`);
  assert(state().every(a=>a.progress===1));
 }
 const restored=makeApp(app.storage);
 assert(restored.run('lessonActivityProgress(2).every(a=>a.progress===1)'));
 // Historical coverage without session: preserve all four activity indicators.
 const legacy=makeApp();
 legacy.run("navigationData.coverage[1]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(1,a.key)]))");
 assert(legacy.run("lessonActivityProgress(1).every(a=>a.progress===1)"));
 console.log('Street progress: partial board, completed group, activity-specific dots, shared row counts, reload and historical coverage.');
}

// 新HSK教程1: three texts and every 小语讲堂 topic per lesson.
{
 const app=makeApp(),run=app.run;
 const grammarCounts=[0,1,3,4,3,3,4,3,3,3,3,3,3,3,1];
 const data=JSON.parse(run('JSON.stringify(hskLessons.map(l=>({id:l.id,groups:l.patternGroups,patterns:l.patterns})))'));
 assert.equal(data.length,15);
 let total=0, structureCount=0, phraseCount=0, phraseRows=0, expressionCount=0;
 for(const lesson of data){
  const groups=lesson.groups, id=lesson.id;
  assert.equal(groups.filter(g=>g.kind==='dialogue').length,3,'dialogue coverage '+id);
  assert.equal(groups.filter(g=>g.kind==='grammar').length,grammarCounts[id-1],'grammar coverage '+id);
  assert.equal(new Set(groups.map(g=>g.id)).size,groups.length);
  assert.deepEqual(groups.slice(0,3).map(g=>g.id),['text-1','text-2','text-3']);
  assert.deepEqual(groups.slice(3).map(g=>g.id),Array.from({length:grammarCounts[id-1]},(_,i)=>'grammar-'+(i+1)));
  const sentences=groups.flatMap(g=>{
   assert(g.title.trim()&&g.note.trim()&&g.pages.trim());
   assert(g.examples.length>=2);
   assert(g.structures.length>0,'missing structures '+id+' '+g.id);
   assert.equal(new Set(g.structures.map(p=>p.id)).size,g.structures.length);
   assert.deepEqual(g.structures.flatMap(p=>p.exampleIndices).sort((a,b)=>a-b),g.examples.map((_,i)=>i),'example partition '+id+' '+g.id);
   for(const p of g.structures){
    assert(p.title.trim()&&p.exampleIndices.length>=2);
    assert(['sentence','phrase','expression'].includes(p.kind));
    if(p.kind==='expression'){assert.equal(p.forms.length,0);assert(p.note.trim());expressionCount++;}else assert(p.forms.length);
    for(const form of p.forms){assert(form.length);for(const slot of form){assert(slot.text.trim());assert([null,'time','people','verb','noun','number','measure','adjective','grammar'].includes(slot.category));}}
    if(p.kind==='phrase'){assert(p.phraseExamples.length>=2);for(const [h,py,m] of p.phraseExamples){assert(h.trim()&&py.trim()&&m.trim());assert(!/[。！？!?]$/.test(h),'phrase has sentence punctuation '+h);}phraseCount++;phraseRows+=p.phraseExamples.length;}
    structureCount++;
   }
   for(const [h,p,m] of g.examples){assert(/\p{Script=Han}/u.test(h)&&p.trim()&&m.trim());}
   return g.examples;
  });
  assert.equal(new Set(sentences.map(e=>e[0].normalize('NFKC').trim().replace(/[。！？，.!?,\s]+$/g,''))).size,sentences.length);
  assert.equal(lesson.patterns.length,sentences.length);
  total+=sentences.length;
  const displayed=groups.flatMap(g=>g.structures.flatMap(p=>p.kind==='phrase'?p.phraseExamples:p.exampleIndices.map(i=>g.examples[i])));
  const html=run('renderLessonPatterns(hskLessons['+(id-1)+'])');
  assert(html.includes('Mẫu câu trong bài'));
  assert.equal((html.match(/data-pattern-group=/g)||[]).length,groups.length);
  assert.equal((html.match(/data-structure=/g)||[]).length,groups.reduce((n,g)=>n+g.structures.length,0));
  for(const g of groups)for(const p of g.structures)for(const form of p.forms)for(const slot of form)assert(html.includes(run('escapeText('+JSON.stringify(slot.text)+')')));
  if(grammarCounts[id-1])assert(html.indexOf('data-pattern-group="grammar-1"')<html.indexOf('data-pattern-group="text-1"'));
  assert.equal((html.match(/data-pattern=/g)||[]).length,displayed.length);
  for(const [h,p,m] of displayed){
   for(const value of [h,p,m])assert(html.includes(run('escapeText('+JSON.stringify(value)+')')));
  }
  run('renderLessonPage('+id+')');
  assert.equal((run("$('#lessonpage').innerHTML").match(/data-pattern=/g)||[]).length,displayed.length);
 }
 assert.equal(total,314);
 assert.equal(phraseCount,14);
 assert.equal(expressionCount,4);
 assert.equal(phraseRows,40);
 const fixedHTML=run('renderLessonPatterns(hskLessons[0])');
 assert(fixedHTML.includes('data-pattern-kind="expression"'));
 assert(fixedHTML.includes('data-pattern="不客气！">Nghe</button>'));
 const after=data[6].groups.find(g=>g.id==='text-3').structures.find(p=>p.id==='text-3-2');
 assert.equal(after.kind,'phrase');
 assert.deepEqual(after.phraseExamples.map(r=>r[0]),['十分钟后','五分钟后']);
 const phraseHTML=run('renderLessonPatterns(hskLessons[8])');
 assert(phraseHTML.includes('data-pattern-kind="phrase"'));
 assert(phraseHTML.includes('data-pattern="你唱的歌"'));
 assert(phraseHTML.includes('Nghe cụm từ'));
 assert(!phraseHTML.includes('data-pattern="你唱的歌很好听。"'));
 assert.equal(structureCount,139);
 const ninth=data[8].groups;
 assert(ninth.find(g=>g.id==='grammar-3').structures[0].forms[0].some(s=>s.text==='第'));
 assert(ninth.find(g=>g.id==='text-3').structures.some(p=>p.forms.some(f=>f.some(s=>s.text==='的'))));
 assert(ninth.find(g=>g.id==='text-3').structures.some(p=>p.forms.some(f=>f.some(s=>s.text==='和'))));
 assert(read('town-theme.css').includes('.pattern-slot[data-category="number"] { color:#fff; }'));
 assert.equal(grammarCounts.reduce((a,b)=>a+b,0),40);
 // Exercise the real lesson handler without invoking a device speech engine.
 run(`globalThis.patternAudioCalls=[];globalThis.patternTestButton={dataset:{pattern:hskLessons[0].patternGroups[0].examples[0][0]}};const originalQuery=document.querySelectorAll.bind(document);document.querySelectorAll=selector=>selector==='[data-pattern]'?[patternTestButton]:originalQuery(selector);speak=(h,b)=>patternAudioCalls.push([h,b===patternTestButton]);renderLessonPage(1);patternTestButton.onclick();`);
 assert.deepEqual(JSON.parse(run('JSON.stringify(patternAudioCalls)')),[[data[0].groups[0].examples[0][0],true]]);
 console.log('Sentence patterns: all 15 lessons, 45 dialogue contexts, 40 grammar topics, 314 unique per-lesson examples, pinyin/meaning, renderer and audio action.');
}

// Formula-aligned example highlights also run as an independent quick regression.
require('./pattern-highlights.cjs');
