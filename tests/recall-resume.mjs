import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {mergeSaveV2} from '../public/storage-rebase-v2.mjs';
import {validateTransferData} from '../worker/portable-progress-validation.mjs';
const {makeApp}=createRequire(import.meta.url)('./game-harness.cjs');
const t=new Date(2026,11,26,23,59).getTime(),later=t+120000,nav='hanzi-match-navigation-v1',bk='hanzi-garden-v1';
let app,r,page,nodes,options;
function install(storage,now=t){
 app=makeApp(storage,'#review/due',null,{adaptive:true,legacyStorage:true,now});r=app.run;
 r(fs.readFileSync('public/context-data.js','utf8'));
 r('this').fixtureRuntime={engine:recallEngine,review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol()};
 r('smartReviewRuntime=fixtureRuntime');
 page=app.elements.get('#reviewdrawerpage');let html=page.innerHTML;
 nodes=new Map();options=[];
 Object.defineProperty(page,'innerHTML',{get:()=>html,set:v=>{html=v;nodes.clear();options=[...v.matchAll(/data-recall-option="(\d+)"/g)].map(m=>({dataset:{recallOption:m[1]}}));}});
 page.querySelector=key=>{if(!nodes.has(key))nodes.set(key,{});return nodes.get(key);};
 page.querySelectorAll=key=>key==='[data-recall-option]'?options:[];
 r("renderReview('due')");
}
function seed(){
 r(`for(let n=1;n<=12;n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
 for(const c of hskCards.filter(c=>c.lesson<=12))book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:Date.now()+30*864e5};
 var candidates=srsEligibleEntries().filter(e=>srsSupplementalQuestion(e.card,'reading')).slice(0,5);
 for(const e of candidates)srsRecordItem(e.item,'reading',[Date.now()-30*864e5,'old-reading',3,'reading-choice'],e.item.nextReviewAt);
 var extra=srsEligibleEntries().find(e=>!candidates.some(c=>c.id===e.id)&&srsSupplementalQuestion(e.card,'context'));
 srsRecordItem(extra.item,'context',[Date.now()-30*864e5,'old-context',3,'context-choice'],extra.item.nextReviewAt);
 persist();navPersist();`);
 assert(r('startSupplementalReview()'));
 assert.equal(r('srsSupplementalDraft.targets.length'),6);
 assert(r("srsSupplementalDraft.targets.some(t=>t.skill==='context')&&srsSupplementalDraft.targets.some(t=>t.skill==='reading')"));
}
const raw=key=>r('gameStorage.getItem('+JSON.stringify(key)+')');
const snap=()=>Object.fromEntries([bk,nav].map(k=>[k,JSON.parse(raw(k))]));
const turn=()=>snap()[nav].supplementalTurn;
const next=()=>nodes.get('#recall-close').onclick();
function answer(correct=true){
 const q=JSON.parse(r('JSON.stringify(supplementalTarget(srsSupplementalDraft,srsSupplementalDraft.index).question)'));
 const i=q.options.findIndex(o=>correct?o===q.answer:o!==q.answer);
 assert(i>=0&&options[i]?.onclick,'actual option click');
 const click=options[i].onclick;click();click(); // stale callback cannot double-grade
}
install();seed();
const original=turn(),navBefore=raw(nav),scopeNav=r('scoped(NAV_KEY)');
assert(!r('canRefresh()'),'background sync cannot replace an active supplementary screen');
const optionsBefore=r('JSON.stringify(supplementalTarget(srsSupplementalDraft,0).question.options)');
r("go('#review');go('#review/due')");
assert.equal(turn().id,original.id);
assert.equal(r('JSON.stringify(supplementalTarget(srsSupplementalDraft,0).question.options)'),optionsBefore);
answer(false);
assert.equal(turn().results[0],'incorrect');
assert.match(page.innerHTML,/Chưa nhớ/);
const graded=raw(bk),storageAfterGrade=new Map(app.storage);
install(storageAfterGrade,later);
assert.equal(turn().index,0);
assert.equal(turn().results[0],'incorrect');
assert.match(page.innerHTML,/Chưa nhớ/);
assert.equal(raw(bk),graded);
next();
assert.equal(turn().index,1);
assert.equal(turn().id,original.id);
answer();
assert.equal(turn().results[1],'correct');
next();assert.equal(turn().index,2);
assert.equal(r('srsReviewedToday(Date.now(),srsEligibleEntries()).charged.size'),1,'only the second answer belongs to today');
while(turn().index<turn().targets.length){answer();next();}
const context=original.targets.findIndex(x=>x.skill==='context');
assert(r("supplementalStoredVerdict(srsSupplementalDraft,"+context+")!==null"),'actual context question recorded');
assert.equal(turn().results.length,6);
next();assert(turn().closed);
console.log('Supplemental: frozen choices, leave/return, full reload across midnight, exact reveal and daily charge PASS');

// Abrupt termination after book write but before nav write: old exact
// plan + token in grade history must recover the reveal, not repeat.
const torn=new Map(storageAfterGrade);torn.set(scopeNav,navBefore);
install(torn,later);
assert.equal(turn().results.length,0);
assert.match(page.innerHTML,/Chưa nhớ/);
assert.equal(options.length,0);
next();assert.equal(turn().index,1);assert.equal(turn().results[0],'incorrect');assert.equal(raw(bk),graded);
console.log('Interrupted book-before-navigation write: recover original verdict once PASS');

// A stale external review supersedes the old lane; do not grade it.
r(`var target=supplementalTarget(srsSupplementalDraft,1),item=book[target.id];
 srsRecordItem(item,target.skill,[Date.now(),'other-device',3,target.skill==='reading'?'reading-choice':'context-choice'],item.nextReviewAt);persist();renderSupplementalReview();`);
assert.match(page.innerHTML,/đã đổi lịch hoặc nội dung/);
const external=raw(bk);next();assert.equal(turn().results[1],'obsolete');assert.equal(raw(bk),external);
const older=snap();
next(); // explicit stop on the next prompt
assert.equal(turn().closed,true);
assert.equal(r('savedSupplementalTurn()'),null);
const closed=snap();
install(new Map(app.storage),later);
assert.equal(r('savedSupplementalTurn()'),null);
assert(!page.innerHTML.includes('Kiểm tra âm & ngữ cảnh</h1>'));
const merge=vm.runInNewContext(fs.readFileSync('public/save-merge.js','utf8')+'\nmergeSave');
for(const [a,b] of [[older,closed],[closed,older]])assert.equal(merge({},a,b)[nav].supplementalTurn.closed,true);
const left=structuredClone(older),right=structuredClone(older);
left[nav].supplementalTurn={...original,index:1,results:['correct']};
right[nav].supplementalTurn={...original,index:0,results:['incorrect']};
for(const [a,b] of [[left,right],[right,left]]){
 const merged=merge({},a,b)[nav].supplementalTurn;assert.equal(merged.index,1);assert.deepEqual([...merged.results],['incorrect']);
}
assert(mergeSaveV2({},left,right).conflicts.some(c=>c.reason==='supplemental-turn-diverged'));
const cloud=fs.readFileSync('public/cloud-save.js','utf8');
const client=new Function(cloud.slice(0,cloud.indexOf('\nconst store')).trim()+'\n'+cloud.slice(cloud.indexOf('const TRANSFER_LIMIT='),cloud.indexOf('function transferCurrent('))+'\nreturn validateTransferData;')();
for(const validate of [validateTransferData,client]){
 for(const data of [older,closed,left,right])assert.doesNotThrow(()=>validate(data));
 for(const invalid of [{...original,index:7},{...original,results:['fake']},{...original,targets:[{...original.targets[0],order:[0,0]}]}, {...original,targets:[{...original.targets[0],questionKey:'tampered'}]}]){
  const bad=structuredClone(older);bad[nav].supplementalTurn=invalid;assert.throws(()=>validate(bad));
 }
}
console.log('External grade, explicit stop, conservative merge, client/server checkpoint validation PASS');

// Real legacy transactional adapter: quota error during nav write rolls
// back book, retains old plan, and never exposes speculative success.
install();seed();const before=snap(),checkpointKey=r('scoped(NAV_KEY)');
app.setFailureKey(checkpointKey);answer();
assert(r('gameStorage.fenced'));
assert.deepEqual(snap(),before);
assert.match(page.innerHTML,/Chưa xác nhận/);
console.log('Failed atomic checkpoint: grade rolled back, original prompt retained PASS');

// Ordinary adaptive match: one graded match and one flipped tile must
// survive a reload without regenerating an otherwise unchanged board.
{
 const gapp=makeApp(undefined,'#review/due',null,{adaptive:true,now:t}),g=gapp.run;
 g("{const cards=[cardFor('我'),cardFor('好'),cardFor('你')];for(const card of cards)book[cardId(card)]={...card,seen:2,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:Date.now()-1};persist();startAdaptiveDueTurn(cards.map(card=>({id:cardId(card),card,rows:[{skill:'face'}]})));}");
 g("const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>i!==n&&matchingTiles(t,tiles[i]));pick(i);pick(j)");
 gapp.flush();g("$('#grade-yes').click();pick(tiles.findIndex(t=>!t.done));");
 const board=g("JSON.stringify({roundToken,matched,selected,tiles:tiles.map(t=>[t.id,t.done])})"),route=g('location.hash');
 assert(g('matched>0&&selected.length===1'));
 const resumed=makeApp(gapp.storage,route,null,{adaptive:true,now:later});
 assert.equal(resumed.run("JSON.stringify({roundToken,matched,selected,tiles:tiles.map(t=>[t.id,t.done])})"),board);
 console.log('Ordinary adaptive matching: solved match and single flipped tile survive reload PASS');
}
