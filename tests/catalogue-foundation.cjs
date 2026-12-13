const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp(new Map(),'#learn',null,{legacyStorage:true});
// Foundation: verify actual curriculum pools and dependencies, not merely
// static lesson fields. Cross-lesson introductions are deliberate.
const catalogue=JSON.parse(run(`JSON.stringify((()=>{
 const errors=[],support=new Map(),crossLesson=[];
 const keys=['radicals','assembly','characters','words'];
 for(const l of hskLessons){
  const ctx=lessonContext(l.id),s=makeSession(ctx),groups=groupsForSession(s);
  const chars=poolFor('characters',ctx),words=poolFor('words',ctx);
  for(const w of words)for(const h of w.h)if(!chars.some(c=>c.h===h))errors.push(['character',l.id,cardId(w),h]);
  for(const key of keys){
   const pool=poolFor(key,ctx),seen=new Set();
   for(const c of pool){
    const coverage=coverageKey(c,key);
    if(seen.has(coverage))errors.push(['coverage',l.id,key,coverage]);
    seen.add(coverage);
    if(!c.radical&&!hskCards.some(x=>cardId(x)===cardId(c)))support.set(cardId(c),c.h);
   }
  }
  for(const w of words)for(const p of wordPrerequisites(w)){
   const node=groups.nodes.words.flat().find(n=>n.id===cardId(w));
   const dep=node?.deps.find(n=>n.key==='words'&&n.id===cardId(p));
   if(!dep||!words.some(x=>cardId(x)===cardId(p)))errors.push(['prerequisite',l.id,cardId(w),cardId(p)]);
   else {
    const from=groups.locations.get(dep),to=groups.locations.get(node);
    if(!from||!to||from.batch>to.batch||from.page>to.page||
      (from.page===to.page&&groups.nodes.words[to.page].indexOf(dep)>=groups.nodes.words[to.page].indexOf(node)))errors.push(['order',l.id,cardId(w),cardId(p)]);
   }
   if(!w.prerequisiteOnly&&p.lesson>w.lesson)crossLesson.push([w.h,p.h]);
  }
 }
 return {errors,support:[...support.keys()].sort(),crossLesson};
})())`));
assert.deepEqual(catalogue.errors,[]);
assert.deepEqual(catalogue.support,['一点','出租','关系','好玩','售货','客气','服务','有点','面条'].sort(),'review generated support identity changes explicitly');
assert.deepEqual(catalogue.crossLesson.map(x=>x.join('/')).sort(),['女朋友/朋友','男朋友/朋友','西安饭店/西安','西安饭店/饭店'].sort());
const coverage=JSON.parse(run(`JSON.stringify((()=>{
 const prior=navigationData.coverage;
 try{
  const cards=lessonCharacters([7]).filter(c=>c.h==='班');
  const ids=cards.map(cardId),all=targetsFor(7,'characters'),other=all.filter(x=>!ids.includes(x));
  const a=cards.find(c=>cardId(c)==='班-class-7'),b=cards.find(c=>cardId(c)==='part-7-班');
  navigationData.coverage={7:{characters:other.slice()}};
  recordLessonCoverage(7,'characters',[a]);
  const onlyClass=activityComplete(7,'characters'),afterClass=[...navigationData.coverage[7].characters];
  recordLessonCoverage(7,'characters',[b]);
  const both=activityComplete(7,'characters');
  navigationData.coverage={7:{characters:[...other,'班']}};
  const historical=activityComplete(7,'characters'),unchanged=navigationData.coverage[7].characters.includes('班')&&!navigationData.coverage[7].characters.includes('班-class-7');
  return {ids,onlyClass,afterClass,both,historical,unchanged,assembly:coverageKey(a,'assembly'),oldSnapshot:coverageKey({h:'班',senseId:'part-7-班'},'characters')};
 }finally{navigationData.coverage=prior}
})())`));
assert.equal(coverage.ids.length,2);
assert.equal(coverage.onlyClass,false);
assert.ok(coverage.afterClass.includes('班-class-7'));
assert.ok(!coverage.afterClass.includes('part-7-班'));
assert.equal(coverage.both,true);
assert.equal(coverage.historical,true);
assert.equal(coverage.unchanged,true);
assert.equal(coverage.assembly,'班');
assert.equal(coverage.oldSnapshot,'part-7-班');
console.log('Catalogue prerequisites and independent recognition coverage; historical coverage preserved PASS');

// Semantic guard: component cards must use the reviewed local class,
// not a host compound's grammar or colour. Saved snapshots use this same
// current-context mapping; whole words and stable acquisition IDs stay intact.
const semantic=JSON.parse(run(`JSON.stringify((()=>{
 const reviewed=[['不客气','气','Danh từ','noun'],['同学','同','Tính từ','adjective'],['什么','什','Hình vị nghi vấn','grammar'],['什么','么','Hình vị nghi vấn','grammar'],['没关系','关','Động từ','verb'],['没关系','系','Động từ','verb'],['超市','超','Tiền tố','grammar'],['怎么','么','Hình vị nghi vấn','grammar'],['胡医生','胡','Danh từ riêng','people'],['怎么样','么','Hình vị nghi vấn','grammar'],['知道','道','Danh từ','noun'],['先生','先','Phó từ','grammar']];
 const errors=[],cats=new Set(['time','people','verb','noun','number','measure','adjective','grammar']);
 for(const [host,h,pos,category] of reviewed){
  const rows=hskCards.filter(x=>x.wordComponent&&x.exampleWord===host&&x.h===h);
  if(rows.length!==1){errors.push([host,h,'count',rows.length]);continue;}
  const c=rows[0],restored=currentCardContext({...c,pos:'old',category:'old',bg:'old'});
  const palette=hskCards.find(x=>x.category===category&&!x.wordComponent)?.bg;
  if(c.pos!==pos||c.category!==category||c.bg!==palette||c.posWord||restored.pos!==pos||restored.category!==category||restored.bg!==palette||cardId(restored)!==cardId(c))errors.push([host,h,'classification']);
 }
 for(const c of hskCards){
  if(!c.pos||!cats.has(c.category)||!c.bg||!c.m||!c.p)errors.push([cardId(c),'fields']);
  if(c.kind==='word'&&!(compoundStudyNotes[c.h]?.length===2&&compoundStudyNotes[c.h].every(s=>typeof s==='string'&&s.trim())))errors.push([cardId(c),'compound note']);
 }
 return {errors,rows:hskCards.length,ids:new Set(hskCards.map(cardId)).size,words:hskCards.filter(c=>c.kind==='word').length,reviewed:reviewed.length};
})())`));
assert.deepEqual(semantic,{errors:[],rows:653,ids:641,words:178,reviewed:12});
console.log('Component context classification, restored snapshots and compound notes PASS');

// Phase 2: contextual semantics must not overwrite acquisition identity,
// independent readings or approved artwork. Date POS and teaching colour differ.
const phase2=JSON.parse(run(`JSON.stringify((()=>{
 const rows=[
  [5,'号',null,'Lượng từ chỉ ngày tháng','time','ngày (trong tháng)'],
  [5,'日',null,'Lượng từ chỉ ngày tháng','time','ngày (trong cách ghi ngày tháng)'],
  [1,'大','大家','Tính từ','adjective','phạm vi cả nhóm'],
  [1,'家','大家','Danh từ','noun','không chỉ nhà riêng'],
  [1,'老','老师','Yếu tố xưng hô','grammar','không chỉ tuổi tác'],
  [2,'对','对不起','Hình vị trong cụm cố định','grammar','hướng tới người chịu ảnh hưởng'],
  [2,'起','对不起','Hình vị trong cụm cố định','grammar','không dịch là đứng dậy'],
  [5,'好','好看','Tính từ','adjective','trải nghiệm nhìn'],
  [6,'好','好吃','Tính từ','adjective','trải nghiệm ăn'],
  [9,'好','好听','Tính từ','adjective','trải nghiệm nghe'],
  [6,'明','明天','Hình vị chỉ thời gian','time','thời điểm kế tiếp'],
  [6,'包','包子','Động từ','verb','gói, bọc'],
  [6,'安','西安饭店','Thành phần tên riêng','noun','yếu tố tên riêng']
 ];
 const errors=[];
 for(const [lesson,h,host,pos,category,meaning] of rows){
  const matches=hskCards.filter(c=>c.lesson===lesson&&c.h===h&&(host?c.wordComponent&&c.exampleWord===host:!c.support));
  if(matches.length!==1){errors.push([lesson,h,'count',matches.length]);continue;}
  const c=matches[0], old={...c,m:'old',pos:'old',category:'old',bg:'old'}, r=currentCardContext(old);
  if(c.pos!==pos||c.category!==category||!c.m.includes(meaning)||c.posWord||r.m!==c.m||r.pos!==pos||r.category!==category||r.bg!==c.bg||cardId(r)!==cardId(c)||r.p!==c.p||r.image!==c.image||r.componentImage!==c.componentImage)errors.push([lesson,h,'context']);
 }
 if(hskCards.find(c=>c.h==='号'&&c.lesson===6)?.pos!=='Danh từ')errors.push('phone number sense');
 if(hskCards.find(c=>c.h==='学生'&&!c.support)?.p!=='xuéshēng')errors.push('student card');
 if(JSON.stringify(hskLessons).includes('xuésheng')||JSON.stringify(cardExtraSentenceRows).includes('xuésheng'))errors.push('student practice pinyin');
 if(hskLessons[3].patternGroups.find(g=>g.title.includes('二 và 两'))?.note.includes('số thứ tự thông thường'))errors.push('cardinal note');
 return {errors,checked:rows.length};
})())`));
assert.deepEqual(phase2,{errors:[],checked:13});
assert.ok(!require('node:fs').readFileSync(require('node:path').join(__dirname,'../public/hsk.js'),'utf8').includes('xuésheng'));
console.log('Phase 2 contextual content, restored cards and pedagogic pinyin PASS');

const phase23=JSON.parse(run(`JSON.stringify((()=>{
 const expected=[
 [7,'呢',null,'Trợ từ ngữ khí','grammar','không luôn chỉ đang diễn ra'],
 [7,'里',null,'Danh từ phương vị','noun','đọc nhẹ li'],
 [9,'边',null,'Hậu tố / danh từ','grammar','đọc nhẹ bian'],
 [7,'上','上午','Hình vị chỉ thời gian','time','phần trước'],
 [7,'下','下午','Hình vị chỉ thời gian','time','phần sau'],
 [7,'医','医院','Động từ','verb','chữa bệnh'],
 [8,'医','医生','Động từ','verb','chữa bệnh'],
 [8,'生','医生','Danh từ chỉ người','people','người thuộc một nghề'],
 [8,'见','看见','Động từ','verb','kết quả'],
 [9,'白','白天','Tính từ','adjective','trắng, sáng']
 ];
 const errors=[];
 for(const [lesson,h,host,pos,category,m] of expected){
  const matches=hskCards.filter(c=>c.lesson===lesson&&c.h===h&&(host?c.wordComponent&&c.exampleWord===host:!c.support));
  if(matches.length!==1){errors.push([lesson,h,'count']);continue;}
  const c=matches[0],r=currentCardContext({...c,m:'old',pos:'old',category:'old',bg:'old'});
  if(c.pos!==pos||c.category!==category||!c.m.includes(m)||r.m!==c.m||r.pos!==pos||r.category!==category||r.bg!==c.bg||cardId(r)!==cardId(c)||r.p!==c.p||r.image!==c.image||r.componentImage!==c.componentImage)errors.push([lesson,h,'context']);
 }
 for(const [h,p] of [['前边','qiánbian'],['外边','wàibian'],['那个','nèige']])if(!compoundStudyNotes[h]?.[0]?.includes(p))errors.push([h,'reading note']);
 const rows=hskCards.filter(c=>c.lesson>=7&&c.lesson<=9);
 if(rows.length!==123||new Set(rows.map(lessonCardContextKey)).size!==123||rows.filter(c=>!c.support&&!c.supplemental).length!==75)errors.push('scope');
 return {errors,checked:expected.length};
})())`));
assert.deepEqual(phase23,{errors:[],checked:10});
console.log('P2.3 contextual readings and component roles PASS');

const phase24=JSON.parse(run(`JSON.stringify((()=>{
 const expected=[
 [10,'边','这边','Hậu tố / danh từ','grammar','zhèbiān'],
 [10,'苹','苹果','Danh từ','noun','không dùng riêng'],
 [10,'便','便宜','Tính từ','adjective','biàn'],
 [10,'商','商店','Danh từ','noun','thương mại'],
 [11,'候','时候','Hình vị chỉ thời gian','time','shíhou'],
 [11,'道','知道','Danh từ','noun','động từ cố định'],
 [11,'大','大学','Tính từ','adjective','bậc học'],
 [11,'生','大学生','Danh từ chỉ người','people','không phải nghĩa sinh ra'],
 [11,'里','那里','Danh từ phương vị','noun','đọc lǐ'],
 [12,'里','这里','Danh từ phương vị','noun','đọc lǐ'],
 [12,'得','觉得','Hình vị trong từ cố định','grammar','đọc nhẹ de']
 ];
 const errors=[];
 for(const [lesson,h,host,pos,category,m] of expected){
  const matches=hskCards.filter(c=>c.lesson===lesson&&c.h===h&&c.wordComponent&&c.exampleWord===host);
  if(matches.length!==1){errors.push([lesson,h,'count']);continue;}
  const c=matches[0],r=currentCardContext({...c,m:'old',pos:'old',category:'old',bg:'old'});
  if(c.pos!==pos||c.category!==category||!c.m.includes(m)||r.m!==c.m||r.pos!==pos||r.category!==category||r.bg!==c.bg||cardId(r)!==cardId(c)||r.p!==c.p||r.image!==c.image||r.componentImage!==c.componentImage)errors.push([lesson,h,'context']);
 }
 for(const [h,p] of [['这边','zhèbiān'],['觉得','jiào'],['知道','không dịch 道']])if(!compoundStudyNotes[h]?.[0]?.includes(p))errors.push([h,'note']);
 for(const [lesson,pages,pdfPages] of [[3,'10–17','24–31'],[6,'35–44','49–58']])if(hskLessons[lesson-1].pages!==pages||hskLessons[lesson-1].pdfPages!==pdfPages)errors.push([lesson,'source pages']);
 const rows=hskCards.filter(c=>c.lesson>=10&&c.lesson<=12);
 if(rows.length!==129||new Set(rows.map(lessonCardContextKey)).size!==129||rows.filter(c=>!c.support&&!c.supplemental).length!==72)errors.push('scope');
 return {errors,checked:expected.length};
})())`));
assert.deepEqual(phase24,{errors:[],checked:11});
console.log('P2.4 contextual readings, components and source pages PASS');

const phase25=JSON.parse(run(`JSON.stringify((()=>{
 const expected=[
 [13,'杯',null,'Danh từ (giáo trình); lượng từ trong 一杯','measure','đếm đồ uống'],
 [14,'了',null,'Trợ từ động thái','grammar','không tự xác định thì quá khứ'],
 [13,'以','可以','Hình vị trong từ cố định','grammar','động từ năng nguyện cố định'],
 [13,'包','面包','Danh từ','noun','học nguyên từ'],
 [13,'先','先生','Phó từ','grammar','danh xưng cố định'],
 [13,'生','先生','Hình vị trong từ cố định','grammar','danh xưng lịch sự'],
 [14,'中','中午','Hình vị chỉ thời gian','time','khoảng giữa ngày'],
 [14,'见','听见','Động từ','verb','bổ ngữ kết quả'],
 [14,'明','明年','Hình vị chỉ thời gian','time','kỳ kế tiếp'],
 [14,'小','小学','Tính từ','adjective','bậc học'],
 [15,'去','去年','Hình vị chỉ thời gian','time','năm đã qua'],
 [15,'好','好玩儿','Tính từ','adjective','trải nghiệm chơi'],
 [15,'西','西安','Thành phần tên riêng','noun','yếu tố tên riêng'],
 [15,'安','西安','Thành phần tên riêng','noun','yếu tố tên riêng'],
 [15,'小','小时','Tính từ','adjective','đơn vị giờ cố định'],
 [15,'大','大兴机场','Thành phần tên riêng','noun','thành phần địa danh'],
 [15,'兴','大兴机场','Thành phần tên riêng','noun','khác xìng']
 ];
 const errors=[];
 for(const [lesson,h,host,pos,category,m] of expected){
  const matches=hskCards.filter(c=>c.lesson===lesson&&c.h===h&&(host?c.wordComponent&&c.exampleWord===host:!c.support));
  if(matches.length!==1){errors.push([lesson,h,'count']);continue;}
  const c=matches[0],r=currentCardContext({...c,m:'old',pos:'old',category:'old',bg:'old'});
  if(c.pos!==pos||c.category!==category||!c.m.includes(m)||r.m!==c.m||r.pos!==c.pos||r.category!==c.category||r.bg!==c.bg||cardId(r)!==cardId(c)||r.p!==c.p||r.image!==c.image||r.componentImage!==c.componentImage)errors.push([lesson,h,'context']);
 }
 for(const [h,p] of [['可以','không gán nghĩa riêng'],['先生','xiānsheng'],['大兴机场','khác xìng']])if(!compoundStudyNotes[h]?.[0]?.includes(p))errors.push([h,'note']);
 const rows=hskCards.filter(c=>c.lesson>=13);
 if(rows.length!==142||new Set(rows.map(lessonCardContextKey)).size!==142||rows.filter(c=>!c.support&&!c.supplemental).length!==68)errors.push('scope');
 for(const [id,image] of [['part-14-明','part-660e-next'],['part-15-去','part-53bb-past']])if(rows.find(c=>cardId(c)===id)?.componentImage!==image)errors.push([id,'approved image']);
 return {errors,checked:expected.length};
})())`));
assert.deepEqual(phase25,{errors:[],checked:17});
console.log('P2.5 contextual grammar, fixed components and approved media PASS');






const graphCheck=JSON.parse(run(`JSON.stringify((()=>{
 const before=JSON.stringify(hskCards),graph=knowledgeCatalogue(),errors=[];
 const check=(ok,label)=>{if(!ok)errors.push(label)};
 check(graph===knowledgeCatalogue(),'cached projection');
 check(graph.issues.length===0,'unresolved references');
 check(graph.nodes.filter(n=>n.kind==='context').length===653,'contexts');
 check(graph.nodes.filter(n=>n.kind==='radical').length===214,'radicals');
 check(graph.nodes.filter(n=>n.kind==='intermediate').map(n=>n.h).sort().join('|')===['客气','关系','面条','出租','售货','有点','一点','服务','好玩'].sort().join('|'),'intermediate parity');
 check(new Set(graph.nodes.map(n=>n.id)).size===graph.nodes.length,'node identity');
 check(Object.isFrozen(graph)&&Object.isFrozen(graph.nodes)&&Object.isFrozen(graph.edges),'read only');
 for(const edge of graph.edges){
  check(!!graph.get(edge.from)&&!!graph.get(edge.to),'endpoint');
  check(graph.neighbours(edge.from,edge.type).some(x=>x.edge===edge&&x.outgoing),'outgoing');
  check(graph.neighbours(edge.to,edge.type).some(x=>x.edge===edge&&!x.outgoing),'incoming');
 }
 for(const card of hskCards){
  const node=knowledgeCardNode(card);
  check(node?.id===knowledgeContextKey(card)&&node.acquisitionId===cardId(card),'context '+card.h);
  if(card.kind==='word'){
   const rows=knowledgeWordRows(card);
   check(rows.map(r=>r[0]).join('')===card.h&&rows.every(r=>r[1]&&r[2]),'word units '+card.h);
   check(JSON.stringify(graph.neighbours(node.id,'requires-word').filter(x=>x.outgoing).map(x=>x.node.acquisitionId))===JSON.stringify(wordPrerequisites(card).map(cardId)),'prerequisite '+card.h);
  }
  if(card.wordComponent)check(knowledgeWordHosts(card)[0]?.h===card.exampleWord,'host '+card.h);
 }
 for(const [target] of cardSentenceIndex)check(graph.sentenceTargets(target).length>0,'sentence target '+target);
 for(const type of ['contains-component','requires-word']){
  const seen=new Set(),stack=new Set();
  function visit(id){
   if(stack.has(id))return false;if(seen.has(id))return true;stack.add(id);
   const ok=graph.neighbours(id,type).filter(x=>x.outgoing).every(x=>visit(x.node.id));
   stack.delete(id);seen.add(id);return ok;
  }
  check(graph.nodes.every(n=>visit(n.id)),'acyclic '+type);
 }
 const variants=graph.neighbours(knowledgeGlyphKey('阝'),'radical-variant').map(x=>[x.node.h,x.edge.position]);
 check(JSON.stringify(variants)===JSON.stringify([['阜','Trái'],['邑','Phải']]),'positional radicals');
 for(const [word,unit,reading] of [['早上','上','shang'],['晚上','上','shang'],['好玩儿','儿','r'],['饺子','子','zi'],['觉得','得','de']])
  check(knowledgeWordRows(hskCards.find(c=>c.h===word&&c.kind==='word')).some(r=>r[0]===unit&&r[1]===reading),'context reading '+word);
 const sample=hskCards.find(c=>c.h==='女朋友'&&c.kind==='word');
 check(knowledgeRelationsHTML(sample).includes('Liên kết kiến thức')&&knowledgeRelationsHTML(sample).includes('朋友'),'detail disclosure');
 const groups=[{id:'shape',kind:'shape',words:[{h:'他'}]},{id:'usage',words:[{h:'她'}]}];
 check(knowledgeComparisonGroups([{h:'他'}],groups).map(x=>x.id).join()==='shape','comparison predicate');
 check(JSON.stringify(hskCards)===before,'source mutation');
 return {errors,nodes:graph.nodes.length,edges:graph.edges.length};
})())`));
assert.deepEqual(graphCheck.errors,[]);
console.log('P2.6 knowledge catalogue, word units, prerequisites and reverse edges PASS',graphCheck.nodes,graphCheck.edges);


 // Load the actual Bắt mạch data and pure sound group functions into the
 // harness, without mounting a second browser UI.
const graphFs=require('node:fs'),graphPath=require('node:path');
run(graphFs.readFileSync(graphPath.join(__dirname,'../public/context-data.js'),'utf8'));
const graphPracticeSource=graphFs.readFileSync(graphPath.join(__dirname,'../public/context-practice.js'),'utf8');
const graphPracticeEnd=graphPracticeSource.indexOf('// Match acquisition by the actual sense ID');
assert.ok(graphPracticeEnd>0);
run(graphPracticeSource.slice(0,graphPracticeEnd));
const graphIntegrated=JSON.parse(run(`JSON.stringify((()=>{
 registerKnowledgeComparisonGroups([]);
 const cards=[...hskCards,...lessonRadicalCards.values()];
 const groups=[...usageGroups,...buildSoundGroups(hskCards)];
 const before=JSON.stringify(hskCards);
 const oldRows=hskCards.map(c=>JSON.stringify(cardSentenceRows(c)));
 const oldDeps=hskCards.map(c=>JSON.stringify(sourceWordPrerequisites(c)));
 const oldPools=hskLessons.map(l=>JSON.stringify(['radicals','assembly','characters','words','pairs'].map(k=>poolFor(k,lessonContext(l.id)))));
 const errors=[];let count=0;
 const check=(ok,label)=>{count++;if(!ok)errors.push(label)};
 registerKnowledgeComparisonGroups(groups);
 const graph=knowledgeCatalogue();
 for(const e of graph.edges){
  check(!!graph.get(e.from)&&!!graph.get(e.to),'endpoint');
  check(graph.neighbours(e.from,e.type).some(x=>x.edge===e&&x.outgoing),'forward');
  check(graph.neighbours(e.to,e.type).some(x=>x.edge===e&&!x.outgoing),'reverse');
 }
 for(const [i,c] of hskCards.entries()){
  check(JSON.stringify(cardSentenceRows(c))===oldRows[i],'sentence '+c.lesson+' '+c.h);
  check(JSON.stringify(wordPrerequisites(c))===oldDeps[i],'prerequisite '+c.lesson+' '+c.h);
  for(const h of c.h){
   const n=knowledgeOriginAnalysis(h,c),review=characterReview(h,c);
   check(n?.type===characterLiushu(h,c),'origin '+c.h);
   check(JSON.stringify(n?.review)===JSON.stringify(review?{...review,parts:review.parts||[],sources:review.sources||[]}:null),'review '+c.h);
  }
 }
 for(const card of cards){
  const expected=groups.filter(g=>knowledgeComparisonMatches(card,g)).map(g=>g.id);
  check(JSON.stringify(knowledgeComparisonGroups([card],groups).map(g=>g.id))===JSON.stringify(expected),'comparison '+card.h);
 }
 for(const h of new Set(hskCards.flatMap(c=>[...c.h]))){
  const a=componentMapFor(h),b=knowledgeComponentMap(h);
  check(JSON.stringify([...a.radicals])===JSON.stringify([...b.radicals])&&a.branches===b.branches,'component '+h);
 }
 for(const [i,l] of hskLessons.entries()){
  const expected=groups.filter(group=>group.words.some(word=>(group.kind==='shape'&&l.radicals.includes(word.radical||word.h))||hskCards.some(card=>card.lesson===l.id&&(group.kind==='sound'?soundCardMatch(word,card):card.h===word.h))));
  check(JSON.stringify(knowledgeLessonComparisonGroups(l.id,groups).map(g=>g.id))===JSON.stringify(expected.map(g=>g.id)),'lesson groups '+l.id);
  pathsByLesson.clear();
  check(JSON.stringify(['radicals','assembly','characters','words','pairs'].map(k=>poolFor(k,lessonContext(l.id))))===oldPools[i],'game pool '+l.id);
 }
 check(graph.issues.length===0,'graph issues');
 check(graph.nodes.filter(n=>n.kind==='context').length===653,'context count');
 check(graph.nodes.filter(n=>n.kind==='comparison').length===groups.length,'group count');
 check(graph.nodes.filter(n=>n.kind==='origin-analysis').every(n=>n.sources.length?n.sourceStatus==='recorded-reference':n.sourceStatus==='not-independently-verified'),'source status');
 for(const n of graph.nodes.filter(n=>n.kind==='origin-analysis')){
  const e=learnerOriginEvidence[n.review?.form]||learnerOriginEvidence[n.h];
  if(e)check(n.noteEvidence?.url===e.url&&n.noteEvidence?.depth===e.depth&&n.sources.includes(e.url)&&Object.isFrozen(n.noteEvidence),'note evidence '+n.h);
  else check(n.noteEvidence===null,'unreviewed note evidence '+n.h);
 }
 for(const c of hskCards.filter(c=>c.kind==='word')){
  const readings=soundHostReadings[c.h]||{};
  for(const [h,p] of knowledgeWordRows(c))if(Object.prototype.hasOwnProperty.call(readings,h))
   check(p===(readings[h]===null?'r':readings[h]),'host reading '+c.h+' '+h);
 }
 check(JSON.stringify(hskCards)===before,'source mutation');
 return {errors,count,nodes:graph.nodes.length,edges:graph.edges.length,groups:groups.length};
})())`));
assert.deepEqual(graphIntegrated.errors,[]);
console.log('P2.6B comparison, origin and game pool parity PASS',graphIntegrated.count,graphIntegrated.nodes,graphIntegrated.edges,graphIntegrated.groups);

(async()=>{
 const {legacyIdentityRegistry}=await import('../public/storage-legacy-registry.mjs');
 const {buildIdentityRegistry,seedIdentity,lessonIdentity,legacyToRecords,recordsToLegacy}=await import('../public/storage-model-v2.mjs');
 const {HSK1_IDENTITY}=await import('../public/storage-identity-hsk1.mjs');
 const {LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,LEGACY_RADICAL_FORMS}=await import('../public/storage-legacy-catalog.mjs');
 const data=JSON.parse(run('JSON.stringify([...hskCards,...lessonRadicalCards.values()])'));
 const forms=JSON.parse(run('JSON.stringify([...radicalByForm])'));
 const registry=buildIdentityRegistry(data,forms),frozen=legacyIdentityRegistry();
 assert.deepEqual(registry.conflicts,[]);
 const liveIds=[...new Set(data.filter(c=>!c.radical).map(c=>c.senseId||c.h))].sort();
 assert.deepEqual(liveIds,Object.keys(HSK1_IDENTITY.cards).sort());
 assert.deepEqual(liveIds,[...new Set(LEGACY_CARD_DESCRIPTORS.map(d=>d[0]))].sort());
 assert.deepEqual([...new Set(data.filter(c=>c.radical).map(c=>c.h))].sort(),[...LEGACY_RADICALS].sort());
 assert.deepEqual(forms.map(x=>JSON.stringify(x)).sort(),LEGACY_RADICAL_FORMS.map(x=>JSON.stringify(x)).sort());
 for(const id of liveIds)assert.equal(registry.resolve(id),frozen.resolve(id),id);
 // Nine synthesized support words are real legacy acquisition IDs outside
 // the frozen HSK1 card list. Retain them losslessly, do not guess aliases.
 const supportBook=Object.fromEntries(catalogue.support.map(h=>[h,{h,kind:'word',support:true,seen:2,tier:1,nextReviewAt:1234}]));
 const save={'hanzi-garden-v1':supportBook,'hanzi-match-navigation-v1':{version:1,coverage:{7:{characters:['班']}},sessions:{}}};
 const bundle=legacyToRecords(save,frozen);
 for(const id of catalogue.support){
  assert.equal(frozen.resolve(id,supportBook[id]),seedIdentity('legacy',id));
  assert.ok(bundle.records.some(r=>r.kind==='card'&&r.path.at(-1)===id&&r.cardId===seedIdentity('legacy',id)));
 }
 assert.deepEqual(recordsToLegacy(bundle).save,save);
 // Future lessons need a level/edition namespace. No inferred cross-level
 // equivalence: explicit globalSenseId only; duplicate conflicting IDs fail closed.
 const a={h:'示',kind:'character',senseId:'future-a',globalSenseId:seedIdentity('character','future-sense-a')};
 const b={...a,senseId:'future-b',globalSenseId:seedIdentity('character','future-sense-b')};
 const c={...b,senseId:'future-a'};
 const future=buildIdentityRegistry([a,b,c]);
 assert.deepEqual(future.conflicts,['future-a']);
 assert.equal(future.resolve('future-a'),seedIdentity('legacy','future-a'));
 assert.equal(future.resolve('future-b'),b.globalSenseId);
 assert.equal(new Set(Array.from({length:6},(_,i)=>lessonIdentity('course','edition',i+1,1))).size,6);
 console.log('Frozen HSK1 registry parity, generated support round-trip, future lesson namespace and conflicting IDs PASS');
})().catch(error=>{console.error(error);process.exitCode=1});
