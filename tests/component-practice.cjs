const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp();
for(const lesson of run('hskLessons')){
 const questions=run('componentQuestions('+lesson.id+')');
 assert(questions.length>0);
 assert.equal(new Set(questions.map(q=>q.key)).size,questions.length);
 for(const q of questions)assert(q.parts.includes(q.part));
}
const result=run(`(()=>{
 const choices=[],next={},feedback={};
 const body={querySelectorAll:()=>choices,querySelector:s=>s==='[aria-live]'?feedback:next,
  set innerHTML(html){choices.splice(0,choices.length,...Array.from(html.matchAll(/data-part="([^"]+)"/g),m=>({dataset:{part:m[1]}})));}};
 const box={open:true,querySelector:()=>body},original=document.querySelector;
 document.querySelector=s=>s==='[data-component-practice]'?box:original(s);
 try{
  bindComponentPractice(1);box.ontoggle();
  const answer=componentQuestions(1)[0].part;
  choices.find(c=>c.dataset.part!==answer).onclick();
  const missed=(navigationData.componentPractice[1]||[]).length;
  choices.find(c=>c.dataset.part===answer).onclick();
  next.onclick();
  return [missed,navigationData.componentPractice[1][0],answer,choices.length];
 }finally{document.querySelector=original;}
})()`);
assert.equal(result[0],0);
assert.equal(result[1],result[2]);
assert.equal(result[3],3);

assert(run("hskLessons.flatMap(l=>componentQuestions(l.id)).some(q=>q.h==='本' && q.part==='一' && q.cue.includes('木'))"));

for(const lesson of run('hskLessons')){
 const missing=run(`(()=>{
  const lesson=${lesson.id};
  const targets=new Set(componentQuestions(lesson).map(q=>q.identity||q.part));
  const missing=[];
  for(const c of hskCards.filter(c=>practisedIn(c,[lesson])&&!c.radical)){
   for(const h of c.h)for(const [host,parts] of componentMapFor(h).branches){
    for(const {glyph,radical} of parts){
     const id=glyph==='阝'?glyph+(radical||host):glyph;
     if(glyph!=='phần nét khác'&&!targets.has(id))missing.push([host,id]);
    }
   }
  }
  return missing;
 })()`);
 assert.equal(missing.length,0,'Missing lesson '+lesson.id+' targets: '+JSON.stringify(missing));
}
