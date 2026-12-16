const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../public/rewards.js'),'utf8');
const start=source.indexOf('function applyLegacyDueGrade('),end=source.indexOf('function srsWaitLabel(',start);
assert.ok(start>=0&&end>start);
const day=86400000,now=1_000_000_000,round='test-round';
const ctx=vm.createContext({book:{},SRS_ACTIVE:false,Date:{now:()=>now},reviewIntervals:[1,3,7,14].map(x=>x*day),roundToken:round,captures:0,persists:0});
vm.runInContext('function srsCaptureRecall(){captures++} function persist(){persists++} '+source.slice(start,end),ctx);
// Preserve the exact pre-Phase-4 legacy grade semantics in the fixture oracle.
function expected(item,remembered,adaptive){
 let saves=0,captures=1;
 if(!adaptive&&!item.assemblyRetry&&!(item.needsReview&&item.wrongAssemblyRound===round)&&!(remembered&&item.nextReviewAt>now)&&!(!remembered&&item.recallForgottenAt>now-day)){
  if(!remembered)item.recallForgottenAt=now;
  const prior=item.tier||0;
  item.tier=remembered?Math.min(3,prior+1):Math.max(0,prior-1);
  if(item.tier>prior)(item.upgradeTimes||=[]).push({tier:item.tier,at:now});
  if(!remembered)item.wrong=(item.wrong||0)+1;
  Object.assign(item,{recallSession:'session',lastQualifiedAt:now,needsReview:false,nextReviewAt:now+(remembered?(prior===3?30: [1,3,7,14][item.tier])*day:day)});
  saves++;
 }
 return {item,saves,captures};
}
let count=0;
for(const tier of [0,1,2,3,undefined])for(const remembered of [true,false])for(const adaptive of [true,false])for(const extra of [{},{nextReviewAt:now+1},{recallForgottenAt:now-1},{recallForgottenAt:now-day},{assemblyRetry:true},{needsReview:true,wrongAssemblyRound:round},{needsReview:true,wrongAssemblyRound:'other'},{wrong:4,upgradeTimes:[{tier:1,at:20}],nextReviewAt:now-1}]){
 const input={tier,...extra};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const e=expected(clone(input),remembered,adaptive);
 ctx.book={x:clone(input)};ctx.SRS_ACTIVE=adaptive;ctx.captures=0;ctx.persists=0;
 vm.runInContext('gradeDueRecall("x",'+remembered+',"session")',ctx);
 assert.deepEqual(clone(ctx.book.x),e.item);
 assert.equal(ctx.captures,e.captures);assert.equal(ctx.persists,e.saves);count++;
}
ctx.book={};ctx.persists=ctx.captures=0;vm.runInContext('gradeDueRecall("missing",true,"session")',ctx);
assert.equal(ctx.persists,0);assert.equal(ctx.captures,0);
console.log('Legacy due grade projection:',count,'fixture combinations passed');
