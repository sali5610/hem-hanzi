import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createCumulativeRecall} from '../public/cumulative-recall.js';
function runCumulativeTests(cumulative,assert){
 const cards=[{h:'休',p:'xiū',m:'nghỉ',lesson:1},{h:'好',p:'hǎo',m:'tốt; khỏe',lesson:2}];
 const session={id:'challenge-1-2-3-all',context:{type:'challenge',ids:[1,2,3]},groupedCurriculum:true,boards:{},completed:[],activities:[{key:'radicals',pool:cards},{key:'assembly',pool:cards},{key:'characters',pool:cards},{key:'words',pool:cards}],finished:false};
 const boards=[{index:0,page:0,cards},{index:1,page:0,cards},{index:2,page:1,cards},{index:2,page:0,cards},{index:3,page:0,cards}];
 const args={session,boards,studied:()=>true,now:100,attemptId:'attempt-1',rng:()=>.42};
 const split=cards.map((card,i)=>({index:2,page:i*2,cards:[card]}));
 const pick=(faceDue,studied=args.studied)=>cumulative.begin({...args,boards:split,faceDue,studied}).position.page;
 assert.equal(pick(c=>c.h==='好'),2);
 assert.equal(pick(()=>true),0);
 assert.equal(pick(c=>c.h==='好',c=>c.h!=='好'),0);
 assert.deepEqual(split.map(b=>b.page),[0,2]);
 const before=JSON.stringify([session,boards]);
 let turn=cumulative.begin(args);assert.ok(turn);assert.deepEqual(turn.position,{index:2,page:0});assert.equal(turn.items.length,2);
 assert.equal(cumulative.finalize(turn,session,boards),null);assert.ok(!('options' in cumulative.view(turn).question));
 const answer=(t,correct=true,remembered=true,hint=false)=>{
  const q=cumulative.current(t).question;
  t=cumulative.advance(t,q.questionId,{type:'show-options'});
  if(hint)t=cumulative.advance(t,q.questionId,{type:'hint'});
  const option=q.options.find(o=>correct?o.label===q.answer[0]:o.label!==q.answer[0]);
  t=cumulative.advance(t,q.questionId,{type:'submit',ids:[option.id]});
  return cumulative.advance(t,q.questionId,{type:'rate',remembered});
 };
 turn=answer(answer(turn));
 const pass=cumulative.finalize(turn,session,boards);assert.equal(pass.proposedReplacement,true);assert.equal(pass.retainBoard,false);assert.deepEqual(pass.pass,['休','好']);
 assert.ok(pass.observations.every(o=>o.context==='cumulative'&&o.objectiveUnaidedRecall===null&&!('deadline' in o)));
 const fail=cumulative.finalize(answer(answer(cumulative.begin(args),false)),session,boards);assert.equal(fail.retainBoard,true);assert.equal(fail.proposedReplacement,false);
 const unsure=cumulative.finalize(answer(answer(cumulative.begin(args),true,false)),session,boards);assert.equal(unsure.retainBoard,true);
 const helped=cumulative.finalize(answer(answer(cumulative.begin(args),true,true,true)),session,boards);assert.equal(helped.retainBoard,true);
 assert.equal(cumulative.begin({...args,studied:c=>c.h==='休'}),null);
 assert.equal(cumulative.begin({...args,session:{...session,context:{type:'lesson',ids:[1,2,3]}}}),null);
 assert.equal(cumulative.begin({...args,session:{...session,context:{type:'challenge',ids:[2,3,4]}}}),null);
 assert.equal(cumulative.begin({...args,session:{...session,boards:{'0:0':{complete:true}}}}),null);
 assert.equal(cumulative.begin({...args,session:{...session,finished:true}}),null);
 assert.equal(cumulative.begin({...args,boards:boards.filter(b=>b.page!==0)}),null);
 assert.equal(cumulative.begin({...args,boards:[{index:2,page:0,cards:[{...cards[0],componentOnly:true},cards[1]]}]}),null);
 assert.equal(cumulative.begin({...args,boards:[{index:2,page:0,cards:[cards[0],{h:'外',p:'wài',m:'ngoài',lesson:1}]}]}),null);
 assert.equal(cumulative.finalize(turn,{...session,boards:{'2:0':{complete:true}}},boards),null);
 assert.equal(cumulative.finalize(turn,session,[{index:2,page:0,cards:[...cards].reverse()}]),null);
 assert.equal(cumulative.finalize(turn,{...session,id:'another'},boards),null);
 // An otherwise valid question from another modality, identity or attempt
 // must not become a cumulative replacement receipt after recovery.
 const clone=x=>JSON.parse(JSON.stringify(x));
 for(const mutate of [
  t=>{t.items.reverse()},
  t=>{t.items.pop()},
  t=>{t.items[0].question.sessionId='different-attempt'},
  t=>{t.items[0].question.questionId='q-1'},
  t=>{t.items[0].question.answer=['坏']},
  t=>{t.items[0].question.repairRequired=true},
  t=>{t.position.page=-2},
  t=>{t.position=null},
  t=>{t.cardIds.push(t.cardIds[0])}
 ]){const bad=clone(turn);mutate(bad);assert.equal(cumulative.finalize(bad,session,boards),null);}
 const alternate=clone(turn);
 const q=recallEngine.makeQuestion(cards[0],{sessionId:turn.sessionId,questionId:'q-0',context:'cumulative',modality:'glyph-to-meaning',rng:()=>.37});
 assert.ok(q);
 let alt=recallEngine.transition(q,recallEngine.start(q),{type:'show-options'});
 alt=recallEngine.transition(q,alt,{type:'submit',ids:[q.options.find(o=>o.label===cards[0].m).id]});
 alt=recallEngine.transition(q,alt,{type:'rate',remembered:true});
 alternate.items[0]={id:cards[0].h,question:q,state:{...alt,answeredAt:120,ratedAt:130}};
 assert.equal(cumulative.finalize(alternate,session,boards),null);
 assert.equal(cumulative.stage({turn:alternate,session,boards,navData:{sessions:{}},now:140,selectStart:()=>{}}),null);

 assert.equal(JSON.stringify([session,boards]),before);
 return 'cumulative recall substitution proposal passed';
}
console.log(runCumulativeTests(createCumulativeRecall(recallEngine,createSmartReview(recallEngine)),assert));

async function runCumulativePreviewTest(source,runtime,assert,forceRefusal=false){
 const cards=[{h:'休',p:'xiū',m:'nghỉ',lesson:1},{h:'好',p:'hǎo',m:'tốt; khỏe',lesson:2}];
 const book=Object.fromEntries(cards.map(c=>[c.h,{tier:0,seen:1,nextReviewAt:9999999999999}]));
 const session={id:'challenge-1-2-3-all',context:{type:'challenge',ids:[1,2,3]},groupedCurriculum:true,boards:{},completed:[],activities:[{key:'radicals',pool:cards},{key:'assembly',pool:cards},{key:'characters',pool:cards},{key:'words',pool:cards}],finished:false};
 const initial=JSON.stringify([book,session]);const el=()=>({hidden:false,open:false,close(){this.open=false},onclick:null});
 let html='',options=[],route='',seen=[],started=[],allStudied=true;const nodes=new Map();
 const get=s=>{if(!nodes.has(s))nodes.set(s,el());return nodes.get(s);};
 const page={get innerHTML(){return html},set innerHTML(v){html=v;nodes.clear();options=[...v.matchAll(/data-recall-option="([^"]+)"[^>]*>([^<]*)<\/button>/g)].map(m=>({dataset:{recallOption:m[1]},label:m[2]}))},querySelector(s){return get(s)},querySelectorAll(s){return s==='[data-recall-option]'?options:[]}};
 const detail=el(),gradeNo=el(),gradeYes=el(),cont=el(),grade=el();
 const $=s=>({'#reviewdrawerpage':page,'#detail':detail,'#grade-no':gradeNo,'#grade-yes':gradeYes,'#continue':cont,'#review-grade':grade}[s]||get(s));
 const env={gameTone:()=>{},scoreCue:()=>{},soundEffect:()=>{},document:{activeElement:null,createElement:()=>({style:{},setAttribute(){},append(){},addEventListener(){}})},appKeyboardFocus:false,focusForKeyboard:()=>{},location:{get hash(){return route},reload(){throw Error('must not reload on pre-write refusal')}},smartReviewRuntime:runtime,SRS_ACTIVE:false,gameStorage:{fenced:false},getSession:()=>forceRefusal?session:null,makeSession:()=>session,book,cardId:c=>c.senseId||c.h,lessonComplete:()=>allStudied,packedPositions:()=>[{index:0,page:0},{index:2,page:0},{index:2,page:1},{index:3,page:0}],activityBoards:()=>[cards],currentView:'review',reviewDrawerKey:()=>route==='#review/recall-challenge'?'recall-challenge':'',go:s=>route=s,$,herbBackLink:()=>'',escapeText:String,displayCard:c=>{seen.push(c.h);detail.open=true},resetGradeButtons:()=>{cont.hidden=false;grade.hidden=true},reapAbandonedSpeech:()=>{},startContext:(...args)=>started.push(args)};
 const ui=new Function(...Object.keys(env),source+"\nreturn {startCumulativeRecallPreview,renderSmartDuePreview,getDraft:()=>smartChallengeDraft};")(...Object.values(env));
 allStudied=false;assert.equal(ui.startCumulativeRecallPreview(session),false);allStudied=true;
 assert.equal(ui.startCumulativeRecallPreview(session),true);assert.equal(route,'#review/recall-challenge');assert.equal(ui.renderSmartDuePreview(),true);
 assert.ok(html.includes('Tổng ôn · Kiểm tra trí nhớ'));assert.ok(!html.includes('休'));assert.equal(seen.length,0);
 get('#recall-options').onclick();options.find(o=>o.label==='休').onclick();assert.equal(seen[0],'休');gradeYes.onclick();
 get('#recall-options').onclick();options.find(o=>o.label==='好').onclick();gradeYes.onclick();
 assert.ok(html.includes('2/2 thẻ vượt qua'));assert.ok(html.includes('Có thể thay một lượt nhận diện'));assert.equal(JSON.stringify([book,session]),initial);
 await get('#recall-close').onclick();
 if(forceRefusal){
  assert.equal(get('#recall-close').textContent,'Không lưu được · Đóng');
  assert.equal(get('#recall-close').disabled,false);
  assert(ui.getDraft(),'retains draft until user chooses to leave');
  get('#recall-close').onclick();
 }
 assert.equal(ui.getDraft(),null);assert.deepEqual(started,[[session.context,'all',true]]);
 assert.equal(JSON.stringify([book,session]),initial);assert.equal(ui.renderSmartDuePreview(),false);
 return 'cumulative preview flow and no grade mutation passed';
}
const nav=fs.readFileSync(new URL('../public/navigation.js',import.meta.url),'utf8');
const source=nav.slice(nav.indexOf('// Phase 4.3c'),nav.indexOf('function startDueTurn(groupIds=null)'));
const review=createSmartReview(recallEngine);
console.log(await runCumulativePreviewTest(source,{review,protocol:createRecallCommitProtocol(),cumulative:createCumulativeRecall(recallEngine,review)},assert));
console.log(await runCumulativePreviewTest(source,{review,protocol:createRecallCommitProtocol(),cumulative:createCumulativeRecall(recallEngine,review),localCommit:{readSnapshot:()=>{throw Error('refusal must occur before write')}}},assert,true));
console.log('Cumulative pre-write refusal can close safely and resume normal games');
