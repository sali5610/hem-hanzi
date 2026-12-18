const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
const source=read('hsk-data.js'),nav=read('navigation.js');
const first=source.indexOf('const lessonPatternGroups = '),last=source.indexOf('for (const lesson of hskLessons)',first);
const start=nav.indexOf('// Formula-first learning.'),end=nav.indexOf('function renderLessonPage(',start);
assert(first>=0&&last>first&&start>=0&&end>start);
const ctx=vm.createContext({escapeText:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))});
vm.runInContext(source.slice(first,last)+nav.slice(start,end),ctx);
const {groups,maps,lexical,render,formula,renderLesson,shared}=vm.runInContext('({groups:lessonPatternGroups,maps:lessonPatternHighlights,lexical:lessonPatternLexical,render:renderPatternExampleHanzi,formula:renderPatternFormula,renderLesson:renderLessonPatterns,shared:lessonPatternLexicalByText})',ctx);
let count=0,fixed=0,objectExamples=0,objectGroups=0;
const syntaxRoles=["subject","object","predicate","adverbial","attribute","complement"];
const syntaxCounts=Object.fromEntries(syntaxRoles.map(r=>[r,0]));
const categories=new Set(['time','people','verb','noun','number','measure','adjective','grammar']);
for(const [i,gs] of groups.entries())for(const g of gs)for(const p of g.structures){
 const key=(i+1)+'/'+p.id;
 p.exampleHighlights=maps[key]||{};p.exampleLexical=lexical[key];
 const rows=p.kind==='phrase'?p.phraseExamples:p.exampleIndices.map(i=>g.examples[i]);
 assert.equal(Object.keys(p.exampleLexical).length,rows.length,key);
 if(p.kind==='expression')assert.equal(Object.keys(p.exampleHighlights).length,0,key);
 else assert.equal(Object.keys(p.exampleHighlights).length,rows.length,key);
 for(const [h] of rows){
  const tokens=p.exampleLexical[h],html=render(h,p);
  assert.equal(tokens.map(t=>t[0]).join(''),h,key);
  assert.equal(html.replace(/<[^>]+>/g,''),ctx.escapeText(h),key);
  assert.equal((html.match(/class="pattern-slot pattern-example-slot"/g)||[]).length,tokens.filter(t=>t[1]).length,key);
  assert.equal((html.match(/class="pattern-subject"/g)||[]).length,new Set(tokens.map(t=>t[2]).filter(Boolean)).size,key);
  const expectedDividers=tokens.reduce((n,t,i)=>n+Number(i>0&&Boolean(tokens[i-1][2])&&tokens[i-1][2]!==t[2]&&Boolean(t[4])&&t[4]!==tokens[i-1][4]),0);
  assert.equal((html.match(/class="pattern-clause-divider"/g)||[]).length,expectedDividers,key+' '+h);
  const objects=new Set(tokens.map(t=>t[3]).filter(Boolean));
  assert.equal((html.match(/class="pattern-object"/g)||[]).length,objects.size,key+' '+h);
  if(objects.size)objectExamples++;objectGroups+=objects.size;
  for(const [i,role] of syntaxRoles.entries()){
   const ids=new Set(tokens.map(t=>t[i+2]).filter(Boolean));
   syntaxCounts[role]+=ids.size;
   assert.equal((html.match(new RegExp('class="pattern-'+role+'"','g'))||[]).length,ids.size,key+' '+h+' '+role);
   assert(tokens.every(t=>t[i+2]===undefined||Number.isInteger(t[i+2])&&t[i+2]>=0&&(!t[i+2]||t[1]!==null)),key);
  }
  for(const [word,category,subject,object=0] of tokens){assert(Number.isInteger(object)&&object>=0&&(!object||category!==null));assert(word.length&&Number.isInteger(subject)&&subject>=0);assert(category===null?/^[，。！？：、…,.!?]+$/.test(word):categories.has(category),key+' '+word);}
  if(p.kind==='expression')fixed++;else count++;
 }
}
assert.equal(count,309);assert.equal(fixed,8);assert.equal(objectExamples,171);assert.equal(objectGroups,199);assert.deepEqual(syntaxCounts,{"subject":250,"object":199,"predicate":282,"adverbial":192,"attribute":99,"complement":5});
const tokens=(key,h)=>JSON.parse(JSON.stringify(lexical[key][h].map(t=>t.slice(0,3))));
assert.deepEqual(tokens('7/grammar-4-1','我下午还有课呢。'),[['我','people',1],['下午','time',0],['还','grammar',0],['有','verb',0],['课','noun',0],['呢','grammar',0],['。',null,0]]);
assert.deepEqual(tokens('7/grammar-4-1','他晚上有事呢。').slice(0,4),[['他','people',1],['晚上','time',0],['有','verb',0],['事','noun',0]]);
assert.deepEqual(tokens('14/grammar-3-1','我和姐姐都会写汉字。').slice(0,3),[['我','people',1],['和','grammar',1],['姐姐','people',1]]);
assert.deepEqual(tokens('3/text-1-1','她的中文老师是中国人。').slice(0,4),[['她','people',1],['的','grammar',1],['中文','noun',1],['老师','people',1]]);
assert.deepEqual(tokens('4/text-2-1','你家有几口人？').slice(0,2),[['你','people',1],['家','noun',1]]);
assert.deepEqual(tokens('9/grammar-2-1','明天我和朋友在学校学习。').slice(0,4),[['明天','time',0],['我','people',1],['和','grammar',0],['朋友','people',0]]);
assert.deepEqual(tokens('13/text-2-1','您好，您喝什么？').slice(0,3),[['您好','grammar',0],['，',null,0],['您','people',1]]);
assert.deepEqual(tokens('7/text-1-1','现在几点了？').slice(1,4),[['几','people',0],['点','measure',0],['了','grammar',0]]);
assert.equal(formula([{text:'Chủ ngữ',category:null}]).includes('data-category="neutral"'),true);
const p=groups[6].find(g=>g.id==='grammar-4').structures[0];
assert.match(render('我下午还有课呢。',p),/<span class="pattern-subject"[^>]*><span class="pattern-slot pattern-example-slot" data-category="people"[^>]*>我<\/span><\/span>/);
assert.equal(render('未知。',p),'未知。');
const byKey=(key,h)=>render(h,{exampleLexical:lexical[key]});
assert.match(byKey('2/grammar-1-1','我叫小林。'),/<span class="pattern-object" data-object="1"><span[^>]*data-category="people"[^>]*>小林<\/span><\/span>/);
assert.match(byKey('4/grammar-1-1','我有两个孩子。'),/<span class="pattern-object" data-object="1"><span class="pattern-attribute"[^>]*>.*两<\/span>.*个<\/span><\/span>.*孩子<\/span><\/span>/);
assert.equal((byKey('13/grammar-3-1','我给妈妈一个苹果。').match(/class="pattern-object"/g)||[]).length,2);
assert(!byKey('8/grammar-2-1','爸爸不在医院工作。').includes('pattern-object'));
assert.match(byKey('11/text-1-3','你知不知道书店在哪里？'),/<span class="pattern-object"[^>]*><span class="pattern-subject"[^>]*>.*书店/);
assert(formula([{text:'Tân ngữ',category:null}]).includes('pattern-formula-object'));
assert(formula([{text:'Chủ ngữ',category:null}]).includes('pattern-formula-subject'));
for(const role of syntaxRoles)assert(formula([{text:'Test',category:null,syntaxRole:role}]).includes('pattern-formula-'+role));
assert.match(byKey('8/grammar-2-1','我在学校吃午饭。'),/<span class="pattern-predicate"[^>]*><span class="pattern-clause-divider" aria-hidden="true"><\/span><span class="pattern-adverbial"[^>]*>.*在<\/span>.*学校<\/span><\/span>.*吃<\/span><span class="pattern-object"/);
assert.match(byKey('13/grammar-2-1','看一下'),/<span class="pattern-complement"[^>]*>.*一下/);
assert(!byKey('4/grammar-2-2','一百零五').includes('pattern-predicate'));
assert(!byKey('12/grammar-1-1','下雨了！').includes('pattern-subject'));
assert(shared['我下午还有课呢。']);
assert(renderLesson({patternGroups:groups[6]}).includes('data-pattern="我下午还有课呢。">Nghe câu</button>'));
const css=read('town-theme.css');
assert.match(css,/#lessonpage \.sentence-pattern-group \.sentence-example \{[^}]*padding:12px;/);
assert.match(css,/\.sentence-hanzi \.pattern-example-slot \{[^}]*font:inherit;/);
assert.match(css,/\.sentence-hanzi :is\(\.pattern-subject, \.pattern-object, \.pattern-predicate, \.pattern-adverbial, \.pattern-attribute, \.pattern-complement\) \{[^}]*display:inline-flex;[^}]*flex-wrap:wrap;[^}]*align-items:baseline;/);
assert.match(css,/\.sentence-hanzi :is\([^\n]+\) :is\(\.pattern-example-slot,[^\n]+\) \{ margin:0;/);
assert.match(css,/\.sentence-hanzi \.pattern-object, #lessonpage \.pattern-formula-object \{ --syntax-rim:#F59A23;/);
assert.match(css,/\.sentence-hanzi \.pattern-adverbial, #lessonpage \.pattern-formula-adverbial \{ --syntax-rim:#1597F4;/);
assert.match(css,/\.sentence-hanzi \.pattern-attribute, #lessonpage \.pattern-formula-attribute \{ --syntax-rim:#E84C89;/);
assert.match(css,/\.sentence-hanzi \.pattern-complement, #lessonpage \.pattern-formula-complement \{ --syntax-rim:#49BA42;/);
assert.match(css,/\.sentence-hanzi :is\(\.pattern-subject,\.pattern-predicate\) \{ border:0; padding:0;/);
assert.match(css,/\.sentence-hanzi :is\(\.pattern-object, \.pattern-adverbial, \.pattern-attribute, \.pattern-complement\) \{ border:3px solid var\(--syntax-rim\);/);
assert.match(css,/\.pattern-clause-divider \{[^}]*width:2px;/);
assert.match(formula([{text:'Chủ ngữ'},{text:'Động từ',category:'verb'},{text:'Tân ngữ'}]),/<span class="pattern-formula-boundary"><span class="pattern-clause-divider"[^>]*><\/span><span class="pattern-slot"[^>]*>Động từ<\/span><\/span>/);
assert.match(css,/\.sentence-hanzi \.pattern-predicate > \.pattern-clause-divider \{\s*align-self:baseline;[^}]*height:auto;/);
assert.match(css,/#lessonpage \.pattern-formula-boundary \{ display:inline-flex;/);
assert(!formula([{text:'Chủ ngữ'},{text:'呢',category:'grammar'}]).includes('pattern-clause-divider'));
assert(!byKey('12/grammar-1-1','下雨了！').includes('pattern-clause-divider'));
assert(!byKey('4/grammar-2-2','一百零五').includes('pattern-clause-divider'));
assert(!css.includes('#lessonpage .pattern-slot, .sentence-hanzi'));
assert.match(css,/\.pattern-help\[hidden\] \{ display:none; \}/);
for(const gs of groups){
 const html=renderLesson({patternGroups:gs});
 assert.match(html,/<summary>Mẫu câu trong bài<button[^>]*data-pattern-help[^>]*aria-expanded="false"/);
 assert.match(html,/<p id="pattern-help" class="pattern-help" hidden>/);
 assert.match(html,/Màu nền · Nhóm từ vựng/);assert.match(html,/Vạch chủ–vị và màu viền/);assert.match(html,/class="pattern-help-legend pattern-help-clause"/);for(const role of syntaxRoles.filter(r=>r!=='subject'&&r!=='predicate'))assert(html.includes('pattern-help-role"><span class="pattern-slot pattern-formula-'+role));
 for(const label of ['Thời gian','Người &amp; đại từ','Động từ','Danh từ &amp; địa điểm','Số từ','Lượng từ','Tính từ &amp; trạng thái','Từ ngữ pháp'])assert(html.includes(label),label);
}
// The formula and lexical examples must agree for fixed Hanzi slots that
// have a single lexical category. Generic/mixed syntactic slots stay separate.
for(const [i,gs] of groups.entries())for(const g of gs)for(const p of g.structures){
 const key=(i+1)+'/'+p.id;
 for(const [h,[variant,values]] of Object.entries(maps[key]||{})){
  let offset=0;
  for(const [j,value] of values.entries()){
   if(!value)continue;
   const begin=h.indexOf(value,offset);assert(begin>=0,key);offset=begin+value.length;
   let end=0;
   const cats=new Set(lexical[key][h].filter(t=>{const start=end;end+=t[0].length;return start>=begin&&end<=offset&&t[1]}).map(t=>t[1]));
   const slot=p.forms[variant][j];
   if(slot&&/^[\p{Script=Han}／()（）]+$/u.test(slot.text)&&cats.size===1)assert.equal(slot.category,[...cats][0],key+' '+h+' '+slot.text);
  }
 }
}
const bindHelp=vm.runInContext('bindPatternHelp',ctx);
let toggle,expanded,prevented=0;
const help={hidden:true},details={open:false,querySelector:()=>help,addEventListener:(type,fn)=>{assert.equal(type,'toggle');toggle=fn;}};
const button={closest:()=>details,setAttribute:(name,value)=>{assert.equal(name,'aria-expanded');expanded=value;}};
const event={preventDefault(){prevented++},stopPropagation(){prevented++}};
bindHelp(button);button.onclick(event);assert(details.open&&!help.hidden&&expanded==='true');
button.onclick(event);assert(details.open&&help.hidden&&expanded==='false');
button.onclick(event);details.open=false;toggle();assert(help.hidden&&expanded==='false');assert.equal(prevented,6);
console.log('Pattern lexical highlights: 317 examples; six independent syntactic roles, lexical categories, shared text, exact Hanzi and audio keys.');
