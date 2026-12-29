import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {createCumulativeRecall} from '../public/cumulative-recall.js';
function runPreviewTest(source,runtime,assert){
 const cards=[{h:'休',p:'xiū',m:'nghỉ'},{h:'好',p:'hǎo',m:'tốt; khỏe'},{h:'外',p:'wài',m:'ngoài'},{h:'妈妈',p:'māma',m:'mẹ'},{h:'多',p:'duō',m:'bao nhiêu; đến mức nào (多大)'},{h:'星期天',p:'xīngqītiān',m:'Chủ nhật (cũng gọi là 星期日)'}];
 const book=Object.fromEntries(cards.map(c=>[c.h,{tier:0,nextReviewAt:1}]));
 const original=JSON.stringify(book);const el=()=>({hidden:false,open:false,close(){this.open=false},onclick:null});const nodes=new Map();
 const get=s=>{if(!nodes.has(s))nodes.set(s,el());return nodes.get(s);};
 let html='',options=[],seen=[],rendered=0,active=false;
 const page={get innerHTML(){return html},set innerHTML(v){html=v;nodes.clear();options=[...v.matchAll(/data-recall-option="([^"]+)"[^>]*>([^<]*)<\/button>/g)].map(m=>({dataset:{recallOption:m[1]},label:m[2]}))},querySelector(s){return get(s)},querySelectorAll(s){return s==='[data-recall-option]'?options:[]}};
 let verdict='';
 const body=el();body.insertAdjacentHTML=(where,v)=>{assert.equal(where,'afterbegin');verdict=v;};
 const detail=el(),gradeNo=el(),gradeYes=el(),cont=el(),grade=el();
 const $=s=>({'#detailbody':body,'#reviewdrawerpage':page,'#detail':detail,'#grade-no':gradeNo,'#grade-yes':gradeYes,'#continue':cont,'#review-grade':grade}[s]||get(s));
 const env={gameTone:()=>{},scoreCue:()=>{},soundEffect:()=>{},document:{activeElement:null,createElement:()=>({style:{},setAttribute(){},append(){},addEventListener(){}})},appKeyboardFocus:false,focusForKeyboard:()=>{},location:{hash:'#review/due'},smartReviewRuntime:runtime,SRS_ACTIVE:false,currentDueTurn:()=>active?{}:null,cardId:c=>c.senseId||c.h,book,characterPath:()=>({tasks:[]}),playableAssemblyTask:()=>true,dueGroupPriority:()=>90,currentView:'review',reviewDrawerKey:()=> 'due', $,herbBackLink:()=>'',escapeText:v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),displayCard:c=>{seen.push(c.h);detail.open=true;},resetGradeButtons:()=>{cont.hidden=false;grade.hidden=true;},reapAbandonedSpeech:()=>{},dueReviewCards:()=>cards,makeSession:c=>({context:c,activities:[{pool:[{}]}],boards:{}}),duePracticeCount:()=>2,renderReview:()=>rendered++};
 const api=new Function(...Object.keys(env),source+"\nreturn {startSmartDuePreview,renderSmartDuePreview,getDraft:()=>smartDueDraft};")(...Object.values(env));
 assert.equal(api.startSmartDuePreview([cards[2]]),false);
 active=true;assert.equal(api.startSmartDuePreview([cards[0]]),false);active=false;
 assert.equal(api.startSmartDuePreview(cards),true);
 assert.ok(html.includes('Hiện lựa chọn'));assert.ok(!html.includes('休'));assert.equal(seen.length,0);
 get('#recall-options').onclick();assert.ok(options.length>=4);
 options.find(o=>o.label==='休').onclick();assert.equal(seen[0],'休');assert.equal(detail.open,true);assert.equal(grade.hidden,false);assert.match(verdict,/✓ Đúng/);
 gradeYes.onclick();assert.equal(detail.open,false);assert.ok(html.includes('tốt; khỏe'));
 get('#recall-skip').onclick();assert.equal(seen[1],'好');assert.match(verdict,/Không nhớ/);gradeNo.onclick();
 assert.ok(html.includes('mẹ'));get('#recall-options').onclick();
 assert.ok(html.includes('Chọn 2 chữ'));const ma=options.filter(o=>o.label==='妈').map(o=>o.dataset.recallOption);assert.equal(ma.length,2);
 options.find(o=>o.dataset.recallOption===ma[0]).onclick();options.find(o=>o.dataset.recallOption===ma[1]).onclick();
 get('#recall-submit').onclick();assert.equal(seen[2],'妈妈');gradeYes.onclick();
 assert.ok(html.includes('Hỏi mức độ: bao nhiêu tuổi'));assert.ok(!html.includes('多')&&!html.includes('多大'));assert.equal(options.length,0);
 get('#recall-options').onclick();options.find(o=>o.label==='多').onclick();assert.equal(seen[3],'多');gradeYes.onclick();
 assert.ok(html.includes('Chủ nhật; cách gọi'));assert.ok(!html.includes('星期日')&&!html.includes('星期天'));assert.equal(options.length,0);
 get('#recall-options').onclick();assert.ok(html.includes('Chọn 3 chữ'));
 for(const h of ['星','期','天'])options.find(o=>o.label===h).onclick();
 get('#recall-submit').onclick();assert.equal(seen[4],'星期天');gradeYes.onclick();
 assert.ok(html.includes('4 thẻ vượt qua'));assert.ok(html.includes('2 thẻ cần ôn lại'));assert.equal(JSON.stringify(book),original);
 get('#recall-close').onclick();assert.equal(api.getDraft(),null);assert.equal(rendered,1);
 assert.ok(api.startSmartDuePreview([cards[0]]));
 get('#recall-options').onclick();
 options.find(o=>o.label!=='休').onclick();
 assert.match(verdict,/✕ Sai.*Đáp án 休/);
 gradeYes.onclick();assert.match(html,/1 thẻ cần ôn lại/);
 get('#recall-close').onclick();
 book['休'].assemblyRetry=true;
 assert.ok(api.startSmartDuePreview([cards[0],cards[1]]));
 for(const h of ['休','好']){
  get('#recall-options').onclick();options.find(o=>o.label===h).onclick();gradeYes.onclick();
 }
 assert.match(html,/Đúng 2\/2.*1 thẻ để ôn riêng.*cần ráp lại/);
 assert.equal(book['休'].assemblyRetry,true);
 return 'actual navigation preview flow passed';
}
const nav=fs.readFileSync(new URL('../public/navigation.js',import.meta.url),'utf8');
const source=nav.slice(nav.indexOf('// Phase 4.3c'),nav.indexOf('function startDueTurn(groupIds=null)'));
assert.ok(source.length>0);
console.log(runPreviewTest(source,{review:createSmartReview(recallEngine),protocol:createRecallCommitProtocol()},assert));

// A real asynchronous storage boundary: while a checkpoint is held, switch
// drawers, then release the write. Detached screen callbacks must not act on
// a different view, even though both routes still have currentView=review.
async function runRouteRaceTest(source,engine,review,protocol,cumulative){
 const cards=[{h:'休',p:'xiū',m:'nghỉ',lesson:1},{h:'好',p:'hǎo',m:'tốt; khỏe',lesson:1},{h:'妈妈',p:'māma',m:'mẹ',lesson:1}];
 const book=Object.fromEntries(cards.map(c=>[c.h,{tier:0,nextReviewAt:1,seen:1}]));
 const original=JSON.stringify(book),navigationData={sessions:{}};
 const context={type:'challenge',ids:[1,2,3]},session={id:'challenge-1-2-3-all',context,groupedCurriculum:true,boards:{},completed:[],activities:[{key:'characters',pool:cards.slice(0,2)}],finished:false};
 const location={hash:'#review/due',reload(){throw Error('unexpected reload')}};
 const byKind=new Map();let hold=false,pending=null;
 const checkpoint={read(kind){return byKind.get(kind)||{raw:null,payload:null}},async write(kind,expected,payload){
  if(hold){hold=false;await new Promise(resolve=>pending=resolve);pending=null;}
  if(checkpoint.read(kind).raw!==expected)return null;
  const saved={raw:payload===null?null:JSON.stringify(payload),payload};byKind.set(kind,saved);return saved;
 }};
 let html='',options=[],renders=0,starts=0;const nodes=new Map(),el=()=>({open:false,hidden:false,close(){this.open=false},onclick:null});
 const get=s=>{if(!nodes.has(s))nodes.set(s,el());return nodes.get(s)};
 const page={get innerHTML(){return html},set innerHTML(v){html=v;renders++;nodes.clear();options=[...v.matchAll(/data-recall-option="([^"]+)"[^>]*>([^<]*)<\/button>/g)].map(m=>({dataset:{recallOption:m[1]},label:m[2]}))},querySelector:get,querySelectorAll:s=>s==='[data-recall-option]'?options:[]};
 const detail=el(),gradeYes=el(),gradeNo=el(),cont=el(),grade=el();
 const $=s=>({'#reviewdrawerpage':page,'#detail':detail,'#grade-yes':gradeYes,'#grade-no':gradeNo,'#continue':cont,'#review-grade':grade}[s]||get(s));
 const env={gameTone:()=>{},scoreCue:()=>{},soundEffect:()=>{},document:{activeElement:null,createElement:()=>({style:{},setAttribute(){},append(){},addEventListener(){}})},appKeyboardFocus:false,focusForKeyboard:()=>{},location,smartReviewRuntime:{engine,review,protocol,cumulative,checkpoint},SRS_ACTIVE:false,navigationData,book,cardId:c=>c.senseId||c.h,currentDueTurn:()=>null,dueReviewCards:()=>cards,characterPath:()=>({tasks:[]}),playableAssemblyTask:()=>true,dueGroupPriority:()=>90,lessonComplete:()=>true,makeSession:ctx=>ctx.type==='challenge'?session:{context:ctx,activities:[{pool:ctx.reviewIds}],boards:{}},packedPositions:()=>[{index:0,page:0}],activityBoards:()=>[cards.slice(0,2)],duePracticeCount:()=>3,currentView:'review',reviewDrawerKey:()=>location.hash.slice('#review/'.length),go:hash=>location.hash=hash,$,herbBackLink:()=>'',escapeText:String,displayCard:c=>{detail.open=true},resetGradeButtons:()=>{cont.hidden=false;grade.hidden=true},reapAbandonedSpeech:()=>{},renderReview:()=>renders++,startContext:()=>starts++};
 const api=new Function(...Object.keys(env),source+'\nreturn {startSmartDuePreview,startCumulativeRecallPreview,renderSmartDuePreview,activeRecallDraft};')(...Object.values(env));
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 const release=async()=>{assert.ok(pending,'checkpoint held');pending();await flush()};
 const route=hash=>{location.hash=hash;page.innerHTML='other drawer'};
 assert.equal(api.startSmartDuePreview(cards),true);await flush();
 hold=true;get('#recall-options').onclick();route('#review/mistakes');
 const before=renders;await release();
 assert.equal(renders,before,'pending due write must not repaint another review drawer');
 assert.equal(html,'other drawer');assert.equal(checkpoint.read('due').payload.turn.items[0].state.stage,'choices');
 assert.equal(api.activeRecallDraft(),null);
 route('#review/due');assert.ok(api.renderSmartDuePreview());
 const stale=options.find(o=>o.label==='休').onclick;
 route('#review/mistakes');stale();await flush();
 assert.equal(checkpoint.read('due').payload.turn.items[0].state.stage,'choices');
 route('#review/due');api.renderSmartDuePreview();options.find(o=>o.label==='休').onclick();await flush();gradeYes.onclick();await flush();
 get('#recall-skip').onclick();await flush();gradeNo.onclick();await flush();
 get('#recall-options').onclick();await flush();hold=true;options.find(o=>o.label==='妈').onclick();route('#review/mistakes');
 const partial=renders;await release();assert.equal(renders,partial,'partial compound write must not repaint another drawer');
 assert.equal(checkpoint.read('due').payload.selection.length,1);
 route('#review/due');api.renderSmartDuePreview();options.find(o=>o.label==='妈'&&!checkpoint.read('due').payload.selection.includes(o.dataset.recallOption)).onclick();await flush();
 get('#recall-submit').onclick();await flush();gradeYes.onclick();await flush();
 assert.ok(html.includes('2 thẻ vượt qua'));
 hold=true;get('#recall-close').onclick();route('#review/mistakes');const closing=renders;await release();
 assert.equal(renders,closing,'closing due must not repaint another drawer');assert.equal(checkpoint.read('due').payload,null);
 // A new due turn from the legacy result page enters the due drawer only
 // while the initiating route is still current. Old q-0 handlers cannot act.
 route('#play/legacy');assert.equal(api.startSmartDuePreview(cards),true);await flush();
 assert.equal(location.hash,'#review/due');api.renderSmartDuePreview();get('#recall-options').onclick();await flush();
 stale();await flush();assert.equal(checkpoint.read('due').payload.turn.items[0].state.stage,'choices','previous attempt button rejected');
 route('#learn');hold=true;assert.equal(api.startCumulativeRecallPreview(session),true);route('#collection');await release();
 assert.equal(location.hash,'#collection','starting cumulative must not navigate after leaving origin');
 assert.ok(checkpoint.read('cumulative').payload);
 route('#learn');assert.equal(api.startCumulativeRecallPreview(session),true);assert.equal(location.hash,'#review/recall-challenge');
 api.renderSmartDuePreview();get('#recall-options').onclick();await flush();options.find(o=>o.label==='休').onclick();await flush();gradeYes.onclick();await flush();
 get('#recall-skip').onclick();await flush();gradeNo.onclick();await flush();
 assert.ok(html.includes('Giữ nguyên lượt nhận diện'));
 hold=true;get('#recall-close').onclick();route('#collection');await release();
 assert.equal(starts,0,'closing cumulative must not start a game after leaving');
 assert.equal(checkpoint.read('cumulative').payload,null);assert.equal(JSON.stringify(book),original);
 return 'asynchronous recall drawer / route races passed';
}
const routeReview=createSmartReview(recallEngine);
console.log(await runRouteRaceTest(source,recallEngine,routeReview,createRecallCommitProtocol(),createCumulativeRecall(recallEngine,routeReview)));

const needsGame=new Function(source+'\nreturn recallNeedsGame;')();
for(const [outcome,selfRating,expected] of [['correct',true,false],['correct',false,true],['incorrect',true,true],['skipped',false,true]]){
 const d={remediate:[{observationId:'a'}],observations:[{id:'a',outcome,selfRating}]};
 assert.equal(needsGame(JSON.parse(JSON.stringify(d))),expected);
}
assert.equal(needsGame({remediate:[],observations:[]}),false);
assert.equal(needsGame({remediate:[{reason:'unsupported'}],observations:[]}),true);
