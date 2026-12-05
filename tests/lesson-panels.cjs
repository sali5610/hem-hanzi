const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const read=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
// Supply the browser's append operation in the lightweight game harness.
run("$('#lessonpage').insertAdjacentHTML=function(where,html){this.innerHTML+=html}");
run(read('context-data.js'));
run(read('context-practice.js'));
assert.equal(run(`hskLessons.every(l=>{
 renderLessonPage(l.id);
 const html=$('#lessonpage').innerHTML;
 const expected=usageGroups.some(group=>group.words.some(word=>hskCards.some(card=>card.h===word.h&&card.lesson===l.id)));
 return html.includes('Nội dung bài')&&!html.includes('data-component-practice')&&!html.includes('Nhận mặt thành phần chữ')
  && html.includes('class="lesson-vocabulary usage-lesson-entry"')===expected
  && (!expected||html.includes('href="#review/usage?lesson='+l.id+'"'));
})`),true);
assert.ok(read('context-practice.js').includes('data-open-usage'));
console.log('Lesson panels: component quiz removed across all lessons; context practice shares vocabulary disclosure and keeps per-lesson navigation.');
