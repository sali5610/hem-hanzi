// Collectibles and spaced review track mastery by card.
const tierNames=['Thẻ giấy','Dấu son','Khung chạm','Khung vàng'];
const reviewIntervals=[1,3,7,14].map(n=>n*86400000);
for(const d of Object.values(book))if(!d.memoryVersion){
 d.memoryVersion=1;d.tier=0;d.upgradeTimes=[];
 // Legacy rounds have no dates: preserve ownership without inventing spaced reviews.
 d.lastQualifiedAt=d.cleanRounds>0?Date.now():null;
 d.nextReviewAt=d.lastQualifiedAt?d.lastQualifiedAt+reviewIntervals[0]:0;
}
gameStorage.setItem('hanzi-garden-v1',JSON.stringify(book));
function rewardRecord(d,success,assisted=false){
 const wrongAssembly = !success && mode === 4;
 if(!wrongAssembly && typeof playSession!=="undefined"&&playSession&&practice&&book[cardId(d)]&&currentView==="play")return;
 const prior=book[cardId(d)]||{},now=Date.now(),owned=(prior.seen||0)>0||(prior.cleanRounds||0)>0;
 const item=book[cardId(d)]={...d,...prior,firstLesson:Math.min(prior.firstLesson||99,d.lesson||99),memoryVersion:1,tier:prior.tier||0,seen:prior.seen||0,wrong:prior.wrong||0,upgradeTimes:prior.upgradeTimes||[]};
 if(item.recallSession && !wrongAssembly){if(success)item.seen++;else item.wrong++;persist();return}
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
  item.needsReview=true;item.nextReviewAt=at;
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
function gradeDueRecall(id,remembered,sessionId){
 const item=book[id],now=Date.now();
 if(!item)return;
 if(item.assemblyRetry || item.needsReview && item.wrongAssemblyRound === roundToken)return;
 if(remembered&&item.nextReviewAt>now)return;
 if(!remembered&&item.recallForgottenAt>now-86400000)return;
 if(!remembered)item.recallForgottenAt=now;
 const previous=item.tier||0;
 item.tier=remembered?Math.min(3,previous+1):Math.max(0,previous-1);
 if(item.tier>previous)(item.upgradeTimes||=[]).push({tier:item.tier,at:now});
 if(!remembered)item.wrong=(item.wrong||0)+1;
 item.recallSession=sessionId;
 item.lastQualifiedAt=now;
 item.needsReview=false;
 item.nextReviewAt=now+(remembered?(previous===3?30*86400000:reviewIntervals[item.tier]):86400000);
 persist();
}
function reviewLabel(d){
 if(d.needsReview)return d.lastDemotionRound && d.lastDemotionRound === d.wrongRound ? 'Đã xuống cấp '+(d.tier+1)+' · cần ôn lại' : 'Cần ôn lại';
 if(!d.nextReviewAt||d.nextReviewAt<=Date.now())return 'Đến hẹn ôn';
 const days=Math.ceil((d.nextReviewAt-Date.now())/86400000);
 return `${d.tier===3?'Ôn lại':'Ôn nâng cấp sau'} ${days} ngày`;
}
function roundRewards(){const items=Object.values(book).filter(d=>d.lastReward?.round===roundToken);return {fresh:items.filter(d=>d.lastReward.newCard).length,up:items.filter(d=>d.lastReward.upgrade).length}}
function matchRewardLabel(ds){return ds.map(d=>{const b=book[cardId(d)],r=b?.lastReward;return r?.round===roundToken?(r.upgrade?'Đã nâng cấp · '+tierNames[b.tier]:'Thẻ mới vào bộ sưu tập'):b?reviewLabel(b):'Đã ghép đúng'}).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}
function renderRoundRewards(){
 const {fresh,up}=roundRewards();
 const reviewed=new Set(roundHits.map(cardId));
 const retry=Object.values(book).filter(card=>card.needsReview&&card.wrongRound===roundToken);
 retry.forEach(card=>reviewed.add(cardId(card)));
 $('#resultstats').innerHTML=`<div><b>${reviewed.size}</b><span>thẻ đã luyện</span></div><div><b>${fresh}</b><span>thẻ mới</span></div><div><b>${up}</b><span>thẻ lên cấp</span></div><div><b>${retry.length}</b><span>thẻ cần ôn lại</span></div>`;
}
function setStats(n){const entries=hskCards.filter(d=>d.lesson===n&&!d.support);return {entries,total:entries.length,met:entries.filter(d=>(book[cardId(d)]?.seen||0)>0||(book[cardId(d)]?.cleanRounds||0)>0).length,known:entries.filter(d=>mastery(book[cardId(d)]||{})==='known').length}}
function lessonSetSummary(n){const s=setStats(n);return `<div class="set-summary"><b>Bộ thẻ bài ${n}</b><span>Đã gặp ${s.met}/${s.total} · Đã nhớ ${s.known}/${s.total}</span><progress value="${s.met}" max="${s.total}" aria-label="Thẻ bài ${n} đã thu thập"></progress>${s.met===s.total?'<small>Đủ bộ thẻ · tiếp tục ôn để nâng cấp</small>':`<small>Còn ${s.total-s.met} thẻ chưa gặp</small>`}</div>`}
function collectionRules(){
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
 const cards=acquired(),stats=dailyRewardStats(cards),{days,tiers,total,today,activeDays}=stats;
 const need=typeof dueReviewCards==='function'?dueReviewCards().length:needsReview().length;
 const peak=Math.max(1,...days.map(day=>day.fresh+day.up));
 const week=days.map((day,i)=>{
  const sum=day.fresh+day.up;
  return `<div class="archive-day${i===6?' is-today':''}" role="listitem" aria-label="${day.label}: ${day.fresh} thẻ mới, ${day.up} lần nâng cấp"><span class="archive-day-count" aria-hidden="true">${sum||'–'}</span><span class="archive-day-track" aria-hidden="true"><i class="archive-bar-new" style="--bar:${day.fresh/peak*100}%"></i><i class="archive-bar-up" style="--bar:${day.up/peak*100}%"></i></span><span class="archive-day-label" aria-hidden="true">${day.label}</span></div>`;
 }).join('');
 const distribution=tiers.map((n,i)=>`<span class="archive-rank-fill rank-fill-${i}" style="--share:${total?n/total*100:0}%"></span>`).join('');
 const rankNames=tiers.map((n,i)=>tierNames[i]+': '+n).join('; ');
 return `<section class="archive-today archive-dashboard" aria-labelledby="today-heading">
  <div class="archive-dashboard-heading"><h2 id="today-heading">Tiến độ hôm nay</h2><span class="archive-dashboard-date">${today.label}</span></div>
  <dl class="archive-daily-kpis"><div class="archive-kpi is-new"><dt>Thẻ mới</dt><dd>${today.fresh}</dd></div><div class="archive-kpi is-up"><dt>Lần nâng cấp</dt><dd>${today.up}</dd></div><div class="archive-kpi is-due"><dt>Đến hẹn ôn</dt><dd>${need}</dd></div></dl>
  <div class="archive-week"><div class="archive-week-heading"><h3>7 ngày qua</h3><span>${activeDays}/7 ngày có thành quả</span></div>
  <div class="archive-week-chart" role="list" aria-label="Thẻ mới và lần nâng cấp trong 7 ngày qua">${week}</div>
  <div class="archive-chart-legend"><span><i class="archive-bar-new"></i>Thẻ mới</span><span><i class="archive-bar-up"></i>Nâng cấp</span></div></div>
  <div class="archive-mastery"><div class="archive-week-heading"><h3>Thành quả tích lũy</h3><span><b>${total}</b> thẻ</span></div><div class="archive-rank-track" role="img" aria-label="${rankNames}">${distribution}</div><div class="archive-mastery-caption"><span>${total?tiers[3]+' thẻ khung vàng':'Chưa có thẻ sưu tập'}</span>${total?'<span>'+Math.round(tiers[3]/total*100)+'% khung vàng</span>':''}</div></div>
  ${need?`<a class="archive-dashboard-cta" href="#review">Ôn ngay <span aria-hidden="true">→</span></a>`:total?'<p class="archive-dashboard-note">Không có thẻ đến hẹn ôn.</p>':'<a class="archive-dashboard-cta" href="#learn">Học thẻ đầu tiên <span aria-hidden="true">→</span></a>'}
 </section>`;
}

function tierOrnaments(d){const t=d.tier||0;return `<span class="tier-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="tier-medallion" aria-hidden="true">${['I','II','III','IV'][t]}</span>`}
function tierCaption(d){return `<small>${reviewLabel(d)}</small>`}
const tierStudyHeader=studyHeader;
studyHeader=function(d,pair){const cards=(pair||[d]).map(x=>book[cardId(x)]).filter(x=>x&&(x.seen>0||x.cleanRounds>0));return tierStudyHeader(d,pair)+(cards.length?`<div class="study-collectible">${cards.map(x=>`<div class="study-tier tier-${x.tier||0}"><span class="study-tier-seal" aria-hidden="true">${['I','II','III','IV'][x.tier||0]}</span><span><b>${pair?x.h+' · ':''}Cấp ${(x.tier||0)+1}</b><small>${reviewLabel(x)}</small></span></div>`).join('')}</div>`:'')};
