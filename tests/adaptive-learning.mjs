import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {buildMemoryProfiles,resolveRecallEvidence,observedRecallError,exactMemoryKey,MEMORY_SKILLS} from '../public/adaptive-learning.js';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
const app=makeApp(),run=app.run;
const clone=x=>JSON.parse(JSON.stringify(x));
const now=1800000000000,day=86400000;
const records=JSON.parse(run('JSON.stringify([...hskCards,...lessonRadicalCards.values()])'));
const cards=records.filter(c=>!c.legacyAlias&&!c.componentOnly);
const get=(id,lesson)=>cards.find(c=>(c.senseId||c.h)===id&&(!lesson||c.lesson===lesson));
const rest=get('休')||get('part-休')||cards.find(c=>c.h==='休'&&recallEngine.available(c).includes('meaning-to-glyph'));
assert.ok(rest);
const cardId=c=>c.senseId||c.h;
const partsFor=c=>JSON.parse(run(`JSON.stringify(characterPath([${JSON.stringify(c)}]).tasks.find(x=>x.h===${JSON.stringify(c.h)})?.parts||null)`))||undefined;
const review=createSmartReview(recallEngine);
function evidence(card,modality,id,how='wrong',at=now-2*day){
 const parts=partsFor(card);
 const q=recallEngine.makeQuestion(card,{sessionId:id,questionId:'q-0',modality,parts,context:'due',rng:()=>.37});
 assert.ok(q,id+' question');
 let s=recallEngine.start(q);
 if(how==='skip')s=recallEngine.transition(q,s,{type:'skip'});
 else{
  s=recallEngine.transition(q,s,{type:'show-options'});
  if(how==='hint')s=recallEngine.transition(q,s,{type:'hint'});
  const options=q.options.map(o=>({...o})),norm=x=>modality==='meaning-to-glyph'?x.normalize('NFC').trim():modality==='glyph-to-reading'?x.normalize('NFC').toLowerCase().replace(/\s+/g,''):x.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
  const ids=q.answer.map(a=>options.splice(options.findIndex(o=>norm(o.label)===a),1)[0].id);
  if(how==='wrong')ids[0]=options[0].id;
  if(how==='order')ids.reverse();
  s=recallEngine.transition(q,s,{type:'submit',ids});
 }
 s=recallEngine.transition(q,s,{type:'rate',remembered:true});
 const result=recallEngine.result(q,s);
 assert.ok(result,id+' result');
 return {...result,id:JSON.stringify([id,'q-0',cardId(card)]),startedAt:at,answeredAt:at+10,ratedAt:at+20,deadline:at-1,revision:'fixture'};
}
function session(e){return {id:e.sessionId,context:{type:'review',dueBatch:true,started:true},screenReceipt:{version:1,sessionId:e.sessionId,pass:e.qualified?[e.cardId]:[],remediation:e.qualified?[]:[e.cardId],deferred:[],applied:[e.cardId],observations:[e]}}}
const events=[evidence(rest,'meaning-to-glyph','wrong'),evidence(rest,'meaning-to-glyph','hint','hint',now-day),evidence(rest,'meaning-to-glyph','skip','skip',now-day/2)];
const nav={sessions:Object.fromEntries(events.map(e=>[e.sessionId,session(e)]))};
const item={...rest,seen:3,tier:3,nextReviewAt:now-day,needsReview:false,memorySrs:{assembly:{base:null,events:[[now-4*day,'board0',1,'assembly'],[now-3*day,'board1',3,'assembly']]}}};
const inputs={entries:[{id:cardId(rest),card:rest,item,skills:['face','meaning','assembly']}],catalogue:cards,navigation:nav,now,partsFor,canonicalHistory:h=>JSON.parse(run(`JSON.stringify(srsCanonicalHistory(${JSON.stringify(h)}))`))};
const before=JSON.stringify(inputs);
const {profiles,recall}=buildMemoryProfiles(inputs);
const row=s=>profiles[0].rows.find(r=>r.skill===s);
assert.deepEqual(profiles[0].rows.map(r=>r.skill),MEMORY_SKILLS);
assert.equal(recall.events.length,3);
assert.equal(row('face').incorrect,1);assert.equal(row('face').assistedCorrect,1);assert.equal(row('face').skipped,1);
assert.ok(row('face').unresolved.length);assert.equal(row('assembly').objectiveGood,1);assert.equal(row('assembly').unresolved.length,0);
assert.equal(row('reading').status,'Chưa đủ dữ liệu');assert.equal(row('context').status,'Chưa đủ dữ liệu');
assert.ok(profiles[0].rows.every(r=>r.retrievability===null&&r.objectiveUnaidedRecall===null));
assert.equal(profiles[0].tier,3);assert.equal(JSON.stringify(inputs),before);
assert.deepEqual(buildMemoryProfiles({...inputs,navigation:clone(nav),entries:clone(inputs.entries)}),{profiles,recall});
const good=evidence(rest,'meaning-to-glyph','good','correct',now-1000);
assert.equal(buildMemoryProfiles({...inputs,navigation:{sessions:{...nav.sessions,good:session(good)}}}).profiles[0].rows.find(r=>r.skill==='face').unresolved.length,0);
const tampered=clone(events[0]);tampered.outcome='correct';tampered.evidenceKind='recognition-with-choices';tampered.points=3;tampered.qualified=true;
assert.equal(resolveRecallEvidence({...inputs,navigation:{sessions:{wrong:session(tampered)}}}).events.length,0);
const future=evidence(rest,'meaning-to-glyph','future','correct',now+100);
assert.equal(resolveRecallEvidence({...inputs,navigation:{sessions:{future:session(future)}}}).unknown[0].reason,'future');
// Shared ID contexts are resolved by canonical frozen prompt, not current glyph.
const earlier=get('part-么',2),later=get('part-么',6);
assert.ok(earlier&&later&&exactMemoryKey(earlier)!==exactMemoryKey(later));
const old=evidence(earlier,'meaning-to-glyph','old');
const shared=buildMemoryProfiles({...inputs,navigation:{sessions:{old:session(old)}},entries:[{id:cardId(later),card:later,item:{...item,...later},skills:['face','meaning','assembly']}]});
assert.equal(shared.recall.events[0].key,exactMemoryKey(earlier));
assert.equal(shared.profiles[0].rows.find(r=>r.skill==='face').incorrect,0);
assert.equal(shared.profiles[0].rows.find(r=>r.skill==='assembly').historyAmbiguous,true);
assert.equal(shared.profiles[0].rows.find(r=>r.skill==='assembly').objectiveGood,0);
const word=cards.find(c=>[...c.h].length===2&&new Set([...c.h]).size===2&&recallEngine.available(c).includes('meaning-to-glyph'));
const ordered=evidence(word,'meaning-to-glyph','order','order');
assert.equal(resolveRecallEvidence({...inputs,navigation:{sessions:{order:session(ordered)}}}).events[0].error,'word-order');
assert.equal(observedRecallError({outcome:'incorrect',modality:'glyph-to-reading'},rest,{expected:['xiū'],selected:['xiù']}),'tone-selection');
assert.equal(observedRecallError({outcome:'incorrect',modality:'glyph-to-reading'},rest,{expected:['nǚ'],selected:['nǔ']}),'reading-selection');
assert.equal(observedRecallError({outcome:'incorrect',modality:'structure'},rest,{expected:['亻 + 木'],selected:['木 + 亻']}),'component-order');
assert.equal(observedRecallError({outcome:'incorrect',modality:'structure'},rest,{expected:['亻 + 木'],selected:['亻 + 本']}),'component-selection');
assert.equal(run('SRS_ACTIVE'),true);
console.log('Phase 5.1: real catalogue, verified receipts, six independent skill rows, shared context, chronology, hints, order/reading, read-only roundtrip PASS');

// Phase 5.2 — exercise the actual comparison content and relatedDue v2
// constructors, not approximations of board workload.
import fs from 'node:fs';
import {comparisonRecommendations,mistakeRecommendations,planAdaptiveShadow,evaluateRecallForecasts,buildAdaptiveShadowReport} from '../public/adaptive-learning.js';
run(fs.readFileSync('public/context-data.js','utf8'));
run(fs.readFileSync('public/context-practice.js','utf8').split('const renderUsagePage =')[0]);
run('var comparisonGroups=[...usageGroups,...buildSoundGroups(hskCards)];registerKnowledgeComparisonGroups(comparisonGroups)');
const comparisonGroups=JSON.parse(run('JSON.stringify(comparisonGroups)'));
const questionsFor=g=>JSON.parse(run(`JSON.stringify((()=>{const g=comparisonGroups.find(g=>g.id===${JSON.stringify(g.id)});return g.kind==='sound'?soundQuestions(g,hskCards):g.questions;})())`));
const relatedGroupsFor=c=>JSON.parse(run(`JSON.stringify(knowledgeComparisonGroups([${JSON.stringify(c)}],comparisonGroups))`));
const groupsByKind=['shape','sound','usage'].map(kind=>comparisonGroups.find(g=>(g.kind||'usage')===kind&&questionsFor(g).length>=2));
assert.ok(groupsByKind.every(Boolean));
const misses={removed:{unknown:true}};
for(const g of groupsByKind){
 const [first,second]=questionsFor(g),key=q=>g.kind==='sound'?q.id:q.scene;
 misses[g.id]={[key(first)]:true,[key(second)]:false,'missing question':true};
}
const usage= comparisonRecommendations({groups:comparisonGroups,usageMisses:misses,profiles:[],questionsFor,relatedGroupsFor});
assert.deepEqual(new Set(usage.groups.map(g=>g.kind)),new Set(['shape','sound','usage']));
assert.ok(usage.groups.every(g=>g.missedQuestions.length===1&&g.relatedCardIds.length===0));
assert.equal(usage.unknown.length,4);
const shape=groupsByKind[0],shapeCard=cards.find(c=>shape.words.some(w=>w.h===c.h)&&relatedGroupsFor(c).some(g=>g.id===shape.id));
assert.ok(shapeCard);
const otherGlyph=shape.words.find(w=>w.h!==shapeCard.h).h;
const sampleProfile={id:cardId(shapeCard),key:exactMemoryKey(shapeCard),card:shapeCard,legacyRepair:false,rows:[{skill:'face',applicable:true,unresolved:[{kind:'glyph-selection',count:2,at:now-day,selected:[otherGlyph],expected:[shapeCard.h]}]}]};
const linked=comparisonRecommendations({groups:comparisonGroups,usageMisses:{},profiles:[sampleProfile],questionsFor,relatedGroupsFor});
assert.ok(linked.groups.some(g=>g.groupId===shape.id&&g.observedPairs[0].selected===otherGlyph));
const mistake=mistakeRecommendations([sampleProfile,{id:'unclassified',key:'x',legacyRepair:true,rows:[]}]);
assert.deepEqual(mistake.map(x=>x.cardId),[sampleProfile.id,'unclassified']);
assert.equal(mistake[1].legacyUnclassified,true);

// Use real FSRS observations and actual legacy/card planners. Long separation
// or a new lapse keeps all skills; rank does not qualify a card on its own.
const model=JSON.parse(run(`JSON.stringify((()=>{let h;for(let i=5;i>=1;i--)h=srsObserve(h,[${now}-i*${day},'board'+i,3,'assembly']);return h})())`));
const focusedItem={...rest,seen:9,tier:3,nextReviewAt:now-1,memorySrs:{assembly:model}};
const forecast=(p,skill)=>JSON.parse(run(`JSON.stringify(srsPrediction(${JSON.stringify(p.id===cardId(rest)?focusedItem.memorySrs[skill]||null:null)},${now}))`));
const profileInput={...inputs,navigation:{sessions:{}},entries:[{id:cardId(rest),card:rest,item:focusedItem,skills:['face','meaning','assembly']}]};
const focusProfiles=buildMemoryProfiles(profileInput).profiles;
run(`Object.assign(book,${JSON.stringify({[cardId(rest)]:focusedItem})});`);
const prereqs=JSON.parse(run(`JSON.stringify(duePreviewSession([${JSON.stringify(rest)}]).activities.flatMap(a=>a.pool).filter(c=>cardId(c)!==${JSON.stringify(cardId(rest))}))`));
const ownedPrereqs=Object.fromEntries(prereqs.map(c=>[cardId(c),{h:c.h,p:c.p,m:c.m,senseId:cardId(c),lesson:c.lesson,radical:!!c.radical,seen:2,tier:1,memoryVersion:1,nextReviewAt:now+day,wrong:0}]));
run(`Object.assign(book,${JSON.stringify(ownedPrereqs)});`);
const bare=JSON.parse(run('JSON.stringify({book,navigationData})'));
const groups=JSON.parse(run(`JSON.stringify(planDueGroups([${JSON.stringify(rest)}],${now}))`));
const legacyWorkload=cards=>run(`dueWorkload(${JSON.stringify(cards)})`);
const skillPlan=requests=>JSON.parse(run(`JSON.stringify(srsCandidatePlan(${JSON.stringify(requests)}))`));
const dependenciesComplete=cards=>run(`(()=>{const targets=new Set(${JSON.stringify(cards.map(cardId))});return duePreviewSession(${JSON.stringify(cards)}).activities.flatMap(a=>a.pool).every(c=>targets.has(cardId(c))||book[cardId(c)]?.seen>0||book[cardId(c)]?.cleanRounds>0)})()`);
const config={groups,profiles:focusProfiles,now,legacyWorkload,skillPlan,forecast,dependenciesComplete};
const plan=planAdaptiveShadow(config);
assert.equal(plan.plans[0].mode,'candidate-recognition-only');
assert.equal(plan.proposedItems,2);
assert.ok(plan.legacyItems>plan.proposedItems);
assert.deepEqual(plan.plans[0].decisions[0].deferred,['assembly']);
assert.equal(plan.plans[0].candidate.activities.every(a=>a.key==='characters'),true);
assert.deepEqual(JSON.parse(run('JSON.stringify({book,navigationData})')),bare);
const unproven=buildMemoryProfiles({...profileInput,entries:[{...profileInput.entries[0],item:{...focusedItem,memorySrs:{}}}]}).profiles;
assert.equal(planAdaptiveShadow({...config,profiles:unproven}).proposedItems,plan.legacyItems,'gold tier alone must not reduce work');
assert.equal(planAdaptiveShadow({...config,profiles:[{...focusProfiles[0],legacyRepair:true}]}).proposedItems,plan.legacyItems);
assert.equal(planAdaptiveShadow({...config,forecast:()=>({due:now-1})}).proposedItems,plan.legacyItems,'overdue FSRS protects long absence');
assert.equal(planAdaptiveShadow({...config,dependenciesComplete:()=>false}).proposedItems,plan.legacyItems,'unknown prerequisites preserve full plan');
assert.equal(planAdaptiveShadow({...config,skillPlan:()=>({targets:[],activities:[]})}).proposedItems,plan.legacyItems,'bad plan falls back');
const recentFailure=buildMemoryProfiles({...profileInput,entries:[{...profileInput.entries[0],item:{...focusedItem,memorySrs:{assembly:{...model,events:[...model.events,[now-1,'late-error',1,'assembly']]}}}}]}).profiles;
assert.equal(planAdaptiveShadow({...config,profiles:recentFailure}).proposedItems,plan.legacyItems,'recent failure keeps dependencies');
assert.throws(()=>planAdaptiveShadow({...config,groups:[[rest],[rest]]}),/Invalid relatedDue groups/);
const backlogCards=cards.filter(c=>!c.radical&&c.h.length===1&&(c.senseId||c.h)!==cardId(rest)).slice(0,18);
const distinct=[...new Map(backlogCards.map(c=>[cardId(c),c])).values()];
const dueGroups=JSON.parse(run(`JSON.stringify(planDueGroups(${JSON.stringify(distinct)},${now}))`));
const backlog=planAdaptiveShadow({...config,groups:dueGroups,profiles:[],budget:1});
assert.deepEqual([...backlog.today,...backlog.backlog].flat(),dueGroups.flatMap(g=>g.map(cardId)));
assert.equal(backlog.today.length,1);assert.ok(backlog.backlog.length>0);
assert.ok(backlog.plans.every(p=>p.ids.length<=12&&(p.legacyItems<=36||p.ids.length===1)));

// Chronological evaluation: same-board future failure is excluded BEFORE
// canonicalization. Scores describe supported choice performance only.
const assessment=resolveRecallEvidence({...inputs,navigation:{sessions:{good:session(good)}}}).events[0];
const historical={base:null,events:[[now-2*day,'same-board',3,'self-rating'],[now-500,'same-board',1,'self-rating']]};
const rawPrefix={base:null,events:[historical.events[0]]};
const predict=(h,at)=>JSON.parse(run(`JSON.stringify(srsPrediction(${JSON.stringify(h)},${at}))`));
const evaluationArgs={profiles:focusProfiles,recallEvents:[assessment],historyFor:()=>historical,canonicalHistory:inputs.canonicalHistory,predict};
const evaluation=evaluateRecallForecasts(evaluationArgs);
assert.equal(evaluation.rows[0].n,1);
assert.equal(evaluation.rows[0].meanPrediction,predict(rawPrefix,assessment.startedAt).retrievability);
assert.equal(evaluation.rows[0].brier,(1-evaluation.rows[0].meanPrediction)**2);
assert.equal(evaluation.calibrated,false);
assert.equal(evaluateRecallForecasts({...evaluationArgs,historyFor:()=>null}).rows.length,0);
assert.equal(evaluateRecallForecasts({...evaluationArgs,historyFor:()=>({base:[now,'future',[]],events:[]})}).excluded.compactedOrUnmeasured,1);
assert.equal(evaluateRecallForecasts({...evaluationArgs,recallEvents:[{...assessment,hint:true}]}).excluded.assistedOrSkipped,1);
const fullInputs={...profileInput,...config,groups,comparisonGroups,questionsFor,relatedGroupsFor,historyFor:(id,skill)=>focusedItem.memorySrs[skill],predict,forecast};
const report=buildAdaptiveShadowReport(fullInputs);
assert.equal(report.mode,'shadow-only');
assert.equal(report.plan.itemsAvoided,plan.itemsAvoided);
assert.equal(report.evaluation.rows.length,0);
// Save/export/import reuses identical four partitions; the report is rebuilt
// not persisted. Dropping this module is an exact no-op rollback.
const imported=clone({entries:fullInputs.entries,navigation:fullInputs.navigation,catalogue:fullInputs.catalogue,groups:fullInputs.groups});
assert.deepEqual(buildAdaptiveShadowReport({...fullInputs,...imported}),report);
assert.deepEqual(JSON.parse(run('JSON.stringify({book,navigationData})')),bare);
assert.equal(run('SRS_ACTIVE'),true);
console.log('Phase 5.2/5.3: comparison types, relatedDue actual grouping and workload, gold/overdue/lapse/backlog, actual FSRS chronology, deterministic recompute PASS',JSON.stringify({legacy:plan.legacyItems,candidate:plan.proposedItems,backlogGroups:backlog.backlog.length,forecastSamples:evaluation.rows[0].n}));

// Phase 5.4 — validate detached portable archive and aggregate-only offline
// report. No auth/cloud calls, no local files written by analyzer.
import {analyzeArchive,summarizeArchiveReport} from '../scripts/adaptive-shadow-report.mjs';
const bk='hanzi-garden-v1',nk='hanzi-match-navigation-v1',lk='hanzi-match-hsk-v1';
const archive={format:'hem-hanzi-progress',version:1,data:{[bk]:{},[nk]:{version:1,coverage:{},sessions:{},unlocked:1,lastSession:null}}};
const empty=analyzeArchive(archive,now);
assert.equal(empty.profiles.length,0);assert.equal(empty.plan.legacyItems,0);
assert.equal(summarizeArchiveReport(empty).evaluation.reason,'Chưa đủ dữ liệu');
assert.throws(()=>analyzeArchive({...archive,version:2},now),/invalid-transfer/);
const minimalRest={h:rest.h,p:rest.p,m:rest.m,senseId:cardId(rest),lesson:rest.lesson,seen:3,tier:3,nextReviewAt:now-1,wrong:0,memoryVersion:1,memorySrs:{assembly:model}};
const archiveWithProgress={format:'hem-hanzi-progress',version:1,data:{
 [bk]:{...ownedPrereqs,[cardId(rest)]:minimalRest},
 [lk]:{current:rest.lesson,mode:'lesson',selected:[rest.lesson],done:{[rest.lesson]:{0:true}},withPrevious:false},
 [nk]:{version:1,coverage:{[rest.lesson]:{characters:[rest.h]}},sessions:{},unlocked:16,lastSession:null,usageMisses:misses}}};
const archiveBytes=JSON.stringify(archiveWithProgress);
archiveWithProgress.data=JSON.parse(archiveBytes).data;
const loaded=analyzeArchive(archiveWithProgress,now),summary=summarizeArchiveReport(loaded);
assert.ok(loaded.profiles.some(p=>p.id===cardId(rest)));assert.equal(loaded.plan.plans.length,1);assert.equal(loaded.plan.proposedItems,2);
assert.equal(loaded.comparisons.groups.length,3);
assert.equal(JSON.stringify(archiveWithProgress),archiveBytes);
assert.deepEqual(summarizeArchiveReport(analyzeArchive(JSON.parse(archiveBytes),now)),summary);
assert.ok(!JSON.stringify(summary).includes(rest.h)&&!JSON.stringify(summary).includes('board3'));
const invalid=clone(archiveWithProgress);invalid.data[bk][cardId(rest)].m='<script>';
assert.throws(()=>analyzeArchive(invalid,now),/invalid-transfer/);
console.log('Phase 5.4: offline validated export, aggregate-only report, exact input preservation and deterministic rollback/recompute PASS');

// Actual legacy assemblyAttempts provide exact position/piece outcomes.
// Coalesce the parallel FSRS observation by round so neither counter nor
// successful evidence is inflated by recording in two existing subsystems.
const assemblyItem={...item,memorySrs:{assembly:{base:null,events:[[now-day,'round-position',1,'assembly']]}},
 assemblyAttempts:{'round-position':{at:now-day+1,outcome:'position',days:null},'round-piece':{at:now-1000,outcome:'piece',days:1}}};
const assemblyProfile=buildMemoryProfiles({...inputs,navigation:{sessions:{}},entries:[{...inputs.entries[0],item:assemblyItem}]}).profiles[0].rows.find(r=>r.skill==='assembly');
assert.equal(assemblyProfile.evidence.length,2);assert.equal(assemblyProfile.objectiveAgain,2);assert.equal(assemblyProfile.shadowAgain,1);
assert.equal(assemblyProfile.evidence[0].error,'position-selection');assert.equal(assemblyProfile.unresolved[0].kind,'component-selection');
const mismatch=buildMemoryProfiles({...inputs,navigation:{sessions:{}},entries:[{...inputs.entries[0],item:{...assemblyItem,assemblyAttempts:{'round-position':{at:now-day+1,outcome:'independent',days:null}}}}]}).profiles[0].rows.find(r=>r.skill==='assembly');
assert.equal(mismatch.historyConflict,true);assert.equal(mismatch.objectiveGood,0);
console.log('Phase 5 legacy first checked assembly position/piece evidence and duplicate shadow observations PASS');

// An actual completed due receipt is included in the offline report after
// portable validation. Existing active due sessions are reserved, not replaced.
import {createRecallCommitProtocol} from '../public/recall-commit.js';
const protocol=createRecallCommitProtocol();
const record={card:rest,tier:3,dueAt:now-1,revision:protocol.gradeRevision(minimalRest)};
let screen=review.begin({sessionId:'actual-receipt',records:[record],now,rng:()=>.37});
const q=review.current(screen).question;
screen=review.advance(screen,q.questionId,{type:'show-options'},now+1);
const normalizeLabel=x=>q.modality==='glyph-to-reading'?x.normalize('NFC').toLowerCase().replace(/\s+/g,''):q.modality==='meaning-to-glyph'?x.normalize('NFC').trim():x.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ');
const answers=q.answer.map(a=>q.options.find(o=>normalizeLabel(o.label)===a).id);
screen=review.advance(screen,q.questionId,{type:'submit',ids:answers},now+2);
screen=review.advance(screen,q.questionId,{type:'rate',remembered:true},now+3);
const decision=review.finalize(screen,[record],now+4);
assert.ok(decision.pass.length);
const grade=new Function('reviewIntervals',fs.readFileSync('public/rewards.js','utf8').split('function applyLegacyDueGrade(')[1].split('function gradeDueRecall(')[0].replace(/^/,'function applyLegacyDueGrade(')+'\nreturn applyLegacyDueGrade;')([1,3,7,14].map(x=>x*day));
const original=archiveWithProgress.data;
const staged=protocol.stageDecision({decision,bookData:original[bk],navData:original[nk],remediationSession:null,projectGrade:grade,now:now+4,activeRound:'fixture'});
assert.ok(staged);
const reviewedArchive={...archiveWithProgress,data:{...original,[bk]:staged.book,[nk]:staged.navigation}};
const reviewedReport=analyzeArchive(reviewedArchive,now+10);
assert.equal(reviewedReport.recall.events.length,1);
assert.equal(reviewedReport.plan.plans.length,0,'actual legacy grade controls due list');
const pendingSession=JSON.parse(run(`JSON.stringify(duePreviewSession([${JSON.stringify(rest)}]))`));
pendingSession.id='resumable-due';pendingSession.context.started=true;pendingSession.finished=false;
const reservedArchive=clone(archiveWithProgress);
reservedArchive.data[nk].sessions[pendingSession.id]=pendingSession;
assert.equal(analyzeArchive(reservedArchive,now).reservedCount,1);
assert.equal(analyzeArchive(reservedArchive,now).plan.plans.length,0);
const mergeSave=new Function(fs.readFileSync('public/save-merge.js','utf8')+'\nreturn mergeSave;')();
const left=clone(original),right=clone(original);
left[bk][cardId(rest)].assemblyAttempts={'offline-a':{at:now-2000,outcome:'position',days:null}};
right[bk][cardId(rest)].assemblyAttempts={'offline-b':{at:now-1000,outcome:'piece',days:null}};
const merged=mergeSave(original,left,right),mergedReverse=mergeSave(original,right,left);
const mergedProfile=analyzeArchive({...archiveWithProgress,data:merged},now);
assert.equal(mergedProfile.profiles.find(p=>p.id===cardId(rest)).rows.find(r=>r.skill==='assembly').objectiveAgain,2);
assert.deepEqual(summarizeArchiveReport(mergedProfile),summarizeArchiveReport(analyzeArchive({...archiveWithProgress,data:mergedReverse},now)));
console.log('Phase 5 valid committed receipt, reserved pending session, two-device legacy merge and order-independent projection PASS');

// Weakness prioritization stays inside a legacy-priority/deadline band.
const other=distinct.find(c=>cardId(c)!==cardId(rest));
const otherProfile={...focusProfiles[0],id:cardId(other),key:exactMemoryKey(other),card:other,legacyDue:now-1,rows:focusProfiles[0].rows.map(r=>({...r,evidence:[],unresolved:[]}))};
const weakProfile={...focusProfiles[0],legacyDue:now-1,rows:focusProfiles[0].rows.map(r=>r.skill==='face'?{...r,unresolved:[{kind:'glyph-selection',count:2,at:now-1000}]}:r)};
const orderedPlan=planAdaptiveShadow({...config,groups:[[other],[rest]],profiles:[otherProfile,weakProfile],legacyPriority:()=>50});
assert.deepEqual(orderedPlan.plans.map(p=>p.ids[0]),[cardId(rest),cardId(other)]);
const older=planAdaptiveShadow({...config,groups:[[other],[rest]],profiles:[{...otherProfile,legacyDue:now-2*day},weakProfile],legacyPriority:()=>50});
assert.equal(older.plans[0].ids[0],cardId(other),'no leapfrogging older due day');
const priority=planAdaptiveShadow({...config,groups:[[other],[rest]],profiles:[otherProfile,weakProfile],legacyPriority:cards=>cardId(cards[0])===cardId(other)?60:50});
assert.equal(priority.plans[0].ids[0],cardId(other),'no leapfrogging legacy priority');
console.log('Phase 5 evidence prioritization within legacy bands only PASS');

import {renderLearningAdvice} from '../public/adaptive-learning.js';
const doc={createElement(tag){return {tag,ownerDocument:doc,children:[],append(node){this.children.push(node)},replaceChildren(){this.children=[]}}}};
const body=doc.createElement('div'),beforeAdvice=JSON.stringify(focusProfiles);
renderLearningAdvice(body,{kind:'card',profiles:focusProfiles,now});
assert.equal(body.children.length,6);
assert.ok(body.children.some(row=>row.children[0].children[1].textContent.includes('Chưa đủ dữ liệu')));
assert.ok(!JSON.stringify(body).includes('%'));
for(const row of body.children){
 assert.equal(row.tag,row.children.length===2?'details':'div');
 assert.match(row.className,/^skill-state skill-(seen|retry|off|empty)$/);
}
renderLearningAdvice(body,{kind:'mistakes',profiles:[],comparisons:usage.groups,now});
assert.deepEqual(body.children.map(n=>n.href),usage.groups.map(g=>'#review/usage/'+encodeURIComponent(g.groupId)));
renderLearningAdvice(body,{kind:'due',targets:[rest],profiles:focusProfiles,active:true,now});
assert.match(body.children[0].textContent,/Nhóm đang ôn/);
assert.equal(JSON.stringify(focusProfiles),beforeAdvice);
console.log('Phase 5.5 read-only six skills, comparison routes and active group PASS');

// Raw evidence.kind describes how the question was answered, not the error.
function cardNote(evidence){
 renderLearningAdvice(body,{kind:'card',profiles:[{rows:[{...assemblyProfile,evidence}]}],now});
 return body.children[0].children[1].textContent;
}
assert.match(cardNote(assemblyProfile.evidence),/Lỗi gần nhất · Chọn sai thành phần/);
assert.match(cardNote(assemblyProfile.evidence.slice(0,1)),/Lỗi gần nhất · Đặt sai vị trí/);
const wrongGlyph={source:'recall-screen',kind:'recognition-with-choices',error:'glyph-selection',selected:['牛'],selfRating:true};
assert.match(cardNote([wrongGlyph]),/Chọn nhầm chữ · Đã chọn 牛.*Tự đánh giá gần nhất · Đã nhớ/);
assert.match(cardNote([wrongGlyph,{...wrongGlyph,error:'tone-selection',selfRating:false}]),/Chọn sai thanh điệu.*Tự đánh giá gần nhất · Chưa nhớ/);
assert.doesNotMatch(cardNote([{...wrongGlyph,error:null}]),/Lỗi gần nhất|Chưa nhớ/);
console.log('Phase 5.6 exact recorded faults and independent self-ratings PASS');

// A resumed legacy board may predate the explicit started marker.
const restored=clone(reservedArchive),savedTurn=restored.data[nk].sessions[pendingSession.id];
delete savedTurn.context.started;
savedTurn.boards={'0:0':{tiles:[],selected:[],roundHits:[],roundHinted:[],activeWords:[],assemblyWords:[],assemblyPieces:[],assemblySlots:[]}};
const savedBytes=JSON.stringify(restored);
const resumed=analyzeArchive(restored,now);
assert.equal(resumed.reservedCount,1);
assert.equal(resumed.plan.plans.length,0);
assert.equal(JSON.stringify(restored),savedBytes);
savedTurn.finished=true;
assert.equal(analyzeArchive(restored,now).reservedCount,0);
savedTurn.finished=false;savedTurn.boards={};
assert.equal(analyzeArchive(restored,now).reservedCount,0);
assert.equal(summary.coverage.state,'no-verified-recall');
const ratedCoverage=summarizeArchiveReport(reviewedReport).coverage;
assert.equal(ratedCoverage.scored+ratedCoverage.excluded,1);
assert.equal(ratedCoverage.activationApproved,false);
assert.throws(()=>summarizeArchiveReport({...reviewedReport,recall:{events:[]}}),/Incomplete evaluation/);
console.log('Phase 5.7 restored board reservation, read-only replay and sample accounting PASS');

// Explain retained work without relaxing the deferral rule or exposing IDs.
const auditOf=overrides=>summarizeArchiveReport({...report,plan:planAdaptiveShadow({...config,...overrides})}).workloadAudit;
assert.deepEqual(auditOf({}).skillChecks,{assembly:{eligible:1}});
assert.deepEqual(auditOf({forecast:()=>({due:now})}).skillChecks,{assembly:{'already-due':1}});
assert.deepEqual(auditOf({forecast:()=>null}).skillChecks,{assembly:{'unavailable-forecast':1}});
assert.deepEqual(auditOf({profiles:unproven}).skillChecks,{assembly:{'insufficient-successes':1}});
assert.deepEqual(auditOf({profiles:recentFailure}).skillChecks,{assembly:{unresolved:1}});
assert.equal(auditOf({dependenciesComplete:()=>false}).acceptedGroups,0);
assert.equal(auditOf({profiles:[]}).protectedTargets,1);
console.log('Phase 5.8 aggregate deferral reasons and dependency guard PASS');

// Mixed relatedDue group: preserve full work for the unproven target.
const legacyPoolIds=cards=>JSON.parse(run('JSON.stringify(duePreviewSession('+JSON.stringify(cards)+').activities.flatMap(a=>a.pool.map(cardId)))'));
const partner=distinct.find(c=>legacyWorkload([c])>0&&!legacyPoolIds([c]).includes(cardId(rest))&&legacyWorkload([rest,c])>legacyWorkload([c])+2);
assert.ok(partner);
const mixedConfig={...config,groups:[[rest,partner]],legacyPoolIds,dependenciesComplete:()=>true};
const mixed=planAdaptiveShadow(mixedConfig);
assert.equal(mixed.plans[0].mode,'candidate-mixed');
assert.deepEqual(mixed.plans[0].fullReviewIds,[cardId(partner)]);
assert.deepEqual(mixed.plans[0].candidate.targets.map(t=>t.id),[cardId(rest)]);
assert.equal(mixed.proposedItems,legacyWorkload([partner])+2);
assert.deepEqual(mixed.today,[[cardId(rest),cardId(partner)]]);
for(const guard of [
 {legacyPoolIds:undefined},{legacyPoolIds:()=>[]},
 {legacyPoolIds:()=>[cardId(partner),cardId(rest)]},
 {dependenciesComplete:cards=>cards.length>1},
 {legacyWorkload:()=>12},{forecast:()=>({due:now})}
]){
 const protectedPlan=planAdaptiveShadow({...mixedConfig,...guard});
 assert.equal(protectedPlan.itemsAvoided,0);
 assert.deepEqual(protectedPlan.plans[0].fullReviewIds,mixed.today[0]);
}
console.log('Phase 5.9 mixed shadow, shared dependencies, cost and deadline guards PASS',mixed.legacyItems,mixed.proposedItems);
const reversedMixed=planAdaptiveShadow({...mixedConfig,groups:[[partner,rest]],skillPlan:requests=>{
 assert.deepEqual(requests.map(r=>r.id),[cardId(rest)]);
 return skillPlan(requests);
}});
assert.equal(reversedMixed.proposedItems,mixed.proposedItems);
assert.deepEqual(reversedMixed.plans[0].fullReviewIds,[cardId(partner)]);
assert.deepEqual(reversedMixed.today,[[cardId(partner),cardId(rest)]]);
assert.deepEqual(JSON.parse(run('JSON.stringify({book,navigationData})')),bare);

// Phase 8: a later correct answer must not erase a first miss.
const {learningSnapshot}=await import('../scripts/learning-validation.mjs');
const sample8=clone(reviewedArchive);
const row8=(hints,correct=false)=>({at:now,correct:true,hints:[],first:{correct,hints,exposure:'lesson'}});
sample8.data[nk].reading={privateSentence:row8([]),hint:row8(['Nghĩa'],true),audio:row8(['Nghe']),shown:row8(['Phân tích']),missing:{at:now,hints:[]}};
const original8=JSON.stringify(sample8);
const snapshot8=learningSnapshot(sample8,now+10);
assert.equal(JSON.stringify(sample8),original8);
assert.deepEqual(snapshot8.firstReading,{'lesson/noHint':{correct:0,n:1},'lesson/assisted':{correct:1,n:1},'lesson/audio':{correct:0,n:1}});
assert.equal(snapshot8.excluded.revealed,1);
assert.equal(snapshot8.excluded.noFirstReading,1);
assert.deepEqual(Object.values(snapshot8.recognition),[{correct:1,n:1}]);
assert.deepEqual(Object.values(snapshot8.observedDueCardsByDayICT),[1]);
assert.equal(snapshot8.unaidedRetention,null);
assert.doesNotMatch(JSON.stringify(snapshot8),/privateSentence|actual-receipt/);
assert.throws(()=>learningSnapshot(invalid,now),/invalid-transfer/);
console.log('Phase 8 snapshot: verified choices, first reading, hints, missing data and privacy PASS');
