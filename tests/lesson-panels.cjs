const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {makeApp}=require('./game-harness.cjs');
const {run}=makeApp();
const read=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
// Supply the browser's append operation in the lightweight game harness.
run("$('#lesson-resources').insertAdjacentHTML=function(where,html){this.innerHTML+=html}");
run(read('context-data.js'));
run(read('context-practice.js'));
assert.equal(run(`hskLessons.every(l=>{
 $('#lesson-resources').innerHTML='';
 renderLessonPage(l.id);
 const html=$('#lessonpage').innerHTML, resources=$('#lesson-resources').innerHTML;
 const progress=html.indexOf('class="lesson-section lesson-progress"'),activities=html.indexOf('class="activity-plan lesson-section lesson-activities"'),materials=html.indexOf('id="lesson-resources"');
 const end=html.indexOf('</section>',materials);
 if(!(progress>=0&&progress<activities&&activities<materials&&materials<end))return false;
 if(!html.slice(activities,materials).includes('Hoạt động trong bài')||!html.slice(materials,end).includes('Nội dung bài'))return false;
 const expected=usageGroups.some(group=>group.words.some(word=>hskCards.some(card=>card.h===word.h&&card.lesson===l.id)));
 return html.includes('Nội dung bài')&&!html.includes('data-component-practice')&&!html.includes('Nhận mặt thành phần chữ')
  && resources.includes('class="lesson-vocabulary usage-lesson-entry"')===expected
  && (!expected||resources.includes('href="#review/usage?lesson='+l.id+'"'));
})`),true);
assert.ok(read('context-practice.js').includes('data-open-usage'));
console.log('Lesson panels: component quiz removed across all lessons; context practice shares vocabulary disclosure and keeps per-lesson navigation.');

assert.ok(read('context-practice.js').includes("document.querySelector('#lesson-resources').insertAdjacentHTML"));
assert.ok(read('town-theme.css').includes('#lessonpage .lesson-activities .group-picker + .group-picker { border-top:0; }'));

for(const [done,ready,status] of [[true,true,'Đã học'],[false,true,'12 mục'],[false,false,'Chưa mở'],[false,true,'Còn 8 mục']]){
 const html=run('groupChoiceHTML({key:"radicals"},0,2,[{h:"言"},{h:"身"}],'+JSON.stringify(status)+','+done+','+ready+')');
 assert.match(html,new RegExp('data-complete="'+done+'"'));
 assert.ok(html.includes('<span class="activity-heading"><b>Nhóm 2</b><span class="activity-meta">'+status+'</span></span><small>言 · 身</small>'));
 assert.equal(html.includes('disabled'),!ready);
}
