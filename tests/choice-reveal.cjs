const assert=require('node:assert/strict');
const {makeApp}=require('./game-harness.cjs');
if(require.main===module){
const run=makeApp().run;
run(require('fs').readFileSync('public/context-data.js','utf8'));
run(require('fs').readFileSync('public/context-practice.js','utf8'));
assert(run("soundAlternatives('学校',['天','书','学生','老师','中国']).every(v=>v.length===2)"));
assert(run("soundAlternatives('学校',['天'])[0]==='天'"));
for(const h of ['西安饭店','大兴机场']){
 const q=run("srsSupplementalQuestion(hskCards.find(c=>c.h==='"+h+"'&&!c.support),'context')");
 assert.equal(new Set(q.options).size,4);
 assert(q.options.every(v=>v.length===4)&&q.answer===h&&q.options.includes(h));
}
checkReveal(run,"hskCards.find(c=>c.h==='我'&&c.p==='wǒ'&&!c.support)");
}
module.exports=checkReveal;
function checkReveal(run,expression){
const expected=run("JSON.stringify([("+expression+").h,("+expression+").p,true])");
// Use the real submit and reveal bindings with a deterministic persistence boundary.
run(`
 const fixtureCard=${expression};
 const fixtureId=cardId(fixtureCard),fixtureButtons=[0,1].map(i=>({dataset:{recallOption:String(i)}}));
 let fixtureTurn,fixtureTarget,fixtureSkip={},fixtureSpoken=[],fixtureSave=true,fixtureHtml='';
 const fixturePage=$('#reviewdrawerpage');
 fixturePage.querySelector=s=>s==='#recall-skip'?fixtureSkip:{};
 fixturePage.querySelectorAll=()=>fixtureButtons;
 paintRecallScreen=(_,html)=>fixtureHtml=html;
 onRecallView=()=>true;
 savedSupplementalTurn=()=>fixtureTurn;
 supplementalStoredVerdict=()=>null;
 supplementalTarget=()=>fixtureTarget;
 reviewCardFor=()=>fixtureCard;
 srsSupplementalRows=()=>[{skill:fixtureTarget.skill,canTest:true,due:0}];
 srsEligibleEntries=()=>[];
 srsReviewedToday=()=>({extraSkills:new Set()});
 srsIdentity=id=>id;
 supplementalBasis=()=>1;
 persistSupplementalTurn=next=>{if(!fixtureSave)return false;fixtureTurn=next;return true};
 gameTone=()=>{};
 speakCards=cards=>fixtureSpoken.push([cards[0].h,cards[0].p,fixtureHtml.includes('recall-close')&&!fixtureHtml.includes('data-recall-option')]);
 function fixtureStart(skill){
  const options=skill==='reading'?[fixtureCard.p,'wó']:[fixtureCard.h,'你'];
  fixtureTarget={id:fixtureId,skill,basis:1,gloss:'tôi',question:{options,answer:options[0],signature:srsExactCardKey(fixtureCard),prompt:fixtureCard.h}};
  fixtureTurn={targets:[fixtureTarget],index:0,results:[]};
  fixtureSpoken=[];renderSupplementalReview();
 }
`);
for(const skill of ['reading','context'])for(const choice of [0,1,null]){
 run("fixtureStart('"+skill+"')");
 assert.equal(run('fixtureSpoken.length'),0);
 run('globalThis.tap='+(choice===null?'fixtureSkip':'fixtureButtons['+choice+']')+'.onclick;tap();tap();renderSupplementalReview()');
 assert.equal(run('fixtureTurn.results[0]'),choice===null?'skipped':choice?'incorrect':'correct');
 assert.equal(run('JSON.stringify(fixtureSpoken)'),'['+expected+']');
}
run("fixtureStart('reading');fixtureSave=false;fixtureSkip.onclick()");
assert.equal(run('fixtureSpoken.length'),0);
console.log('Reading/context reveal, stale taps, failed save and option lengths PASS');
}
