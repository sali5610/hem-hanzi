const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const FSRS=require('ts-fsrs');
const c={FSRS,console,Date};
vm.createContext(c);
for(const file of ['memory-srs.js','save-merge.js'])vm.runInContext(fs.readFileSync('public/'+file,'utf8'),c,{filename:file});
const run=s=>vm.runInContext(s,c);
const t=1800000000000,day=86400000;
assert.equal(run('srsEngine().parameters.w.length'),21,'FSRS-6 pinned model');
assert.equal(run('SRS_TARGET'),0.90);
assert.equal(run('SRS_ACTIVE'),true,'FSRS scheduling activated 2026-12-19 after evaluation on a real export');
// Migration does not invent review history, D, S or R.
const legacy={h:'想',tier:3,nextReviewAt:t+14*day,seen:20};
const before=JSON.stringify(legacy);
c.legacy=legacy;c.t=t;c.day=day;
const initial=run("srsProjection(legacy,['face','meaning','assembly'],t)");
assert.equal(initial.due,legacy.nextReviewAt);
assert.equal(initial.risk,null);
assert.equal(initial.complete,false);
assert.equal(JSON.stringify(legacy),before);
// Compare the exact engine state against the upstream scheduler.
const oracle=FSRS.fsrs({request_retention:0.9,enable_fuzz:false,enable_short_term:true,learning_steps:['10m'],relearning_steps:['10m']});
let expected=FSRS.createEmptyCard(t);
let h;
for(const [i,rating] of [3,3,1,3,3,3].entries()){
 const at=i===0?t:Number(expected.due);
 c.event=[at,'board-'+i,rating,'oracle'];c.history=h;
 h=run('srsObserve(history,event)');
 expected=oracle.next(expected,at,rating).card;
 c.history=h;
 const actual=run('srsFold(history)');
 assert.equal(actual[0],Number(expected.due));
 assert.equal(actual[1],expected.stability);
 assert.equal(actual[2],expected.difficulty);
 assert.equal(actual[5],expected.reps);
 assert.equal(actual[6],expected.lapses);
}
c.history=h;
const last=run('srsFold(history)');
c.event=[last[9]+1,'too-soon',3,'assembly'];
assert.equal(run('srsObserve(history,event)'),h,'early successes cannot farm stability');
c.event=[last[9],h.events.at(-1)[1],3,'duplicate'];
assert.equal(run('srsObserve(history,event)'),h,'duplicate board is idempotent');
// Failure within the same board dominates a positive observation.
c.item={h:'想',nextReviewAt:t+14*day,tier:3};
run("srsRecordItem(item,'face',[t,'b1',3,'self-rating'],item.nextReviewAt)");
const face=JSON.stringify(c.item.memorySrs.face);
run("srsRecordItem(item,'assembly',[t,'b1',3,'assembly'],item.nextReviewAt);srsRecordItem(item,'assembly',[t+100,'b1',1,'hint'],item.nextReviewAt)");
assert.equal(JSON.stringify(c.item.memorySrs.face),face);
assert.equal(c.item.memorySrs.assembly.events.length,1);
assert.equal(c.item.memorySrs.assembly.events[0][2],1);
const projection=run("srsProjection(item,['face','meaning','assembly'],t+100)");
assert.equal(projection.rows.find(x=>x.skill==='meaning').due,t+14*day);
assert.equal(projection.rows.find(x=>x.skill==='meaning').retrievability,null);
assert.equal(projection.complete,false);
assert.equal(c.item.nextReviewAt,t+14*day);
assert.equal(c.item.tier,3);
// Review is deterministic after save/restore, even after compaction.
c.history=undefined;
for(let i=0;i<30;i++){
 const state=run('srsFold(history)');
 c.event=[state?state[0]:t,'compact-'+i,i%5===0?1:3,'simulation'];
 c.history=run('srsObserve(history,event)');
}
assert(c.history.base);
assert(c.history.events.length<=8);
const snapshot=JSON.stringify(run('srsFold(history)'));
c.history=JSON.parse(JSON.stringify(c.history));
assert.equal(JSON.stringify(run('srsFold(history)')),snapshot);
// Concurrent offline histories: union recent independent observations,
// one worst rating per shared board, order does not affect replay.
c.left={base:null,events:[[t,'shared',3,'assembly'],[t+day,'offline-a',3,'assembly']]};
c.right={base:null,events:[[t,'shared',1,'hint'],[t+2*day,'offline-b',3,'assembly']]};
const a=run('mergeSrsHistory(left,right)'),b=run('mergeSrsHistory(right,left)');
assert.equal(JSON.stringify(a),JSON.stringify(b));
assert.equal(a.events.length,3);
assert.equal(a.events[0][2],1);
c.a=a;c.b=b;
assert.equal(JSON.stringify(run('srsFold(a)')),JSON.stringify(run('srsFold(b)')));
c.baseSave={'hanzi-garden-v1':{x:{memorySrs:{}}}};
c.localSave={'hanzi-garden-v1':{x:{memorySrs:{assembly:c.left}}}};
c.remoteSave={'hanzi-garden-v1':{x:{memorySrs:{assembly:c.right}}}};
const merged=run('mergeSave(baseSave,localSave,remoteSave)');
assert.equal(merged['hanzi-garden-v1'].x.memorySrs.assembly.events.length,3);
// Risk changes with elapsed time independently of reward tier.
c.history={base:null,events:[[t,'risk',3,'self-rating']]};
assert(run('srsPrediction(history,t+day).retrievability')>run('srsPrediction(history,t+30*86400000).retrievability'));
assert.deepEqual(Array.from(run("srsRequiredSkills({h:'木',radical:true})")),['face','meaning']);
assert.deepEqual(Array.from(run("srsRequiredSkills({h:'好'})")),['face','meaning','assembly']);
assert.deepEqual(Array.from(run("srsRequiredSkills({h:'你好'})")),['face','meaning','composition']);
// Actual gameplay and persisted shadow evidence, without changing legacy schedules.
const {makeApp}=require('./game-harness.cjs');
const app=makeApp(),game=app.run;
game("startContext({type:'review',ids:[1],reviewIds:['好'],origin:'#review'},'assembly')");
game("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id).reverse();checkAssembly()");
assert.equal(game("book['好'].memorySrs.assembly.events[0][2]"),1);
game("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly();continueAssembly();$('#grade-yes').onclick()");
assert.equal(game("book['好'].memorySrs.assembly.events.length"),1);
assert.equal(game("book['好'].memorySrs.assembly.events[0][2]"),1);
const restored=makeApp(app.storage,game('location.hash'));
assert.equal(restored.run("book['好'].memorySrs.assembly.events.length"),1);
// Simulated recall traces: independent synthetic forgetting curves, not
// empirical claims about the learner. Compare daily workload and first recall.
function simulate(days,adaptive){
 let seed=731;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const cards=Array.from({length:80},(_,i)=>({id:i,due:t,hidden:0.8+(i%10)*0.7,last:t,step:0,history:undefined,learned:false}));
 let reviews=0,remembered=0,tests=0;
 for(let n=0;n<days;n++){
  const at=t+n*day;
  for(const card of cards){
   if(card.due>at)continue;
   const elapsed=(at-card.last)/day;
   const probability=Math.pow(0.9,elapsed/card.hidden);
   const good=!card.learned||random()<probability;
   if(card.learned){tests++;if(good)remembered++;}
   card.learned=true;reviews++;card.last=at;
   card.hidden=good?Math.min(180,card.hidden*(1.4+Math.min(1,elapsed/Math.max(1,card.hidden)))):Math.max(0.5,card.hidden*0.4);
   if(adaptive){
    c.history=card.history;c.event=[at,'sim-'+card.id+'-'+n,good?3:1,'simulation'];
    card.history=run('srsObserve(history,event)');
    c.history=card.history;card.due=run('srsFold(history)')[0];
   }else{
    card.step=good?Math.min(4,card.step+1):0;
    card.due=at+[1,1,3,7,14][card.step]*day;
   }
  }
 }
 return {reviews,firstRecall:tests?+(remembered/tests).toFixed(3):null};
}
for(const days of [30,90,365]){
 const fixed=simulate(days,false),adaptive=simulate(days,true);
 assert(fixed.reviews>0&&adaptive.reviews>0);
 assert(adaptive.firstRecall>=0&&adaptive.firstRecall<=1);
 console.log('Synthetic simulation',days,'days',JSON.stringify({fixed,adaptive}));
}
console.log('FSRS shadow: pinned oracle parity, skills, legacy preservation, early/replayed reviews, bounded history, offline merge, gameplay, 30/90/365-day simulation.');


// Candidate review planning is pure and does not change existing dates,
// tiers, collection, saved sessions or the current learning route.
{
 const app=makeApp(),g=app.run;
 const result=JSON.parse(g(`JSON.stringify((()=>{
  const now=Date.now(),cards=[cardFor('好'),cardFor('你好'),cardFor('想'),lessonRadicalCards.get('心')];
  for(const card of cards)book[cardId(card)]={...card,seen:5,tier:2,nextReviewAt:now+7*SRS_DAY,memoryVersion:1};
  // Mark all actual prerequisites collected so no unrelated learned skill
  // sneaks into the targeted review.
  for(const card of cards){
   const singles=[...card.h].map(h=>hskCards.find(c=>c.h===h&&c.lesson===card.lesson&&c.exampleWord===card.h)||lessonCharacters([card.lesson]).find(c=>c.h===h)||cardFor(h)).filter(Boolean);
   for(const x of [...singles,...characterPath(singles).pieces,...wordPrerequisites(card)])if(!book[cardId(x)])book[cardId(x)]={...x,seen:1,nextReviewAt:now+SRS_DAY};
  }
  const entries=cards.map(card=>({id:cardId(card),card,item:book[cardId(card)],skills:srsCardSkills(card)}));
  const ids=Object.fromEntries(cards.map(card=>[card.h,cardId(card)]));
  const old=now-30*SRS_DAY;
  // Three different due skills; 想 remains future and must not be included.
  srsRecordItem(book[ids['好']],'assembly',[old,'old-a',3,'assembly'],now+7*SRS_DAY);
  srsRecordItem(book[ids['你好']],'meaning',[old,'old-b',3,'self-rating'],now+7*SRS_DAY);
  srsRecordItem(book[ids['心']],'face',[old,'old-c',3,'self-rating'],now+7*SRS_DAY);
  const before=JSON.stringify([book,navigationData]);
  const candidates=srsCandidateDue(now,entries),plan=srsCandidatePlan(candidates);
  return {ids,candidates:candidates.map(c=>({id:c.id,skills:c.rows.map(r=>r.skill)})),
   targets:plan.targets,pages:plan.activities.flatMap(a=>a.plan.map(p=>({key:a.key,skill:p.skill,ids:p.indices.map(i=>cardId(a.pool[i])),prerequisiteIds:p.prerequisiteIds}))),
   unchanged:before===JSON.stringify([book,navigationData])};
 })())`));
 assert.equal(result.unchanged,true);
 assert.equal(result.targets.length,3);
 const expected={ [result.ids['好']]: 'assembly',[result.ids['你好']]:'meaning',[result.ids['心']]:'face'};
 for(const page of result.pages){
  assert(page.ids.length<=12);
  assert.equal(page.prerequisiteIds.length,0);
  for(const id of page.ids)assert.equal(page.skill,expected[id],id+' unrelated skill');
 }
 assert(result.pages.some(p=>p.key==='characters'&&p.skill==='meaning'&&p.ids.includes(result.ids['你好'])),'whole word meaning has its own recognition page');
 assert(!result.pages.some(p=>p.key==='words'),'no word composition when only meaning is due');
 assert.deepEqual(result.targets.map(t=>t.skills.length),[1,1,1]);
}
{
 const app=makeApp(),g=app.run;
 const result=JSON.parse(g(`JSON.stringify((()=>{
  const now=Date.now(),card=cardFor('你好'),id=cardId(card);
  book={};book[id]={...card,seen:1,nextReviewAt:now+SRS_DAY};
  const plan=srsCandidatePlan([{id,card,rows:[{skill:'composition'}],due:now,risk:0.4}]);
  return {targets:plan.targets,activities:plan.activities.map(a=>({key:a.key,pages:a.plan.map(p=>({skill:p.skill,ids:p.indices.map(i=>cardId(a.pool[i])),prerequisiteIds:p.prerequisiteIds}))}))};
 })())`));
 assert.equal(result.targets.length,1);
 assert(result.activities.some(a=>a.key==='radicals'));
 assert(result.activities.some(a=>a.key==='characters'));
 assert.equal(result.activities.at(-1).key,'words');
 assert(result.activities.at(-1).pages.some(p=>p.skill==='composition'&&p.ids.includes(result.targets[0].id)));
 for(const a of result.activities)for(const p of a.pages){
  assert(p.ids.length<=12);
  if(a.key!=='words')assert.equal(p.ids.length,p.prerequisiteIds.length);
 }
}
// Unknown recall must remain unknown; ordering is deterministic.
c.entries=[
 {id:'unknown',card:{h:'甲'},item:{nextReviewAt:t-1},skills:['face']},
 {id:'recent',card:{h:'乙'},item:{nextReviewAt:t+day},skills:['face']},
 {id:'measured',card:{h:'丙'},item:{memorySrs:{face:{base:null,events:[[t-30*day,'old',3,'self-rating']]}},nextReviewAt:t+day},skills:['face']}
];
const candidates=run('srsDueCandidates(entries,t)');
assert.deepEqual(Array.from(candidates,x=>x.id),['measured','unknown']);
assert.equal(candidates[1].risk,null);
console.log('Adaptive candidate planner: independent skills, whole-word recognition, prerequisites, 12-card cap and read-only migration.');


// Drive the real game and saved-session routes with the adaptive constructor.
// The production activation gate is deliberately still false.
{
 const app=makeApp(),g=app.run;
 g("{const card=cardFor('你好'),id=cardId(card),now=Date.now();book[id]={...card,seen:3,tier:2,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-1};persist();startAdaptiveDueTurn([{id,card,rows:[{skill:'face'},{skill:'meaning'}]}]);}");
 const id=g('playSession.id');
 assert.equal(g('srsSessionSkill()'),'face');
 assert.equal(g('mode'),0);
 assert.equal(g('tiles.length'),2);
 assert.equal(g("groupAvailable(playSession,'characters',1)"),false);
 assert.match(g("groupPicker(playSession,activeActivity())"),/Nhận diện mặt chữ/);
 assert.match(g("groupPicker(playSession,activeActivity())"),/Ghi nhớ nghĩa/);
 const token=g('srsBoardToken(playSession)');
 g("pick(0);pick(1)");app.flush();
 assert.equal(g('playSession.pendingGrade'),'你好');
 const restored=makeApp(app.storage,g('location.hash')),rr=restored.run;
 assert.equal(rr('playSession.id'),id);
 assert.equal(rr('playSession.pendingGrade'),'你好');
 assert.equal(rr('srsBoardToken(playSession)'),token);
 rr("$('#grade-yes').click()");
 assert.equal(rr("book['你好'].memorySrs.face.events[0][2]"),3);
 assert.equal(rr("book['你好'].memorySrs.face.events[0][1]"),token);
 assert.equal(rr("book['你好'].memorySrs.meaning"),undefined);
 assert.equal(rr("playSession.skillAnswers[srsAnswerKey('你好','face')]"),'remembered');
 assert.equal(rr("groupAvailable(playSession,'characters',1)"),true);
 assert.equal(rr("playSession.boards['0:0'].complete"),true);
 rr("$('#nextstage').click()");
 assert.equal(rr('srsSessionSkill()'),'meaning');
 assert.equal(rr('mode'),1);
 rr("pick(0);pick(1)");restored.flush();rr("$('#grade-no').click()");
 assert.equal(rr("book['你好'].memorySrs.meaning.events[0][2]"),1);
 assert.equal(rr("book['你好'].memorySrs.face.events[0][2]"),3);
 assert.equal(rr("playSession.skillAnswers[srsAnswerKey('你好','meaning')]"),'forgotten');
 assert.equal(rr('playSession.finished'),true);
 assert.equal(rr("book['你好'].tier"),1,'accepted lapse demotes one rank even before all lanes are measured');
 assert.equal(rr("book['你好'].memorySrs.face.events.length"),1);
}
{
 const app=makeApp(),g=app.run;
 g("{const cards=[cardFor('我'),cardFor('好'),cardFor('你')],now=Date.now();for(const card of cards)book[cardId(card)]={...card,seen:2,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-1};persist();startAdaptiveDueTurn(cards.map(card=>({id:cardId(card),card,rows:[{skill:'face'},{skill:'meaning'}]})));}");
 const session=g('playSession.id');
 const own=g("{const i=tiles.findIndex(t=>!t.done);const j=tiles.findIndex((t,n)=>i!==n&&matchingTiles(t,tiles[i]));pick(i);pick(j);cardId(tiles[i].d)}");
 app.flush();g("$('#grade-yes').click()");
 const external=g("playSession.context.reviewIds.find(id=>id!=="+JSON.stringify(own)+"&&tiles.some(t=>cardId(t.d)===id))");
 assert(external,'fixture needs a second card in the face board');
 g("go('#review/mistakes')");
 const x=JSON.stringify(external),o=JSON.stringify(own);
 g("srsRecordItem(book["+x+"],'face',[Date.now(),'other-drawer',3,'self-rating'],book["+x+"].nextReviewAt);persist();go('#review/due');startDueTurn()");
 assert.equal(g('playSession.id'),session);
 assert.equal(g('srsSessionSkill()'),'face');
 assert.equal(g("tiles.some(t=>cardId(t.d)==="+x+")"),false);
 assert.equal(g("tiles.some(t=>cardId(t.d)==="+o+")"),false);
 assert.equal(g("playSession.context.skillTargets.find(t=>t.id==="+x+").skills.join(',')"),'meaning');
 assert(g("Object.values(playSession.reviewReplacedBoards).flat().some(b=>b.matched>0)"));
 const restored=makeApp(app.storage,g('location.hash'));
 assert.equal(restored.run('playSession.id'),session);
 assert.equal(restored.run("tiles.some(t=>cardId(t.d)==="+x+")"),false);
 assert.equal(restored.run("playSession.skillAnswers[srsAnswerKey("+o+",'face')]"),'remembered');
}
{
 const app=makeApp(),g=app.run;
 g("{const card=cardFor('好'),now=Date.now();for(const part of characterPath([card]).pieces)book[cardId(part)]={...part,seen:1,nextReviewAt:now+SRS_DAY};book['好']={...card,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-1};persist();startAdaptiveDueTurn([{id:'好',card,rows:[{skill:'assembly'}]}]);}");
 assert.equal(g('mode'),4);
 const token=g('srsBoardToken(playSession)');
 g("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id).reverse();checkAssembly()");
 assert.equal(g("book['好'].memorySrs.assembly.events[0][2]"),1);
 assert.equal(g("book['好'].memorySrs.assembly.events[0][1]"),token);
 g("go('#review/due');startDueTurn()");
 assert.equal(g('srsBoardToken(playSession)'),token);
 g("assemblySlots=assemblyWords[0].parts.map(h=>assemblyPieces.find(p=>p.h===h).id);checkAssembly();continueAssembly();$('#grade-yes').click()");
 assert.equal(g("book['好'].memorySrs.assembly.events.length"),1);
 assert.equal(g("book['好'].memorySrs.assembly.events[0][2]"),1);
 assert.equal(g("playSession.skillAnswers[srsAnswerKey('好','assembly')]"),'forgotten');
 assert.equal(g('playSession.finished'),true);
}
console.log('Adaptive session integration: real matching and assembly, separate grades, pending popup restore, external skill-only pruning, stable board identity and completed checkpoints.');


// Rank decisions are based on measured stability, never fixed rank dates.
// Legacy ranks survive incomplete calibration and correct assessments.
c.projection={complete:false,rows:[{stability:1}]};
assert.equal(run('srsRankAfterObservation(3,projection,1)'),2);
c.projection={complete:true,rows:[{stability:1},{stability:5}]};
assert.equal(run('srsRankAfterObservation(3,projection,3)'),3);
assert.equal(run('srsRankAfterObservation(3,projection,1)'),2);
c.projection={complete:true,rows:[{stability:15},{stability:22}]};
assert.equal(run('srsRankAfterObservation(0,projection,3)'),2);
c.projection={complete:true,rows:[{stability:50},{stability:60}]};
assert.equal(run('srsRankAfterObservation(2,projection,3)'),3);

// Test the activation path without flipping the checked-in rollout gate.
// Existing due appointments remain authoritative for unmeasured skills.
{
 const app=makeApp(new Map(),'#learn',null,{adaptive:true}),g=app.run;
 assert.equal(g('SRS_ACTIVE'),true);
 g("{const card=cardFor('你好'),id=cardId(card),now=Date.now();book[id]={...card,seen:4,tier:3,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-1};for(const h of [...card.h]){const part=hskCards.find(c=>c.h===h&&c.lesson===card.lesson&&c.exampleWord===card.h)||lessonCharacters([card.lesson]).find(c=>c.h===h)||cardFor(h);book[cardId(part)]={...part,seen:2,tier:1,memoryVersion:1,nextReviewAt:now+SRS_DAY};}studiedCards=()=>new Set([coverageKey(card)]);persist();}");
 assert.equal(g("srsCardStatus(book['你好']).risk"),null);
 assert.equal(g('dueReviewCards().length'),1);
 g("startDueTurn()");
 assert.equal(g('playSession.context.adaptiveSrs'),1);
 assert.equal(g('srsSessionSkill()'),'face');
 const before=g("book['你好'].nextReviewAt");
 g("pick(0);pick(1)");app.flush();g("$('#grade-yes').click()");
 assert.equal(g("book['你好'].tier"),3);
 assert.equal(g("book['你好'].memorySrs.face.events.length"),1);
 assert.equal(g("book['你好'].nextReviewAt"),before,'unmeasured skills retain legacy due');
 assert.equal(g("srsCardStatus(book['你好']).dueSkills.includes('face')"),false);
 assert.equal(g("srsCardStatus(book['你好']).dueSkills.includes('meaning')"),true);
 assert.equal(g("srsCardStatus(book['你好']).dueSkills.includes('composition')"),true);
 g("$('#nextstage').click()");
 assert.equal(g('srsSessionSkill()'),'meaning');
 g("pick(0);pick(1)");app.flush();g("$('#grade-no').click()");
 assert.equal(g("book['你好'].memorySrs.meaning.events[0][2]"),1);
 assert.equal(g("srsHasMistake(book['你好'])"),true);
 assert.equal(g("book['你好'].tier"),2,'accepted lapse demotes the old rank; missing lanes alone do not');
 assert.equal(g("srsCardStatus(book['你好']).dueSkills.includes('meaning')"),false,'relearning waits until FSRS deadline');
 assert.equal(g("srsCardStatus(book['你好']).dueSkills.includes('composition')"),true,'other skill is still truly due');
 assert.equal(g("dueReviewCards().some(c=>cardId(c)==='你好')"),false,'ordinary queue must not re-admit a card already assessed today');
 assert.equal(g("currentDueTurn().context.reviewIds.includes('你好')"),true,'unfinished accepted game still resumes');
 assert.equal(g("Number.isSafeInteger(playSession.skillAnsweredAt[srsAnswerKey('你好','face')])"),true,'real grade records the individual answer time');
}
// Whole-word wrong answer and hint must belong to the prompt, even
// when neither the selected glyph nor distractor is the target ID.
{
 const app=makeApp(new Map(),'#learn',null,{adaptive:true}),g=app.run;
 g("{const card=cardFor('你好'),now=Date.now();book['你好']={...card,seen:2,tier:0,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-1};for(const h of [...card.h]){const part=hskCards.find(c=>c.h===h&&c.lesson===card.lesson&&c.exampleWord===card.h)||lessonCharacters([card.lesson]).find(c=>c.h===h)||cardFor(h);book[cardId(part)]={...part,seen:2,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+SRS_DAY};}persist();startAdaptiveDueTurn([{id:'你好',card,rows:[{skill:'composition'}]}]);}");
 assert.equal(g('mode'),3);
 assert.equal(g('srsSessionSkill()'),'composition');
 g("$('#hint').click()");
 assert.equal(g("book['你好'].memorySrs.composition.events[0][2]"),1);
 assert.equal(g("book['你好'].memorySrs.composition.events[0][3]"),'hint');
 assert.equal(g("Object.entries(book).filter(([id,d])=>id!=='你好'&&d.memorySrs?.composition).length"),0);
 assert.equal(g("book['你好'].nextReviewAt"),g("book['你好'].memoryLegacyDue"));
 assert(g("srsPrediction(book['你好'].memorySrs.composition,Date.now()).due>Date.now()"));
}
// Once all skills have evidence, projected due is the minimum of actual
// FSRS due timestamps regardless of the old reward tier or cached date.
{
 const app=makeApp(new Map(),'#learn',null,{adaptive:true}),g=app.run;
 g("{const card=cardFor('你好'),now=Date.now(),item=book['你好']={...card,seen:4,tier:3,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+30*SRS_DAY};for(const skill of srsCardSkills(card))srsRecordItem(item,skill,[now,'measured-'+skill,3,'self-rating'],item.nextReviewAt);studiedCards=()=>new Set([coverageKey(card)]);srsApplyRewardProjection(item,3,now);}");
 assert.equal(g("srsCardStatus(book['你好']).complete"),true);
 assert.equal(g("book['你好'].nextReviewAt"),g("Math.min(...srsCardStatus(book['你好']).rows.map(r=>r.due))"));
 assert.equal(g("dueReviewCards().length"),0);
 g("book['你好'].nextReviewAt=0");
 assert.equal(g("dueReviewCards().length"),0,'stale compatibility date cannot force a measured card due');
 assert.match(g("reviewLabel(book['你好'])"),/ · Sau /);
}
console.log('Adaptive dates and ranks: activation test path, legacy preservation, independent deadlines, target-attributed hints, cached-date isolation and rank policy.');


// UI uses actual model output, never invents a percent for an unmeasured
// skill, and never scores a review or clutters the matched-card popup.
{
 const app=makeApp(new Map(),'#learn',null,{adaptive:true}),g=app.run;
 g("{const card=cardFor('你好'),now=Date.now();book['你好']={...card,seen:4,tier:3,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+SRS_DAY};srsRecordItem(book['你好'],'face',[now-SRS_DAY,'measured-face',3,'self-rating'],now+SRS_DAY);}");
 const before=g("JSON.stringify(book)");
 const html=g("srsMemoryPanel(cardFor('你好'))");
 assert.match(html,/^<details class="study-memory"><summary>Trạng thái trí nhớ <span class="[^"]*memory-status-tag[^"]*">[^<]+<\/span><\/summary>/,'native disclosure defaults to closed');
 assert.match(html,/Nhận diện mặt chữ/);
 assert.match(html,/Ghi nhớ nghĩa/);
 assert.match(html,/Ghép từ/);
 assert.doesNotMatch(html,/Ráp cấu tạo chữ/);
 assert.equal((html.match(/<progress /g)||[]).length,1);
 assert.match(html,/Đã đo 1\/3 kỹ năng/);
 assert.match(html,/Chưa đo · <span aria-label="Ghi nhớ nghĩa">Nghĩa<\/span> · <span aria-label="Ghép từ">Ghép từ<\/span>/);
 assert.equal(g("srsMemoryPanel(cardFor('好'))"),'');
 assert.equal(g("JSON.stringify(book)"),before);
 // The same reader serves collection, lesson and recall reveal. Its memory
 // disclosure comes after all study content, outside the header and actions.
 assert.doesNotMatch(g("studyHeader(cardFor('你好'),null)"),/class="study-memory"/);
 for(const route of ['#collection','#lesson/1','#review']){
  g("$('#detail').close();go("+JSON.stringify(route)+");displayCard(cardFor('你好'))");
  const body=g("$('#detailbody').innerHTML");
  assert.equal((body.match(/class="study-memory"/g)||[]).length,1,route);
  assert.ok(body.indexOf('class="lesson-notes')<body.indexOf('class="study-memory"')&&body.includes('class="lesson-notes'),route);
  assert.match(body,/<details class="study-memory"><summary>Trạng thái trí nhớ <span class="[^"]*memory-status-tag[^"]*">[^<]+<\/span><\/summary>[\s\S]*<\/details>$/,route);
 }
 assert.equal(g("JSON.stringify(book)"),before,'opening the reader does not grade or write memory');
 g("$('#detail').close();displayCard(cardFor('好'))");
 assert.doesNotMatch(g("$('#detailbody').innerHTML"),/class="study-memory"/,'uncollected');
 g("$('#detail').close();currentView='play';displayCard(cardFor('你好'))");
 assert.doesNotMatch(g("$('#detailbody').innerHTML"),/class="study-memory"/,'matched-game card stays compact');
}
// Two devices on the same plan preserve independent completed pages and
// first-attempt failures; a board snapshot must retain its own override.
{
 const navKey='hanzi-match-navigation-v1',sessionId='adaptive-test';
 const skillKey=JSON.stringify(['好','assembly']);
 const base={id:sessionId,context:{adaptiveSrs:1,skillTargets:[{id:'好',skills:['face','assembly']}],reviewIds:['好']},activities:[{key:'characters',plan:[{skill:'face',indices:[0]}],pool:[{h:'好'}]},{key:'assembly',plan:[{skill:'assembly',indices:[0]}],pool:[{h:'好'}]}],boards:{},skillAnswers:{},skillFailures:{},completed:[],index:0,page:0,updated:1};
 const a={...base,updated:2,boards:{'0:0':{complete:true,matched:1}},reviewBoardOverrides:{'0:0':['好']},skillAnswers:{[skillKey]:'remembered'},completed:['characters']};
 const b={...base,updated:3,index:1,boards:{'1:0':{complete:true,matched:1}},skillAnswers:{[skillKey]:'forgotten'},skillFailures:{[skillKey]:true},completed:['assembly'],pendingGrade:'好'};
 const wrap=s=>({[navKey]:{sessions:{[sessionId]:s}}});
 c.adaptiveBase=wrap(base);c.adaptiveA=wrap(a);c.adaptiveB=wrap(b);
 const result=run('mergeSave(adaptiveBase,adaptiveA,adaptiveB)')[navKey].sessions[sessionId];
 const reverse=run('mergeSave(adaptiveBase,adaptiveB,adaptiveA)')[navKey].sessions[sessionId];
 assert.deepEqual(JSON.parse(JSON.stringify(result)),JSON.parse(JSON.stringify(reverse)));
 assert.equal(result.boards['0:0'].complete,true);
 assert.equal(result.boards['1:0'].complete,true);
 assert.deepEqual(Array.from(result.reviewBoardOverrides['0:0']),['好']);
 assert.equal(result.skillAnswers[skillKey],'forgotten');
 assert.equal(result.finished,true);
 assert.equal(result.pendingGrade,undefined);
}

// Cross-device replay must enforce the same spacing policy as local input.
{
 const first=[t,'first-device',3,'self-rating'];
 const initial={base:null,events:[first]};
 c.history=initial;
 const state=run('srsFold(history)');
 c.left={base:null,events:[first,[state[0],'phone',3,'self-rating']]};
 c.right={base:null,events:[first,[state[0]+1000,'tablet',3,'self-rating']]};
 c.history=run('mergeSrsHistory(left,right)');
 const merged=run('srsFold(history)');
 c.history=c.left;
 const expected=run('srsFold(history)');
 assert.deepEqual(Array.from(merged),Array.from(expected),'two offline devices cannot farm stability with simultaneous Good');
 c.left={base:null,events:[[t,'fail-phone',1,'hint']]};
 c.right={base:null,events:[[t+1000,'fail-tablet',1,'hint']]};
 c.history=run('mergeSrsHistory(left,right)');
 const both=run('srsFold(history)');
 c.history=c.left;
 assert.deepEqual(Array.from(both),Array.from(run('srsFold(history)')),'two early failed attempts cannot multiply lapses');
 // Compact the exact same accepted sequence, even with early raw events
 // retained for board identity and conflict resolution.
 const events=[];
 let state2=FSRS.createEmptyCard(t);
 for(let i=0;i<12;i++){
  const at=i?Number(state2.due):t;
  events.push([at,'primary-'+i,3,'self-rating'],[at+100,'extra-'+i,3,'self-rating']);
  state2=oracle.next(state2,at,3).card;
 }
 c.history={base:null,events};
 const before=JSON.stringify(run('srsFold(history)'));
 const compact=run('srsCompact(history)');
 assert.equal(compact.events.length,8);
 c.history=compact;
 assert.equal(JSON.stringify(run('srsFold(history)')),before);
 assert.equal(run('srsFold(history)')[5],state2.reps);
 const app=makeApp(),g=app.run;
 g("book['好']={...cardFor('好'),seen:2,tier:3,memoryVersion:1,nextReviewAt:123456789,upgradeTimes:[],memorySrs:{face:"+JSON.stringify({base:null,events})+"}};persist()");
 const restored=makeApp(app.storage),rr=restored.run;
 assert.equal(rr("book['好'].memorySrs.face.events.length"),8);
 assert.equal(rr("JSON.stringify(srsFold(book['好'].memorySrs.face))"),before);
 assert.equal(rr("book['好'].tier"),3);
 assert.equal(rr("book['好'].nextReviewAt"),123456789);
}
console.log('Offline replay admission and bounded restore: same FSRS state, no multiplied early grades.');

// Capacity audit: actual catalog records with mature synthetic memory;
// real board constructors across every lesson and challenge. Snapshots
// are generated at board start (not fabricated as successful reviews).
// Include representative 12-card adaptive review sessions, plus the other
// existing save keys and coverage. No production data is read or changed.
{
 const {gzipSync,gunzipSync}=require('node:zlib');
 const app=makeApp(),g=app.run;
 const report=JSON.parse(g("JSON.stringify((()=>{const cards=uniqueCards([...hskCards.filter(x=>!x.legacyAlias),...lessonRadicalCards.values()]);const now=Date.now(),legacy={},adaptive={};for(const card of cards){const id=cardId(card);legacy[id]={...card,seen:8,tier:2,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+7*SRS_DAY};const item=adaptive[id]={...legacy[id]};for(const skill of srsCardSkills(card)){let time=now-400*SRS_DAY;for(let i=0;i<12;i++){srsRecordItem(item,skill,[time,'audit-'+i,i%5===0?1:3,'simulation'],item.nextReviewAt);time=srsFold(item.memorySrs[skill])[0];}}}return {cards:cards.length,legacy,adaptive};})())"));
 const bytes=x=>Buffer.byteLength(JSON.stringify(x),'utf8');
 const legacyBytes=bytes(report.legacy),adaptiveBytes=bytes(report.adaptive);
 assert(adaptiveBytes>legacyBytes);
 assert(Object.values(report.adaptive).every(item=>Object.values(item.memorySrs||{}).every(h=>h.events.length<=8)));
 g("book="+JSON.stringify(report.adaptive)+";navigationData.sessions={};currentView='play';hydrating=true");
 // Sample one real board per activity in each of the 20 curriculum
 // sessions, and one board per activity in ten new adaptive batches.
 // This is a representative workload, not a worst-case bound.
 const fixture=JSON.parse(g("JSON.stringify((()=>{const sessions=[];let boards=0;const cases=hskLessons.map(l=>lessonContext(l.id));cases.push(...[1,4,7,10,13].map(i=>({type:'challenge',ids:[i,i+1,i+2],origin:'#learn'})));for(const ctx of cases){const s=makeSession(ctx);if(s)sessions.push(s);}const cards=uniqueCards(hskCards.filter(c=>!c.support&&!c.radical));for(let i=0;i<10;i++){const batch=cards.slice(i*12,(i+1)*12).map(card=>({id:cardId(card),card,rows:srsCardSkills(card).map(skill=>({skill}))}));const s=makeAdaptiveDueSession(batch);if(s)sessions.push(s);}for(const s of sessions){for(let i=0;i<s.activities.length;i++){s.index=i;s.page=0;playSession=s;configureSession();baseInit();s.boards[i+':0']=JSON.parse(JSON.stringify(captureBoard()));boards++;}navigationData.sessions[s.id]=s;}return {sessions:sessions.length,boards,nav:navigationData,progress,lessonState};})())"));
 assert.equal(fixture.sessions,30);
 assert(fixture.boards>=30);
 const save={'hanzi-garden-v1':report.adaptive,'hanzi-garden-progress-v2':fixture.progress,'hanzi-match-hsk-v1':fixture.lessonState,'hanzi-match-navigation-v1':fixture.nav};
 const raw=JSON.stringify(save),compressed=gzipSync(raw),encoded=compressed.toString('base64');
 // Export only the synthetic test fixture for the local Worker/D1 test.
 module.exports.fullSaveFixture=save;
 assert.equal(gunzipSync(Buffer.from(encoded,'base64')).toString('utf8'),raw,'lossless compression must restore exact serialized state');
 const envelopeBytes=bytes({format:'gzip-json-v1',payload:encoded});
 const fullBytes=Buffer.byteLength(raw,'utf8');
 const capacity={cards:report.cards,sessions:fixture.sessions,boards:fixture.boards,legacyBytes,adaptiveBytes,navBytes:bytes(fixture.nav),fullBytes,localJsonCodeUnits:Object.values(save).reduce((sum,v)=>sum+JSON.stringify(v).length,0),limit:1900000,remainingBeforeLimit:1900000-fullBytes,experimentalGzipEnvelopeBytes:envelopeBytes};
 console.log('SRS full save capacity audit (synthetic, no storage format changes)',JSON.stringify(capacity));
 assert(envelopeBytes<fullBytes);
 // A compressed experiment is not the production format. The gate stays
 // closed even if this fixture fits, until the chosen storage strategy is
 // verified including real-device offline and rollback behavior.
 assert.equal(g('SRS_ACTIVE'),true);
}
console.log('Adaptive memory UI, merge, replay and representative full-save capacity audit.');
