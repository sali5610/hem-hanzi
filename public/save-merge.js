// Merge recent observation histories atomically by board identity. The library
// is not loaded yet during cloud startup; replay and compaction happen in app.
function mergeSrsHistory(local,remote){
 const cmp=(a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:a[1]>b[1]?1:0);
 const bases=[local?.base,remote?.base].filter(b=>Array.isArray(b)&&b.length===3);
 bases.sort((a,b)=>cmp(a,b)||(JSON.stringify(a)<JSON.stringify(b)?-1:JSON.stringify(a)>JSON.stringify(b)?1:0));
 const base=bases.at(-1)||null,events=new Map();
 for(const e of [...(Array.isArray(local?.events)?local.events:[]),...(Array.isArray(remote?.events)?remote.events:[])]){
  if(!Array.isArray(e)||e.length!==4||!Number.isSafeInteger(e[0])||typeof e[1]!=='string'||![1,3].includes(e[2]))continue;
  if(base&&cmp(e,base)<=0)continue;
  const old=events.get(e[1]);
  if(!old||e[2]<old[2]||e[2]===old[2]&&(cmp(e,old)<0||e[0]===old[0]&&e[3]<old[3]))events.set(e[1],e);
 }
 const out={base,events:[...events.values()].sort(cmp)};
 // Legacy atomic actions previously wrote V2-style retained observations.
 // Preserve every valid content-addressed observation on concurrent saves,
 // including evidence older than the selected compacted checkpoint. The
 // FSRS canonical replay (after boot) resolves duplicate boards and grades.
 const maps=[local?.observations,remote?.observations].filter(m=>m&&typeof m==='object'&&!Array.isArray(m));
 if(maps.length){
  const retained=new Map();
  for(const map of maps)for(const [key,e] of Object.entries(map)){
   if(!Array.isArray(e)||e.length!==4||!Number.isSafeInteger(e[0])||e[0]<0||typeof e[1]!=='string'||!e[1].length||e[1].length>96||![1,3].includes(e[2])||typeof e[3]!=='string'||e[3].length>16||key!==JSON.stringify(e))continue;
   retained.set(key,e);
  }
  out.observations=Object.fromEntries([...retained].sort(([a],[b])=>a<b?-1:a>b?1:0));
 }
 return out;
}
const sameSave = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function mergeAdaptiveSession(base,local,remote){
 const newer=(local.updated||0)>(remote.updated||0)?local:(local.updated||0)<(remote.updated||0)?remote:
  JSON.stringify(local)>=JSON.stringify(remote)?local:remote;
 // Never mix board indices across different immutable plans.
 if(local.id!==remote.id||!sameMergeValue(local.activities,remote.activities))return newer;
 const out={...newer,context:{...newer.context},boards:{},reviewBoardOverrides:{},skillAnswers:{},skillFailures:{}};
 const sessions=[local,remote],answeredAt={};
 for(const session of sessions){
  for(const [key,value] of Object.entries(session.skillAnswers||{})){
   if(value==='forgotten'||!out.skillAnswers[key])out.skillAnswers[key]=value;
  }
  for(const [key,value] of Object.entries(session.skillFailures||{}))if(value)out.skillFailures[key]=true;
  for(const [key,at] of Object.entries(session.skillAnsweredAt||{}))if(session.skillAnswers?.[key]&&Number.isSafeInteger(at)&&at>=0)answeredAt[key]=Math.max(answeredAt[key]??0,at);
 }
 for(const key of Object.keys(out.skillFailures))if(out.skillAnswers[key])out.skillAnswers[key]='forgotten';
 const allKeys=new Set([...Object.keys(local.boards||{}),...Object.keys(remote.boards||{}),...Object.keys(local.reviewBoardOverrides||{}),...Object.keys(remote.reviewBoardOverrides||{})]);
 for(const key of [...allKeys].sort()){
  const a=local.boards?.[key],b=remote.boards?.[key],ao=local.reviewBoardOverrides?.[key],bo=remote.reviewBoardOverrides?.[key];
  let source=newer;
  // Select the checkpoint AND its override together.
  if(a?.complete&&!a.reviewSkipped&&!(b?.complete&&!b.reviewSkipped))source=local;
  else if(b?.complete&&!b.reviewSkipped&&!(a?.complete&&!a.reviewSkipped))source=remote;
  else if(a?.complete&&!b?.complete)source=local;
  else if(b?.complete&&!a?.complete)source=remote;
  // Finished boards have no remaining interaction state. Prefer their
  // compact completion mark over an older device's duplicate tile snapshot.
  else if(a?.complete&&b?.complete&&sameMergeValue(ao,bo)&&!!a.reviewSkipped===!!b.reviewSkipped&&!!local.compacted!==!!remote.compacted)
   source=local.compacted?local:remote;
  else if(sameMergeValue(ao,bo)){
   const old=base?.boards?.[key];
   if(sameMergeValue(a,old)&&!sameMergeValue(b,old))source=remote;
   else if(sameMergeValue(b,old)&&!sameMergeValue(a,old))source=local;
  }
  const chosen=source.boards?.[key],override=source.reviewBoardOverrides?.[key];
  if(chosen)out.boards[key]=chosen;
  if(override)out.reviewBoardOverrides[key]=override;
 }
 // Union unresolved target sets; actual skill deadlines are reconciled
 // on resume, rather than losing a target due to another device's view.
 const targets=new Map();
 for(const session of sessions)for(const target of session.context.skillTargets||[]){
  if(!targets.has(target.id))targets.set(target.id,new Set());
  for(const skill of target.skills)targets.get(target.id).add(skill);
 }
 out.context.skillTargets=[...targets].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([id,skills])=>({id,skills:[...skills].sort()}));
 out.context.reviewIds=out.context.skillTargets.map(t=>t.id);
 out.completed=out.activities.filter((activity,i)=>activity.plan?.every((_,p)=>out.boards[i+':'+p]?.complete)).map(a=>a.key);
 out.finished=out.completed.length===out.activities.length;
 // The validator needs a compaction marker whenever a completed board is
 // represented only by its mark. Never label an unfinished merged plan compacted.
 if(out.finished&&(local.compacted||remote.compacted)){
  const shapes=[...new Set([...(local.compacted?.shapes||[]),...(remote.compacted?.shapes||[])])].sort();
  for(const [key,b] of Object.entries(out.boards))if(b.complete&&!b.recallSubstituted)out.boards[key]=b.reviewSkipped?{complete:true,reviewSkipped:true}:{complete:true};
  out.compacted={version:2,boards:Object.keys(out.boards).length,shapes};
  delete out.reviewReplacedBoards;
 }else delete out.compacted;
 out.reviewClosed=out.finished&&!!(local.reviewClosed||remote.reviewClosed);
 const pos=out.index+':'+out.page;
 if(out.boards[pos]!==newer.boards?.[pos]||out.boards[pos]?.complete)delete out.pendingGrade;
 // Keep ordering stable across reversed local/remote inputs.
 out.skillAnswers=Object.fromEntries(Object.entries(out.skillAnswers).sort(([a],[b])=>a<b?-1:a>b?1:0));
 out.skillFailures=Object.fromEntries(Object.entries(out.skillFailures).sort(([a],[b])=>a<b?-1:a>b?1:0));
 if(Object.keys(answeredAt).length)out.skillAnsweredAt=Object.fromEntries(Object.entries(answeredAt).sort(([a],[b])=>a<b?-1:a>b?1:0));else delete out.skillAnsweredAt;
 return out;
}
// A persisted JSON object may be serialized with a different key order by
// another browser or the backend. Compare progress values semantically
// during merge; array order is significant. Do not weaken the raw
// snapshot/CAS equality used by storage and recovery.
function sameMergeValue(a,b){
 if(a===b)return true;
 if(a===null||b===null||typeof a!=='object'||typeof b!=='object')return false;
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>sameMergeValue(v,b[i]));
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&sameMergeValue(a[k],b[k]));
}
// Screening grades cross the book/navigation partition boundary. Never
// silently merge two distinct first attempts for the same old deadline, or
// combine an incoming screening grade with concurrent edits to that card.
function guardRecallMerge(base,local,remote){
 const nav='hanzi-match-navigation-v1',book='hanzi-garden-v1';
 const sessions=x=>x?.[nav]?.sessions||{};
 const b=sessions(base),l=sessions(local),r=sessions(remote);
 const fail=()=>{throw Error('recall-merge-conflict');};
 const receipts=[b,l,r].map(all=>Object.fromEntries(Object.entries(all).filter(([,s])=>s?.screenReceipt).map(([id,s])=>[id,s.screenReceipt])));
 const [br,lr,rr]=receipts;
 for(const id of new Set([...Object.keys(br),...Object.keys(lr),...Object.keys(rr)])){
  const old=br[id],a=lr[id],z=rr[id];
  if(old&&(!sameMergeValue(old,a)||!sameMergeValue(old,z)))fail();
  if(a&&z&&!sameMergeValue(a,z))fail();
  if(a&&!z&&r[id]||z&&!a&&l[id])fail();
 }
 const fresh=all=>Object.values(all).filter(x=>x.kind!=='cumulative'&&!br[x.sessionId]);
 const left=fresh(lr),right=fresh(rr);
 for(const a of left)for(const z of right){
  if(a.sessionId===z.sessionId)continue;
  if(a.observations.some(x=>z.observations.some(y=>x.cardId===y.cardId&&x.deadline===y.deadline)))fail();
 }
 function check(incoming,otherReceipts,own,other){
  for(const receipt of incoming)for(const id of receipt.applied){
   const before=base?.[book]?.[id],ours=own?.[book]?.[id],theirs=other?.[book]?.[id];
   if(otherReceipts[receipt.sessionId]){
    if(!sameMergeValue(ours,theirs))fail();
   }else if(!sameMergeValue(before,theirs))fail();
  }
 }
 check(left,rr,local,remote);check(right,lr,remote,local);
}
function mergeSave(base, local, remote, path=[]) {
  if(path.length===0)guardRecallMerge(base,local,remote);
  if (local === undefined || sameMergeValue(local,base) || sameMergeValue(local,remote)) return remote;
  if (remote === undefined || sameMergeValue(remote,base)) return local;
  // Keep the frozen supplemental plan and its cursor coherent. A stop is
  // a compact tombstone, not a deletion that another tab can resurrect.
  if(path[0]==='hanzi-match-navigation-v1'&&path[1]==='supplementalTurn'&&path.length===2&&local?.id&&remote?.id){
    const newer=local.startedAt!==remote.startedAt?(local.startedAt>remote.startedAt?local:remote):(local.id>=remote.id?local:remote);
    if(local.id!==remote.id)return newer;
    if(local.closed||remote.closed)return local.closed?local:remote;
    const depth=t=>t.index*2+(t.results?.length>t.index?1:0);
    const best=depth(local)!==depth(remote)?(depth(local)>depth(remote)?local:remote):JSON.stringify(local)>=JSON.stringify(remote)?local:remote;
    if(!sameMergeValue(local.targets,remote.targets))return best;
    // The same token can be answered on two devices. Preserve the furthest
    // cursor and use the conservative verdict for each common observation.
    const rank={obsolete:0,correct:1,incorrect:2,skipped:3};
    const results=best.results.map((value,i)=>{
      const a=local.results[i],b=remote.results[i];
      return rank[a]>rank[b]?a:rank[b]>rank[a]?b:value;
    });
    return {...best,results};
  }
  // Daily intake is a dated set, not a generic recursively merged map.
  // On midnight rollover, never carry yesterday's admissions into today.
  if(path[0]==='hanzi-match-navigation-v1'&&path[1]==='srsDaily'&&path.length===2&&local?.day&&remote?.day){
    const dateKey=day=>String(day).split('-').reduce((n,v)=>n*100+Number(v),0);
    if(local.day!==remote.day)return dateKey(local.day)>dateKey(remote.day)?local:remote;
    return {day:local.day,ids:Object.fromEntries([...new Set([...Object.keys(local.ids||{}),...Object.keys(remote.ids||{})])].sort().map(id=>[id,1]))};
  }
  if(path[0]==='hanzi-garden-v1'&&path[2]==='memorySrs'&&path.length===4)return mergeSrsHistory(local,remote);
  if(path[0]==='hanzi-garden-v1'&&['memoryLegacyDue','memoryInitialDue'].includes(path.at(-1))&&Number.isFinite(local)&&Number.isFinite(remote))return Math.min(local,remote);
  if (path[1]==='sessions' && path.length===3){
    if(local.context?.adaptiveSrs&&remote.context?.adaptiveSrs)return mergeAdaptiveSession(base,local,remote);
    return (local.updated||0) >= (remote.updated||0) ? local : remote;
  }
  if (Array.isArray(local)) {
    if (path[1]==='coverage' || path.at(-1)==='upgradeTimes') return [...new Set([...remote,...local])];
    return local;
  }
  if (typeof local==='object' && local && typeof remote==='object' && remote) {
    const merged={...remote};
    for(const key of Object.keys(local)) merged[key]=mergeSave(base?.[key],local[key],remote[key],[...path,key]);
    return merged;
  }
  const key=path.at(-1);
  if (['xp','seen','wrong','cleanRounds'].includes(key) && typeof local==='number' && typeof remote==='number') {
    return typeof base==='number' ? remote+Math.max(0,local-base) : Math.max(local,remote);
  }
  if (key==='unlocked' || path[1]==='completed') return Math.max(local,remote);
  return local;
}
