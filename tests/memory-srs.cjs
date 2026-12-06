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
assert.equal(run('SRS_ACTIVE'),false,'the shadow rollout gate must stay closed until integrated QA');
// Migration does not invent review history, D, S or R.
const legacy={h:'想',tier:3,nextReviewAt:t+14*day,seen:20};
const before=JSON.stringify(legacy);
c.legacy=legacy;c.t=t;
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
