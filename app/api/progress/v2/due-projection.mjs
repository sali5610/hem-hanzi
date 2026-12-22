/* Generated from the exact browser FSRS replay functions; parity checked by tests. */
import * as FSRS from 'ts-fsrs';
const SRS_DAY=86400000;
const SRS_TARGET=0.90;
const SRS_HISTORY_LIMIT=8;
const SRS_ALGORITHM='fsrs-6/ts-fsrs@5.4.1';
// Core skills have a Game 1–3 planner. Supplemental skills use their own
// question-based assessment, never a fabricated construction-game grade.
const SRS_SKILLS=['face','meaning','assembly','composition'];
const SRS_SUPPLEMENTAL=['reading','context'];
const SRS_ALL_SKILLS=[...SRS_SKILLS,...SRS_SUPPLEMENTAL];
const SRS_LABELS={face:'Nhận diện mặt chữ',meaning:'Ghi nhớ nghĩa',assembly:'Ráp cấu tạo chữ',composition:'Ghép từ',reading:'Nhận diện âm đọc',context:'Dùng từ theo ngữ cảnh'};
const SRS_RATING={again:1,good:3};
let memoryScheduler;
const srsStateCache=new WeakMap();
function srsEngine(){
 if(!memoryScheduler){
  if(typeof FSRS==='undefined'||typeof FSRS.fsrs!=='function')throw Error('Pinned FSRS bundle missing');
  memoryScheduler=FSRS.fsrs({request_retention:SRS_TARGET,enable_fuzz:false,enable_short_term:true,learning_steps:['10m'],relearning_steps:['10m']});
 }
 return memoryScheduler;
}
function srsPack(card){
 return [Number(card.due),card.stability,card.difficulty,card.elapsed_days,card.scheduled_days,card.reps,card.lapses,card.learning_steps,card.state,Number(card.last_review)||null];
}
function srsUnpack(a){
 return {due:a[0],stability:a[1],difficulty:a[2],elapsed_days:a[3],scheduled_days:a[4],reps:a[5],lapses:a[6],learning_steps:a[7],state:a[8],last_review:a[9]??undefined};
}
function srsCompare(a,b){return a[0]-b[0]||(a[1]<b[1]?-1:a[1]>b[1]?1:0)}
function srsValidEvent(e){
 return Array.isArray(e)&&e.length===4&&Number.isSafeInteger(e[0])&&e[0]>=0&&typeof e[1]==='string'&&e[1].length>0&&e[1].length<=96&&[1,3].includes(e[2])&&typeof e[3]==='string'&&e[3].length<=16;
}
function srsValidCheckpoint(c){
 return Array.isArray(c)&&c.length===3&&Number.isSafeInteger(c[0])&&c[0]>=0&&typeof c[1]==='string'&&Array.isArray(c[2])&&c[2].length===10&&c[2].every((n,i)=>i===9?n===null||Number.isFinite(n):Number.isFinite(n))&&c[2][0]>=0&&c[2][1]>0&&c[2][2]>=1&&c[2][2]<=10;
}
// Storage V2 retains the original legacy checkpoint and event array verbatim.
// New evidence has a stable content identity within the card/skill scope.
// It never replaces or truncates an existing event.
function srsObservationId(event){return JSON.stringify(event);}
function srsRetainedEvents(history){
 const observations=history?.observations;
 if(!observations||typeof observations!=='object'||Array.isArray(observations))return [];
 return Object.entries(observations).filter(([id,e])=>srsValidEvent(e)&&id===srsObservationId(e)).map(([,e])=>e);
}
function srsCanonicalHistory(history){
 const base=srsValidCheckpoint(history?.base)?history.base:null;
 const events=new Map();
 for(const event of [...(Array.isArray(history?.events)?history.events:[]),...srsRetainedEvents(history)]){
  if(!srsValidEvent(event)||base&&srsCompare(event,base)<=0)continue;
  const old=events.get(event[1]);
  // One board/skill = one observation. A mistake or hint beats a later success.
  if(!old||event[2]<old[2]||event[2]===old[2]&&(srsCompare(event,old)<0||event[0]===old[0]&&event[3]<old[3]))events.set(event[1],event);
 }
 return {base,events:[...events.values()].sort(srsCompare)};
}
function srsNext(state,event){
 const at=event[0];
 const current=state?srsUnpack(state):FSRS.createEmptyCard(at);
 const next=srsEngine().next(current,at,event[2]).card;
 const packed=srsPack(next);
 if(event[2]===SRS_RATING.good&&event[3]==='self-report'&&packed[0]>at+SRS_DAY){packed[0]=at+SRS_DAY;packed[4]=1;}
 if(!srsValidCheckpoint([at,event[1],packed]))throw Error('Invalid FSRS state');
 return packed;
}
// Replay the same admission policy after offline merge as on interactive
// input. Two devices may independently accept a good rating against an
// outdated deadline; replay must not give both spaced-review credit.
function srsReplayStep(state,event){
 if(state){
  if(event[0]<(state[9]||0))return state;
  if(event[0]<state[0]){
   if(event[2]===SRS_RATING.good)return state;
   if(state[8]===FSRS.State.Learning||state[8]===FSRS.State.Relearning)return state;
  }
 }
 return srsNext(state,event);
}
function srsFold(history){
 if(history&&srsStateCache.has(history))return srsStateCache.get(history);
 const clean=srsCanonicalHistory(history);
 let state=clean.base?.[2]||null;
 for(const event of clean.events)state=srsReplayStep(state,event);
 if(history)srsStateCache.set(history,state);
 return state;
}
function srsMergeAliasHistory(histories){
 const valid=histories.filter(h=>h&&typeof h==='object');
 if(!valid.length)return {history:undefined,conflict:false};
 if(valid.length===1)return {history:valid[0],conflict:false};
 const bases=[...new Map(valid.map(h=>srsValidCheckpoint(h.base)?[JSON.stringify(h.base),h.base]:['null',null])).values()].filter(Boolean);
 // A compacted history cannot be unfolded. Use the most recent actual
 // checkpoint; ties choose lower stability, then deterministic tuple order.
 // Older checkpoints and every source event remain stored, never summed.
 bases.sort((a,b)=>b[0]-a[0]||a[2][1]-b[2][1]||a[2][0]-b[2][0]||JSON.stringify(a).localeCompare(JSON.stringify(b)));
 const base=bases[0]||null,events=new Map();
 for(const h of valid)for(const e of [...(Array.isArray(h.events)?h.events:[]),...srsRetainedEvents(h)])if(srsValidEvent(e))events.set(JSON.stringify(e),e);
 return {history:{base,events:[...events.values()].sort((a,b)=>srsCompare(a,b)||a[2]-b[2]||a[3].localeCompare(b[3]))},conflict:bases.length>1};
}

export function projectMeasuredSkills(items){
 const rows=[];
 for(const skill of SRS_ALL_SKILLS){
  const merged=srsMergeAliasHistory(items.map(x=>x?.memorySrs?.[skill]));
  const state=srsFold(merged.history);
  if(state)rows.push({skill,dueAt:state[0],state,conflict:merged.conflict});
 }
 return rows;
}
