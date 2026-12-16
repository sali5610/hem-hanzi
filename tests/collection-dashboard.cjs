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
