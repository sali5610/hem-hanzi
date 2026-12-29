// Collectibles and spaced review track mastery by card.
const tierNames=['Thẻ giấy','Dấu son','Khung chạm','Khung vàng'];
const reviewIntervals=[1,3,7,14].map(n=>n*86400000);
for(const d of Object.values(book))if(!d.memoryVersion){
 d.memoryVersion=1;d.tier=0;d.upgradeTimes=[];
 // Legacy rounds have no dates: preserve ownership without inventing spaced reviews.
 d.lastQualifiedAt=d.cleanRounds>0?Date.now():null;
 d.nextReviewAt=d.lastQualifiedAt?d.lastQualifiedAt+reviewIntervals[0]:0;
}
// Merged histories can temporarily contain more than eight observations.
// Fold excess observations into the checkpoint before writing the next local
// snapshot. Do not change ownership, rank or legacy due dates during load.
for(const item of Object.values(book))for(const [skill,history] of Object.entries(item.memorySrs||{})){
 if(!srsRetainsEvidence()&&!history?.observations&&SRS_ALL_SKILLS.includes(skill)&&history?.events?.length>SRS_HISTORY_LIMIT)item.memorySrs[skill]=srsCompact(history);
}
gameStorage.setItem('hanzi-garden-v1',JSON.stringify(book));
// Record evidence separately from the legacy reward/grade flow. Until
// activation, no forecast changes ownership, tiers, dates or board order.
// Derived state is authoritative when enabled; compatibility fields are
// projections, not inputs for a measured skill. Do not mutate on read.
function srsCardStatus(item,card=item,now=Date.now()){
 if(!item)return {due:0,rows:[],complete:false,risk:null,dueSkills:[]};
 const source=card||item;
 const skills=typeof srsCardSkills==='function'?srsCardSkills(source):srsRequiredSkills(source);
 return srsProjection(item,skills,now);
}
function srsHasMistake(item,card=item,now=Date.now()){
 if(!item)return false;
 const projection=srsCardStatus(item,card,now);
 item=srsSharedItem(item);
 const repair=!!item.assemblyRetry&&projection.rows.some(row=>row.skill==='assembly');
 if(repair)return true; // explicit failed assembly may exist even if an early FSRS rating was rejected
 return projection.rows.some(row=>{
  const state=srsFold(item.memorySrs?.[row.skill]);
  return state?row.learning&&row.rating===SRS_RATING.again:
   !!item.needsReview;
 });
}
function srsApplyRewardProjection(item,rating,now=Date.now(),skill,source){
 const projection=srsCardStatus(item,item,now),previous=item.tier||0;
 item.nextReviewAt=projection.due;
 item.tier=srsRankAfterObservation(previous,projection,rating,skill,source);
 if(item.tier>previous){
  (item.upgradeTimes||=[]).push({tier:item.tier,at:now});
  item.lastReward={round:roundToken,newCard:!!(item.lastReward?.round===roundToken&&item.lastReward.newCard),upgrade:true};
 }
 // Do not clear historical mistake flags for unmeasured skills. The new
 // mistake drawer derives its state from per-skill observations.
 if(projection.complete)item.needsReview=srsHasMistake(item);
}
function srsCurrentGameSkill(){
 if(typeof playSession!=='undefined'&&playSession?.context.adaptiveSrs)return srsSessionSkill();
 return mode===0?'face':mode===1?'meaning':mode===3?'composition':mode===4?'assembly':null;
}
function srsObservationEligible(card,owned){
 if(typeof playSession!=='undefined'&&playSession?.context.adaptiveSrs){
  return currentView==='play'&&!!roundToken&&reviewBoardCards(playSession,playSession.index,playSession.page).some(c=>cardId(c)===cardId(card));
 }
 return typeof playSession!=='undefined'&&playSession&&currentView==='play'&&
  !!roundToken&&(!playSession.context.dueBatch||!owned||playSession.context.reviewIds?.includes(cardId(card)));
}
function srsCaptureEvidence(item,skill,good,source,legacyDue){
 if(!item||!skill)return false;
 try{
  const rating=good?SRS_RATING.good:SRS_RATING.again,now=Date.now();
  const changed=srsRecordItem(item,skill,[now,playSession?.context.adaptiveSrs?srsBoardToken(playSession):roundToken,rating,source],legacyDue);
  if(changed&&SRS_ACTIVE)srsApplyRewardProjection(item,rating,now,skill,source);
  return changed;
 }catch(error){
  // Fail open to the established learner flow; CI treats model errors as failures.
  console.error('Could not record adaptive memory evidence',error);if(gameStorage.atomicActions)throw error;return false;
 }
}
// Reconstructing an owned prerequisite is practice, not a fresh
// spaced-repetition success. Genuine mistakes and new acquisitions still
// use the existing evidence path.
function srsOwnedRepairPrerequisite(id,owned){
 const s=typeof playSession!=='undefined'&&playSession;
 return !!(owned&&s?.context?.recallFullRepair&&s.activities[s.index]?.plan?.[s.page]?.prerequisiteIds?.includes(id));
}
function srsCaptureGame(card,item,success,assisted,owned,legacyDue){
 if(!srsObservationEligible(card,owned))return false;
 if(mode===3&&!success&&cardId(card)!==cardId(activeWords[wordIndex]||card))return false;
 const skill=srsCurrentGameSkill();
 if(!skill||mode===0)return false; // hidden pair matching measures exposure, not recall
 if(mode===1){
  // A wrong pairing does not identify which of two cards was forgotten.
  // In review, take the learner's explicit rating instead of double-scoring.
  if(practice||!success||assisted||item.wrongRound===roundToken)return false;
  return srsCaptureEvidence(item,skill,true,'image-match',legacyDue);
 }
 if(playSession?.context.adaptiveSrs&&(!success||assisted)){
  (playSession.skillFailures||={})[srsAnswerKey(cardId(card),skill)]=true;
  navPersist();
 }
 if(success&&!assisted&&srsOwnedRepairPrerequisite(cardId(card),owned))return false;
 return srsCaptureEvidence(item,skill,success&&!assisted,assisted?'hint':mode===4?'assembly':'word-build',legacyDue);
}
function srsCaptureRecall(id,remembered){
 const item=book[id];
 if(!item||!srsObservationEligible(item,true))return false;
 const skill=srsCurrentGameSkill();
 if(!skill)return false;
 const adaptive=playSession?.context.adaptiveSrs;
 const hinted=(adaptive||SRS_ACTIVE)&&roundHinted.has(item.h);
 const failed=adaptive&&playSession.skillFailures?.[srsAnswerKey(id,skill)];
 if(hinted&&adaptive)(playSession.skillFailures||={})[srsAnswerKey(id,skill)]=true;
 if(remembered&&!hinted&&!failed&&srsOwnedRepairPrerequisite(id,!(item.lastReward?.round===roundToken&&item.lastReward.newCard)))return false;
 const changed=srsCaptureEvidence(item,skill,remembered&&!hinted&&!failed,hinted?'hint':'self-report',item.nextReviewAt);
 if(changed)persist();
 return changed;
}
// Game 3 can select unrelated distractor tiles. The target owns the
// failure; a new uncollected target may have evidence before acquisition.
function srsCaptureWordFailure(target,assisted=false){
 if(!target)return;
 const id=cardId(target),prior=book[id]||{},owned=!!(prior.seen||prior.cleanRounds);
 if(!srsObservationEligible(target,owned))return;
 const item=book[id]={...target,...prior,memoryVersion:1,tier:prior.tier||0,seen:prior.seen||0,wrong:prior.wrong||0,upgradeTimes:prior.upgradeTimes||[]};
 if(!Number.isFinite(item.memoryLegacyDue))item.memoryLegacyDue=Number.isFinite(item.nextReviewAt)?item.nextReviewAt:Date.now()+SRS_DAY;
 srsCaptureGame(target,item,false,assisted,owned,item.memoryLegacyDue);
 if(SRS_ACTIVE){
  if(item.wrongRound!==roundToken)item.wrong++;
  item.wrongRound=roundToken;
 }
 persist();
}
function adaptiveRewardRecord(d,success,assisted){
 const id=cardId(d),prior=book[id]||{},now=Date.now(),owned=!!(prior.seen||prior.cleanRounds);
 // Wrong matches are ambiguous; no memory rating for either distractor.
 // Word-building errors are recorded once against the prompt by its caller.
 if(!success&&(mode===1||mode===3))return;
 const item=book[id]={...d,...prior,firstLesson:Math.min(prior.firstLesson||99,d.lesson||99),memoryVersion:1,tier:prior.tier||0,seen:prior.seen||0,wrong:prior.wrong||0,upgradeTimes:prior.upgradeTimes||[]};
 if(!Number.isFinite(item.memoryLegacyDue))item.memoryLegacyDue=Number.isFinite(prior.nextReviewAt)?prior.nextReviewAt:now+SRS_DAY;
 if(success){
  if(!owned){item.collectedAt=now;item.lastReward={round:roundToken,newCard:true,upgrade:false};}
  if(!practice||!owned)item.seen++;
 }else{
  if(item.wrongRound!==roundToken)item.wrong++;
  item.wrongRound=roundToken;
  if(mode===4&&!assisted)item.wrongAssemblyRound=roundToken;
 }
 srsCaptureGame(d,item,success,assisted,owned,item.memoryLegacyDue);
 // Even exposure-only cards retain a real migration/introduction deadline.
 item.nextReviewAt=srsCardStatus(item,d,now).due;
 persist();
}
function rewardRecord(d,success,assisted=false){
 if(SRS_ACTIVE)return adaptiveRewardRecord(d,success,assisted);
 const wrongAssembly = !success && mode === 4;
 if(!wrongAssembly && typeof playSession!=="undefined"&&playSession&&practice&&book[cardId(d)]&&currentView==="play"){
  const item=book[cardId(d)];
  if(srsCaptureGame(d,item,success,assisted,true,item.nextReviewAt))persist();
  return;
 }
 const prior=book[cardId(d)]||{},now=Date.now(),owned=(prior.seen||0)>0||(prior.cleanRounds||0)>0;
 const item=book[cardId(d)]={...d,...prior,firstLesson:Math.min(prior.firstLesson||99,d.lesson||99),memoryVersion:1,tier:prior.tier||0,seen:prior.seen||0,wrong:prior.wrong||0,upgradeTimes:prior.upgradeTimes||[]};
 srsCaptureGame(d,item,success,assisted,owned,owned?(prior.nextReviewAt??0):now+SRS_DAY);
 // Historical recall must not permanently disable normal lesson or Tổng ôn grading.
 if (!success) {
  if (owned && !assisted && item.tier > 0 && item.lastDemotionRound !== roundToken) {
   item.tier -= 1;
   item.lastDemotionRound = roundToken;
   item.lastQualifiedAt = now;
  }
  if(wrongAssembly && !assisted)item.wrongAssemblyRound=roundToken;
  item.wrong++;
  item.wrongRound = roundToken;
  item.needsReview = true;
  item.nextReviewAt = now;
  persist();
  return;
 }
 item.seen++;
 if(!owned){item.collectedAt=now;item.lastReward={round:roundToken,newCard:true,upgrade:false}}
 const clean=!assisted&&!item.assemblyRetry&&item.wrongRound!==roundToken;
 if(clean&&item.lastQualifiedRound!==roundToken){
  if(item.lastQualifiedAt==null){item.lastQualifiedAt=now;item.lastQualifiedRound=roundToken;item.nextReviewAt=now+reviewIntervals[item.tier];item.needsReview=false}
  else if(now-item.lastQualifiedAt>=reviewIntervals[item.tier]){
   if(item.tier<3){item.tier++;item.upgradeTimes.push({tier:item.tier,at:now});item.lastReward={round:roundToken,newCard:!owned,upgrade:true}}
   item.lastQualifiedAt=now;item.lastQualifiedRound=roundToken;item.nextReviewAt=now+reviewIntervals[item.tier];item.needsReview=false;
  }else if(item.needsReview){item.needsReview=false;item.nextReviewAt=item.lastQualifiedAt+reviewIntervals[item.tier]}
 }
 persist();
}
function rememberAssemblyAttempt(card,outcome){
 const item=book[cardId(card)];
 if(!item)return;
 const attempts=item.assemblyAttempts||={};
 if(attempts[roundToken])return;
 const at=Date.now();
 const last=Object.values(attempts).reduce((latest,attempt)=>Math.max(latest,attempt.at),0);
 const days=last?Math.floor((at-last)/86400000):null;
 attempts[roundToken]={at,outcome,days};
 if(outcome==='independent'){
  item.assemblyRetry=false;
 }else{
  item.assemblyRetry=true;
  if(!SRS_ACTIVE){item.needsReview=true;item.nextReviewAt=at;}
 }
 persist();
}
function assemblyRetention(days){
 let total=0,correct=0;
 for(const item of Object.values(book)){
  for(const attempt of Object.values(item.assemblyAttempts||{})){
   if(attempt.days!==days)continue;
   total++;
   if(attempt.outcome==='independent')correct++;
  }
 }
 return {days,total,correct};
}
// Recall questions are FSRS observations of the skill they test; reading is not a modeled skill.
function recallFsrsSkill(evidence){
 const m=evidence?.modality;
 return m==='meaning-to-glyph'?(evidence.question?.ordered?'composition':'face'):m==='glyph-to-meaning'?'meaning':m==='assembly'||m==='structure'?'assembly':null;
}
// Apply one first-choice recall answer to a (possibly detached) card under the FSRS schedule.
function recallObservedAt(evidence,now){
 const at=evidence?.ratedAt??evidence?.answeredAt;
 return Number.isSafeInteger(at)&&at>=0&&at<=now?at:now;
}
function applyRecallObservation(item,evidence,remembered,sessionId,now){
 now=recallObservedAt(evidence,now);
 const skill=recallFsrsSkill(evidence);
 if(!skill||!srsRequiredSkills(item,true).includes(skill))return false;
 const rating=remembered?SRS_RATING.good:SRS_RATING.again;
 const source=evidence?.support==='hint'?'hint':evidence?.outcome==='skipped'?'recall-skip':evidence?.outcome==='correct'&&!evidence.selfRating?'self-rating':'recall-choice';
 if(!srsRecordItem(item,skill,[now,String(sessionId).slice(0,96),rating,source],item.nextReviewAt))return false;
 srsApplyRewardProjection(item,rating,now,skill,source);
 return true;
}
// FSRS projection for the due-screening commit; same contract as applyLegacyDueGrade.
function applyFsrsDueGrade(item,remembered,sessionId,now,activeRound,evidence){
 now=recallObservedAt(evidence,now);
 const canRepair=typeof srsCardSkills==='function'?srsCardSkills(item).includes('assembly'):srsRequiredSkills(item).includes('assembly');
 const repair=canRepair&&(item.assemblyRetry || item.needsReview && item.wrongAssemblyRound === activeRound);
 const skill=recallFsrsSkill(evidence);
 // A repair prevents exemption from the actual assembly game, not a
 // successful check of an independent skill. Keep the repair flag until
 // an independent assembly succeeds; never record a false recognition lapse.
 if(repair&&skill==='assembly')return false;
 if(repair&&evidence?.outcome==='correct'&&evidence.selfRating&&evidence.support!=='hint')remembered=true;
 // Old frozen reading screens are still committable, but must never
 // move a core appointment. Their validated answer belongs only to reading.
 if(!applyRecallObservation(item,evidence,remembered,sessionId,now)){
  if(recallFsrsSkill(evidence))return false;
  if(evidence?.modality!=='glyph-to-reading')return false;
  const source=evidence.support==='hint'?'hint':'reading-choice';
  srsRecordItem(item,'reading',[now,String(sessionId).slice(0,96),remembered?3:1,source],item.nextReviewAt);
  item.nextReviewAt=srsCardStatus(item,item,now).due;
 }
 if(!remembered){item.recallForgottenAt=now;item.wrong=(item.wrong||0)+1;}
 item.recallSession=sessionId;
 item.lastQualifiedAt=now;
 return true;
}
// Shared legacy projection; callers may apply it to a detached draft.
function applyLegacyDueGrade(item,remembered,sessionId,now,activeRound){
 if(item.assemblyRetry || item.needsReview && item.wrongAssemblyRound === activeRound)return false;
 if(remembered&&item.nextReviewAt>now)return false;
 if(!remembered&&item.recallForgottenAt>now-86400000)return false;
 if(!remembered)item.recallForgottenAt=now;
 const previous=item.tier||0;
 item.tier=remembered?Math.min(3,previous+1):Math.max(0,previous-1);
 if(item.tier>previous)(item.upgradeTimes||=[]).push({tier:item.tier,at:now});
 if(!remembered)item.wrong=(item.wrong||0)+1;
 item.recallSession=sessionId;
 item.lastQualifiedAt=now;
 item.needsReview=false;
 item.nextReviewAt=now+(remembered?(previous===3?30*86400000:reviewIntervals[item.tier]):86400000);
 return true;
}
function gradeDueRecall(id,remembered,sessionId){
 const item=book[id],now=Date.now();
 if(!item)return;
 srsCaptureRecall(id,remembered);
 if(SRS_ACTIVE)return;
 if(applyLegacyDueGrade(item,remembered,sessionId,now,roundToken))persist();
}
function srsWaitLabel(due,now){
 const wait=due-now;
 if(wait<=0)return 'Đến hẹn ôn';
 if(wait<3600000)return 'Sau '+Math.max(1,Math.ceil(wait/60000))+' phút';
 if(wait<SRS_DAY)return 'Sau '+Math.ceil(wait/3600000)+' giờ';
 return 'Sau '+Math.ceil(wait/SRS_DAY)+' ngày';
}
// Memory status is a projection, not the collectible rank. Supplemental
// tests have distinct due dates and never create fake Game 1–3 targets.
function srsMemoryStatus(item,card=item,now=Date.now()){
 const core=srsCardStatus(item,card,now);
 const supplemental=typeof srsSupplementalRows==='function'?srsSupplementalRows(item,card,now):[];
 const rows=[...core.rows,...supplemental.filter(row=>row.available)];
 const assessed=rows.filter(row=>Number.isFinite(row.retrievability)&&!row.historyConflict);
 const mistake=rows.some(row=>row.learning&&row.rating===SRS_RATING.again&&row.source!=='hint')||!!item.assemblyRetry&&core.rows.some(row=>row.skill==='assembly');
 const due=rows.length?Math.min(...rows.map(row=>row.due)):core.due;
 const needs=rows.some(row=>row.learning&&row.rating===SRS_RATING.again||row.due<=now||Number.isFinite(row.retrievability)&&row.retrievability<SRS_TARGET||row.historyConflict);
 const established=rows.length>0&&assessed.length===rows.length&&rows.every(row=>row.verified&&!row.learning&&row.stability>=3);
 const status=mistake?'relearn':!assessed.length&&!item.needsReview?'unassessed':needs||item.needsReview?'reinforce':established?'secure':'learning';
 return {status,core,supplemental,rows,due,assessed:assessed.length};
}
const SRS_STATUS_NAMES={unassessed:'Chưa đánh giá',learning:'Đang ghi nhớ',secure:'Nhớ vững',reinforce:'Cần củng cố',relearn:'Cần học lại'};
const memoryDescriptions={unassessed:'Chưa đủ dữ liệu kiểm tra. Ôn khi đến hẹn để đánh giá.',learning:'Đã có kết quả, nhưng kỹ năng chưa đủ vững. Tiếp tục ôn theo lịch.',reinforce:'Có kỹ năng đến hẹn, yếu hoặc cần xác nhận lại. Ôn để củng cố.',relearn:'Có lỗi quên hoặc ráp cần sửa. Luyện lại kỹ năng bị sai.',secure:'Các kỹ năng đã được xác nhận vững và chưa cần củng cố. Vẫn ôn khi đến hẹn.'};
function srsMemoryStatusTag(status){
 const key=Object.hasOwn(SRS_STATUS_NAMES,status)?status:'unassessed';
 return '<span class="origin-tag memory-status-tag memory-status-'+key+'">'+SRS_STATUS_NAMES[key]+'</span>';
}
function srsEvidenceLabel(row){
 if(row.source==='hint')return 'Có gợi ý';
 if(row.source==='recall-skip')return 'Tự báo không nhớ';
 if(row.source==='self-rating'||row.source==='self-report')return 'Tự đánh giá';
 if(['recall','recall-choice','reading-choice','context-choice','image-match'].includes(row.source))return 'Nhận diện có lựa chọn';
 if(['assembly','word-build'].includes(row.source))return 'Ráp lần đầu';
 return 'Chưa rõ dạng bằng chứng';
}
function srsMemoryPanel(card,now=Date.now()){
 const item=book[cardId(card)];
 if(!item||!(item.seen>0||item.cleanRounds>0))return '';
 // Detail views may supply a compact or stale copy. Use the exact same
 // lesson record that will be graded when this appointment opens.
 const memory=srsMemoryStatus(item,reviewCardFor(cardId(card))||card,now),status=memory.core;
 const isMeasured=row=>Number.isFinite(row.retrievability)&&!row.historyConflict;
 const earliest=memory.rows.filter(row=>row.due===memory.due).map(row=>SRS_LABELS[row.skill]);
 const next=earliest.length?'<p><b>'+earliest.join(' · ')+'</b> · '+srsWaitLabel(memory.due,now)+'</p>':'';
 const rowHtml=row=>{
  const measured=isMeasured(row),value=measured?Math.max(0,Math.min(100,Math.round(row.retrievability*100))):null,label=SRS_LABELS[row.skill];
  const caption=row.historyConflict?'Lịch sử chưa thống nhất':row.available===false?'Chưa có câu phù hợp':measured?value+'%':'Chưa đủ dữ liệu';
  return '<div class="memory-skill"><div class="memory-skill-heading"><b>'+label+'</b><span>'+caption+'</span></div>'+
   (measured?'<progress max="100" value="'+value+'" aria-label="'+label+': khả năng nhớ ước tính '+value+'%"></progress>':'')+
   (row.available===false?'':'<small>'+srsWaitLabel(row.due,now)+(row.historyConflict?' · Lịch sử cũ có mốc khác nhau':measured?' · Độ bền '+(row.stability<1?Math.max(1,Math.round(row.stability*24))+' giờ':Math.round(row.stability*10)/10+' ngày')+' · '+srsEvidenceLabel(row):' · Chờ đánh giá')+'</small>')+'</div>';
 };
 return '<details class="study-memory"><summary>Trạng thái trí nhớ '+srsMemoryStatusTag(memory.status)+'</summary><div class="memory-content"><p>'+memoryDescriptions[memory.status]+'</p>'+next+
  '<details class="memory-breakdown"><summary>Chi tiết từng kỹ năng · Đã đo '+memory.assessed+'/'+memory.rows.length+' kỹ năng</summary>'+status.rows.map(rowHtml).join('')+
  (memory.supplemental.length?'<p><b>Âm đọc và ngữ cảnh</b></p>'+memory.supplemental.map(rowHtml).join(''):'')+
  '<p class="memory-note">Mỗi kỹ năng có lịch ôn riêng. Mục tiêu ghi nhớ '+Math.round(SRS_TARGET*100)+'%. Cấp thẻ không quyết định lịch ôn. Nhận diện đúng không đồng nghĩa với tự nói hoặc viết được.</p></details></div></details>';
}
function reviewLabel(d){
 if(SRS_ACTIVE){
  const now=Date.now(),status=srsMemoryStatus(d,d,now);
  return SRS_STATUS_NAMES[status.status]+' · '+srsWaitLabel(status.due,now);
 }
 if(d.needsReview)return d.lastDemotionRound && d.lastDemotionRound === d.wrongRound ? 'Đã xuống cấp '+(d.tier+1)+' · cần ôn lại' : 'Cần ôn lại';
 if(!d.nextReviewAt||d.nextReviewAt<=Date.now())return 'Đến hẹn ôn';
 const days=Math.ceil((d.nextReviewAt-Date.now())/86400000);
 return `${d.tier===3?'Ôn lại':'Ôn nâng cấp sau'} ${days} ngày`;
}
function roundRewards(){const items=Object.values(book).filter(d=>d.lastReward?.round===roundToken);return {fresh:items.filter(d=>d.lastReward.newCard).length,up:items.filter(d=>d.lastReward.upgrade).length}}
function matchRewardLabel(ds){return ds.map(d=>{const b=book[cardId(d)],r=b?.lastReward;return r?.round===roundToken?(r.upgrade?'Đã nâng cấp · '+tierNames[b.tier]:'Thẻ mới vào bộ sưu tập'):b?reviewLabel(b):'Đã ghép đúng'}).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}
function renderRoundRewards(){
 const {fresh,up}=roundRewards();
 const reviewed=new Set(roundHits.map(cardId)),component=roundHits.some(d=>d.componentOnly);
 // A miss or hint is not necessarily a scheduled lapse: ambiguous pairs
 // cannot be attributed to either card in FSRS. Use the real board's
 // incorrect attempts rather than a stale legacy needsReview flag.
 const retry=SRS_ACTIVE?[]:Object.values(book).filter(card=>card.needsReview&&card.wrongRound===roundToken);
 retry.forEach(card=>reviewed.add(cardId(card)));
 const list=$('#round-list');
 if(list){list.open=false;list.hidden=!roundHits.length}
 $('#roundcards-title').textContent=component?'Mục đã luyện':'Thẻ đã luyện';
 const count=SRS_ACTIVE?Math.max(0,tries-matched):retry.length;
 $('#resultstats').innerHTML=`<div><b>${reviewed.size}</b><span>${component?'mục':'thẻ'} đã luyện</span></div><div><b>${fresh}</b><span>thẻ mới</span></div><div><b>${up}</b><span>thẻ lên cấp</span></div><div><b>${count}</b><span>${SRS_ACTIVE?'lần thử sai':'thẻ cần ôn lại'}</span></div>`;
}
function setStats(n){
 const entries=hskCards.filter(d=>d.lesson===n&&!d.support);
 const met=entries.filter(d=>(book[cardId(d)]?.seen||0)>0||(book[cardId(d)]?.cleanRounds||0)>0);
 return {entries,total:entries.length,met:met.length,known:met.filter(d=>mastery(book[cardId(d)])==='known').length,gold:met.filter(d=>book[cardId(d)]?.tier===3).length};
}
function lessonSetSummary(n){const s=setStats(n);return `<div class="set-summary"><b>Bộ thẻ bài ${n}</b><span>Đã gặp ${s.met}/${s.total} · Khung vàng ${s.gold}/${s.total}</span><progress value="${s.met}" max="${s.total}" aria-label="Thẻ bài ${n} đã thu thập"></progress>${s.met===s.total?'<small>Đủ bộ thẻ · tiếp tục ôn để nâng cấp</small>':`<small>Còn ${s.total-s.met} thẻ chưa gặp</small>`}</div>`}
function collectionRules(){
 if(SRS_ACTIVE){
  const waits=['Thu thập','≥ 3 ngày','≥ 14 ngày','≥ 45 ngày'];
  const ranks=tierNames.map((name,i)=>`<li><span class="rank-chip rank-${i}" aria-hidden="true">${['I','II','III','IV'][i]}</span><b>${name}</b><small>${waits[i]}</small></li>`).join('');
  const descriptions=memoryDescriptions;
  const states=['unassessed','learning','reinforce','relearn','secure'].map(key=>`<div class="memory-skill"><div class="memory-skill-heading">${srsMemoryStatusTag(key)}</div><small>${descriptions[key]}</small></div>`).join('');
  return `<details class="reward-rules"><summary>Cách nâng cấp thẻ</summary><ol class="rank-steps">${ranks}</ol><div class="memory-content"><p>Mốc ngày là độ bền của kỹ năng cốt lõi yếu nhất, không phải ngày ôn.</p><ul><li><b>Nâng cấp:</b> đủ bằng chứng tự nhớ.</li><li><b>Hạ tối đa 1 cấp:</b> có lỗi quên và độ bền dưới ngưỡng.</li><li>Ráp sai hoặc dùng gợi ý không tính là tự nhớ đúng.</li></ul></div></details><details class="reward-rules"><summary>Trạng thái trí nhớ</summary><div class="memory-content">${states}<p><b>Cấp thẻ là thành tựu; trí nhớ là năng lực hiện tại.</b> Lịch ôn riêng theo từng kỹ năng, mục tiêu ${Math.round(SRS_TARGET*100)}%.</p></div></details>`;
 }
 const waits=['Lần đúng đầu','Sau ≥ 1 ngày','Sau ≥ 3 ngày','Sau ≥ 7 ngày'];
 const steps=tierNames.map((name,i)=>`<li><span class="rank-chip rank-${i}" aria-hidden="true">${['I','II','III','IV'][i]}</span><b>${name}</b><small>${waits[i]}</small></li>`).join('');
 return `<details class="reward-rules"><summary>Cách nâng cấp thẻ</summary><p>Ghép đúng nghĩa hoặc cấu tạo, tự nhớ trọn lượt. Mỗi mốc tính từ lần đạt trước.</p><ol class="rank-steps">${steps}</ol><p><b>Khung vàng</b> · Ôn lại sau 14 ngày.</p><ul><li><b>Ghép sai</b> · Lượt đó mất cơ hội nâng cấp. Thẻ đã nâng có thể rớt 1 cấp, tối đa một lần mỗi thẻ mỗi lượt.</li><li><b>Dùng gợi ý</b> · Thẻ vào danh sách ôn lại và bỏ qua nâng cấp lượt đó.</li></ul><small>Thẻ cũ vẫn thuộc bộ sưu tập và dùng lịch ôn mới.</small></details>`;
}
// Read-only dashboard: derive local calendar-day activity from existing reward events.
function dailyRewardStats(cards,now=new Date()){
 const days=Array.from({length:7},(_,i)=>{
  const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i);
  return {key:date.toDateString(),label:date.getDate()+'/'+(date.getMonth()+1),fresh:0,up:0};
 });
 const byDate=new Map(days.map(day=>[day.key,day]));
 const tiers=[0,0,0,0];
 const count=(at,key)=>{
  if(!Number.isFinite(at)||at<=0||at>now.getTime())return;
  const day=byDate.get(new Date(at).toDateString());
  if(day)day[key]++;
 };
 for(const card of cards){
  const tier=Number.isInteger(card.tier)&&card.tier>=0&&card.tier<4?card.tier:0;
  tiers[tier]++;
  count(card.collectedAt,'fresh');
  for(const upgrade of card.upgradeTimes||[])count(upgrade.at,'up');
 }
 return {days,tiers,total:cards.length,today:days[6],activeDays:days.filter(day=>day.fresh+day.up>0).length};
}
function dailyRewards(){
 const cards=acquired(),stats=dailyRewardStats(cards),{tiers,total,today}=stats;
 const work=SRS_ACTIVE&&typeof srsDueDailyState==='function'?srsDueDailyState():null;
 const need=work?work.cards.length:typeof dueReviewCards==='function'?dueReviewCards().length:needsReview().length;
 const repair=work?queuedRecallCards(work.errors).length:0,deferred=work?.deferred||0;
 const distribution=tiers.map((n,i)=>`<span class="archive-rank-fill rank-fill-${i}" style="--share:${total?n/total*100:0}%"></span>`).join('');
 const rankNames=tiers.map((n,i)=>tierNames[i]+': '+n).join('; ');
 return `<section class="archive-today archive-dashboard" aria-labelledby="today-heading">
  <div class="archive-dashboard-heading"><h2 id="today-heading">Tiến độ hôm nay</h2><span class="archive-dashboard-date">${today.label}</span></div>
  <dl class="archive-daily-kpis"><div class="archive-kpi is-new"><dt>Thẻ mới</dt><dd>${today.fresh}</dd></div><div class="archive-kpi is-up"><dt>Lần nâng cấp</dt><dd>${today.up}</dd></div><div class="archive-kpi is-due"><dt>Đến hẹn ôn</dt><dd>${need}</dd></div></dl>
  <div class="archive-mastery"><div class="archive-mastery-heading"><h3>Thành quả tích lũy</h3><span><b>${total}</b> thẻ</span></div><div class="archive-rank-track" role="img" aria-label="${rankNames}">${distribution}</div><div class="archive-mastery-caption"><span>${total?tiers[3]+' thẻ khung vàng':'Chưa có thẻ sưu tập'}</span>${total?'<span>'+Math.round(tiers[3]/total*100)+'% khung vàng</span>':''}</div></div>
  ${repair?'<p class="archive-dashboard-note">'+repair+' thẻ chờ luyện lỗi.</p>':''}
  ${deferred?'<p class="archive-dashboard-note">'+deferred+' thẻ còn kỹ năng đến hạn · dành cho ngày sau.</p>':''}
  ${need||repair?`<a class="archive-dashboard-cta" href="#review">Ôn ngay <span aria-hidden="true">→</span></a>`:total?'<p class="archive-dashboard-note">'+(deferred?'Đã hết lượt ôn hôm nay.':'Không có thẻ đến hẹn ôn.')+'</p>':'<a class="archive-dashboard-cta" href="#learn">Học thẻ đầu tiên <span aria-hidden="true">→</span></a>'}
 </section>`;
}

function tierOrnaments(d){const t=d.tier||0;return `<span class="tier-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="tier-medallion" aria-hidden="true">${['I','II','III','IV'][t]}</span>`}
function tierCaption(d){return `<small>${reviewLabel(d)}</small>`}
const tierStudyHeader=studyHeader;
studyHeader=function(d,pair){const cards=(pair||[d]).map(x=>book[cardId(x)]).filter(x=>x&&(x.seen>0||x.cleanRounds>0));return tierStudyHeader(d,pair)+(cards.length?`<div class="study-collectible">${cards.map(x=>`<div class="study-tier tier-${x.tier||0}"><span class="study-tier-seal" aria-hidden="true">${['I','II','III','IV'][x.tier||0]}</span><span><b>${pair?x.h+' · ':''}${tierNames[x.tier||0]}</b><small>${reviewLabel(x)}</small></span></div>`).join('')}</div>`:'')};
