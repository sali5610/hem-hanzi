const {makeApp}=require('./game-harness.cjs');
const fs=require('fs'),assert=require('assert');const app=makeApp();

app.run(fs.readFileSync('public/context-data.js','utf8'));
app.run(`var cardUsageDialog,cardUsageClick,openUsageClick,cardUsageFeedback={innerHTML:''};
document.createElement=()=>cardUsageDialog={setAttribute(){},addEventListener(event,handler){if(event==='click')cardUsageClick=handler},querySelector(sel){return sel==='.usage-feedback'?cardUsageFeedback:null},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false}};
document.addEventListener=(event,handler)=>{if(event==='click')openUsageClick=handler};`);
app.run(fs.readFileSync('public/context-practice.js','utf8'));
for(const lesson of app.run('hskLessons.map(l=>l.id)')){
 const expected=app.run('knowledgeLessonComparisonGroups('+lesson+',[...usageGroups,...buildSoundGroups(hskCards)]).map(g=>g.id)');
 const html=app.run("document.querySelector('#lesson-resources').innerHTML=''; renderLessonPage("+lesson+"); document.querySelector('#lesson-resources').innerHTML");
 assert(!html.includes('#review/usage'));
 assert.deepStrictEqual([...html.matchAll(/data-open-usage="([^"]+)"/g)].map(m=>m[1]),Array.from(expected));
 if(lesson===9){
  app.run('openUsageClick({target:{closest:()=>({dataset:{openUsage:'+JSON.stringify(expected[0])+'}})}})');
  assert(app.run('cardUsageDialog.open && !cardUsageDialog.innerHTML.includes("data-usage-group=")'));
 }
}
console.log('Lesson case lists and direct dialog passed.');
