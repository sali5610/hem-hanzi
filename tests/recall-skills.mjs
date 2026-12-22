
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';

const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
const b=makeApp(undefined,'#review/due',null,{adaptive:true}),rr=b.run;
rr(`for(let n=1;n<=15;n++){
 lessonState.done[n]={0:true,1:true,2:true};
 navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]));
 for(const activity of ['radicals','characters','words'])for(const card of poolFor(activity,lessonContext(n))){
  if(!card.componentOnly||card.radical)book[cardId(card)]={...card,seen:3,tier:2,nextReviewAt:0};
 }
}`);
const entries=JSON.parse(rr("JSON.stringify(srsEligibleEntries().map(e=>({id:e.id,card:{...e.card,senseId:e.id},skills:e.skills,parts:e.card.radical||[...e.card.h].length!==1?null:characterPath([e.card]).tasks.find(t=>t.h===e.card.h&&playableAssemblyTask(t))?.parts})))"));
import assert from 'node:assert/strict';
assert(entries.length>=748);
const review=createSmartReview(recallEngine),counts={};
for(const e of entries)for(const skill of e.skills){
 const mode=skill==='face'&&[...e.card.h].length>1?'whole-word':skill==='meaning'?'glyph-to-meaning':skill==='assembly'?'structure':'meaning-to-glyph';
 const record={...e,tier:1,revision:'audit',dueAt:0,allowedModalities:[mode]};
 const records=[record];
 let turn=review.begin({sessionId:'test',records,now:1});
 const q=turn.items[0].question;
 assert(q,e.id+' '+skill);
 assert(recallEngine.validateFrozenQuestion(e.card,JSON.parse(JSON.stringify(q)),e.parts),e.id);
 assert(!recallEngine.validateFrozenQuestion(e.card,{...q,prompt:'tampered'},e.parts));
 const wrong=q.options.filter(o=>!q.answer.some(a=>clean(o.label)===clean(a)));
 assert(wrong.length>=3);
 const options=q.options.slice(),ids=q.answer.map(a=>options.splice(options.findIndex(o=>clean(o.label)===clean(a)),1)[0].id);
 function clean(x){return x.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ')}
 let miss=turn;
 for(const action of [{type:'show-options'},{type:'submit',ids:[wrong[0].id,...ids.slice(1)]},{type:'rate',remembered:true}])miss=review.advance(miss,q.questionId,action,2);
 assert.equal(review.finalize(miss,records,3).observations[0].outcome,'incorrect');
 for(const action of [{type:'show-options'},{type:'submit',ids},{type:'rate',remembered:true}])turn=review.advance(turn,q.questionId,action,2);
 const d=review.finalize(turn,records,3);
 assert.equal(d.pass.length,1,e.id+' '+skill);
 assert.equal(rr('recallFsrsSkill('+JSON.stringify(d.observations[0])+')'),skill);
 counts[skill]=(counts[skill]||0)+1;
}
console.log(entries.length,counts);
