const saveKeys = ['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const store = localStorage;
// Development-only integration gate. No query parameter, preference or remote flag can enable it.
const STORAGE_V2_GAMEPLAY_ENABLED=false;
let v2Gameplay=null;
let standaloneHosting=false;
let localPreview=false;
let upgradeBlocked=false;
let scope=store.getItem('hanzi-active-player') || 'guest';
let onlineOwner=null, timer, running=false, queued=false, appReady=false;
const device=store.getItem('hanzi-device') || crypto.randomUUID();
store.setItem('hanzi-device',device);
const scoped = key => localPreview ? 'hanzi-cloudflare-preview-v1:'+key : 'hanzi-user:'+scope+':'+key;
// Older versions stored the music switch once per browser.
function migrateLegacyMusic(){
const legacyMusic = store.getItem('hanzi-lane-audio');
if (legacyMusic !== null) {
  if (store.getItem(scoped('lane-audio')) === null) store.setItem(scoped('lane-audio'), legacyMusic);
  store.removeItem('hanzi-lane-audio');
}
}
const badge = document.querySelector('#save-status');
function status(message){badge.textContent=message;document.querySelector('#sync-now').hidden=true}
function syncError(error){
  const message=error?.message;
  status(message==='read:426'||message==='write:426'?'Cần cập nhật phiên bản · Bản lưu cũ được giữ':error?.name==='QuotaExceededError' ? 'Bộ nhớ thiết bị đã đầy · Tiến độ chưa đồng bộ' :
    error?.name==='SyntaxError' ? 'Không đọc được dữ liệu đồng bộ · Cần kiểm tra bản lưu' :
    message==='write:413' ? 'Dữ liệu quá lớn để đồng bộ · Bản trên máy vẫn được giữ' :
    message==='write:401' ? 'Phiên đăng nhập hết hạn · Đăng nhập lại để đồng bộ' :
    message?.startsWith('write:') || message?.startsWith('read:') ? 'Chưa đồng bộ được ('+message.split(':')[1]+') · Thử lại' :
    'Chưa kết nối được · Đã giữ dữ liệu trên máy · Thử lại');
  document.querySelector('#sync-now').hidden=false;
  if(message==='write:401'||(standaloneHosting&&message==='read:401'))document.querySelector('#signin-save').hidden=false;
}
async function cloudRequest(options={},timeout=15000){
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),timeout);
  try{const response=await fetch('/api/progress',{...options,credentials:'same-origin',cache:'no-store',signal:controller.signal});if(response.status===426)upgradeBlocked=true;return response}
  finally{clearTimeout(deadline)}
}
function canRefresh(){return !location.hash.startsWith('#play/') && !document.querySelector('dialog[open]')}

function schedule(){
  if(localPreview)return;
  clearTimeout(timer);
  timer=setTimeout(()=>sync().catch(syncError),550);
}
let resetting=false;
let activeEpoch=store.getItem(scoped('reset-epoch')) || '';
function generationChanged(){return activeEpoch !== (store.getItem(scoped('reset-epoch')) || '')}
const gameStorage={
  // Called only from the real gameplay action wrappers when V2 is active.
  get atomicActions(){return !!v2Gameplay},
  get fenced(){return v2Gameplay?.state().error?.code==='generation-changed'||v2Gameplay?.state().closed===true},
  runAction(action,checkpoint){return v2Gameplay?v2Gameplay.runAction(action,checkpoint):action()},
  getItem(key){return v2Gameplay?v2Gameplay.getItem(key):store.getItem(scoped(key))},
  setItem(key,value){
    if(v2Gameplay){v2Gameplay.setItem(key,value);if(onlineOwner)schedule();return}
    if(upgradeBlocked)throw Error('upgrade-required');
    if(resetting || generationChanged() || store.getItem(scoped(key))===value)return;
    try{store.setItem(scoped(key),value)}
    catch(error){
      if(error?.name==='QuotaExceededError'){
        status('Bộ nhớ thiết bị đã đầy · Thay đổi mới chưa được lưu');
        document.querySelector('#sync-now').hidden=false;
      }
      throw error;
    }
    status(localPreview?'Chơi thử · Chỉ lưu trên thiết bị này':'Đã lưu trên máy · Chờ đồng bộ');
    schedule();
  }
};
function snapshot(){
  const data={};
  for(const key of saveKeys){const raw=gameStorage.getItem(key);if(raw)data[key]=JSON.parse(raw)}
  return data;
}
function install(data){
  for(const key of saveKeys){
    if(data[key]!==undefined)store.setItem(scoped(key),JSON.stringify(data[key]));
    else store.removeItem(scoped(key));
  }
}
// Sync metadata can exceed localStorage's quota alongside a large collection.
// Migrate only after the IndexedDB transaction commits; keep originals on failure.
let metadataDB;
function openMetadata(){
  return metadataDB ||= new Promise((resolve,reject)=>{
    const request=indexedDB.open('hanzi-sync-metadata',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('metadata');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  }).catch(error=>{metadataDB=null;throw error});
}
async function metadata(action,key,value){
  const db=await openMetadata(),id=scoped(key);
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('metadata',action==='get'?'readonly':'readwrite');
    const bucket=tx.objectStore('metadata');
    const request=action==='get'?bucket.get(id):action==='put'?bucket.put(value,id):bucket.delete(id);
    tx.oncomplete=()=>resolve(request.result);
    tx.onerror=tx.onabort=()=>reject(tx.error||request.error||Error('metadata'));
  });
}
async function readMetadata(key,fallback){
  const legacy=store.getItem(scoped(key));
  if(legacy!==null){
    const value=JSON.parse(legacy);
    await metadata('put',key,value);
    store.removeItem(scoped(key));
    return value;
  }
  return (await metadata('get',key)) ?? fallback;
}
async function writeMetadata(key,value){
  await metadata('put',key,value);
  store.removeItem(scoped(key));
}
async function clearMetadata(key){await metadata('delete',key);store.removeItem(scoped(key))}
async function readCloud(){
  const r=await cloudRequest();
  if(r.headers.get('X-HH-Hosting')==='standalone'){
    standaloneHosting=true;
    document.querySelector('#signin-save').href='/auth/google/start';
    document.querySelector('#reset-progress').hidden=true;
    document.querySelector('#reset-progress').disabled=true;
  }
  if(standaloneHosting&&r.status===503&&r.headers.get('X-HH-Preview')==='local-only')return {preview:true};
  if(r.status===401&&!standaloneHosting)return null;
  if(r.status===426){upgradeBlocked=true;throw Error('read:426');}
  if(!r.ok)throw Error('read:'+r.status);
  const cloud=await r.json();
  // A rollback to an old server may expose an internal encoded envelope.
  // Never install an array, null, or malformed response as learner progress.
  if(!cloud||!cloud.data||typeof cloud.data!=='object'||Array.isArray(cloud.data))throw new SyntaxError('Invalid cloud save object');
  return cloud;
}
function migrateLegacyGuest(){
  if(!store.getItem('hanzi-legacy-imported')){
    for(const key of saveKeys){const raw=store.getItem(key);if(raw)store.setItem('hanzi-user:guest:'+key,raw)}
    store.setItem('hanzi-legacy-imported','1');
  }
}
async function sync(start=false){
  if(localPreview)return;
  if(v2Gameplay){
    if(resetting)return;
    if(running){queued=true;return;}
    running=true;
    try{
      const result=await v2Gameplay.syncCloud({safeToRefresh:()=>appReady&&canRefresh()});
      const state=v2Gameplay.state();
      if(result.status==='pending')queued=true;
      if(result.status==='refresh-required'&&canRefresh()&&!state.pending&&!state.error){location.reload();return}
      if(!state.pending&&!state.error){
        if(result.status==='synced')status(standaloneHosting?'Đã đồng bộ với tài khoản Google':'Đã đồng bộ với tài khoản ChatGPT');
        else if(result.status==='local-only')status('Đã lưu trên thiết bị này');
        else {status('Đã lưu trên máy · Chờ đồng bộ');document.querySelector('#sync-now').hidden=false;}
      }
    }finally{running=false;if(queued){queued=false;schedule();}}
    return;
  }
  if(resetting)return;
  if(running){queued=true;return}
  running=true;
  try{
    let cloud=await readCloud();
    if(cloud?.preview===true&&standaloneHosting){
      if(!start){location.reload();return;}
      localPreview=true;onlineOwner=null;
      activeEpoch=store.getItem(scoped('reset-epoch'))||'';
      status('Chơi thử · Chỉ lưu trên thiết bị này');
      return;
    }
    if(start)migrateLegacyGuest();
    const owner=cloud?.owner || 'guest';
    if(!start && owner!==scope){location.reload();return}
    scope=owner;
    store.setItem('hanzi-active-player',scope);
    document.querySelector('#signin-save').hidden=!!cloud;
    if(!cloud){onlineOwner=null;status('Đã lưu trên thiết bị này · Đăng nhập để đồng bộ');return}
    onlineOwner=owner;
    // Standalone migration never automatically claims guest progress.
    const guest={};
    for(const key of saveKeys){
      const raw=store.getItem('hanzi-user:guest:'+key);
      if(raw)guest[key]=JSON.parse(raw);
    }
    if(!standaloneHosting&&Object.keys(guest).length){
      install(mergeSave({},guest,snapshot()));
      for(const key of saveKeys)store.removeItem('hanzi-user:guest:'+key);
    }
    for(let attempt=0;attempt<4;attempt++){
      const epoch=cloud.receipts?.reset || '';
      if(epoch !== (store.getItem(scoped('reset-epoch')) || '')){
        install(cloud.data);
        await clearMetadata('pending');
        await writeMetadata('baseline',cloud.data);
        store.setItem(scoped('reset-epoch'),epoch);
        if(!start){location.reload();return}
      }
      activeEpoch=epoch;
      const local=snapshot();
      const base=await readMetadata('baseline',{});
      const pending=await readMetadata('pending',null);
      if(pending && cloud.receipts?.[device]===pending.id){
        await writeMetadata('baseline',pending.local);
        await clearMetadata('pending');continue;
      }
      const merged=mergeSave(base,local,cloud.data);
      if(!sameSave(merged,cloud.data)){
        const id=crypto.randomUUID();
        await writeMetadata('pending',{id,local});
        const r=await cloudRequest({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,device,epoch,revision:cloud.revision,mutation:id,data:merged})});
        if(r.status===409){cloud=await readCloud();if(cloud?.owner!==owner)throw Error('identity');continue}
        if(!r.ok)throw Error('write:'+r.status);
      }
      // Preserve changes made while the request was in flight.
      const latest=snapshot();
      const received=mergeSave(local,latest,merged);
      const hasIncoming=!sameSave(received,latest);
      await clearMetadata('pending');
      if(start || (hasIncoming && appReady && canRefresh())){
        install(received);
        await writeMetadata('baseline',merged);
        if(!start){location.reload();return}
      }else{
        // Keep the old local baseline until incoming data can be applied safely.
        await writeMetadata('baseline',local);
      }
      if(!sameSave(latest,local))queued=true;
      status(hasIncoming && !start ? 'Đã gửi tiến độ · Dữ liệu mới sẽ cập nhật khi thoát bàn chơi' : standaloneHosting?'Đã đồng bộ với tài khoản Google':'Đã đồng bộ với tài khoản ChatGPT');
      return;
    }
    throw Error('busy');
  }finally{running=false;if(queued){queued=false;schedule()}}
}
(async()=>{
  if(STORAGE_V2_GAMEPLAY_ENABLED){
    const {openLocalGameplayV2,progressStorageError}=await import('./storage-gameplay-v2.mjs');
    v2Gameplay=await openLocalGameplayV2({storage:store,device,confirmClaim:()=>confirm('Chuyển tiến trình khách trên thiết bị này vào tài khoản vừa đăng nhập?'),onState:state=>{
      if(state.error){status(state.error.code==='gameplay-action-failed'?'Lượt chơi bị gián đoạn · Mở lại từ bản đã lưu':progressStorageError(state.error));document.querySelector('#sync-now').hidden=false;}
      else if(state.pending)status('Đang lưu trên thiết bị…');
      else status('Đã lưu trên thiết bị này');
    },onVersionChange:()=>{status('Tiến độ đang được mở ở phiên khác · Mở lại trước khi tiếp tục');}});
    // Prevent user events while a failed or pending commit is unresolved.
    // Keep retry accessible. Timers can still update the draft and queue writes.
    for(const type of ['click','keydown','input','change','submit']){
      document.addEventListener(type,event=>{
        const state=v2Gameplay.state();
        if((state.pending||state.error)&&!event.target.closest?.('#sync-now')){
          event.preventDefault();event.stopImmediatePropagation();
        }
      },true);
    }
    addEventListener('beforeunload',event=>{
      const state=v2Gameplay.state();
      if(state.pending||state.error){event.preventDefault();event.returnValue='';}
    });
    scope=store.getItem('hanzi-active-player')||'guest';
    onlineOwner=scope==='guest'?null:scope;
    status('Đã lưu trên thiết bị này');
  }else{
    try{await sync(true)}catch(error){syncError(error);if(standaloneHosting||upgradeBlocked){showAppLoadingError();return}migrateLegacyGuest();}
    if(!localPreview)migrateLegacyMusic();
  }
  document.querySelector('#signin-save').hidden=localPreview||!!onlineOwner;
  const memoryRegistry=v2Gameplay?(await import('./storage-legacy-registry.mjs')).legacyIdentityRegistry():null;
  for(const src of ['compound-notes','learning','curriculum','study-cards','hsk-data','mandarin-recordings','context-data','app','hsk','radical-notes','character-structure-data','character-structures','fsrs-vendor','memory-srs','rewards','navigation','han-viet','card-gallery','context-practice','feedback']){
    const version = ['hsk-data','navigation'].includes(src)?'pattern-highlight-1':['memory-srs','rewards','navigation'].includes(src)?'fsrs-canonical-v2-cache':['hsk-data','navigation'].includes(src)?'grammar-formulas-4-audio-1':['app','context-practice'].includes(src)?'sound-practice-7':['fsrs-vendor','memory-srs','rewards','navigation'].includes(src)?'fsrs-replay-1':src==='app'?'fsrs-schedule-1':src==='study-cards'?'sentence-disclosure-1':['hsk-data','hsk'].includes(src)?'card-sentences-1':src==='navigation'?'lesson-patterns-1':src==='rewards'?'collection-flat-1':['context-data','context-practice'].includes(src)?'shape-wrap-blade-1':src==='app'?'compact-match-card-1':['hsk-data','card-gallery'].includes(src)?'qa-legacy-you-1':['app','hsk-data'].includes(src)?'classroom-learning-all-1':src==='navigation'?'match-preview-restore-1':src==='navigation'?'balanced-groups-2':src==='context-practice'?'shape-recall-2':['compound-notes','hsk','app'].includes(src)?'compound-audit-3':['compound-notes','hsk'].includes(src)?'compound-explain-2':['app','navigation','context-practice'].includes(src)?'back-scroll-1':src==='app'?'quiz-clues-1':src==='navigation'?'due-radicals-1':src==='app'?'decoded-speech-1':['compound-notes','study-cards','hsk-data','hsk','app','card-gallery'].includes(src)?'compound-notes-1':['app','navigation','context-practice','card-gallery'].includes(src)?'focus-policy-1':['context-data','context-practice'].includes(src)?'usage-chip-label-1':['context-practice','context-data'].includes(src)?'usage-filters-1':src==='navigation'?'group-status-1':['context-practice','feedback'].includes(src)?'drawer-pages-1':src==='app'?'match-speech-1':src==='character-structures'?'connected-reveal-1':src==='rewards'?'collection-dashboard-1':src==='navigation'?'lesson-hierarchy-1':src==='context-practice'?'lesson-hierarchy-1':['app','card-gallery'].includes(src)?'audio-preload-1':['hsk','hsk-data','character-structures','radical-notes'].includes(src)?'radical-notes-1':['context-data','context-practice'].includes(src)?'usage-55':['app','navigation','character-structures','hsk'].includes(src)?'summary-position-2':src==='navigation'?'finish-spacing-1':['navigation','character-structures','app'].includes(src) ? 'full-pieces-2' : src === 'app' ? 'collection-filter-1' : ['study-cards','hsk','app'].includes(src) ? 'word-class-1' : src === 'han-viet' ? 'radical-readings-1' : ['hsk-data','app','hsk','navigation','card-gallery','context-practice'].includes(src) ? 'word-class-1' : src === 'study-cards' ? 'radical-card-layout-1' : 'example-recordings-1';
    await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src+'.js?v='+version;s.onload=resolve;s.onerror=reject;document.body.append(s)});
    if(src==='memory-srs'&&memoryRegistry)srsSetIdentityRegistry(memoryRegistry);
  }
  if(v2Gameplay)await v2Gameplay.settled();
  appReady=true;
  activeEpoch=store.getItem(scoped('reset-epoch')) || '';
  const reset=document.querySelector('#reset-progress');
  if(v2Gameplay&&scope!=='guest'){reset.hidden=true;reset.disabled=true;} // Authenticated reset remains gated; guest reset is local only.
  reset.onclick=async()=>{
    if(standaloneHosting)return;
    if(v2Gameplay){
      if(resetting||!canRefresh()||!confirm(scope==='guest'?'Xoá toàn bộ tiến trình học của khách trên thiết bị này?':'Xoá toàn bộ tiến trình học của tài khoản này trên máy và bản đồng bộ?'))return;
      resetting=true;reset.disabled=true;clearTimeout(timer);
      try{await v2Gameplay.resetAccount({confirmed:true,safeToRefresh:true});location.replace(location.pathname+'#learn');location.reload();}
      catch{status('Chưa xác nhận được việc xoá tiến trình · Mở lại để kiểm tra');document.querySelector('#sync-now').hidden=false;}
      return;
    }
    if(resetting || !confirm(scope==='guest'
      ? 'Xoá toàn bộ tiến trình học của khách trên thiết bị này?'
      : 'Xoá toàn bộ tiến trình học của tài khoản này trên máy và bản đồng bộ?'))return;
    resetting=true;
    reset.disabled=true;
    clearTimeout(timer);
    try{
      while(running)await new Promise(resolve=>setTimeout(resolve,50));
      const cloud=await readCloud();
      if((cloud?.owner || 'guest')!==scope)throw Error('identity');
      let epoch=crypto.randomUUID();
      if(cloud){
        const response=await cloudRequest({method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner:scope})});
        if(!response.ok)throw Error('reset');
        epoch=(await response.json()).epoch;
      }
      install({});
      await clearMetadata('pending');
      await clearMetadata('baseline');
      store.setItem(scoped('reset-epoch'),epoch);
      location.replace(location.pathname+'#learn');
      location.reload();
    }catch{
      status('Chưa xác nhận được việc xoá tiến trình. Kiểm tra kết nối và thử lại.');
      resetting=false;
      reset.disabled=false;
    }
  };
  addEventListener('pageshow',event=>{if(v2Gameplay&&event.persisted)location.reload()});
  addEventListener('storage',event=>{
    if(v2Gameplay&&event.key==='hanzi-active-player'&&event.newValue!==scope){v2Gameplay.close();location.reload();return}
    if(event.key===scoped('reset-epoch') && generationChanged())location.reload()
  });
  document.querySelector('#sync-now').onclick=()=>{
    if(v2Gameplay){if(['gameplay-action-failed','reset-recovery-required','generation-changed','stale-view'].includes(v2Gameplay.state().error?.code)){location.reload();return}v2Gameplay.retry().then(()=>sync()).catch(syncError);return}
    status('Đang đồng bộ…');sync().catch(syncError)
  };
  addEventListener('hashchange',()=>{if(canRefresh())schedule()});
  addEventListener('online',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
  setInterval(()=>{if(!document.hidden)schedule()},60000);
  document.getElementById('app-loading').hidden = true;
})().catch(error => {
  console.error('Could not start Hẻm Hanzi', error);
  showAppLoadingError();
});
