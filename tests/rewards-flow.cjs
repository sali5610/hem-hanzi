const assert=require('node:assert/strict');
// Legacy tier rules stay covered: they are the rollback path after FSRS activation.
const {makeApp:harnessApp}=require('./game-harness.cjs');
const makeApp=(existing,initial,legacy,options={})=>harnessApp(existing,initial,legacy,{adaptive:false,...options});
const app=makeApp(),run=app.run;
run('Date.now=()=>1800000000000;book={};roundToken="r0";record(cardFor("好"),true)');
assert.equal(run('book["好"].tier'),0);
assert.equal(run('roundRewards().fresh'),1);
run('roundToken="r1";record(cardFor("好"),true)');assert.equal(run('book["好"].tier'),0);
run('Date.now=()=>1800000000000+86400000;roundToken="r2";record(cardFor("好"),true,true)');assert.equal(run('book["好"].tier'),0);
run('record(cardFor("好"),false);record(cardFor("好"),true)');assert.equal(run('book["好"].tier'),0);
run('roundToken="r3";record(cardFor("好"),true)');assert.equal(run('book["好"].tier'),1);
run('record(cardFor("好"),true)');assert.equal(run('book["好"].upgradeTimes.length'),1);
run('Date.now=()=>1800000000000+4*86400000;roundToken="r4";record(cardFor("好"),true)');assert.equal(run('book["好"].tier'),2);
run('Date.now=()=>1800000000000+11*86400000;roundToken="r5";record(cardFor("好"),true)');assert.equal(run('book["好"].tier'),3);
assert.equal(run('mastery(book["好"])'),'known');
run('roundToken="r6";record(cardFor("好"),false,true)');assert.equal(run('book["好"].tier'),3);run('record(cardFor("好"),false);record(cardFor("好"),false)');assert.equal(run('book["好"].tier'),2);assert.equal(run('needsReview().some(d=>d.h==="好")'),true);
assert.equal(run('acquired().length'),1);
run('roundToken="r7";record(cardFor("好"),true)');assert.equal(run('book["好"].tier'),2);assert.equal(run('book["好"].upgradeTimes.length'),3);
assert.equal(run('needsReview().length'),0);
assert.equal(run('JSON.stringify([1,2,3].map(n=>setStats(n).total))'),'[13,15,23]');
const legacy=new Map([['hanzi-garden-v1',JSON.stringify({'好':{h:'好',seen:5,cleanRounds:3}})],['hanzi-garden-progress-v2',JSON.stringify({xp:345,completed:{},current:0})]]);
const old=makeApp(legacy);assert.equal(old.run('acquired().length'),1);assert.equal(old.run('progress.xp'),345);assert.equal(old.run('book["好"].tier'),0);assert.equal(old.run('book["好"].collectedAt'),undefined);
console.log('PASS: spaced upgrades, no same-day farming, assisted/error exclusion, one demotion per round, review schedule, set counts and legacy migration.');


// Historical recall does not permanently block a new qualifying lesson round.
{
 const {run}=makeApp();
 run(`Date.now=()=>1800000000000;book={};roundToken='new';record(cardFor('好'),true);
 Date.now=()=>1800000000000+86400000;gradeDueRecall('好',true,'review-mistakes');
 Date.now=()=>1800000000000+4*86400000;roundToken='later';record(cardFor('好'),true)`);
 assert.equal(run('book["好"].tier'),2);
 assert.equal(run('book["好"].nextReviewAt'),1800000000000+11*86400000);
}
