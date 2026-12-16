/* Phase 4.6 — assessment evidence, deliberately not an SRS event.
 * Pure validation and append-only union for future adaptive consumers.
 * A valid record is internally consistent, not proof of unaided recall or
 * authentication. Only the live engine can replay the frozen answer key.
 */
const modes=['meaning-to-glyph','glyph-to-meaning','glyph-to-reading','structure'];
const str=x=>typeof x==='string'&&x.length>0&&x.length<=8192;
const time=x=>Number.isFinite(x)&&x>=0;
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const keys=(x,allowed)=>plain(x)&&Object.keys(x).every(k=>allowed.includes(k));
const canonical=x=>Array.isArray(x)?x.map(canonical):plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function validateRecallEvidence(e){
 if(!keys(e,['id','version','sessionId','questionId','cardId','context','modality','outcome','support','selfRating','objectiveUnaidedRecall','points','qualified','repairRequired','evidenceVersion','source','attempt','preRevealSelfReport','evidenceKind','optionsShown','hintUsed','answerRevealed','question','selected','startedAt','answeredAt','ratedAt','deadline','revision']))return false;
 if(e.version!==1||e.evidenceVersion!==1||e.source!=='recall-screen'||e.attempt!==1||![e.sessionId,e.questionId,e.cardId].every(str)||e.id!==JSON.stringify([e.sessionId,e.questionId,e.cardId])||!['due','cumulative'].includes(e.context)||!modes.includes(e.modality)||!['correct','incorrect','skipped'].includes(e.outcome)||e.objectiveUnaidedRecall!==null||e.preRevealSelfReport!==null||e.answerRevealed!==true)return false;
 if(![e.selfRating,e.qualified,e.repairRequired,e.optionsShown,e.hintUsed].every(v=>typeof v==='boolean')||e.hintUsed&&!e.optionsShown||e.outcome!=='skipped'&&!e.optionsShown)return false;
 const kind=e.outcome==='skipped'?'skipped':e.outcome==='incorrect'?'incorrect':e.hintUsed?'assisted-recognition':'recognition-with-choices';
 const points=(e.outcome==='correct'?2:0)+(e.selfRating?1:0);
 if(e.evidenceKind!==kind||e.support!==(e.hintUsed?'hint':e.optionsShown?'choices':'none')||e.points!==points||e.qualified!==(points===3&&!e.hintUsed&&!e.repairRequired))return false;
 const q=e.question;
 if(!keys(q,['version','prompt','options','ordered','selectionCount','hasHint'])||q.version!==1||!str(q.prompt)||typeof q.ordered!=='boolean'||typeof q.hasHint!=='boolean'||(e.hintUsed&&!q.hasHint)||!Number.isInteger(q.selectionCount)||q.selectionCount<1||q.selectionCount>4||q.ordered!==(q.selectionCount>1)||q.ordered&&e.modality!=='meaning-to-glyph'||!Array.isArray(q.options)||q.options.length<q.selectionCount+3||q.options.length>12)return false;
 if(q.options.some(o=>!keys(o,['id','label'])||!str(o.id)||!str(o.label))||new Set(q.options.map(o=>o.id)).size!==q.options.length)return false;
 if(!Array.isArray(e.selected)||new Set(e.selected).size!==e.selected.length||e.selected.some(id=>!q.options.some(o=>o.id===id))||e.selected.length!==(e.outcome==='skipped'?0:q.selectionCount))return false;
 if(!time(e.startedAt)||!(e.answeredAt===null||time(e.answeredAt)&&e.answeredAt>=e.startedAt)||!(e.ratedAt===null||time(e.ratedAt)&&e.answeredAt!==null&&e.ratedAt>=e.answeredAt))return false;
 if(e.context==='due')return time(e.deadline)&&e.deadline<=e.startedAt&&str(e.revision);
 return !Object.hasOwn(e,'deadline')&&!Object.hasOwn(e,'revision')&&!e.repairRequired;
}
export function mergeRecallEvidence(left,right){
 if(!Array.isArray(left)||!Array.isArray(right))return {status:'invalid'};
 const map=new Map();
 for(const e of [...left,...right]){
  if(!validateRecallEvidence(e))return {status:'invalid'};
  if(map.has(e.id)&&!same(map.get(e.id),e))return {status:'conflict',id:e.id};
  map.set(e.id,e);
 }
 return {status:'merged',events:[...map.values()].sort((a,b)=>a.startedAt-b.startedAt||a.id.localeCompare(b.id))};
}
export function summarizeRecallEvidence(events){
 const merged=mergeRecallEvidence(events,[]);
 if(merged.status!=='merged')return merged;
 const counts=new Map();
 for(const e of merged.events){
  const key=JSON.stringify([e.cardId,e.modality,e.context]);
  const row=counts.get(key)||{cardId:e.cardId,modality:e.modality,context:e.context,attempts:0,correctWithChoices:0,correctWithHint:0,incorrect:0,skipped:0,selfReportedRemembered:0,hintUses:0,qualified:0,objectiveUnaidedRecall:null};
  row.attempts++;if(e.evidenceKind==='recognition-with-choices')row.correctWithChoices++;
  if(e.evidenceKind==='assisted-recognition')row.correctWithHint++;
  if(e.outcome==='incorrect')row.incorrect++;if(e.outcome==='skipped')row.skipped++;
  if(e.selfRating)row.selfReportedRemembered++;if(e.hintUsed)row.hintUses++;if(e.qualified)row.qualified++;
  counts.set(key,row);
 }
 return {status:'summarized',rows:[...counts.values()]};
}
