import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRecallCommitProtocol} from '../public/recall-commit.js';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
const read=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const cloud=read('cloud-save.js'),nav=read('navigation.js'),rewards=read('rewards.js');
const createHost=new Function(cloud.slice(cloud.indexOf('function createLocalRecallHost('),cloud.indexOf('function localRecallHost('))+'\nreturn createLocalRecallHost;')();
const grade=new Function('reviewIntervals',rewards.slice(rewards.indexOf('function applyLegacyDueGrade('),rewards.indexOf('function gradeDueRecall('))+'\nreturn applyLegacyDueGrade;')([1,3,7,14].map(x=>x*86400000));
const navSource=nav.slice(nav.indexOf('async function commitSmartDuePreview('),nav.indexOf('function renderSmartDuePreview('));
async function runLocalRecallHostTests(createHost,createProtocol,review,grade,navSource,assert){
 const protocol=createProtocol(),keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'],prefix='hanzi-cloudflare-preview-v1:',receipt=prefix+'recall-commit-v1';
 const now=1_000_000_000,card={h:'休',p:'xiū',m:'nghỉ'},book={休:{tier:0,nextReviewAt:1}},navigationData={version:1,sessions:{},lastSession:null};
 const record={card,tier:0,dueAt:1,revision:protocol.gradeRevision(book.休)};
 let turn=review.begin({sessionId:'screen-1',records:[record],now,rng:()=>.37});const q=review.current(turn).question;
 turn=review.advance(turn,q.questionId,{type:'show-options'},now+1);
 turn=review.advance(turn,q.questionId,{type:'submit',ids:[q.options.find(o=>o.label===q.answer[0]).id]},now+2);
 turn=review.advance(turn,q.questionId,{type:'rate',remembered:true},now+3);
 const decision=review.finalize(turn,[record],now+4);
 const staged=protocol.stageDecision({decision,bookData:book,navData:navigationData,remediationSession:null,projectGrade:grade,now:now+4,activeRound:'test'});
 assert.ok(staged);assert.equal(staged.book.休.tier,1);assert.equal(staged.session.finished,true);
 assert.equal(staged.session.screenReceipt.observations[0].evidenceKind,'recognition-with-choices');
 const before=Object.fromEntries(keys.map((k,i)=>[k,i===0?JSON.stringify(book):i===3?JSON.stringify(navigationData):null]));
 const after={...before,[keys[0]]:JSON.stringify(staged.book),[keys[3]]:JSON.stringify(staged.navigation)};
 const data=new Map(keys.map(k=>[prefix+k,before[k]]).filter(([,v])=>v!==null));
 data.set('hanzi-user:real:'+keys[0],'real-account-unchanged');
 let fail=false,enabled=true,epoch='one',locks=0;
 const store={getItem:k=>data.get(k)??null,setItem(k,v){if(fail&&k===prefix+keys[3])throw Error('simulated interruption');data.set(k,v)},removeItem:k=>data.delete(k)};
 const make=()=>createHost(protocol,{store,keys,scopeKey:k=>prefix+k,identity:()=>({owner:'local-preview:guest',epoch,remoteRevision:'local-only'}),available:()=>enabled,lock:async fn=>{locks++;return fn()}});
 let host=make();assert.equal((await host.recover()).status,'empty');assert.deepEqual(host.readSnapshot(),before);
 const checkpointKey=prefix+'recall-checkpoint-v1:due';
 data.set(checkpointKey,'newer-answer');
 assert.equal((await host.commit({transactionId:'screen-1',before,after,checkpointRaw:'old-answer'})).reason,'checkpoint-changed');
 assert.deepEqual(host.readSnapshot(),before);assert.equal(data.has(receipt),false);
 data.delete(checkpointKey);
 fail=true;let failed=false;try{await host.commit({transactionId:'screen-1',before,after})}catch{failed=true}
 assert.ok(failed);assert.ok(data.has(receipt));assert.equal(store.getItem(prefix+keys[0]),after[keys[0]]);assert.equal(store.getItem(prefix+keys[3]),before[keys[3]]);
 fail=false;host=make();assert.equal((await host.recover()).status,'applied');assert.deepEqual(host.readSnapshot(),after);assert.equal(data.has(receipt),false);
 assert.equal((await host.recover()).status,'empty');assert.equal(JSON.parse(store.getItem(prefix+keys[0])).休.tier,1);
 assert.equal((await host.commit({transactionId:'screen-1',before,after})).alreadyApplied,true);
 assert.equal(data.get('hanzi-user:real:'+keys[0]),'real-account-unchanged');
 enabled=false;assert.equal((await host.commit({transactionId:'screen-2',before:after,after:before})).status,'conflict');enabled=true;
 // An interrupted receipt belonging to another generation must not apply.
 for(const k of keys){if(before[k]===null)data.delete(prefix+k);else data.set(prefix+k,before[k]);}
 fail=true;try{await host.commit({transactionId:'screen-1',before,after})}catch{}
 fail=false;epoch='two';assert.equal((await make().recover()).status,'conflict');assert.ok(data.has(receipt));assert.equal(store.getItem(prefix+keys[3]),before[keys[3]]);
 assert.ok(locks>=4);
 // Execute the exact navigation commit handler on a fresh fixture.
 let captured=null,reloaded=0,navigateDuringCommit=false;const location={hash:'',reload(){reloaded++}};
 const draft={turn,cards:new Map([['休',card]]),priority:70};
 const replacements=[];
 const history={state:{position:1},replaceState(state,title,url){
  assert.equal(state,this.state);
  replacements.push(url);
  location.hash=url;
 }};
 const env={history,recallCheckpointBusy:false,smartDueDraft:draft,smartDueRuntime:()=>({review,protocol,localCommit:{readSnapshot:()=>before,commit:async d=>{captured=d;if(navigateDuringCommit)location.hash='#collection';return {status:'applied'}}}}),gameStorage:{fenced:false},SRS_ACTIVE:false,smartDueRecords:()=>[record],recallDueCards:()=>[card],dueReviewCards:()=>[card],cardId:c=>c.h,Date:{now:()=>now+4},makeSession:()=>null,duePracticeCount:()=>0,setPackedStart:()=>{},NAV_KEY:keys[3],book,navigationData,applyLegacyDueGrade:grade,roundToken:'test',sessionLink:s=>'#play/'+s.id,location};
 const commit=new Function(...Object.keys(env),navSource+"\nreturn commitSmartDuePreview;")(...Object.values(env));
 assert.equal(await commit(draft),true);assert.equal(reloaded,1);assert.equal(location.hash,'#review/due');assert.equal(JSON.parse(captured.after[keys[0]]).休.tier,1);
 assert.equal(JSON.parse(captured.after[keys[3]]).sessions['screen-1'].screenReceipt.observations.length,1);assert.equal(book.休.tier,0);
 assert.equal(await commit({...draft}),false);
 navigateDuringCommit=true;location.hash='#review/due';
 assert.equal(await commit(draft),true);assert.equal(location.hash,'#collection','receipt recovery must not replace a newer route');assert.equal(reloaded,2);
 assert.deepEqual(replacements,['#review/due'],'replace once before reload, never overwrite a later route');
 return 'local receipt and due commit handler passed';
}
console.log(await runLocalRecallHostTests(createHost,createRecallCommitProtocol,createSmartReview(recallEngine),grade,navSource,assert));
