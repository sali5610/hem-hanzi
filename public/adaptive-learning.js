/* Phase 5 — read-only evidence projection. Loaded on demand by the advice panels.
 * No writes, new storage keys, grades, schedules, tier changes or feature gates.
 * The caller supplies a detached, owner-qualified snapshot and the reviewed
 * catalogue. Never mix accounts or manufacture events from aggregate counters.
 */
import {recallEngine} from './active-recall.js';
import {validateRecallEvidence,mergeRecallEvidence} from './recall-evidence.js';

export const MEMORY_SKILLS=Object.freeze(['face','meaning','reading','assembly','composition','context']);
export const SKILL_LABELS=Object.freeze({face:'Nhận mặt chữ',meaning:'Nhớ nghĩa',reading:'Nhớ âm đọc',assembly:'Cấu tạo chữ',composition:'Ghép từ',context:'Đọc trong ngữ cảnh'});
const idOf=c=>c?.senseId||c?.h;
const norm=s=>String(s??'').normalize('NFC').trim();
const meaning=s=>norm(s).toLocaleLowerCase('vi').replace(/\s+/g,' ');
const pinyin=s=>norm(s).toLowerCase().replace(/\s+/g,'');
export const exactMemoryKey=c=>JSON.stringify([idOf(c),norm(c.h),pinyin(c.p),meaning(c.m)]);
const list=x=>Array.isArray(x)?x:[];
const time=x=>Number.isFinite(x)&&x>=0;
const compare=(a,b)=>a.at-b.at||a.id.localeCompare(b.id);
const sameBag=(a,b)=>a.length===b.length&&JSON.stringify(a.slice().sort())===JSON.stringify(b.slice().sort());
const han=s=>/^\p{Unified_Ideograph}+$/u.test(s);
const objectiveSources={assembly:'assembly',composition:'word-build'};
const scheduledSkills=['face','meaning','assembly','composition'];

function catalogueIndex(cards){
 const index=new Map();
 for(const c of cards){
  if(!c||!idOf(c)||!c.h||!c.p||!c.m||c.componentOnly||c.legacyAlias)continue;
  const id=idOf(c),key=exactMemoryKey(c);
  if(!index.has(id))index.set(id,new Map());
  // Same exact meaning/reading in multiple lessons is not a new acquisition.
  if(!index.get(id).has(key))index.get(id).set(key,c);
 }
 return index;
}

// Revalidate the immutable question AND replay the original selection.
// Portable validation alone checks consistency, not the canonical answer.
function replayEvidence(e,card,partsFor){
 if(!validateRecallEvidence(e)||!time(e.answeredAt)||!time(e.ratedAt))return null;
 const parts=partsFor(card);
 const q=recallEngine.makeDueQuestion(card,{whole:!e.question.ordered,sessionId:e.sessionId,questionId:e.questionId,modality:e.modality,parts,context:e.context,repairRequired:e.repairRequired,rng:()=>0});
 if(!q||e.question.prompt!==q.prompt||e.question.ordered!==q.ordered||e.question.selectionCount!==q.answer.length||e.question.hasHint!==!!q.hint)return null;
 const frozen={...q,options:e.question.options};
 if(!recallEngine.validateFrozenQuestion(card,frozen,parts))return null;
 let s=recallEngine.start(frozen);
 if(e.optionsShown)s=recallEngine.transition(frozen,s,{type:'show-options'});
 if(e.hintUsed)s=recallEngine.transition(frozen,s,{type:'hint'});
 s=recallEngine.transition(frozen,s,e.outcome==='skipped'?{type:'skip'}:{type:'submit',ids:e.selected});
 s=recallEngine.transition(frozen,s,{type:'rate',remembered:e.selfRating});
 const result=recallEngine.result(frozen,s);
 if(!result||result.outcome!==e.outcome||result.qualified!==e.qualified||result.evidenceKind!==e.evidenceKind)return null;
 return {expected:q.answer.slice(),selected:e.selected.map(id=>frozen.options.find(o=>o.id===id).label)};
}

// Only classify the observed error, never the learner's mental cause.
// Single-syllable pinyin: preserve diaeresis (ü), strip only tone marks.
function singleTone(s){
 const n=norm(s).toLowerCase().normalize('NFD');
 if(!/^[a-z\u0300\u0301\u0304\u030c\u0308]+$/.test(n))return null;
 const tones=[...n].filter(c=>'\u0300\u0301\u0304\u030c'.includes(c));
 const base=n.replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC');
 // More than one vowel nucleus is ambiguous without a segmentation table.
 if(tones.length>1||!(/^[bpmfdtnlgkhjqxzcsrwy]*[aeiouü]+(?:n|ng|r)?$/.test(base)))return null;
 return {base,tone:tones[0]||'neutral'};
}
export function observedRecallError(e,card,replayed){
 if(e.outcome!=='incorrect')return null;
 const {expected,selected}=replayed;
 if(e.modality==='meaning-to-glyph'){
  if(e.question.ordered){
   return sameBag(expected,selected.map(norm))?'word-order':'word-selection';
  }
  // A wrong glyph is a demonstrated selection, not proof of visual similarity.
  return 'glyph-selection';
 }
 if(e.modality==='glyph-to-meaning')return 'meaning-selection';
 if(e.modality==='glyph-to-reading'){
  const a=singleTone(expected[0]),b=singleTone(selected[0]);
  return [...card.h].length===1&&a&&b&&a.base===b.base&&a.tone!==b.tone?'tone-selection':'reading-selection';
 }
 if(e.modality==='structure'){
  const a=expected[0].split(/\s*\+\s*/),b=selected[0].split(/\s*\+\s*/);
  if(a.every(han)&&b.every(han))return sameBag(a,b)?'component-order':'component-selection';
  return 'structure-selection';
 }
 return null;
}
function recallSkill(e){
 return e.modality==='meaning-to-glyph'?(e.question.ordered?'composition':'face'):
  e.modality==='glyph-to-meaning'?'meaning':e.modality==='glyph-to-reading'?'reading':'assembly';
}
function receiptEvents(navigation){
 const events=[],rejected=[];
 for(const [id,s] of Object.entries(navigation?.sessions||{})){
  const r=s?.screenReceipt;if(!r)continue;
  const cumulative=r.kind==='cumulative',attempt=cumulative?r.attemptId:id;
  const valid=r.version===1&&r.sessionId===id&&s.id===id&&typeof attempt==='string'&&
   Array.isArray(r.observations)&&r.observations.length<=12&&new Set(r.observations.map(e=>e?.cardId)).size===r.observations.length&&
   (cumulative?s.context?.type==='challenge'&&Array.isArray(r.cardIds)&&r.cardIds.length===r.observations.length:
    s.context?.type==='review'&&s.context.dueBatch===true&&s.context.started===true&&Array.isArray(r.pass)&&Array.isArray(r.remediation)&&Array.isArray(r.applied)&&Array.isArray(r.deferred));
  if(!valid||r.observations.some((e,i)=>!validateRecallEvidence(e)||e.sessionId!==attempt||e.context!==(cumulative?'cumulative':'due')||
    (cumulative?e.cardId!==r.cardIds[i]||e.modality!=='meaning-to-glyph'||e.question.ordered:
     e.qualified!==r.pass.includes(e.cardId)||!r.pass.includes(e.cardId)&&!r.remediation.includes(e.cardId)))){
   rejected.push(id);continue;
  }
  if(cumulative&&r.replaced!==r.observations.every(e=>e.qualified)||!cumulative&&r.pass.some(x=>!r.applied.includes(x)||!r.observations.some(e=>e.cardId===x))){
   rejected.push(id);continue;
  }
  events.push(...r.observations);
 }
 return {events,rejected};
}
export function resolveRecallEvidence({navigation,catalogue,partsFor=()=>undefined,now}){
 if(!time(now))throw Error('Explicit snapshot time required');
 const index=catalogueIndex(catalogue),{events,rejected}=receiptEvents(navigation);
 // Merge duplicates in a deterministic way; exclude both sides of a conflict.
 const unique=new Map(),conflicts=new Set(),unknown=[],resolved=[];
 for(const e of events){
  if(conflicts.has(e.id))continue;
  if(unique.has(e.id)&&mergeRecallEvidence([unique.get(e.id)],[e]).status!=='merged'){
   unique.delete(e.id);conflicts.add(e.id);
  }else unique.set(e.id,e);
 }
 for(const e of unique.values()){
  if(e.startedAt>now||e.ratedAt>now){unknown.push({id:e.id,reason:'future'});continue;}
  const matches=[];
  for(const [key,card] of index.get(e.cardId)||[]){
   const replayed=replayEvidence(e,card,partsFor);
   if(replayed)matches.push({key,card,replayed});
  }
  if(matches.length!==1){unknown.push({id:e.id,reason:matches.length?'ambiguous-context':'unverified-question'});continue;}
  const {key,card,replayed}=matches[0];
  resolved.push({id:e.id,key,cardId:e.cardId,skill:recallSkill(e),at:e.answeredAt,startedAt:e.startedAt,source:'recall-screen',
   kind:e.evidenceKind,outcome:e.outcome,hint:e.hintUsed,selfRating:e.selfRating,objectiveUnaidedRecall:null,
   error:observedRecallError(e,card,replayed),selected:replayed.selected,expected:replayed.expected,context:e.context});
 }
 return {events:resolved.sort(compare),unknown,conflicts:[...conflicts].sort(),rejected:rejected.sort()};
}
function emptyRow(skill,applicable){
 return {skill,label:SKILL_LABELS[skill],applicable,status:applicable?'Chưa đủ dữ liệu':'Không áp dụng',retrievability:null,
  supportedCorrect:0,assistedCorrect:0,incorrect:0,skipped:0,selfReportedRemembered:0,shadowGood:0,shadowAgain:0,objectiveGood:0,objectiveAgain:0,
  objectiveUnaidedRecall:null,lastObservedAt:null,historyCompacted:false,historyAmbiguous:false,historyConflict:false,unresolved:[],evidence:[]};
}
function historicalSkill(item,skill,canonicalHistory,now){
 const history=item.memorySrs?.[skill];
 const prefix=history?{base:history.base&&history.base[0]<=now?history.base:null,events:list(history.events).filter(e=>Array.isArray(e)&&e[0]<=now)}:null;
 if(history?.observations)prefix.observations=Object.fromEntries(Object.entries(history.observations).filter(([,e])=>Array.isArray(e)&&e[0]<=now));
 const h=prefix?canonicalHistory(prefix):{base:null,events:[]};
 const events=list(h.events).filter(e=>e[0]<=now).map(([at,id,rating,source])=>({
  id:JSON.stringify([id,skill]),board:id,at,source,shadowRating:rating,kind:source==='hint'?'assistance':rating===1?'shadow-again':'shadow-good',outcome:source==='hint'?'assisted':rating===1?'incorrect':'correct',
  objective:source===objectiveSources[skill],hint:source==='hint',error:null
 }));
 let conflict=!!item.memoryConflicts?.includes(skill)||!!(history?.base&&history.base[0]>now);
 if(skill==='assembly'){
  // The existing game records FIRST checked assembly result per round:
  // position = correct multiset in wrong slots, piece = wrong multiset.
  // A hint and a later rescue answer are not independent successes.
  const byBoard=new Map(events.map(e=>[e.board,e]));
  for(const [board,a] of Object.entries(item.assemblyAttempts||{})){
   if(!board||!a||!time(a.at)||a.at>now||!['position','piece','assisted','independent'].includes(a.outcome))continue;
   const prior=byBoard.get(board);
   const outcome=a.outcome==='independent'?'correct':a.outcome==='assisted'?'assisted':'incorrect';
   if(prior&&(prior.outcome==='correct')!==(outcome==='correct')){
    // Contradictory sources: retain a conservative failure but no exact type.
    conflict=true;
    byBoard.set(board,{...prior,at:Math.max(prior.at,a.at),kind:'conflicting-attempt',outcome:'incorrect',objective:false,error:null});
    continue;
   }
   byBoard.set(board,{id:JSON.stringify([board,skill]),board,at:a.at,source:'assembly-attempt',kind:'assembly-first-attempt',
    shadowRating:prior?.shadowRating,outcome,objective:outcome!=='assisted',hint:outcome==='assisted',
    error:a.outcome==='position'?'position-selection':a.outcome==='piece'?'component-selection':null});
  }
  events.splice(0,events.length,...byBoard.values());
 }
 return {events,compacted:!!h.base,conflict};
}
function summarize(row){
 const lanes=new Map();
 for(const e of row.evidence.sort(compare)){
  row.lastObservedAt=e.at;
  if(e.source==='recall-screen'){
   if(e.kind==='recognition-with-choices')row.supportedCorrect++;
   if(e.kind==='assisted-recognition')row.assistedCorrect++;
   if(e.outcome==='incorrect')row.incorrect++;
   if(e.outcome==='skipped')row.skipped++;
   if(e.selfRating)row.selfReportedRemembered++;
  }else{
   if(e.shadowRating===3)row.shadowGood++;
   if(e.shadowRating===1)row.shadowAgain++;
   if(e.objective&&e.outcome==='correct')row.objectiveGood++;
   if(e.objective&&e.outcome==='incorrect')row.objectiveAgain++;
  }
  // Separate task evidence from subjective rating and supported recall.
  // A correct assisted answer, skipped question or post-reveal self-report
  // cannot clear an independently observed objective failure.
  const lane=e.source==='recall-screen'?'recall-screen':e.objective||e.hint?'objective':'shadow:'+e.source;
  if(e.outcome==='incorrect'||e.hint){
   const previous=lanes.get(lane);
   // Assistance does not erase a demonstrated selection error.
   const error=e.error||(e.outcome!=='incorrect'&&previous?.kind)|| (e.hint?'assistance-needed':'unclassified');
   lanes.set(lane,{kind:error,at:e.at,count:(previous?.count||0)+1,source:e.source,selected:e.error?e.selected:previous?.selected||[],expected:e.error?e.expected:previous?.expected||[]});
  }else if(e.outcome==='correct'&&!e.hint&&(!lanes.has(lane)||e.at>lanes.get(lane).at))lanes.delete(lane);
 }
 row.unresolved=[...lanes.values()].sort((a,b)=>b.at-a.at);
 if(row.applicable&&(row.unresolved.length||row.supportedCorrect||row.objectiveGood||row.incorrect))row.status=row.unresolved.length?'Cần luyện thêm':'Có bằng chứng luyện tập';
 return row;
}
export function buildMemoryProfiles({entries,catalogue,navigation,now,canonicalHistory,partsFor}){
 if(typeof canonicalHistory!=='function'||!time(now))throw Error('Existing SRS history adapter and snapshot time required');
 const index=catalogueIndex(catalogue),recall=resolveRecallEvidence({navigation,catalogue,partsFor,now});
 const byKey=new Map();
 for(const e of recall.events){if(!byKey.has(e.key))byKey.set(e.key,[]);byKey.get(e.key).push(e);}
 const profiles=[];
 for(const {id,card,item,skills} of entries){
  if(!card||id!==idOf(card)||!item||!(item.seen>0||item.cleanRounds>0))continue;
  const key=exactMemoryKey(card),contexts=index.get(id),exact=contexts?.has(key),ambiguous=!exact||contexts.size!==1||exactMemoryKey(item)!==key;
  const rows=MEMORY_SKILLS.map(skill=>emptyRow(skill,scheduledSkills.includes(skill)?skills.includes(skill):skill==='reading'?!!norm(card.p):!card.radical&&card.kind!=='radical'));
  for(const row of rows){
   if(!row.applicable)continue;
   if(ambiguous&&(item.memorySrs?.[row.skill]||row.skill==='assembly'&&item.assemblyAttempts))row.historyAmbiguous=true;
   if(!ambiguous){
    const h=historicalSkill(item,row.skill,canonicalHistory,now);row.historyCompacted=h.compacted;row.historyConflict=h.conflict;row.evidence.push(...h.events);
   }
   row.evidence.push(...(byKey.get(key)||[]).filter(e=>e.skill===row.skill));
   summarize(row);
  }
  profiles.push({id,key,card,tier:item.tier,legacyDue:item.nextReviewAt,legacyRepair:!!(item.needsReview||item.assemblyRetry),rows});
 }
 return {profiles,recall};
}

// Phase 5.2: comparison recommendations are not ratings. Existing Bắt mạch
// maps only the last answer's boolean: neither date, number of attempts nor
// selected distractor can be recovered. Unknown/stale question IDs are ignored.
export function comparisonRecommendations({groups,usageMisses={},profiles,questionsFor,relatedGroupsFor}){
 const groupIndex=new Map(groups.map(g=>[g.id,g]));
 const recommendations=new Map(),unknown=[];
 function add(g,reason){
  const current=recommendations.get(g.id)||{groupId:g.id,title:g.title,kind:g.kind||'usage',missedQuestions:[],observedPairs:[],relatedCardIds:[]};
  if(reason.questionId!==undefined)current.missedQuestions.push(reason.questionId);
  if(reason.pair)current.observedPairs.push(reason.pair);
  if(reason.cardId)current.relatedCardIds.push(reason.cardId);
  recommendations.set(g.id,current);
 }
 const missedEntries=Object.entries(usageMisses||{});
 for(const [id,answers] of missedEntries){
  const g=groupIndex.get(id);
  if(!answers||typeof answers!=='object'||Array.isArray(answers))continue;
  const keys=g?new Set(questionsFor(g).map(q=>g.kind==='sound'?q.id:q.scene)):new Set();
  for(const [questionId,value] of Object.entries(answers)){
   if(value!==true)continue;
   if(!g||!keys.has(questionId)){unknown.push({groupId:id,questionId});continue;}
   add(g,{questionId});
  }
 }
 // A shape relation is established only when the actual erroneous choice
 // AND expected glyph are in the same curated comparison, not from a count.
 for(const profile of profiles){
  for(const error of profile.rows.flatMap(row=>row.unresolved)){
   if(error.kind!=='glyph-selection'||error.selected.length!==1||error.expected.length!==1)continue;
   const [expected]=error.expected,[selected]=error.selected;
   if(expected===selected||expected!==profile.card.h)continue;
   for(const g of relatedGroupsFor(profile.card).filter(g=>g.kind==='shape')){
    const registered=groupIndex.get(g.id);
    if(!registered||!registered.words.some(w=>w.h===expected)||!registered.words.some(w=>w.h===selected))continue;
    add(registered,{cardId:profile.id,pair:{target:expected,selected,recentCount:error.count,at:error.at}});
   }
  }
 }
 const rows=[...recommendations.values()].map(r=>({...r,missedQuestions:[...new Set(r.missedQuestions)].sort(),
  relatedCardIds:[...new Set(r.relatedCardIds)].sort(),
  observedPairs:r.observedPairs.sort((a,b)=>b.at-a.at||a.target.localeCompare(b.target)||a.selected.localeCompare(b.selected))}));
 return {groups:rows.sort((a,b)=>b.missedQuestions.length-a.missedQuestions.length||b.observedPairs.length-a.observedPairs.length||a.groupId.localeCompare(b.groupId)),unknown};
}

// Personal mistake drawer preview. Do not assign error types to historical
// needsReview/assemblyRetry or to the erroneously chosen distractor.
export function mistakeRecommendations(profiles){
 return profiles.flatMap(p=>{
  const skills=p.rows.filter(r=>r.applicable&&r.unresolved.length).map(r=>({skill:r.skill,errors:r.unresolved}));
  if(!skills.length&&!p.legacyRepair)return [];
  return [{cardId:p.id,key:p.key,skills,legacyRepair:p.legacyRepair,legacyUnclassified:p.legacyRepair&&!skills.length,
   retainedFailures:skills.reduce((sum,s)=>sum+s.errors.reduce((n,e)=>n+e.count,0),0),
   lastErrorAt:Math.max(0,...skills.flatMap(s=>s.errors.map(e=>e.at)))}];
 }).sort((a,b)=>b.retainedFailures-a.retainedFailures||b.lastErrorAt-a.lastErrorAt||a.cardId.localeCompare(b.cardId));
}

const day=86400000;
const plannedWork=plan=>plan.activities.reduce((n,a)=>n+a.plan.reduce((m,p)=>m+p.indices.length,0),0);
const planIds=plan=>plan.targets.map(t=>t.id);
const unique=a=>new Set(a).size===a.length;
// Conservative, review-only workload candidate. A legacy-due target is NEVER
// omitted. Recognition choices/self ratings cannot certify a mastered skill.
// Only objective assembly/composition with separated positive observations AND
// a not-yet-due existing shadow forecast is a candidate for omission.
// Any dependency-bearing task still needed uses the existing FULL planner;
// the previously built skill planner is used only for recognition-only turns.
function skillDecision(profile,forecast,now){
 const applicable=profile.rows.filter(r=>r.applicable&&scheduledSkills.includes(r.skill));
 if(profile.legacyRepair||!applicable.length)return {active:applicable.map(r=>r.skill),deferred:[],reason:'legacy-repair-or-unknown'};
 const deferred=[],checks=[];
 for(const row of applicable){
  if(!['assembly','composition'].includes(row.skill))continue;
  const check={skill:row.skill,reason:'insufficient-successes'};
  checks.push(check);
  if(row.historyAmbiguous||row.historyConflict){check.reason='uncertain-history';continue;}
  if(row.unresolved.length){check.reason='unresolved';continue;}
  const successes=row.evidence.filter(e=>e.objective&&e.outcome==='correct'&&!e.hint);
  const lastFailure=Math.max(-1,...row.evidence.filter(e=>e.outcome==='incorrect'||e.hint).map(e=>e.at));
  const recent=successes.filter(e=>e.at>lastFailure);
  // Proposal threshold (not empirically calibrated): two independent board
  // observations at least one day apart. Do not count compacted reps.
  if(recent.length<2)continue;
  if(recent.at(-1).at-recent[0].at<day){check.reason='under-one-day';continue;}
  const f=forecast(profile,row.skill);
  if(!f||!time(f.due)||f.historyConflict){check.reason='unavailable-forecast';continue;}
  if(f.due<=now){check.reason='already-due';continue;}
  check.reason='eligible';
  deferred.push(row.skill);
 }
 return {active:applicable.map(r=>r.skill).filter(s=>!deferred.includes(s)),deferred,checks,reason:deferred.length?'objective-evidence-and-shadow-not-due':'retain-required-skills'};
}

// Inputs are real relatedDue v2 groups from one detached snapshot. Reserve
// restored/ongoing groups before the caller runs its existing grouping.
// Never reorder the legacy groups or drop any target; a budget exposes the
// remainder as backlog, not a deadline change.
export function planAdaptiveShadow({groups,profiles,now,legacyWorkload,skillPlan,forecast,legacyPoolIds,dependenciesComplete=()=>false,legacyPriority=()=>null,budget=36}){
 if(!time(now)||!Number.isSafeInteger(budget)||budget<1)throw Error('Invalid shadow budget/time');
 const byId=new Map(profiles.map(p=>[p.id,p]));
 const all=groups.flatMap(g=>g.map(idOf));
 if(!unique(all)||groups.some(g=>!g.length||g.length>12))throw Error('Invalid relatedDue groups');
 const plans=[],mistakes=new Map(mistakeRecommendations(profiles).map(x=>[x.cardId,x]));
 for(const cards of groups){
  const ids=cards.map(idOf),legacy=legacyWorkload(cards);
  if(!Number.isSafeInteger(legacy)||legacy<=0||cards.length>1&&legacy>36)throw Error('Invalid relatedDue workload');
  const decisions=cards.map(card=>{
   const id=idOf(card),profile=byId.get(id);
   if(!profile||profile.key!==exactMemoryKey(card))return {id,active:[],deferred:[],reason:'no-exact-profile'};
   return {id,...skillDecision(profile,forecast,now)};
  });
  let proposed=legacy,mode='legacy-full',candidate=null;
  // Keep the full relatedDue group as the budget and ordering unit. Only
  // detach proven recognition targets when no retained board needs them.
  const recognitionOnly=d=>d.reason!=="legacy-repair-or-unknown"&&d.active.length&&d.active.every(s=>s==='face'||s==='meaning');
  let focused=[];
  if(decisions.some(d=>d.deferred.length)&&dependenciesComplete(cards)){
   if(decisions.every(recognitionOnly))focused=decisions;
   else if(legacyPoolIds){
    const eligible=decisions.filter(d=>d.deferred.length&&recognitionOnly(d));
    const retained=cards.filter((_,i)=>!eligible.includes(decisions[i]));
    if(eligible.length&&retained.length){
     const required=new Set(legacyPoolIds(retained));
     focused=eligible.filter(d=>!required.has(d.id));
    }
   }
  }
  const focusIds=focused.map(d=>d.id);
  const focusCards=cards.filter(c=>focusIds.includes(idOf(c)));
  const full=cards.filter(c=>!focusIds.includes(idOf(c)));
  const fullIds=full.map(idOf);
  const pool=focused.length&&full.length?new Set(legacyPoolIds(full)):null;
  if(focused.length&&(!pool||(fullIds.every(id=>pool.has(id))&&focusIds.every(id=>!pool.has(id))&&dependenciesComplete(full)))){
   // Clone card payloads for the planner rather than exposing live profiles.
   const requests=focusCards.map((card,i)=>({id:focusIds[i],card:JSON.parse(JSON.stringify(card)),rows:focused[i].active.map(skill=>({skill}))}));
   const plan=skillPlan(requests);
   const targetSet=new Set(focusIds);
   const expected=new Set(focused.flatMap(d=>d.active.map(s=>JSON.stringify([d.id,s]))));
   const seen=[];
   const valid=plan&&Array.isArray(plan.targets)&&Array.isArray(plan.activities)&&planIds(plan).length===focusIds.length&&unique(planIds(plan))&&planIds(plan).every(id=>targetSet.has(id))&&
    plan.activities.every(a=>Array.isArray(a.pool)&&Array.isArray(a.plan)&&a.plan.every(p=>Array.isArray(p.indices)&&p.indices.length>0&&p.indices.length<=12&&
     Array.isArray(p.prerequisiteIds)&&!p.prerequisiteIds.length&&p.indices.every(i=>{const id=idOf(a.pool[i]),key=JSON.stringify([id,p.skill]);seen.push(key);return expected.has(key);})) )&&
    unique(seen)&&seen.length===expected.size;
   if(valid){
    const count=plannedWork(plan);
    const retainedItems=full.length?legacyWorkload(full):0;
    const total=count+retainedItems;
    if(count>0&&Number.isSafeInteger(retainedItems)&&(!full.length||retainedItems>0)&&total<legacy&&total<=36){
     proposed=total;
     candidate=plan;
     mode=full.length?'candidate-mixed':'candidate-recognition-only';
    }
   }
  }
  const errors=ids.map(id=>mistakes.get(id)).filter(Boolean);
  const priority=legacyPriority(cards);
  const oldest=Math.min(...ids.map(id=>byId.get(id)?.legacyDue??Infinity));
  const band=Number.isFinite(priority)&&Number.isFinite(oldest)?JSON.stringify([priority,Math.floor(oldest/day)]):null;
  plans.push({ids,mode,fullReviewIds:candidate?fullIds:ids,legacyItems:legacy,proposedItems:proposed,decisions,candidate,
   priorityBand:band,legacyPriority:priority,retainedFailures:errors.reduce((sum,e)=>sum+e.retainedFailures,0),
   focusSkills:[...new Set(errors.flatMap(e=>e.skills.map(s=>s.skill)))],focusAccepted:!!candidate});
 }
 // Only promote demonstrated weaknesses within a contiguous, identical
 // legacy-priority AND oldest-deadline day band. No leapfrogging older
 // overdue groups or changing the underlying score into a probability.
 for(let start=0;start<plans.length;){
  const band=plans[start].priorityBand;let end=start+1;
  if(band!==null)while(end<plans.length&&plans[end].priorityBand===band)end++;
  if(end-start>1)plans.splice(start,end-start,...plans.slice(start,end).sort((a,b)=>b.retainedFailures-a.retainedFailures));
  start=end;
 }
 let total=0,take=0;
 for(const p of plans){
  // Always allow the first complete group, even a single-target exception.
  if(take&&total+p.proposedItems>budget)break;
  total+=p.proposedItems;take++;
 }
 const legacy=plans.reduce((n,p)=>n+p.legacyItems,0),proposed=plans.reduce((n,p)=>n+p.proposedItems,0);
 return {mode:'shadow-only',plans,legacyItems:legacy,proposedItems:proposed,itemsAvoided:legacy-proposed,
  today:plans.slice(0,take).map(p=>p.ids),backlog:plans.slice(take).map(p=>p.ids),todayItems:total};
}

// Evaluation of an existing frozen FSRS model on dated, first-choice Recall
// outcomes. No refitting, no fabricated ratings, no learning from the future.
// Only face/meaning/assembly/composition currently have FSRS state. Each
// task modality is reported separately; not a test of unaided retention.
export function evaluateRecallForecasts({profiles,recallEvents,historyFor,canonicalHistory,predict}){
 const current=new Map(profiles.map(p=>[p.key,p]));
 const bySkill=new Map(),excluded={assistedOrSkipped:0,unsupportedSkill:0,ambiguousOrMissing:0,compactedOrUnmeasured:0,invalidPrediction:0};
 for(const e of recallEvents){
  if(e.hint||e.outcome==='skipped'){excluded.assistedOrSkipped++;continue;}
  if(!scheduledSkills.includes(e.skill)){excluded.unsupportedSkill++;continue;}
  const p=current.get(e.key),row=p?.rows.find(r=>r.skill===e.skill);
  if(!p||!row?.applicable||row.historyAmbiguous||row.historyConflict){excluded.ambiguousOrMissing++;continue;}
  const h=historyFor(p.id,e.skill);
  if(!h){excluded.compactedOrUnmeasured++;continue;}
  // Filter raw history before canonical same-board dedup. A later
  // failure on an older board must not rewrite the training prefix.
  if(h.base&&h.base[0]>=e.startedAt){excluded.compactedOrUnmeasured++;continue;}
  const prefix={base:h.base||null,events:list(h.events).filter(x=>Array.isArray(x)&&x[0]<e.startedAt)};
  if(h.observations)prefix.observations=Object.fromEntries(Object.entries(h.observations).filter(([,x])=>Array.isArray(x)&&x[0]<e.startedAt));
  const past=canonicalHistory(prefix);
  if(!past.base&&!past.events.length){excluded.compactedOrUnmeasured++;continue;}
  const f=predict(past,e.startedAt),probability=f?.retrievability;
  if(!Number.isFinite(probability)||probability<0||probability>1||!time(f.due)){excluded.invalidPrediction++;continue;}
  const key=JSON.stringify([e.skill,e.context]),bucket=bySkill.get(key)||{skill:e.skill,context:e.context,n:0,correct:0,predictedSum:0,brierSum:0,dueCount:0,correctWhenDue:0};
  const y=e.outcome==='correct'?1:0;
  bucket.n++;bucket.correct+=y;bucket.predictedSum+=probability;bucket.brierSum+=(probability-y)**2;
  if(f.due<=e.startedAt){bucket.dueCount++;bucket.correctWhenDue+=y;}
  bySkill.set(key,bucket);
 }
 const rows=[...bySkill.values()].map(b=>({skill:b.skill,context:b.context,n:b.n,correct:b.correct,
  observedChoiceAccuracy:b.correct/b.n,meanPrediction:b.predictedSum/b.n,brier:b.brierSum/b.n,dueCount:b.dueCount,correctWhenDue:b.correctWhenDue}));
 return {mode:'retrospective-shadow',outcome:'first-choice-recognition-not-unaided-recall',rows,excluded,
  calibrated:false,reason:rows.length?'Descriptive only; real dated sample and prospectively held-out validation required':'Chưa đủ dữ liệu'};
}

// Composable entry point for a development harness or detached preview.
// The host must apply existing account/epoch/read fences before constructing
// inputs. This function is safe to discard/recompute; never persist its output.
export function buildAdaptiveShadowReport(input){
 const evidence=buildMemoryProfiles(input);
 const comparisons=comparisonRecommendations({...input,groups:input.comparisonGroups,usageMisses:input.navigation?.usageMisses,profiles:evidence.profiles});
 const mistakes=mistakeRecommendations(evidence.profiles);
 const plan=planAdaptiveShadow({...input,profiles:evidence.profiles});
 const evaluation=evaluateRecallForecasts({...input,profiles:evidence.profiles,recallEvents:evidence.recall.events});
 return {version:1,mode:'shadow-only',snapshotAt:input.now,...evidence,mistakes,comparisons,plan,evaluation};
}

const observations={
 'glyph-selection':'Chọn nhầm chữ','word-order':'Đảo thứ tự chữ','word-selection':'Chọn sai chữ khi ghép từ',
 'meaning-selection':'Chọn sai nghĩa','tone-selection':'Chọn sai thanh điệu','reading-selection':'Chọn sai âm đọc',
 'component-selection':'Chọn sai thành phần','component-order':'Đảo thứ tự thành phần',
 'position-selection':'Đặt sai vị trí','structure-selection':'Chọn sai cấu tạo','assistance-needed':'Đã dùng gợi ý'
};
function describeFault(e){
 // Raw events store the observed fault in error. Aggregated lanes use kind.
 const fault=e.error??e.kind;
 const label=observations[fault]||(e.source==='self-rating'?'Đã chọn “Chưa nhớ”':'Cần luyện thêm');
 return fault==='glyph-selection'&&e.selected?.length===1?label+' · Đã chọn '+e.selected[0]:label;
}
export function renderLearningAdvice(body,{kind,profiles,comparisons=[],targets=[],active=false,now}){
 const doc=body.ownerDocument;
 body.replaceChildren();
 function add(parent,tag,text){
  const el=doc.createElement(tag);el.textContent=text;parent.append(el);return el;
 }
 function line(parent,title,note){
  const row=add(parent,'div','');row.className='advice-line';
  add(row,'strong',title);add(row,'small',note);
 }
 function more(i,limit,total,title){
  if(i!==limit)return null;
  const rest=add(body,'details','');add(rest,'summary',title+' ('+(total-limit)+')');return rest;
 }
 if(kind==='card'){
  const profile=profiles[0];
  if(!profile){add(body,'span','Chưa đủ dữ liệu');return;}
  for(const r of profile.rows){
   const notes=[];
   if(r.historyConflict)notes.push('Dữ liệu chưa nhất quán');
   else if(r.historyAmbiguous)notes.push('Chưa tách được lịch sử theo nghĩa');
   if(r.applicable){
    if(r.skill==='context'&&r.readingNote)notes.push(r.readingNote);
    if(r.supportedCorrect)notes.push('Đúng khi có lựa chọn × '+r.supportedCorrect);
    if(r.assistedCorrect)notes.push('Đúng sau gợi ý × '+r.assistedCorrect);
    if(r.skipped)notes.push('Bỏ qua × '+r.skipped);
    const errors=r.evidence.filter(e=>e.error);
    if(errors.length)notes.push('Lỗi gần nhất · '+describeFault(errors.at(-1)));
    if(r.objectiveGood)notes.push('Tự ráp đúng × '+r.objectiveGood);
    const rating=r.evidence.findLast(e=>e.source==='recall-screen'&&typeof e.selfRating==='boolean');
    if(rating)notes.push('Tự đánh giá gần nhất · '+(rating.selfRating?'Đã nhớ':'Chưa nhớ'));
    else if(r.evidence.some(e=>e.source==='self-rating'))notes.push('Có tự đánh giá');
    if(r.historyCompacted)notes.push('Chỉ tính lịch sử còn lưu');
   }
   const [state,badge]=({
    'Đã gặp trong câu':['seen','Đã gặp trong câu'],
    'Cần luyện thêm':['retry','!  Cần luyện'],
    'Có bằng chứng luyện tập':['seen','✓  Đã luyện'],
    'Không áp dụng':['off','—  Không áp dụng']
   })[r.status]||['empty','○  Chưa đủ dữ liệu'];
   const row=add(body,notes.length?'details':'div','');
   row.className='skill-state skill-'+state;
   const head=add(row,notes.length?'summary':'div','');
   add(head,'strong',r.label);
   add(head,'span',badge);
   if(notes.length)add(row,'small',notes.join(' • '));
  }
  return;
 }
 const mistakes=mistakeRecommendations(profiles),lookup=new Map(profiles.map(p=>[p.id,p]));
 let parent=body;
 if(kind==='due'){
  if(!targets.length){add(body,'span','Chưa có thẻ đến hẹn.');return;}
  add(body,'span',(active?'Nhóm đang ôn':'Nhóm đầu tiên')+' · '+targets.length+' thẻ');
 }
 const rows=kind==='due'?targets.map(c=>({profile:lookup.get(idOf(c)),card:c,mistake:mistakes.find(m=>m.cardId===idOf(c))})):
  mistakes.map(m=>({profile:lookup.get(m.cardId),card:lookup.get(m.cardId).card,mistake:m}));
 for(const [i,{profile,card,mistake}] of rows.entries()){
  parent=more(i,5,rows.length,'Xem thêm thẻ')||parent;
  const weak=mistake?.skills.map(s=>SKILL_LABELS[s.skill]+' · '+describeFault(s.errors[0]))||[];
  const late=profile?.legacyDue>0?Math.floor((now-profile.legacyDue)/day):0;
  if(!weak.length)weak.push(mistake?'Chưa đủ dữ liệu để xác định lỗi':active?'Tiếp tục theo bàn đã lưu':'Ôn theo lịch hiện tại');
  if(late>0)weak.push('Quá hạn '+late+' ngày');
  line(parent,card.h+' · '+card.p,weak.join(' • '));
 }
 if(kind!=='mistakes')return;
 if(!rows.length&&!comparisons.length)add(body,'span','Chưa có lỗi cần luyện từ các lượt đã lưu.');
 parent=body;
 for(const [i,g] of comparisons.entries()){
  parent=more(i,4,comparisons.length,'Xem thêm nhóm Bắt mạch')||parent;
  const label={shape:'So nét chữ',sound:'So âm chữ',usage:'Theo tình huống'}[g.kind];
  const link=add(parent,'a',label+' · '+g.title);
  link.href='#review/usage/'+encodeURIComponent(g.groupId);
 }
}
