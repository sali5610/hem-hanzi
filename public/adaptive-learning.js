/* Phase 5 — read-only evidence projection. Not loaded by the live app.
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
 const q=recallEngine.makeQuestion(card,{sessionId:e.sessionId,questionId:e.questionId,modality:e.modality,parts,context:e.context,repairRequired:e.repairRequired,rng:()=>0});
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
  objectiveUnaidedRecall:null,lastObservedAt:null,historyCompacted:false,historyAmbiguous:false,unresolved:[],evidence:[]};
}
function historicalSkill(item,skill,canonicalHistory,now){
 const history=item.memorySrs?.[skill];
 if(!history)return {events:[],compacted:false};
 const h=canonicalHistory(history);
 const events=list(h.events).filter(e=>e[0]<=now).map(([at,id,rating,source])=>({
  id:JSON.stringify([id,skill]),at,source,kind:source==='hint'?'assistance':rating===1?'shadow-again':'shadow-good',outcome:source==='hint'?'assisted':rating===1?'incorrect':'correct',
  objective:source===objectiveSources[skill],hint:source==='hint',error:null
 }));
 return {events,compacted:!!h.base};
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
   if(e.kind==='shadow-good'){row.shadowGood++;if(e.objective)row.objectiveGood++;}
   if(e.kind==='shadow-again'){row.shadowAgain++;if(e.objective)row.objectiveAgain++;}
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
  }else if(e.outcome==='correct'&&!e.hint)lanes.delete(lane);
 }
 row.unresolved=[...lanes.values()].sort((a,b)=>b.at-a.at);
 if(row.applicable&&row.evidence.length)row.status=row.unresolved.length?'Cần luyện thêm':'Có bằng chứng luyện tập';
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
  const key=exactMemoryKey(card),contexts=index.get(id),exact=contexts?.has(key),ambiguous=!exact||contexts.size!==1;
  const rows=MEMORY_SKILLS.map(skill=>emptyRow(skill,scheduledSkills.includes(skill)?skills.includes(skill):!card.radical&&card.kind!=='radical'));
  for(const row of rows){
   if(!row.applicable)continue;
   if(ambiguous&&item.memorySrs?.[row.skill])row.historyAmbiguous=true;
   if(!ambiguous){
    const h=historicalSkill(item,row.skill,canonicalHistory,now);row.historyCompacted=h.compacted;row.evidence.push(...h.events);
   }
   row.evidence.push(...(byKey.get(key)||[]).filter(e=>e.skill===row.skill));
   summarize(row);
  }
  profiles.push({id,key,card,tier:item.tier,legacyDue:item.nextReviewAt,legacyRepair:!!(item.needsReview||item.assemblyRetry),rows});
 }
 return {profiles,recall};
}
