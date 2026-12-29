const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const stats=JSON.parse(run(`(()=>{
 const now=new Date(2026,11,5,12);
 const day=(n,h=10)=>new Date(2026,11,5-n,h).getTime();
 return JSON.stringify(dailyRewardStats([
  {tier:0,collectedAt:day(0),upgradeTimes:[]},
  {tier:1,collectedAt:day(2),upgradeTimes:[{at:day(0)}]},
  {tier:3,collectedAt:day(8),upgradeTimes:[{at:day(6)},{at:day(1)},{at:day(0)}]},
  {tier:2,collectedAt:day(7),upgradeTimes:[{at:day(8)},{at:day(0,18)}]},
  {tier:0}
 ],now));
})()`));
assert.equal(stats.total,5);
assert.deepEqual(stats.tiers,[2,1,1,1]);
assert.equal(stats.today.fresh,1);
assert.equal(stats.today.up,2);
assert.equal(stats.activeDays,4);
assert.equal(stats.days.length,7);
assert.equal(stats.days[0].up,1);
assert.equal(stats.days[4].fresh,1);
const empty=run('dailyRewards()');
assert.ok(empty.includes('Học thẻ đầu tiên'));
assert.ok(!empty.includes('Đã ôn hết'));
assert.ok(!empty.includes("7 ngày qua") && !empty.includes("archive-week-chart"));
assert.ok(empty.includes("Tiến độ hôm nay") && empty.includes("Thành quả tích lũy"));
assert.equal((empty.match(/class="archive-kpi /g)||[]).length,3);
assert.ok(empty.includes('Chưa có thẻ sưu tập'));
run(`book['好']={...cardFor('好'),seen:1,tier:0,memoryVersion:1,collectedAt:Date.now(),nextReviewAt:Date.now()+86400000,upgradeTimes:[]}`);
assert.ok(run('dailyRewards()').includes('Không có thẻ đến hẹn ôn.'));
assert.ok(run('dailyRewards()').includes('Thẻ giấy: 1'));
console.log('Collection dashboard: local calendar events, tier counts, empty and populated states.');

assert.ok(!run('dailyRewards()').includes('archive-week'));
assert.ok(run('dailyRewards()').includes('Thẻ giấy: 1'));

// The dashboard is the only review CTA in the collection, without a removed-node dereference.
const fs=require('node:fs');
const collectionHtml=fs.readFileSync('public/index.html','utf8');
assert.doesNotMatch(collectionHtml, /id="review"|archive-footer|Ôn tất cả thẻ cần luyện/);
for(const path of ['public/app.js','public/navigation.js']) assert.doesNotMatch(fs.readFileSync(path,'utf8'), /\$\(['"]#review['"]\)/);
run(`(()=>{
 const key=coverageKey(reviewCardFor('好'));
 const lesson=hskLessons.find(l=>targetsFor(l.id,'characters').includes(key));
 if(!lesson)throw Error('Missing fixture lesson');
 navigationData.coverage[lesson.id]={characters:[key]};
 book['好'].nextReviewAt=Date.now()-1000;
})()`);
const due=run('dailyRewards()');
assert.equal((due.match(/class="archive-dashboard-cta"/g)||[]).length,1);
assert.match(due, /href="#review">Ôn ngay/);

// Memory estimates are distinct from ranks and are only visualized for measured, non-conflicting skills.
{
 const {run}=makeApp(undefined,undefined,null,{adaptive:true});
 run("var c73=cardFor('好'),t73=Date.now();");
 assert.equal(run('srsMemoryPanel(c73,t73)'),'');
 run("book[cardId(c73)]={...c73,seen:1,tier:3,memoryVersion:1,nextReviewAt:t73+SRS_DAY,upgradeTimes:[]};");
 const unmeasured=run('srsMemoryPanel(c73,t73)');
 assert.equal((unmeasured.match(/<details/g)||[]).length,1);
 assert.match(unmeasured,/Mặt chữ/);
 assert.doesNotMatch(unmeasured,/Chờ đánh giá|Chưa đủ dữ liệu/);
 assert.doesNotMatch(unmeasured,/<progress|<details[^>]* open/);
 run("srsRecordItem(book[cardId(c73)],'meaning',[t73,'fixture-73',3,'image-match'],t73+SRS_DAY)");
 const before=run('JSON.stringify(book)'),measured=run('srsMemoryPanel(c73,t73)');
 assert.match(measured,/Đã đo 1\/[23] kỹ năng/);
 assert.equal((measured.match(/<progress/g)||[]).length,1);
 assert.match(measured,/Ghi nhớ nghĩa: khả năng nhớ ước tính/);
 assert.match(measured,/Khả năng nhớ ước tính/);
 assert.equal(run('JSON.stringify(book)'),before);
 // A conflicted history may still carry a prediction but must not expose a percentage.
 run("var realCardStatus73=srsCardStatus;srsCardStatus=(...args)=>{const status=realCardStatus73(...args);status.rows.find(r=>r.skill==='meaning').historyConflict=true;return status}");
 const conflict=run('srsMemoryPanel(c73,t73)');
 assert.doesNotMatch(conflict,/Đã đo/);
 assert.match(conflict,/Lịch sử chưa thống nhất/);
 assert.doesNotMatch(conflict,/<progress/);
}
console.log('Memory panel: no inferred mastery from rank, measured skill coverage, history conflict and read-only rendering.');

// A gold-frame collectible is not a claim of complete recall or a new grade.
{
 const {run}=makeApp(undefined,undefined,null,{adaptive:true});
 run(`var lessonCard74=hskCards.find(d=>d.lesson===1&&!d.support&&!d.radical),id74=cardId(lessonCard74);
 book[id74]={...lessonCard74,seen:1,tier:3,nextReviewAt:Date.now()-1000,needsReview:true,memoryVersion:1,upgradeTimes:[]};`);
 assert.match(run('lessonSetSummary(1)'),/Đã gặp 1\/\d+ · Khung vàng 1\/\d+/);
 assert.doesNotMatch(run('lessonSetSummary(1)'),/Đã nhớ/);
 assert.equal(run('setStats(1).gold'),1);
 assert.equal(run('setStats(1).known'),0);
 // A gold card remains excluded from random cat encounters even when due.
 assert(run('catCardPool().learned && catCardPool().pool.length===0'));
 assert.equal(run("catCardPool().pool.some(d=>cardId(d)===id74)"),false);
 // Actual incorrect attempts, not a stale legacy flag or fake per-card errors.
 run("roundHits=[lessonCard74,{h:'丿',componentOnly:true,senseId:'shape-丿'}];tries=5;matched=3;renderRoundRewards()");
 assert.match(run("$('#resultstats').innerHTML"),/<b>2<\/b><span>mục đã luyện/);
 assert.match(run("$('#resultstats').innerHTML"),/<b>2<\/b><span>lần thử sai/);
 assert.equal(run("$('#roundcards-title').textContent"),'Mục đã luyện');
 run("roundHits=[lessonCard74];tries=1;matched=1;renderRoundRewards()");
 assert.match(run("$('#resultstats').innerHTML"),/<b>0<\/b><span>lần thử sai/);
 assert.equal(run("$('#roundcards-title').textContent"),'Thẻ đã luyện');
}
console.log('Rewards: actual gold-frame count even when due, real unsuccessful board attempts, component-vs-card labels.');

// Garden performance is a read-only projection: compute each displayed rank
// exactly once and keep the actual card-pile DOM if its derived markup agrees.
{
 const {run}=makeApp();
 run(`book['好']={...cardFor('好'),seen:1,tier:0,memoryVersion:1,nextReviewAt:Date.now()+86400000,upgradeTimes:[]};
 var pile75=$('#cardpile'),pileWrites75=0,pileMarkup75='',masterCalls75=0,actualMaster75=mastery;
 Object.defineProperty(pile75,'innerHTML',{get(){return pileMarkup75},set(v){pileMarkup75=v;pileWrites75++;pile75.firstChild={}}});
 mastery=d=>{masterCalls75++;return actualMaster75(d)};
 gardenPileView=null;updateGarden();updateGarden();`);
 assert(run('pileWrites75===1&&masterCalls75===2'));
 assert.match(run("$('#garden-count').textContent"),/^1 \/ \d+$/);
 run("book['好'].bg='#abcdef';updateGarden()");
 assert(run('pileWrites75===2&&masterCalls75===3'));
 assert.match(run('pileMarkup75'),/#abcdef/);
 run("pile75.getClientRects=()=>[];pile75.replaceChildren=()=>{pile75.firstChild=null};updateGarden();pile75.getClientRects=()=>[{}];updateGarden()");
 assert(run('pileWrites75===3&&masterCalls75===5'));
}
console.log('Garden: one mastery evaluation per displayed card; identical pile not rebuilt, changed and remounted pile rendered.');

// Collection help keeps rank and current memory distinct, with both disclosures collapsed.
{
 const {run}=makeApp(undefined,undefined,null,{adaptive:true});
 const before=run('JSON.stringify(book)'),html=run('collectionRules()');
 assert.equal((html.match(/<details class="reward-rules">/g)||[]).length,2);
 assert.equal((html.match(/class="rank-chip rank-/g)||[]).length,4);
 for(const label of ['Chưa đánh giá','Đang ghi nhớ','Cần củng cố','Cần học lại','Nhớ vững','≥ 3 ngày','≥ 14 ngày','≥ 45 ngày','90%'])assert.ok(html.includes(label),label);
 assert.doesNotMatch(html,/<details[^>]* open/);
 assert.equal(run('JSON.stringify(book)'),before);
}
console.log('Collection help: four ranks, five memory states, collapsed and read-only.');

// The card disclosure and help legend share the same read-only status tags.
{
 const {run}=makeApp(undefined,undefined,null,{adaptive:true});
 run("var c76=cardFor('好'),t76=Date.now();book[cardId(c76)]={...c76,seen:1,tier:0,memoryVersion:1,nextReviewAt:t76+SRS_DAY,upgradeTimes:[]};");
 const html=run('srsMemoryPanel(c76,t76)'),guide=run('collectionRules()');
 assert.match(html,/<summary>Trạng thái trí nhớ <span class="origin-tag memory-status-tag memory-status-unassessed">Chưa đánh giá<\/span><\/summary>/);
 for(const status of ['unassessed','learning','reinforce','relearn','secure']){
  assert.match(run('srsMemoryStatusTag('+JSON.stringify(status)+')'),new RegExp('memory-status-'+status));
  assert.ok(guide.includes('memory-status-'+status));
  assert.match(fs.readFileSync('public/rewards.css','utf8'),new RegExp('\\.memory-status-'+status+'\\{'));
 }
 assert.doesNotMatch(html,/<details[^>]* open/);
}
console.log('Memory status tag: shared palette and visible label for five states.');
