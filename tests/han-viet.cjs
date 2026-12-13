const assert=require('node:assert/strict');const {makeApp}=require('./game-harness.cjs');const {run}=makeApp();
for(const d of run('[...hskCards,...allData]')){
 const json=JSON.stringify(d);
 assert(!run(`hanVietReading(${json})`).includes('chưa đối chiếu'),d.h);
 assert(run(`studyHeader(${json},null)`).includes('Hán Việt:'),d.h);
}
assert.equal(run("hanVietReading({h:'学生'})"),'học sinh');
assert.equal(run("hanVietReading({h:'休息'})"),'hưu tức');
assert.equal(run("hanVietReading({h:'睡觉'})"),'thụy giáo');
assert.equal(run("(studyHeader(hskCards[0],[hskCards[0],hskCards[1]]).match(/Hán Việt:/g)||[]).length"),2);
console.log('Hán–Việt coverage and rendering passed for every catalog card and paired headers.');

assert.equal(run('Object.keys(radicalReadings).length'),214);
assert(run('[...lessonRadicalCards.values()].every(d=>hanVietReading(d)!=="chưa đối chiếu")'));
for(const [h,expected] of Object.entries({丨:'cổn',丿:'phiệt',氵:'thủy',亻:'nhân',疒:'nạch'})){
 assert.equal(run(`hanVietReading({h:'${h}',radical:true,m:'nghĩa khác'})`),expected);
}

for(const [card,expected] of [[{h:'觉',p:'jiào'},'giáo'],[{h:'觉',p:'jué'},'giác'],[{h:'觉得',p:'juéde'},'giác đắc'],[{h:'什',p:'shén'},'thậm'],[{h:'什',p:'shí'},'thập'],[{h:'什么',p:'shénme'},'thậm ma'],[{h:'什麼',p:'shénme'},'thậm ma'],[{h:'睡覺',p:'shuìjiào'},'thụy giáo']]) assert.equal(run(`hanVietReading(${JSON.stringify(card)})`),expected);

// Contextual simplified/traditional distinctions and polyphonic readings.
for(const [card,expected] of [[{h:'面',traditional:'麵',p:'miàn'},'miến'],[{h:'面',exampleWord:'面包'},'miến'],[{h:'面',traditional:'面'},'diện'],[{h:'面条儿'},'miến điều nhi'],[{h:'面包'},'miến bao'],[{h:'麵條兒'},'miến điều nhi'],[{h:'高兴'},'cao hứng'],[{h:'高興'},'cao hứng'],[{h:'兴',p:'xìng'},'hứng'],[{h:'兴',p:'xīng'},'hưng'],[{h:'大兴机场'},'đại hưng cơ trường'],[{h:'大興機場'},'đại hưng cơ trường'],[{h:'便宜',p:'piányi'},'tiện nghi'],[{h:'面',radical:true},'diện']]) assert.equal(run(`hanVietReading(${JSON.stringify(card)})`),expected);
for(const card of run("hskCards.filter(c=>c.h==='面'||c.h==='兴')")) {
 const expected=card.h==='面'?(card.traditional==='麵'?'miến':'diện'):(card.p==='xìng'?'hứng':'hưng');
 assert.equal(run(`hanVietReading(${JSON.stringify(card)})`),expected,card.exampleWord);
}

// Trần Văn Chánh: piàoliang = phiếu lượng; piāo remains phiêu.
for(const [card,expected] of [[{h:'漂',p:'piào'},'phiếu'],[{h:'漂',p:'piāo'},'phiêu'],[{h:'漂',exampleWord:'漂亮'},'phiếu'],[{h:'漂亮'},'phiếu lượng']]) assert.equal(run(`hanVietReading(${JSON.stringify(card)})`),expected);
for(const card of run("hskCards.filter(c=>c.h==='漂'||c.h==='漂亮')")) assert.equal(run(`hanVietReading(${JSON.stringify(card)})`),card.h==='漂'?'phiếu':'phiếu lượng');
