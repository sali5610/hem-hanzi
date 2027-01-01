import { recallBank, recallContextBank, recallEngine } from '../public/active-recall.js';
function regression(engine,rows){
 let n=0;const check=(condition,message)=>{if(!condition)throw Error(message);n++};
 const mk=(row,extra={})=>({senseId:row[0],h:row[1],p:row[2],m:row[3],radical:row[0].startsWith('radical-'),...extra});
 const fixed=()=>0.37;const args={sessionId:'due-A',questionId:'q-1',rng:fixed};
 const sample=rows[0],card=mk(sample),q=engine.makeQuestion(card,args);
 const start=engine.start(q);
 check(q&&q.options.length===9,'nine glyphs');check(!JSON.stringify(engine.view(q,start)).includes('休'),'prompt no answer');check(!('options' in engine.view(q,start)),'choices hidden');
 check(engine.transition(q,start,{type:'rate',remembered:true})===start,'no premature rating');
 check(engine.transition(q,start,{type:'submit',ids:[q.options[0].id]})===start,'no premature submit');
 const choices=engine.transition(q,start,{type:'show-options'});const good=q.options.find(o=>o.label==='休').id,bad=q.options.find(o=>o.label!=='休').id;
 check(!('answer' in engine.view(q,choices))&&!('cardId' in engine.view(q,choices)),'no solution metadata');
 for(const correct of [false,true])for(const remembered of [false,true]){
  const a=engine.transition(q,choices,{type:'submit',ids:[correct?good:bad]});
  check(engine.transition(q,a,{type:'submit',ids:[good]})===a,'first attempt immutable');
  const done=engine.transition(q,a,{type:'rate',remembered});const r=engine.result(q,done);
  check(r.points===(correct?2:0)+(remembered?1:0),'score matrix');check(r.qualified===(correct&&remembered),'pass matrix');
  check(r.objectiveUnaidedRecall===null,'no false unaided evidence');check(engine.transition(q,done,{type:'rate',remembered:!remembered})===done,'rating immutable');
 }
 const hinted=engine.transition(q,choices,{type:'hint'});
 const hintDone=engine.transition(q,engine.transition(q,hinted,{type:'submit',ids:[good]}),{type:'rate',remembered:true});
 check(engine.result(q,hintDone).points===3&&!engine.result(q,hintDone).qualified&&engine.result(q,hintDone).support==='hint','hint fence');
 const skipped=engine.transition(q,engine.transition(q,start,{type:'skip'}),{type:'rate',remembered:true});
 check(engine.result(q,skipped).outcome==='skipped'&&!engine.result(q,skipped).qualified,'skip fence');
 const repair=engine.makeQuestion(card,{...args,repairRequired:true});
 const rd=engine.transition(repair,engine.transition(repair,engine.transition(repair,engine.start(repair),{type:'show-options'}),{type:'submit',ids:[repair.options.find(o=>o.label==='休').id]}),{type:'rate',remembered:true});
 check(!engine.result(repair,rd).qualified,'unresolved repair fence');
 check(!engine.makeQuestion(mk(sample,{m:'một nghĩa khác'}),args),'sense mismatch fails closed');
 check(!engine.makeQuestion(mk(sample,{radical:true}),args),'unsupported radical fails closed');
 check(!engine.makeQuestion({h:'外',p:'wài',m:'ngoài'},args),'unreviewed fails closed');
 check(!engine.makeQuestion(card,{...args,modality:'structure'}),'structure requires real parts');
 check(!engine.makeQuestion(card,{...args,modality:'structure',parts:['亻','本']}),'incorrect parts fail closed');
 let count=0;
 for(const row of rows){
  const c=mk(row),parts=row[7]?.[0].split(' + ');
  for(const modality of engine.available(c,parts)){
   const quest=engine.makeQuestion(c,{...args,modality,parts});
   check(!!quest,'valid '+row[0]+':'+modality);count++;
   check(new Set(quest.options.map(o=>o.id)).size===quest.options.length,'unique ids');
   const first=engine.start(quest),shown=engine.transition(quest,first,{type:'show-options'});
   const used=new Set();
   const optionIds=quest.answer.map(a=>{const option=quest.options.find(o=>{const label=o.label.normalize('NFC').trim();return (quest.normalize==='pinyin'?label.toLowerCase().replace(/\s+/g,''):quest.normalize==='glyph'?label:label.toLocaleLowerCase('vi').replace(/\s+/g,' '))===a&&!used.has(o.id)});if(option)used.add(option.id);return option?.id});
   check(optionIds.every(Boolean),'answer available');
   const reveal=engine.transition(quest,shown,{type:'submit',ids:optionIds});
   check(reveal.outcome==='correct','correct option accepted');
   check(!('options' in engine.view(quest,first)),'no pre-choice options');
   if(row[0].startsWith('radical-')){check(!engine.makeQuestion(mk(row,{radical:false}),args),'radical identity fence');check(!quest.ordered,'radical is one complete glyph');}
   if(quest.ordered){
    check(engine.transition(quest,shown,{type:'submit',ids:[optionIds[0]]})===shown,'no partial compound');
    check(engine.view(quest,first).responseKind==='word','word task labelled before options');
    check(engine.transition(quest,shown,{type:'submit',ids:Array(optionIds.length).fill(optionIds[0])})===shown,'cannot reuse one tile');
    if(quest.answer.join('')!==[...quest.answer].reverse().join(''))check(engine.transition(quest,shown,{type:'submit',ids:[...optionIds].reverse()}).outcome==='incorrect','word order enforced');
    const wrong=quest.options.find(o=>!used.has(o.id));
    check(engine.transition(quest,shown,{type:'submit',ids:[wrong.id,...optionIds.slice(1)]}).outcome==='incorrect','wrong compound tile');
   }
  }
 }
 return {assertions:n,questions:count,bank:new Set(rows.map(r=>r[0])).size,exactEntries:rows.length};
}
console.log('Phase 4 isolated engine', regression(recallEngine,[...recallBank,...recallContextBank]));

function checkMeaningChoices(){
 const e=recallEngine;
 let total=0;
 for(const [senseId,h,p,m] of [...recallBank,...recallContextBank]){
  const card={senseId,h,p,m,radical:senseId.startsWith('radical-')};
  const q=e.makeDueQuestion(card,{modality:'glyph-to-meaning',sessionId:'meaning',questionId:senseId,rng:()=>0.32});
  if(!q||!e.validateFrozenQuestion(card,q))throw Error('invalid meaning '+senseId);
  const state=e.transition(q,e.start(q),{type:'show-options'});
  const options=e.view(q,state).options,labels=options.map(o=>o.label);
  if(new Set(labels).size!==labels.length||labels.some(x=>!x||x.length>22||/[;“”,。:\p{Script=Han}]/u.test(x)))throw Error('meaning labels '+senseId+' '+labels);
  const correct=options.filter(o=>e.transition(q,state,{type:'submit',ids:[o.id]}).outcome==='correct');
  if(correct.length!==1||senseId==='part-看'&&correct[0].label!=='nhìn')throw Error('grading '+senseId);
  const length=correct[0].label.length;
  const longestOther=Math.max(...options.filter(o=>o.id!==correct[0].id).map(o=>o.label.length));
  if(length>=10&&length>1.55*longestOther)throw Error('meaning length outlier '+senseId);
  total++;
 }
 return total;
}
console.log('Meaning choices',checkMeaningChoices());
