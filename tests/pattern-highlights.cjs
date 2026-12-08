const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
const source=read('hsk-data.js'),navigation=read('navigation.js');
const first=source.indexOf('const lessonPatternGroups = '),last=source.indexOf('for (const lesson of hskLessons)',first);
const renderStart=navigation.indexOf('// Formula-first learning.'),renderEnd=navigation.indexOf('function renderLessonPage(',renderStart);
assert(first>=0&&last>first&&renderStart>=0&&renderEnd>renderStart);
const ctx=vm.createContext({escapeText:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))});
vm.runInContext(source.slice(first,last)+navigation.slice(renderStart,renderEnd),ctx);
const groups=vm.runInContext('lessonPatternGroups',ctx),alignments=vm.runInContext('lessonPatternHighlights',ctx),render=vm.runInContext('renderPatternExampleHanzi',ctx),formula=vm.runInContext('renderPatternFormula',ctx),renderLesson=vm.runInContext('renderLessonPatterns',ctx);
let count=0,fixed=0;
for(const [lesson,gs] of groups.entries())for(const g of gs)for(const p of g.structures){
 const key=(lesson+1)+'/'+p.id,map=alignments[key]||{};
 p.exampleHighlights=map;
 const rows=p.kind==='phrase'?p.phraseExamples:p.exampleIndices.map(i=>g.examples[i]);
 if(p.kind==='expression')assert.equal(Object.keys(map).length,0,key);
 else assert.equal(Object.keys(map).length,rows.length,key);
 for(const [h] of rows){
  const html=render(h,p);
  assert.equal(html.replace(/<[^>]+>/g,''),ctx.escapeText(h),key+' '+h+' text preservation');
  if(p.kind==='expression'){assert(!html.includes('pattern-example-slot'));fixed++;continue;}
  const [f,parts,searchStart=0]=map[h],slots=p.forms[f],actual=[...html.matchAll(/<span class="pattern-slot pattern-example-slot" data-category="([^"]+)" data-slot-index="(\d+)"([^>]*)>([^<]+)<\/span>/g)];
  assert.equal(parts.length,slots.length,key);
  assert.equal(actual.length,parts.filter(x=>x!==null).length,key);
  let offset=0;
  for(const [_,category,index,style,part] of actual){
   const i=Number(index),slot=slots[i],expected=parts[i],at=h.indexOf(expected,Math.max(offset,searchStart));
   assert(at>=offset,key);offset=at+expected.length;
   assert.equal(part,ctx.escapeText(expected));
   assert.equal(category,slot.category||'neutral');
   const formulaSlot=formula([slot]);
   const expectedColor=formulaSlot.match(/style="([^"]+)"/)?.[1];
   assert.equal(style.trim(),expectedColor?'style="'+expectedColor+'"':'',key);
  }
  count++;
 }
}
assert.equal(count,309);assert.equal(fixed,8);
const pattern=groups[8].find(g=>g.id==='text-3').structures[0];
const html=render('我白天在家读书。',pattern);
assert.deepEqual([...html.matchAll(/data-category="([^"]+)"[^>]*>([^<]+)<\/span>/g)].map(m=>[m[1],m[2]]),[['neutral','我'],['time','白天'],['grammar','在'],['noun','家'],['verb','读书']]);
assert(html.endsWith('。'));
const greeting=groups[12].find(g=>g.id==='text-2').structures[0];
assert(render('您好，您喝什么？',greeting).startsWith('您好，<span'));
assert.match(render('您好，您喝什么？',greeting),/data-slot-index="0"[^>]*>您<\/span>/);
const missing={...pattern,exampleHighlights:{}};
assert.equal(render('我白天在家读书。',missing),'我白天在家读书。');
const lessonHTML=renderLesson({patternGroups:groups[8]});
assert(lessonHTML.includes('data-pattern="我白天在家读书。">Nghe câu</button>'));
assert(lessonHTML.includes(html));
const css=read('town-theme.css');
assert.match(css,/#lessonpage \.sentence-pattern-group \.sentence-example \{[^}]*padding:12px;/);
assert(!css.includes('.pattern-card .sentence-example:last-child { padding-bottom:0; }'));
assert.match(css,/\.sentence-hanzi \.pattern-example-slot \{[^}]*font:inherit;/);
console.log('Pattern highlights: 309 aligned examples, 8 fixed-expression examples, exact text, formula categories and shared padding contract.');
