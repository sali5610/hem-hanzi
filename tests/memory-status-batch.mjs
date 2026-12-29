import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';
import {projectMeasuredSkills} from '../app/api/progress/v2/due-projection.mjs';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
const install=app=>{
 app.run(fs.readFileSync('public/context-data.js','utf8'));
 app.run('this').smartReviewRuntime={engine:recallEngine,review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol()};
};
const app=makeApp(undefined,'#review/due',null,{adaptive:true}),r=app.run;
install(app);
r(`var now=Date.now(),day=864e5;
 for(const c of hskCards.filter(c=>c.lesson<=12))book[cardId(c)]={...c,seen:3,tier:3,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-day};
 for(let n=1;n<=12;n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
 var readingEntry=srsEligibleEntries().find(e=>srsSupplementalQuestion(e.card,'reading')),contextEntry=srsEligibleEntries().find(e=>srsSupplementalQuestion(e.card,'context')&&e.id!==readingEntry.id);
`);
assert(r('!!readingEntry&&!!contextEntry'),'reviewed catalogue must provide both forms of evidence');
assert(r("srsMemoryStatus(readingEntry.item,readingEntry.card,now).status==='unassessed'"),'gold without evidence is not known');
r(`var original=readingEntry.item.nextReviewAt;
 srsRecordItem(readingEntry.item,'face',[now,'self',3,'self-report'],original);
 srsApplyRewardProjection(readingEntry.item,3,now,'face','self-report')`);
assert.equal(r('readingEntry.item.memoryInitialDue'),r('original'));
assert(r("srsCardStatus(readingEntry.item,readingEntry.card,now).rows.filter(x=>x.skill!=='face').every(x=>x.due===original)"));
assert(r("srsPrediction(readingEntry.item.memorySrs.face,now).due<=now+day"));
assert.equal(r("srsPrediction(readingEntry.item.memorySrs.face,now).verified"),false);
assert(r("srsMemoryStatus(readingEntry.item,readingEntry.card,now).status!=='secure'"));
r(`var readingQ=srsSupplementalQuestion(readingEntry.card,'reading'),readingTarget={id:readingEntry.id,skill:'reading',variant:0,question:readingQ,token:'independent-reading'},beforeCore=JSON.stringify(srsCardStatus(readingEntry.item,readingEntry.card,now));
 var wrong=readingQ.options.find(o=>o!==readingQ.answer);
 var invalid=srsSupplementalRecord({...readingTarget,question:{...readingQ,answer:'invalid'}},'invalid',now);
 var readingResult=srsSupplementalRecord(readingTarget,wrong,now)`);
assert.equal(r('invalid'),null);
assert.equal(r('readingResult.correct'),false);
assert.equal(r('JSON.stringify(srsCardStatus(readingEntry.item,readingEntry.card,now))'),r('beforeCore'));
assert.equal(r("srsMemoryStatus(readingEntry.item,readingEntry.card,now).status"),'relearn');
assert.equal(r('srsSupplementalRecord(readingTarget,readingQ.answer,now)'),null,'early duplicate must not score');
r(`var contextQ=srsSupplementalQuestion(contextEntry.card,'context'),contextTarget={id:contextEntry.id,skill:'context',variant:0,question:contextQ,token:'independent-context'};
 var contextResult=srsSupplementalRecord(contextTarget,contextQ.answer,now)`);
assert.equal(r('contextResult.correct'),true);
assert.equal(r("srsPrediction(contextEntry.item.memorySrs.context,now).verified"),true);
assert.equal(r('contextEntry.item.nextReviewAt'),r('original'),'supplemental never shifts historical core date');
assert(r("srsSupplementalQuestion(hskCards.find(c=>c.radical),'reading')===null"));
assert(r("srsSupplementalDue(now).length<=60"));
const save=JSON.parse(r('JSON.stringify(book)')),rid=r('readingEntry.id'),cid=r('contextEntry.id');
assert.doesNotThrow(()=>validateTransferData({'hanzi-garden-v1':{[rid]:save[rid],[cid]:save[cid]}}));
for(const id of [rid,cid]){
 const rows=projectMeasuredSkills([save[id]]);
 for(const row of rows)assert.equal(row.dueAt,r('srsFold(book['+JSON.stringify(id)+'].memorySrs['+JSON.stringify(row.skill)+'])[0]'));
}
const restored=makeApp(app.storage,'#review/due',null,{adaptive:true});
install(restored);
assert.equal(restored.run('JSON.stringify(book['+JSON.stringify(cid)+'].memorySrs.context)'),JSON.stringify(save[cid].memorySrs.context));
assert(r("startSupplementalReview()&&srsSupplementalDraft.targets.length<=6"));
assert.match(app.elements.get('#reviewdrawerpage').innerHTML,/Kiểm tra âm & ngữ cảnh/);
console.log('Independent core and supplementary memory: real catalogue, source, overdue gold, lapse, early/tampered grades, daily/turn cap, save portability, server parity, restore and rendering.');

// Every lesson sense must yield real, restorable answers, even when detail
// cards come from an older save with only an ID and glyph.
const audit=r(`hskCards.filter(c=>!c.support&&!c.legacyAlias).map(c=>{
 const id=cardId(c),item=book[id]={...c,seen:2,nextReviewAt:now-day};
 const rows=srsSupplementalRows(item,reviewCardFor(id),now);
 const panel=srsMemoryPanel({h:c.h,senseId:id},now);
 const ok=rows.length===2&&rows.every(row=>{
  const q=srsSupplementalQuestion(c,row.skill);
  if(!q||!row.canTest||!panel.includes(SRS_LABELS[row.skill])||panel.includes('Chưa có câu phù hợp'))return false;
  const t={id,skill:row.skill,variant:0,order:q.options.map((_,i)=>i).reverse(),questionKey:supplementalQuestionKey(q)};
  const restored=supplementalTarget({targets:[t],id:'audit'},0)?.question;
  const readings=c.p.normalize('NFC').split('/').map(x=>x.trim());
  if(row.skill==='reading'&&(q.options.length!==4||q.options.filter(x=>readings.includes(x)).length!==1))return false;
  return restored?.answer===(row.skill==='reading'?readings[0]:c.h)&&q.prompt&&
   (row.skill==='reading'||!q.prompt.includes(c.h))&&q.options.length>=2&&
   new Set(q.options).size===q.options.length&&q.options.includes(q.answer);
 });
 return {id,ok};
})`);
assert(audit.length>=347&&audit.some(x=>x.id==='你'));
assert.deepEqual(Array.from(audit.filter(x=>!x.ok),x=>x.id),[]);
assert(r("srsSupplementalQuestion({...cardFor('你'),m:'unknown sense'},'context')===null"));
assert(r("srsSupplementalQuestion({...cardFor('你'),m:'unknown sense'},'reading')===null"));
console.log(audit.length+' lesson entries with reading and context, compact panels and restored variants.');
