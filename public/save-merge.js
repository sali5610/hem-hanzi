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
 return {base,events:[...events.values()].sort(cmp)};
}
const sameSave = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function mergeSave(base, local, remote, path=[]) {
  if (local === undefined || sameSave(local,base)) return remote;
  if (remote === undefined || sameSave(remote,base) || sameSave(local,remote)) return local;
  if(path[0]==='hanzi-garden-v1'&&path[2]==='memorySrs'&&path.length===4)return mergeSrsHistory(local,remote);
  if(path[0]==='hanzi-garden-v1'&&path.at(-1)==='memoryLegacyDue'&&Number.isFinite(local)&&Number.isFinite(remote))return Math.min(local,remote);
  if (path[1]==='sessions' && path.length===3) return (local.updated||0) >= (remote.updated||0) ? local : remote;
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
