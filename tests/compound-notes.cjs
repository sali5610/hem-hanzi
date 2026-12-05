const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({cardId: card => card.senseId || card.h});
for (const file of ['compound-notes','hsk-data']) vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),ctx);
vm.runInContext(`for (const card of hskCards.filter(c=>c.h.length>1)) {
 if (!compoundStudyNotes[card.h]?.every(Boolean)) throw Error(card.h);
}`,ctx);
assert.equal(vm.runInContext("compoundNotesHTML('学')",ctx),'');
assert.match(vm.runInContext("compoundNotesHTML('大学生')",ctx),/大学 là đại học/);
assert.equal(vm.runInContext("hskCards.find(c=>c.lesson===1 && c.h==='学' && c.wordComponent).componentImage",ctx),'modern-classroom-learning');
assert.ok(fs.existsSync('public/assets/hsk/modern-classroom-learning.webp'));
