/* Hẻm Hanzi memory model, FSRS-6 via integrity-pinned ts-fsrs 5.4.1.
 * This module owns memory states, not lesson completion or collectibles.
 * Phase 1 records real observations in parallel with the existing schedule.
 * No production dates or tiers are changed until the activation gate is reviewed.
 */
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
const SRS_ACTIVE=true; // Phase 5 activation approved 2026-12-19: FSRS schedules due review, recall feeds FSRS, 60 cards per day.
let memoryScheduler;
const srsStateCache=new WeakMap();
function srsEngine(){
 if(!memoryScheduler){
  if(typeof FSRS==='undefined'||typeof FSRS.fsrs!=='function')throw Error('Pinned FSRS bundle missing');
  memoryScheduler=FSRS.fsrs({request_retention:SRS_TARGET,enable_fuzz:false,enable_short_term:true,learning_steps:['10m'],relearning_steps:['10m']});
 }
 return memoryScheduler;
}
function srsRequiredSkills(card,hasAssembly=true){
 if(card.radical||card.kind==='radical'||card.pos==='Bộ thủ')return ['face','meaning'];
 if([...String(card.h||'')].length>1)return ['face','meaning','composition'];
 return hasAssembly?['face','meaning','assembly']:['face','meaning'];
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
function srsRetainsEvidence(){return typeof gameStorage!=='undefined'&&gameStorage.retainsSrsEvidence===true;}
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
function srsCompact(history){
 if(history?.observations||srsRetainsEvidence())return history;
 const clean=srsCanonicalHistory(history);
 let state=clean.base?.[2]||null;
 while(clean.events.length>SRS_HISTORY_LIMIT){
  const event=clean.events.shift();
  state=srsReplayStep(state,event);
  clean.base=[event[0],event[1],state];
 }
 return clean;
}
function srsObserve(history,event,retain=srsRetainsEvidence()){
 if(!srsValidEvent(event))throw Error('Invalid memory observation');
 const clean=srsCanonicalHistory(history);
 if(clean.base&&srsCompare(event,clean.base)<=0)return history||clean;
 const same=clean.events.find(e=>e[1]===event[1]);
 if(same&&same[2]<=event[2])return history||clean;
 const state=srsFold(history);
 // Early successes are useful practice, not extra spaced repetitions.
 // Relearning becomes eligible again once its actual FSRS due time is reached.
 if(!same&&event[2]===SRS_RATING.good&&state&&event[0]<state[0])return history||clean;
 if(!same&&state&&event[0]<(state[9]||0)){
  // Offline merge replays historical events; interactive inputs must not time-travel.
  return history||clean;
 }
 // Repeating an already-failed task before its relearning appointment
 // does not keep demoting it. A later independent lapse is still recorded.
 if(!same&&event[2]===SRS_RATING.again&&state&&event[0]<state[0]&&
    (state[8]===FSRS.State.Learning||state[8]===FSRS.State.Relearning))return history||clean;
 if(retain){
  // Keep legacy evidence untouched; do not synthesize observations for
  // events already lost to a historical compacted checkpoint.
  const id=srsObservationId(event);
  if(Object.prototype.hasOwnProperty.call(history?.observations||{},id))return history;
  return {...(history||{base:null,events:[]}),observations:{...history?.observations,[id]:event}};
 }
 // Preserve older retained maps verbatim on the legacy path. Append only
 // the new event, without duplicating it as a JSON-encoded object key or
 // advancing a checkpoint past evidence from another offline device.
 if(history?.observations)return {...history,events:[...(Array.isArray(history.events)?history.events:[]),event]};
 return srsCompact({base:clean.base,events:[...clean.events,event]});
}

// Canonical memory is a read projection over reviewed aliases, never a
// destructive rewrite of collection IDs or historical boards.
let srsIdentityRegistry=null,srsAliasGroups=new Map(),srsSharedCache=new WeakMap();
function srsSetIdentityRegistry(registry){
 srsIdentityRegistry=registry;srsAliasGroups=new Map();srsSharedCache=new WeakMap();
 for(const [id,canonical] of registry.aliases){
  if(!srsAliasGroups.has(canonical))srsAliasGroups.set(canonical,[]);
  srsAliasGroups.get(canonical).push(id);
 }
}
function srsIdentity(id,item){
 return srsRetainsEvidence()&&srsIdentityRegistry?srsIdentityRegistry.resolve(id,item):id;
}
function srsAliasItems(item,id){
 if(!item||!srsRetainsEvidence()||!srsIdentityRegistry||typeof book==='undefined')return item?[item]:[];
 const canonical=srsIdentity(id,item),ids=srsAliasGroups.get(canonical)||[];
 const result=[item],seen=new Set([item]);
 for(const otherId of ids){
  const other=book[otherId];
  if(other&&!seen.has(other)&&srsIdentity(otherId,other)===canonical){seen.add(other);result.push(other);}
 }
 return result;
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
function srsSharedItem(item,id){
 if(!item)return item;
 const items=srsAliasItems(item,id??(typeof cardId==='function'?cardId(item):item.senseId||item.h));
 if(items.length<2)return item;
 // Alias history objects are immutable on accepted observation. Include
 // every constituent reference and fallback/mistake flag so a change on
 // another alias invalidates the projection, even within the same session.
 const signature=items.flatMap(x=>[x,...SRS_ALL_SKILLS.map(skill=>x.memorySrs?.[skill]),x.memoryInitialDue,x.memoryLegacyDue,x.nextReviewAt,x.needsReview,x.assemblyRetry]);
 const cached=srsSharedCache.get(item);
 if(cached&&cached.signature.length===signature.length&&signature.every((x,i)=>Object.is(x,cached.signature[i])))return cached.value;
 const memorySrs={},memoryConflicts=[];
 for(const skill of SRS_ALL_SKILLS){
  const merged=srsMergeAliasHistory(items.map(x=>x.memorySrs?.[skill]));
  if(merged.history)memorySrs[skill]=merged.history;
  if(merged.conflict)memoryConflicts.push(skill);
 }
 const dates=items.map(srsFallbackDue).filter(Number.isFinite);
 const value={...item,memorySrs,memoryConflicts,memoryInitialDue:dates.length?Math.min(...dates):0,
  needsReview:items.some(x=>x.needsReview),assemblyRetry:items.some(x=>x.assemblyRetry)};
 srsSharedCache.set(item,{signature,value});
 return value;
}
// Choose a stable representative for each reviewed sense. Preserve the
// actual legacy ID in a board/session; never re-key a saved checkpoint.
function srsUniqueEntries(entries){
 const map=new Map();
 for(const e of entries){
  const key=srsIdentity(e.id,e.item||e.card),old=map.get(key);
  const rank=x=>[Number(!!x.card.support||!!x.card.wordComponent),x.id];
  const a=rank(e),b=old&&rank(old);
  if(!old||a[0]<b[0]||a[0]===b[0]&&a[1]<b[1])map.set(key,e);
 }
 return [...map.values()];
}

function srsPrediction(history,now){
 const state=srsFold(history);
 if(!state)return null;
 const R=srsEngine().get_retrievability(srsUnpack(state),Math.max(now,state[9]||0),false);
 const historyView=srsEvidenceProfile(history,state);
 return {due:state[0],stability:state[1],difficulty:state[2],retrievability:R,reviews:state[5],lapses:state[6],...historyView};
}
// Only accepted replay events can be used to describe evidence. Legacy compact
// checkpoints do not retain the source, so do not invent one.
const srsEvidenceCache=new WeakMap();
function srsEvidenceProfile(history,state){
 if(history&&srsEvidenceCache.has(history))return srsEvidenceCache.get(history);
 const canonical=srsCanonicalHistory(history);let replay=canonical.base?.[2]||null,source=null,verified=false,rating=null,lastEvent=null;
 for(const event of canonical.events){
  const next=srsReplayStep(replay,event);
  if(next===replay)continue;
  replay=next;source=event[3];rating=event[2];lastEvent=event;
  verified=rating===SRS_RATING.good&&['assembly','word-build','image-match','recall','recall-choice','reading-choice','context-choice'].includes(source);
 }
 const result={source,rating,verified,lastEvent,lastReview:state[9],learning:state[8]===FSRS.State.Learning||state[8]===FSRS.State.Relearning};
 if(history)srsEvidenceCache.set(history,result);
 return result;
}
// The first accepted core observation on this version freezes the remaining
// unmeasured skills' actual inherited appointment. Never use the moving
// minimum of measured skills as another skill's input. Old saves with no
// snapshot retain their existing fallback until real evidence is accepted.
function srsFallbackDue(item){
 if(Number.isFinite(item.memoryInitialDue))return item.memoryInitialDue;
 const frozen=Number.isFinite(item.memoryLegacyDue)?item.memoryLegacyDue:0,live=Number.isFinite(item.nextReviewAt)?item.nextReviewAt:0;
 return Math.max(frozen,live);
}
function srsProjection(item,skills,now=Date.now()){
 item=srsSharedItem(item);
 return srsProjectShared(item,skills,now);
}
function srsProjectShared(item,skills,now){
 const fallback=srsFallbackDue(item);
 const rows=skills.map(skill=>({skill,...(srsPrediction(item.memorySrs?.[skill],now)||{due:fallback,retrievability:null,stability:null,difficulty:null,reviews:0,lapses:0}),historyConflict:!!item.memoryConflicts?.includes(skill)}));
 const due=rows.length?Math.min(...rows.map(row=>row.due)):fallback;
 const dueSkills=rows.filter(row=>row.due<=now).map(row=>row.skill);
 const assessed=rows.filter(row=>row.retrievability!==null);
 const risk=assessed.length?Math.min(...assessed.map(row=>row.retrievability)):null;
 // Never infer an unmeasured probability from a legacy tier.
 return {rows,due,dueSkills,risk,complete:assessed.length===rows.length&&!rows.some(row=>row.historyConflict)};
}
function srsTierCandidate(projection){
 if(!projection.complete||!projection.rows.length)return null;
 const s=Math.min(...projection.rows.map(row=>row.stability));
 return s>=45?3:s>=14?2:s>=3?1:0;
}
// Keep unknown recall separate from an estimated probability. Prioritize
// measured low recall first, then older unmeasured appointments; an
// unmeasured card is not assigned a fictitious 0% or 100% recall.
function srsDueCandidates(entries,now){
 const candidates=[];
 for(const entry of srsUniqueEntries(entries)){
  const item=srsSharedItem(entry.item,entry.id);
  const fallback=srsFallbackDue(item);
  // Index deadlines by cached immutable FSRS state; compute time-varying
  // recall probability only for due skills. No persisted derived data can
  // become stale after merge/reset; rebuilding is deterministic.
  const dueSkills=entry.skills.filter(skill=>(srsFold(item.memorySrs?.[skill])?.[0]??fallback)<=now);
  if(!dueSkills.length)continue;
  const due=srsProjectShared(item,dueSkills,now).rows;
  if(!due.length)continue;
  const assessed=due.filter(row=>row.retrievability!==null);
  candidates.push({id:entry.id,card:entry.card,rows:due,due:Math.min(...due.map(row=>row.due)),
   risk:assessed.length?Math.min(...assessed.map(row=>row.retrievability)):null});
 }
 return candidates.sort((a,b)=>
  Number(a.risk===null)-Number(b.risk===null)||
  (a.risk===null?0:a.risk-b.risk)||a.due-b.due||
  (a.id<b.id?-1:a.id>b.id?1:0));
}
// Reward rank is a collectible, never a scheduling input. Only fully
// measured cards can qualify for higher ranks; grandfather old ranks until
// actual failed evidence, with at most one rank lost per accepted lapse.
function srsRankAfterObservation(tier,projection,rating,skill,source){
 const old=Math.max(0,Math.min(3,Number(tier)||0)),candidate=srsTierCandidate(projection);
 // A verified lapse on one known lane is enough to demote once, even if
 // other skills have never been tested. Missing data alone is not a lapse.
 if(rating===SRS_RATING.again){
  if(source==='hint')return old;
  const rows=projection.rows.filter(row=>(!skill||row.skill===skill)&&!row.historyConflict&&Number.isFinite(row.stability));
  const threshold=[0,3,14,45][old];
  return old&&rows.some(row=>row.stability<threshold)?old-1:old;
 }
 // Recognition/build evidence is valid for its own task, not for free
 // production. Self-report alone cannot certify a new collectible rank.
 if(rating===SRS_RATING.good&&candidate!==null&&projection.rows.every(row=>row.verified!==false))return Math.max(old,candidate);
 return old;
}
// The projection is read-only; the current release preserves legacy dates.
function srsRecordItem(item,skill,event,legacyDue){
 if(!SRS_ALL_SKILLS.includes(skill))return false;
 const prior=item.memorySrs?.[skill];
 let updated;
 const shared=srsSharedItem(item);
 if(shared!==item){
  const aggregate=shared.memorySrs?.[skill];
  if(srsObserve(aggregate,event,true)===aggregate)return false;
  updated={...(prior||{base:null,events:[]}),observations:{...prior?.observations,[srsObservationId(event)]:event}};
 }else updated=srsObserve(prior,event);
 if(prior===updated)return false;
 if(SRS_SKILLS.includes(skill)){
  if(!Number.isFinite(item.memoryInitialDue)){
   const fallback=srsFallbackDue(item);
   item.memoryInitialDue=Number.isFinite(item.memoryLegacyDue)||Number.isFinite(item.nextReviewAt)?fallback:Number.isFinite(legacyDue)?legacyDue:event[0]+SRS_DAY;
  }
  if(!Number.isFinite(item.memoryLegacyDue))item.memoryLegacyDue=Number.isFinite(legacyDue)?legacyDue:event[0]+SRS_DAY;
 }
 item.memorySrs={...item.memorySrs,[skill]:updated};
 item.memoryAlgorithm=SRS_ALGORITHM;
 return true;
}
