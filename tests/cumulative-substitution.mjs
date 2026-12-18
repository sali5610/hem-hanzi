import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createCumulativeRecall} from '../public/cumulative-recall.js';
import {createAccountRecallCommit} from '../public/recall-account.js';
import {validateTransferData as server} from '../worker/portable-progress-validation.mjs';
const read=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const nav=read('navigation.js'),cloud=read('cloud-save.js');
const client=new Function(cloud.slice(0,cloud.indexOf('\nconst store')).trim()+'\n'+cloud.slice(cloud.indexOf('const TRANSFER_LIMIT='),cloud.indexOf('function transferCurrent('))+'\nreturn validateTransferData;')();
const mergeSave=new Function(read('save-merge.js')+'\nreturn mergeSave;')();
async function runSubstitutionTests(cumulative,client,server,mergeSave,createAccount,nav,assert){
 const bk='hanzi-garden-v1',nk='hanzi-match-navigation-v1',keys=[bk,'hanzi-garden-progress-v2','hanzi-match-hsk-v1',nk];
 const cards=[{h:'休',p:'xiū',m:'nghỉ',lesson:1},{h:'好',p:'hǎo',m:'tốt; khỏe',lesson:2}];
 const book=Object.fromEntries(cards.map(c=>[c.h,{...c,tier:1,seen:1,nextReviewAt:1}]));
 const navigationData={version:1,coverage:{},sessions:{},unlocked:4,lastSession:null,streetStamps:{}};
 const session={id:'challenge-1-2-3-all',context:{type:'challenge',ids:[1,2,3]},groupedCurriculum:true,groupPlanVersion:2,boards:{},completed:[],activities:[{key:'radicals',pool:cards},{key:'assembly',pool:cards},{key:'characters',pool:cards},{key:'words',pool:cards}],index:0,page:0,finished:false};
 const boards=[{index:2,page:0,cards}],positions=[{index:0,page:0},{index:0,page:1},{index:1,page:0},{index:2,page:0},{index:2,page:1},{index:3,page:0}];
 const clone=x=>JSON.parse(JSON.stringify(x));const initial=JSON.stringify([book,navigationData,session]);const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const fresh=(attemptId='attempt-1')=>cumulative.begin({session,boards,studied:()=>true,now:100,attemptId,rng:()=>.37});
 const complete=(t,remembered=true)=>{while(cumulative.current(t)){const q=cumulative.current(t).question;t=cumulative.advance(t,q.questionId,{type:'show-options'},110);t=cumulative.advance(t,q.questionId,{type:'submit',ids:[q.options.find(o=>o.label===q.answer[0]).id]},120);t=cumulative.advance(t,q.questionId,{type:'rate',remembered},130);}return t;};
 const pass=complete(fresh()),fail=complete(fresh('attempt-2'),false);
 const stage=turn=>cumulative.stage({turn,session,boards,navData:navigationData,now:140,selectStart:s=>{s.index=0;s.page=0}});
 const good=stage(pass),bad=stage(fail);
 assert.ok(good);assert.ok(bad);assert.equal(good.replaced,true);assert.equal(bad.replaced,false);
 assert.deepEqual(good.session.boards,{'2:0':{complete:true,recallSubstituted:true}});assert.deepEqual(bad.session.boards,{});
 assert.equal(good.session.finished,false);assert.deepEqual(good.session.completed,[]);assert.deepEqual(good.navigation.streetStamps,{});
 assert.equal(good.session.screenReceipt.observations.length,2);assert.equal(bad.session.screenReceipt.observations.length,2);
 assert.equal(JSON.stringify([book,navigationData,session]),initial);
 assert.equal(stage(fresh()),null);
 assert.equal(cumulative.stage({turn:pass,session,boards,navData:good.navigation,now:140,selectStart:()=>{}}),null);
 assert.equal(cumulative.stage({turn:pass,session,boards,navData:navigationData,now:140,selectStart:s=>{s.index=2;s.page=0}}),null);
 const base={[bk]:book,[nk]:navigationData},passed={[bk]:book,[nk]:good.navigation},failed={[bk]:book,[nk]:bad.navigation};
 for(const v of [client,server]){
  assert.equal(v(passed),passed);assert.equal(v(failed),failed);
  const mutate=fn=>{const x=clone(passed);fn(x[nk].sessions[session.id]);return x};
  for(const x of [mutate(s=>delete s.screenReceipt),mutate(s=>s.boards['2:1']=s.boards['2:0']),mutate(s=>s.boards['2:0'].matched=2),mutate(s=>s.screenReceipt.position.page=1),mutate(s=>s.screenReceipt.observations[0].context='due'),mutate(s=>s.screenReceipt.replaced=false),mutate(s=>s.screenReceipt.cardIds.reverse()),mutate(s=>s.screenReceipt.attemptId='bad'),mutate(s=>s.screenReceipt.observations[0].id='["bad","q-0","休"]'),mutate(s=>s.activities[2].pool=[])]){
   let rejected=false;try{v(x)}catch{rejected=true}assert.ok(rejected);
  }
  const replay=mutate(s=>s.boards={});assert.equal(v(replay),replay);
 }
 assert.deepEqual(mergeSave(base,passed,base),passed);
 assert.deepEqual(mergeSave(base,base,passed),passed);
 assert.deepEqual(mergeSave(base,passed,passed),passed);
 let conflict=false;try{mergeSave(base,passed,failed)}catch(e){conflict=e.message==='recall-merge-conflict'}assert.ok(conflict);
 const unrelated=clone(base);unrelated[bk].休.seen++;assert.equal(mergeSave(base,passed,unrelated)[bk].休.seen,2);
 const selectSource=nav.slice(nav.indexOf('function packedNextPosition('),nav.indexOf('function setPackedStart('));
 const next=new Function('packedPositions','groupAvailable',selectSource+'\nreturn packedNextPosition;')(()=>positions,()=>true);
 const nearly=clone(good.session);for(const p of positions.filter(p=>p.index<2))nearly.boards[p.index+':'+p.page]={complete:true};
 assert.deepEqual(next(nearly),{index:2,page:1});
 const start=nav.indexOf('function reconcileCumulativeMarker(');
 const end=nav.indexOf('\n}',start);
 assert.ok(start>=0&&end>start,'Missing cumulative marker function');
 const markerSource=nav.slice(start,end+2);
 let actual=boards,reset=0;
 const reconcile=new Function('cumulativeRecallBoards','cardId','setPackedStart',markerSource+'\nreturn reconcileCumulativeMarker;')(()=>actual,c=>c.senseId||c.h,()=>reset++);
 const restored=clone(good.session);reconcile(restored);assert.ok(restored.boards['2:0'].recallSubstituted);
 actual=[{index:2,page:0,cards:[...cards].reverse()}];reconcile(restored);assert.deepEqual(restored.boards,{});assert.equal(reset,1);assert.equal(restored.screenReceipt.replaced,true);
 const raw=d=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(d,k)?JSON.stringify(d[k]):null]));
 const id={owner:'fixture',epoch:'a'};let pending=null,posts=0,cloud={owner:id.owner,revision:1,receipts:{reset:id.epoch},data:base};
 const adapter=createAccount({keys,readCloud:async()=>cloud,post:async r=>{server(r.data);posts++;cloud={...cloud,revision:2,data:r.data};return {status:200}},readRecord:async()=>pending,writeRecord:async r=>{pending=r},clearRecord:async()=>{pending=null},current:()=>true,mutationId:()=> 'fixture-mutation',validate:server,readSnapshot:()=>raw(base)});
 const result=await adapter.begin(id,{transactionId:session.id,before:raw(base),after:raw(passed)});
 assert.equal(result.status,'applied');assert.equal(posts,1);assert.equal((await adapter.recover(id,cloud)).status,'applied');assert.equal(posts,1);assert.equal(JSON.stringify(cloud.data[bk]),JSON.stringify(book));
 // Actual navigation handler, not only the pure staging function.
 const draft={turn:pass,session,checkpointRaw:'checkpoint'};let captured,reloaded=0,navigateDuringCommit=false;
 const location={hash:'',reload(){reloaded++}};
 const replacements=[];
 const history={state:{position:1},replaceState(state,title,url){
  assert.equal(state,this.state);
  replacements.push(url);
  location.hash=url;
 }};
 const env={history,smartDueRuntime:()=>({cumulative,checkpoint:{},accountCommit:{readSnapshot:()=>raw(base),commit:async d=>{captured=d;if(navigateDuringCommit)location.hash='#collection';return {status:'applied'}}}}),smartChallengeDraft:draft,gameStorage:{fenced:false},SRS_ACTIVE:false,recallCheckpointBusy:false,lessonComplete:()=>true,makeSession:()=>clone(session),getSession:()=>null,cumulativeRecallBoards:()=>boards,book,cardId:c=>c.h,NAV_KEY:nk,navigationData,Date:{now:()=>140},setPackedStart:s=>{s.index=0;s.page=0},sessionLink:s=>'#play/'+s.id,location};
 const handler=new Function(...Object.keys(env),nav.slice(nav.indexOf('async function commitCumulativeRecall('),nav.indexOf('function renderSmartDuePreview('))+'\nreturn commitCumulativeRecall;')(...Object.values(env));
 assert.equal(await handler(draft),true);assert.equal(captured.checkpointKind,'cumulative');assert.equal(captured.checkpointRaw,'checkpoint');assert.equal(captured.after[bk],captured.before[bk]);assert.equal(reloaded,1);assert.equal(location.hash,'#play/'+session.id);assert.equal(JSON.stringify([book,navigationData,session]),initial);
 navigateDuringCommit=true;location.hash='#review/recall-challenge';
 assert.equal(await handler(draft),true);assert.equal(location.hash,'#collection','receipt recovery must not replace a newer route');assert.equal(reloaded,2);
 assert.deepEqual(replacements,['#play/'+session.id]);
 return 'cumulative substitution, portable validators, merge, restore and commit handler passed';
}
console.log(await runSubstitutionTests(createCumulativeRecall(recallEngine,createSmartReview(recallEngine)),client,server,mergeSave,createAccountRecallCommit,nav,assert));
