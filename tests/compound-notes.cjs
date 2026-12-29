const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({cardId: card => card.senseId || card.h});
for (const file of ['compound-notes','hsk-data']) vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),ctx);
vm.runInContext(`for (const card of hskCards.filter(c=>c.h.length>1)) {
 if (card.courseKey ? !(card.compoundExplanation && card.mnemonic) : !compoundStudyNotes[card.h]?.every(Boolean)) throw Error(card.h);
}`,ctx);
assert.equal(vm.runInContext("compoundNotesHTML('学')",ctx),'');
assert.match(vm.runInContext("compoundNotesHTML('大学生')",ctx),/大学 là đại học/);
assert.equal(vm.runInContext("hskCards.find(c=>c.lesson===1 && c.h==='学' && c.wordComponent).componentImage",ctx),'modern-classroom-learning');
assert.ok(fs.existsSync('public/assets/hsk/modern-classroom-learning.webp'));

assert.match(vm.runInContext("compoundNotesHTML('什么')",ctx),/甚麼.*什摩.*không phải/);
assert.match(vm.runInContext("compoundNotesHTML('东西')",ctx),/dōngxi.*không thể/);
assert.match(vm.runInContext("compoundNotesHTML('怎么')",ctx),/怎么做.*做什么/);
assert.match(vm.runInContext("compoundNotesHTML('有点儿')",ctx),/有点儿冷.*一点儿水/);
assert.match(vm.runInContext("compoundNotesHTML('看见')",ctx),/kết quả/);
assert.match(fs.readFileSync('public/hsk.js','utf8'),/什么:\[\['什','shén','Âm đầu/);
console.log('Compound notes: catalog coverage and fixed-word/semantic/grammar cases checked.');

assert.match(vm.runInContext("compoundNotesHTML('学生')",ctx),/người theo học.*không phải sinh ra/);
assert.match(vm.runInContext("compoundNotesHTML('姐姐')",ctx),/đọc nhẹ/);
assert.match(vm.runInContext("compoundNotesHTML('医院')",ctx),/医生.*医院/);
const hskSource=fs.readFileSync('public/hsk.js','utf8');
const contextParts=JSON.parse(hskSource.split('Object.assign(wordParts,{\n "学生":')[1]?'{"学生":'+hskSource.split('Object.assign(wordParts,{\n "学生":')[1].split('\n});\nObject.assign(radicalInfo')[0]+'\n}':'{}');
for(const [word,reading] of [['孩子','zi'],['睡觉','jiào'],['觉得','de'],['便宜','yi'],['女儿','ér'],['生病','bìng']]) assert.equal(contextParts[word]?.[1]?.[1],reading,word);
assert.equal(contextParts['漂亮'][0][1],'piào');


assert.equal(vm.runInContext("hskCards.filter(c=>c.lesson===14&&['有些','有的'].includes(c.h)).every(c=>c.pos==='Đại từ chỉ một phần không xác định'&&c.category==='people')",ctx),true);
assert.match(vm.runInContext("hskCards.find(c=>c.exampleWord==='有的'&&c.h==='的').m",ctx),/trợ từ tạo cụm danh từ/);
assert.match(vm.runInContext("hskCards.find(c=>c.exampleWord==='东西'&&c.h==='东').m",ctx),/không gán nghĩa đồ vật/);
assert.match(vm.runInContext("hskCards.find(c=>c.exampleWord==='东西'&&c.h==='西').m",ctx),/không dịch riêng/);
assert.match(vm.runInContext("compoundNotesHTML('有些')",ctx),/phó từ khác/);
assert.match(vm.runInContext("compoundNotesHTML('有的')",ctx),/không phải đại từ chỉ định/);
