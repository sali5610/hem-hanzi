const sameSave = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function mergeSave(base, local, remote, path=[]) {
  if (local === undefined || sameSave(local,base)) return remote;
  if (remote === undefined || sameSave(remote,base) || sameSave(local,remote)) return local;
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
