// Run the production account host and authenticated sync/boot functions against
// disposable partitions and a synthetic revision-CAS transport. The caller
// supplies storage and metadata; browser runs use actual IDB + Web Locks.
import {createAccountRecallCommit} from '../public/recall-account.js';
import {recallEngine} from '../public/active-recall.js';
import {createSmartReview} from '../public/smart-review.js';
import {createRecallCommitProtocol} from '../public/recall-commit.js';

export async function exerciseAccountHost({cloudSource,mergeSource,rewardsSource,store,metadataAt:externalMetadata,navigator,document,makeLocation,assert,card={h:'休',p:'xiū',m:'nghỉ',lesson:1},expectedPrompt=card.m}){
 const slice=(a,b)=>{const start=cloudSource.indexOf(a),end=cloudSource.indexOf(b,start);if(start<0||end<=start)throw Error('missing production section '+a);return cloudSource.slice(start,end)};
 const keys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
 const bk=keys[0],nk=keys[3],identity={owner:'recall-fixture-owner',epoch:'epoch-a'},prefix='hanzi-user:'+identity.owner+':';
 const clone=x=>JSON.parse(JSON.stringify(x)), raw=data=>Object.fromEntries(keys.map(k=>[k,Object.hasOwn(data,k)?JSON.stringify(data[k]):null]));
 const equal=(a,b,message)=>assert(JSON.stringify(a)===JSON.stringify(b),message||JSON.stringify([a,b]));
 const item={...card,tier:0,nextReviewAt:1,seen:1,wrong:0};
 const base={[bk]:{[card.h]:item},[nk]:{version:1,coverage:{},sessions:{},unlocked:1,lastSession:null}};
 const review=createSmartReview(recallEngine),protocol=createRecallCommitProtocol();
 const record={card,tier:0,dueAt:1,revision:protocol.gradeRevision(item),repairRequired:false};
 let turn=review.begin({sessionId:'account-host-fixture',records:[record],now:100,rng:()=>.37}),q=review.current(turn).question;
 equal(q.prompt,expectedPrompt,'exact neutral clue in host receipt');
 turn=review.advance(turn,q.questionId,{type:'show-options'},110);
 turn=review.advance(turn,q.questionId,{type:'submit',ids:[q.options.find(o=>o.label===card.h).id]},120);
 turn=review.advance(turn,q.questionId,{type:'rate',remembered:true},130);
 const decision=review.finalize(turn,[record],140);
 const grade=new Function('reviewIntervals',rewardsSource.slice(rewardsSource.indexOf('function applyLegacyDueGrade('),rewardsSource.indexOf('function gradeDueRecall('))+'\nreturn applyLegacyDueGrade;')([1,3,7,14].map(x=>x*86400000));
 const staged=protocol.stageDecision({decision,bookData:base[bk],navData:base[nk],remediationSession:null,projectGrade:grade,now:140,activeRound:'fixture'});
 assert(staged,'genuine staged receipt');
 const target={[bk]:staged.book,[nk]:staged.navigation};
 const checkpointRaw=JSON.stringify({version:1,identity,kind:'due',payload:{turn,selection:[],priority:70}});
 const draft={transactionId:decision.sessionId,before:raw(base),after:raw(target),checkpointRaw};
 const accountKey=prefix+'recall-account-pending-v1';
 let cloud,mode,offline,posts,reads,failedAck,failBaseline,serial=0,loads=0;
 const transport=async(options={})=>{
  if(options.method!=='POST'){if(mode==='preflight-network')throw new TypeError('fixture preflight network');if(offline)throw Error('fixture offline');return {ok:true,status:200,json:async()=>clone(cloud),headers:{get:()=>null}};}
  const wire=JSON.parse(options.body);posts.push(clone(wire));
  assert(wire.owner===identity.owner&&wire.epoch===identity.epoch,'account/epoch in wire');
  if(mode==='lost-before'){offline=true;throw Error('fixture lost before write');}
  if(mode==='other-wins'){cloud.revision++;cloud.data[bk][card.h].seen++;return {status:409,ok:false};}
  if(wire.revision!==cloud.revision)return {status:409,ok:false};
  cloud={...cloud,revision:cloud.revision+1,data:clone(wire.data),receipts:{...cloud.receipts,[wire.device]:wire.mutation}};
  if(mode==='lost-after'){offline=true;throw Error('fixture lost response');}
  return {status:200,ok:true};
 };
 // Keep actual browser IDB operations in the production function; the test
 // wraps operation dispatch only to inject faults exactly at durable boundaries.
 const metadataSource=externalMetadata?'':slice('let metadataDB;','async function metadata(action')+slice('async function metadataAt(','async function readMetadata(');
 const build=new Function('store','navigator','document','location','cloudRequest','externalMetadata','fail','createAccountRecallCommit','crypto',`
  const saveKeys=${JSON.stringify(keys)},device='fixture-device';
  let scope=store.getItem('hanzi-active-player')||'guest',onlineOwner=scope,activeEpoch=store.getItem('hanzi-user:'+scope+':reset-epoch')||'';
  const scoped=k=>'hanzi-user:'+scope+':'+k;
  let localPreview=false,v2Gameplay=null,legacyFailure=null,upgradeBlocked=false,resetting=false,signingOut=false,appReady=true,running=false,recallCommitInFlight=false,queued=false,timer,syncWriteBlocked='',standaloneHosting=true,recoveryTimer=null,recoveryDelay=3000;
  ${slice('let offlineMode=','const safeWriteReason=')}
  // This fixture isolates cloud receipt behavior on the guarded Web Storage
  // fallback. The real native IDB path has its own transaction regression.
  const legacyIDB=null,legacyIDBPending=()=>false,activateLegacyIDB=async()=>{},pauseOptionalMedia=()=>{};
  const SMART_REVIEW_ACCOUNT_ENABLED=true;
  const status=()=>{},schedule=()=>{},canRefresh=()=>true,showLegacyFailure=()=>{},retryLegacyFailure=()=>{},transientSyncResponse=()=>false;
  const generationChanged=()=>activeEpoch!==(store.getItem(scoped('reset-epoch'))||'');
  const gameStorage={getItem:key=>store.getItem(scoped(key))};
  ${mergeSource}
  ${slice('let legacyInstallInProgress=','function resumeCachedPage(').replace(/function showLegacyFailure\(\)[\s\S]*?(?=function writeLegacyRaw\()/,'')}
  ${slice('function snapshot()','// Sync metadata')}
  ${metadataSource}
  const rawMetadata=externalMetadata||metadataAt;
  async function faultMetadata(action,key,value){fail(action,key,value);return rawMetadata(action,key,value)}
  ${slice('async function metadata(action','async function metadataAt(').replace('return metadataAt(','return faultMetadata(')}
  ${slice('async function readMetadata(','// Phase 4.6b')}
  ${slice('function createLocalRecallCheckpoint(','function localRecallCheckpoint(')}
  ${slice('const accountRecallKey=','async function sync(start').replace('return metadataAt(action,','return faultMetadata(action,').replace(" const {createAccountRecallCommit}=await import('./recall-account.js?v=recall-conflict-1');",'')}
  ${slice('async function sync(start','// Portable progress')}
  ${slice('const TRANSFER_LIMIT=','function emptyTransferTarget(')}
  ${slice('async function openVerifiedOffline(){','// First login and explicit server denial')}
  return {openVerifiedOffline,host:accountRecallHost(${JSON.stringify(identity)}),sync,checkOfflineIncomingRecovery,readMetadata,writeMetadata,clearMetadata,accountRecallMetadata,checkpoint:accountRecallCheckpoint(${JSON.stringify(identity)}),snapshot,fenced:()=>legacyFailure?.error?.message||null,rawMetadata,captureLegacyView,adoptLocalRecallResult};
 `);
 const environment=()=>build(store,navigator,document,makeLocation(()=>loads++),async(options,timeout,path,consume)=>{if(options?.method!=='POST')reads.push({timeout,path});const response=await transport(options);return consume?consume(response):response},externalMetadata,(action,key,value)=>{
  if(failedAck&&action==='delete'&&key===accountKey){failedAck=false;throw Error('fixture ack interrupted')}
  if(failBaseline&&action==='put'&&key===prefix+'baseline'&&value?.[bk]?.[card.h]?.tier===1){failBaseline=false;throw Error('fixture baseline interrupted')}
 },createAccountRecallCommit,{randomUUID:()=> 'mutation-'+(++serial)});
 async function seed(){
  for(const k of [...keys,'reset-epoch','recall-checkpoint-v1:due'])store.removeItem(prefix+k);
  store.removeItem('hanzi-offline-admission-v1');store.setItem('hanzi-active-player',identity.owner);store.setItem(prefix+'reset-epoch',identity.epoch);
  for(const [k,v] of Object.entries(base))store.setItem(prefix+k,JSON.stringify(v));
  store.setItem(prefix+'recall-checkpoint-v1:due',checkpointRaw);store.setItem('hanzi-legacy-imported','1');
  cloud={owner:identity.owner,revision:7,receipts:{reset:identity.epoch},data:clone(base)};
  mode='ok';offline=false;posts=[];reads=[];failedAck=false;failBaseline=false;loads=0;
  const env=environment();for(const k of ['pending','incoming-install-v1','baseline','recall-account-pending-v1'])await env.clearMetadata(k);
  await env.writeMetadata('baseline',base);env.captureLegacyView();return env;
 }
 async function pending(env){return await env.accountRecallMetadata(identity.owner,'get')??null}
 async function verifyInstalled(env,count){
  equal(env.snapshot(),target,'exact installed data');equal(cloud.data,target,'exact remote data');equal(cloud.revision,8,'one revision advancement');equal(posts.length,count,'no extra POST');
  equal(await pending(env),null,'account receipt acknowledged');equal(await env.readMetadata('incoming-install-v1',null),null,'incoming marker acknowledged');
  equal(await env.readMetadata('baseline',null),target,'verified baseline');
 }
 let checks=0;
 for(const loss of ['lost-before','lost-after']){
  let env=await seed();mode=loss;
  const uncertain=await env.host.commit(draft);
  equal(uncertain.status,'uncertain');equal(env.snapshot(),base,'no speculative local grade');equal(posts.length,1);
  const p=await pending(env);assert(p&&p.mutation===posts[0].mutation,'exact durable mutation');
  env=environment();assert(!(await env.checkOfflineIncomingRecovery()),'pending record must fence offline boot');
  mode='ok';offline=false;env=environment();equal((await env.sync(true)).synced,true);
  await verifyInstalled(env,loss==='lost-before'?2:1);
  if(loss==='lost-before')equal(posts[1],posts[0],'retry exact same request');
  env=environment();equal((await env.sync(true)).synced,true);await verifyInstalled(env,loss==='lost-before'?2:1);checks++;
 }
 // With a prior verified online save, finish the same real screening
 // without a cloud read or mutation. Reconnect through the ordinary CAS.
 {
  const env=await seed();await env.sync(true);
  const before=reads.length;assert(await env.openVerifiedOffline(),'verified local admission');
  const saved=await env.host.commit(draft);equal(saved.status,'applied');equal(saved.local,true);
  equal(env.snapshot(),target);equal(posts.length,0);equal(reads.length,before);
  equal(store.getItem(prefix+'recall-checkpoint-v1:due'),null);
  env.captureLegacyView();equal((await env.sync()).synced,true);
  equal(cloud.data,target);equal(posts.length,1);equal((await env.sync()).synced,true);equal(posts.length,1);checks++;
 }
 // The actual install/ack order must survive either IDB boundary failure.
 for(const failure of ['baseline','ack']){
  let env=await seed();failBaseline=failure==='baseline';failedAck=failure==='ack';
  const interrupted=await env.host.commit(draft);
  equal(interrupted.status,'uncertain','interrupted in-place install not reported as success');
  assert(env.fenced(),'interrupted install fenced');assert(await pending(env),'unacknowledged receipt retained');
  equal(env.snapshot(),target,'local install already completed');
  equal(posts.length,1);env=environment();equal((await env.sync(true)).synced,true);await verifyInstalled(env,1);checks++;
 }
 // Confirmed exact cloud result installs and is adopted without boot or duplicate POST.
 {
  const env=await seed(),result=await env.host.commit(draft);
  assert(result.status==='applied'&&result.local&&result.confirmed,'verified result installed in the same document');
  let adopted=0;assert(env.adoptLocalRecallResult(draft.after,()=>adopted++),'exact local state adopted');
  equal(adopted,1);equal(loads,0);equal(store.getItem(prefix+'recall-checkpoint-v1:due'),null);
  await verifyInstalled(env,1);checks++;
 }
 // Preflight timeout has no account mutation yet: one short read, preserve
 // the answer locally and ordinary sync uploads the exact receipt later.
 {
  const env=await seed();mode='preflight-network';
  const result=await env.host.commit(draft);
  assert(result.status==='applied'&&result.local&&!result.confirmed,'local preflight fallback');
  equal(reads.length,1);equal(reads[0].timeout,5000);assert(reads[0].path.startsWith('/api/progress?recallPreflight='));
  equal(posts.length,0);equal(await pending(env),null);equal(env.snapshot(),target);
  assert(env.adoptLocalRecallResult(draft.after,()=>{}),'adopt result without reload');
  mode='ok';equal((await env.sync()).synced,true);await verifyInstalled(env,1);checks++;
 }
 // A cloud change is known before a receipt exists. Do not fall back
 // to a speculative local grade, even when local admission is unsynced.
 for(const admission of [false,true]){
  let env=await seed(),intended=draft;
  if(admission){
   const before=clone(base);before[nk].srsDaily={day:'2026-12-26',ids:{[card.h]:1}};
   const after=clone(target);after[nk].srsDaily=before[nk].srsDaily;
   store.setItem(prefix+nk,JSON.stringify(before[nk]));env.captureLegacyView();
   intended={...draft,before:raw(before),after:raw(after)};
  }
  cloud.revision++;cloud.data[bk][card.h].seen++;
  const result=await env.host.commit(intended);
  equal(result.status,'refresh-required');equal(result.reason,'remote-progress-changed');
  equal(posts.length,0);equal(await pending(env),null);equal(raw(env.snapshot()),intended.before);
  equal(store.getItem(prefix+'recall-checkpoint-v1:due'),checkpointRaw);
  env=environment();equal((await env.sync(true)).synced,true);
  equal(env.snapshot()[bk][card.h].seen,2);equal(env.snapshot()[bk][card.h].tier,0);
  equal(store.getItem(prefix+'recall-checkpoint-v1:due'),checkpointRaw,'frozen answers survive refresh');checks++;
 }
 // If only the local admission differs from the verified remote baseline,
 // the existing local durable path remains available.
 {
  const env=await seed(),before=clone(base),after=clone(target);
  before[nk].srsDaily={day:'2026-12-26',ids:{[card.h]:1}};after[nk].srsDaily=before[nk].srsDaily;
  store.setItem(prefix+nk,JSON.stringify(before[nk]));env.captureLegacyView();
  const intended={...draft,before:raw(before),after:raw(after)};
  const result=await env.host.commit(intended);
  assert(result.status==='applied'&&result.local&&!result.confirmed,'verified local-only admission fallback');
  equal(posts.length,0);equal(reads.length,1);equal(env.snapshot(),after);equal(await pending(env),null);
  assert(env.adoptLocalRecallResult(intended.after,()=>{}));
  equal((await env.sync()).synced,true);equal(cloud.data,after);checks++;
 }
 // Two incompatible already-committed offline grades cannot be merged
 // safely. Authenticated boot opens the valid local copy without writing
 // or deleting either side; a new commit is held until the conflict clears.
 {
  let env=await seed();
  for(const [k,v] of Object.entries(target))store.setItem(prefix+k,JSON.stringify(v));
  env.captureLegacyView();
  cloud.revision++;cloud.data[bk][card.h].seen++;
  const remote=clone(cloud.data);
  const result=await env.sync(true);
  assert(!result.synced&&result.conflict,'boot must preserve conflicting valid copies');
  equal(env.snapshot(),target);equal(cloud.data,remote);equal(posts.length,0);
  equal(await pending(env),null);assert(!env.fenced(),'no sticky recovery fence');
  const next=await env.host.commit(draft);
  equal(next.reason,'unresolved-recall-conflict');
  equal(env.snapshot(),target);equal(cloud.data,remote);equal(posts.length,0);
  equal(store.getItem(prefix+'recall-checkpoint-v1:due'),checkpointRaw);checks++;
 }
 // A newly verified owner or reset epoch is not a stale-base fallback.
 for(const changed of ['owner','epoch']){
  const env=await seed();
  if(changed==='owner')cloud.owner='different-owner';else cloud.receipts.reset='different-epoch';
  const result=await env.host.commit(draft);
  equal(result.reason,'identity-or-epoch-changed');equal(posts.length,0);equal(await pending(env),null);
  equal(env.snapshot(),base);equal(store.getItem(prefix+'recall-checkpoint-v1:due'),checkpointRaw);checks++;
 }
 // A stale checkpoint must not create a transaction.
 let env=await seed();equal((await env.host.commit({...draft,checkpointRaw:'stale'})).reason,'checkpoint-changed');equal(posts.length,0);equal(await pending(env),null);checks++;
 // Another device wins the revision; recover that device's progress without grading.
 env=await seed();mode='other-wins';equal((await env.host.commit(draft)).reason,'revision-changed');
 mode='ok';env=environment();equal((await env.sync(true)).synced,true);equal(env.snapshot(),cloud.data);equal(cloud.data[bk][card.h].tier,0);equal(cloud.data[bk][card.h].seen,2);equal(posts.length,1);equal(await pending(env),null);checks++;
 // Confirmed remote reset supersedes previous-epoch pending data.
 env=await seed();mode='lost-before';equal((await env.host.commit(draft)).status,'uncertain');
 mode='ok';offline=false;cloud={...cloud,revision:8,receipts:{reset:'epoch-b'},data:{}};env=environment();equal((await env.sync(true)).synced,true);equal(env.snapshot(),{});equal(await pending(env),null);equal(posts.length,1);equal(store.getItem(prefix+'reset-epoch'),'epoch-b');checks++;
 // Switch to a different account while the original mutation is uncertain.
 // Boot must neither inspect/replay the old owner's progress nor discard it.
 env=await seed();mode='lost-before';equal((await env.host.commit(draft)).status,'uncertain');
 const originalCloud=clone(cloud),originalPending=await pending(env);
 mode='ok';offline=false;store.setItem('hanzi-active-player','recall-fixture-other');
 cloud={owner:'recall-fixture-other',revision:0,receipts:{reset:''},data:{}};
 env=environment();equal((await env.sync(true)).synced,true);equal(env.snapshot(),{});equal(posts.length,1);
 equal(await pending(env),originalPending,'old owner journal unchanged');equal(store.getItem(prefix+bk),raw(base)[bk]);
 store.setItem('hanzi-active-player',identity.owner);cloud=originalCloud;
 env=environment();equal((await env.sync(true)).synced,true);await verifyInstalled(env,2);equal(posts[1],posts[0]);checks++;
 return checks;
}
