// Offline Phase 5 evaluation. ONLY a user-supplied portable archive is read.
// No network, auth, real storage, writes or learner telemetry.
// Run from any cwd: node scripts/adaptive-shadow-report.mjs export.json
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {validatePortableArchive} from '../worker/portable-progress-validation.mjs';
import {buildAdaptiveShadowReport} from '../public/adaptive-learning.js';
const {makeApp}=createRequire(import.meta.url)('../tests/game-harness.cjs');
const BK='hanzi-garden-v1',NAV='hanzi-match-navigation-v1';
const json=JSON.stringify,clone=x=>JSON.parse(json(x));
const read=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');

export function analyzeArchive(archive,now=Date.now()){
 if(!Number.isSafeInteger(now)||now<0)throw Error('Invalid analysis time');
 if(Buffer.byteLength(json(archive))>12_000_000)throw Error('Portable archive limit exceeded');
 const raw=validatePortableArchive(archive);
 // The existing harness provides a disposable in-memory localStorage and
 // actual catalogue/game functions. Any legacy boot migration stays inside
 // that copy. Raw archive evidence and original schedule remain untouched.
 const app=makeApp(new Map(Object.entries(raw).map(([k,v])=>[k,json(v)])),'#learn',null,{now,adaptive:false});
 const run=app.run;
 const value=code=>JSON.parse(run('JSON.stringify('+code+')'));
 if(run('SRS_ACTIVE')!==false)throw Error('Shadow report must run the legacy scheduler');
 run(read('context-data.js'));
 run(read('context-practice.js').split('const renderUsagePage =')[0]);
 run('var shadowComparisonGroups=[...usageGroups,...buildSoundGroups(hskCards)];registerKnowledgeComparisonGroups(shadowComparisonGroups)');
 const catalogue=value('[...hskCards,...lessonRadicalCards.values()]');
 const comparisonGroups=value('shadowComparisonGroups');
 const existing=raw[BK]||{},navigation=raw[NAV]||{};
 // Profiles are based on exact existing entries (including collected non-due
 // items); no generated/boot-migrated item supplies historical evidence.
 const entries=value('srsEligibleEntries()').filter(e=>Object.hasOwn(existing,e.id)).map(e=>({...e,item:clone(existing[e.id])}));
 const reserved=new Set(Object.values(navigation.sessions||{}).filter(s=>s.context?.dueBatch&&!s.finished&&(s.context.started||Object.keys(s.boards||{}).length)).flatMap(s=>s.context.reviewIds||[]));
 // Do NOT call currentDueTurn()/reconcileDueTurn(), which persist in-app.
 const due=value('dueReviewCards()').filter(c=>Object.hasOwn(existing,c.senseId||c.h)&&!reserved.has(c.senseId||c.h));
 const groups=value('planDueGroups('+json(due)+','+now+')');
 const historyFor=(id,skill)=>existing[id]?.memorySrs?.[skill];
 const canonicalHistory=h=>value('srsCanonicalHistory('+json(h)+')');
 const predict=(h,at)=>value('srsPrediction('+json(h)+','+at+')');
 const forecast=(p,skill)=>{
  const h=historyFor(p.id,skill);if(!h)return null;
  if(h.base&&h.base[0]>now||[...(h.events||[]),...Object.values(h.observations||{})].some(e=>e[0]>now))return null;
  return predict(h,now);
 };
 const legacyPoolIds=cards=>value('duePreviewSession('+json(cards)+').activities.flatMap(a=>a.pool.map(cardId))');
 const report=buildAdaptiveShadowReport({entries,catalogue,navigation,now,canonicalHistory,
  partsFor:c=>value('characterPath(['+json(c)+']).tasks.find(x=>x.h==='+json(c.h)+')?.parts||null')||undefined,
  groups,comparisonGroups, // relatedDue groups, distinct from comparison catalogue
  questionsFor:g=>value('(()=>{const g=shadowComparisonGroups.find(g=>g.id==='+json(g.id)+');return g.kind==="sound"?soundQuestions(g,hskCards):g.questions;})()'),
  relatedGroupsFor:c=>value('knowledgeComparisonGroups(['+json(c)+'],shadowComparisonGroups)'),
  legacyWorkload:cards=>run('dueWorkload('+json(cards)+')'),
  legacyPriority:cards=>run('dueGroupPriority('+json(cards)+','+now+')'),
  legacyPoolIds,dependenciesComplete:cards=>{
   const targets=new Set(cards.map(c=>c.senseId||c.h));
   const required=legacyPoolIds(cards);
   return required.every(id=>targets.has(id)||existing[id]?.seen>0||existing[id]?.cleanRounds>0);
  },
  skillPlan:candidates=>value('srsCandidatePlan('+json(candidates)+')'),
  historyFor,predict,forecast});
 return {...report,reservedCount:reserved.size};
}
export function summarizeArchiveReport(report){
 const skills=Object.fromEntries(['face','meaning','reading','assembly','composition','context'].map(skill=>[skill,{applicable:0,insufficient:0,practiceNeeded:0,observed:0}]));
 for(const p of report.profiles)for(const r of p.rows){
  if(!r.applicable)continue;const s=skills[r.skill];s.applicable++;
  if(r.status==='Chưa đủ dữ liệu')s.insufficient++;else if(r.unresolved.length)s.practiceNeeded++;else s.observed++;
 }
 // Keep coverage separate from prediction quality and from scheduler approval.
 const scored=report.evaluation.rows.reduce((sum,row)=>sum+row.n,0);
 const excluded=Object.values(report.evaluation.excluded).reduce((a,b)=>a+b,0);
 if(scored+excluded!==report.recall.events.length)throw Error('Incomplete evaluation accounting');
 const coverage={
  state:scored?'descriptive-only':report.recall.events.length?'no-eligible-history':'no-verified-recall',
  scored,excluded,profilesWithEvidence:report.profiles.filter(p=>p.rows.some(r=>r.evidence.length)).length,
  profilesWithConflicts:report.profiles.filter(p=>p.rows.some(r=>r.historyConflict)).length,
  activationApproved:false
 };
 // Count cards and skill checks separately. Eligibility alone does not remove a task.
 const decisions=report.plan.plans.flatMap(p=>p.decisions);
 const skillChecks={};
 for(const d of decisions)for(const c of d.checks||[]){
  const counts=skillChecks[c.skill]??={};
  counts[c.reason]=(counts[c.reason]||0)+1;
 }
 const workloadAudit={targets:decisions.length,skillChecks,
  protectedTargets:decisions.filter(d=>!d.checks).length,
  mixedGroups:report.plan.plans.filter(p=>p.mode==='candidate-mixed').length,
  acceptedGroups:report.plan.plans.filter(p=>p.focusAccepted).length};
 // Aggregate-only output avoids revealing vocabulary history or learner IDs.
 return {coverage,workloadAudit,mode:report.mode,snapshotAt:report.snapshotAt,profiles:report.profiles.length,skills,
  verifiedRecallEvents:report.recall.events.length,unverifiedRecallEvents:report.recall.unknown.length,
  conflicts:report.recall.conflicts.length,rejectedReceipts:report.recall.rejected.length,
  mistakeTargets:report.mistakes.length,comparisonGroups:report.comparisons.groups.length,
  comparisonUnknown:report.comparisons.unknown.length,reservedTargets:report.reservedCount,
  workload:{legacyItems:report.plan.legacyItems,proposedItems:report.plan.proposedItems,itemsAvoided:report.plan.itemsAvoided,
   todayGroups:report.plan.today.length,backlogGroups:report.plan.backlog.length},evaluation:report.evaluation};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  if(process.argv.length<3||process.argv.length>4)throw Error('Usage: node scripts/adaptive-shadow-report.mjs export.json [snapshot-epoch-ms]');
  const path=process.argv[2];if(fs.statSync(path).size>12_000_000)throw Error('Portable archive limit exceeded');
  const input=JSON.parse(fs.readFileSync(path,'utf8'));
  const now=process.argv[3]===undefined?Date.now():Number(process.argv[3]);
  console.log(JSON.stringify(summarizeArchiveReport(analyzeArchive(input,now)),null,2));
 }catch(error){console.error('Adaptive shadow report stopped: '+String(error.message).replace(/invalid-transfer:.*/,'invalid portable archive'));process.exitCode=1;}
}
