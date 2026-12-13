// Same version-1 portable archive validation as public/cloud-save.js; parity regression prevents drift.
const saveKeys=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const TRANSFER_LIMIT=12_000_000;
const transferObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const transferInt=v=>Number.isSafeInteger(v)&&v>=0;
function transferAssert(ok,reason='SCHEMA'){if(!ok)throw Error('invalid-transfer:'+reason)}
export function validateTransferData(data){
  transferAssert(transferObject(data)&&Object.keys(data).length>0&&Object.keys(data).every(k=>saveKeys.includes(k)&&transferObject(data[k])),'PARTITIONS');
  // Saved cards and snapshots are rendered by the legacy HTML renderer.
  // Reject markup, attribute delimiters, dangerous keys and executable URLs
  // rather than importing arbitrary untrusted HTML or prototype properties.
  function walk(value,depth=0){
    transferAssert(depth<=64,'VALUE');
    if(typeof value==='string'){
      transferAssert(!/[<>"\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)&&!/(?:javascript|vbscript|data)\s*:/i.test(value),'VALUE');
    }else if(typeof value==='number')transferAssert(Number.isFinite(value),'VALUE');
    else if(Array.isArray(value))for(const entry of value)walk(entry,depth+1);
    else if(transferObject(value))for(const [key,entry] of Object.entries(value)){
      transferAssert(!['__proto__','prototype','constructor'].includes(key),'VALUE');
      walk(key,depth+1);walk(entry,depth+1);
    }else transferAssert(value===null||typeof value==='boolean','VALUE');
  }
  walk(data);
  const [cards,progress,lesson,nav]=saveKeys.map(k=>data[k]);
  if(cards)for(const card of Object.values(cards)){
    transferAssert(transferObject(card)&&typeof card.h==='string'&&typeof card.p==='string'&&typeof card.m==='string','CARD');
    for(const key of ['seen','wrong','cleanRounds','tier'])if(key in card)transferAssert(transferInt(card[key]),'CARD');
    if('tier' in card)transferAssert(card.tier<=3,'CARD');
    if('upgradeTimes' in card)transferAssert(Array.isArray(card.upgradeTimes)&&card.upgradeTimes.every(entry=>
      transferInt(entry)||(transferObject(entry)&&Object.keys(entry).length===2&&
        transferInt(entry.tier)&&entry.tier>=1&&entry.tier<=3&&transferInt(entry.at))
    ),'CARD');
    if('memorySrs' in card)transferAssert(transferObject(card.memorySrs),'CARD');
  }
  if(progress&&'audioPreferences' in progress){
    const preferences=progress.audioPreferences;
    transferAssert(transferObject(preferences)&&Object.keys(preferences).every(k=>['musicEnabled','music','effects','speech'].includes(k)),'PREFERENCES');
    for(const [key,value] of Object.entries(preferences))transferAssert(key==='musicEnabled'?typeof value==='boolean':typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=1,'PREFERENCES');
  }
  if(progress&&'completed' in progress)transferAssert(transferObject(progress.completed),'PREFERENCES');
  if(lesson){
    if('done' in lesson)transferAssert(transferObject(lesson.done)&&Object.values(lesson.done).every(transferObject),'LESSON');
    if('selected' in lesson)transferAssert(Array.isArray(lesson.selected)&&lesson.selected.every(transferInt),'LESSON');
  }
  if(nav){
    transferAssert(nav.version===1&&transferObject(nav.coverage)&&transferObject(nav.sessions)&&transferInt(nav.unlocked)&&nav.unlocked>=1,'NAV');
    for(const [id,s] of Object.entries(nav.sessions)){
      transferAssert(transferObject(s)&&s.id===id&&transferObject(s.context)&&Array.isArray(s.activities)&&s.activities.length>0&&transferObject(s.boards)&&Array.isArray(s.completed)&&transferInt(s.index)&&s.index<s.activities.length&&transferInt(s.page),'SESSION');
      for(const a of s.activities)transferAssert(transferObject(a)&&['radicals','assembly','characters','words','pairs'].includes(a.key)&&Array.isArray(a.pool),'ACTIVITY');
      for(const b of Object.values(s.boards)){
        transferAssert(transferObject(b),'BOARD');
        if(b.reviewSkipped&&!b.tiles)continue;
        for(const key of ['tiles','selected','roundHits','roundHinted','activeWords','assemblyWords','assemblyPieces','assemblySlots'])transferAssert(Array.isArray(b[key]),'BOARD');
      }
    }
  }
  return data;
}

export function validatePortableArchive(archive){
  transferAssert(transferObject(archive)&&archive.format==='hem-hanzi-progress'&&archive.version===1&&Object.keys(archive).length===3);
  return validateTransferData(archive.data);
}

export function emptyTransferTarget(data){
  if(!transferObject(data)||Object.keys(data).some(k=>!saveKeys.includes(k)))return false;
  const emptyMap=v=>transferObject(v)&&Object.keys(v).length===0;
  const [cards,p,l,n]=saveKeys.map(k=>data[k]);
  const only=(obj,allowed)=>transferObject(obj)&&Object.keys(obj).every(k=>allowed.includes(k));
  return (cards===undefined||emptyMap(cards))&&
    (p===undefined||(only(p,['completed','current','sound','autoDetail','faceDown','matchMode','routeVersion','faceCategory','structureMode','audioPreferences'])&&
      (!('completed' in p)||transferObject(p.completed)&&Object.values(p.completed).every(v=>v===0||v===false))&&
      (!('current' in p)||p.current===0)&&(!('faceDown' in p)||transferObject(p.faceDown)&&Object.values(p.faceDown).every(v=>typeof v==='boolean'))))&&
    (l===undefined||(only(l,['current','mode','selected','done','withPrevious'])&&(!('current' in l)||l.current===1)&&(!('done' in l)||emptyMap(l.done))))&&
    (n===undefined||(only(n,['version','coverage','sessions','lastSession','unlocked','streetStamps','componentPractice','usageMisses'])&&
      n.version===1&&n.unlocked===1&&n.lastSession==null&&['coverage','sessions','streetStamps','componentPractice','usageMisses'].every(k=>!(k in n)||emptyMap(n[k]))));
}
