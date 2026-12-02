const assert=require('node:assert/strict');const {makeApp}=require('./game-harness.cjs');const {run}=makeApp();
for(const d of run('[...hskCards,...allData]')){
 const json=JSON.stringify(d);
 assert(!run(`hanVietReading(${json})`).includes('chưa đối chiếu'),d.h);
 assert(run(`studyHeader(${json},null)`).includes('Hán Việt:'),d.h);
}
assert.equal(run("hanVietReading({h:'学生'})"),'học sinh');
assert.equal(run("hanVietReading({h:'休息'})"),'hưu tức');
assert.equal(run("hanVietReading({h:'睡觉'})"),'thụy giảo');
assert.equal(run("(studyHeader(hskCards[0],[hskCards[0],hskCards[1]]).match(/Hán Việt:/g)||[]).length"),2);
console.log('Hán–Việt coverage and rendering passed for every catalog card and paired headers.');

assert.equal(run('Object.keys(radicalReadings).length'),214);
assert(run('[...lessonRadicalCards.values()].every(d=>hanVietReading(d)!=="chưa đối chiếu")'));
for(const [h,expected] of Object.entries({丨:'cổn',丿:'phiệt',氵:'thủy',亻:'nhân',疒:'nạch'})){
 assert.equal(run(`hanVietReading({h:'${h}',radical:true,m:'nghĩa khác'})`),expected);
}
