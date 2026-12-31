/* Runs the exact candidate pre-bootstrap functions against isolated native storage. */
async function qaRun(phase){
  appReady=true;offlineMode=true; // No production network boot, even during reconnect.
  await activateLegacyIDB(qaOwner);captureLegacyView();
  const current=()=>qaKeys.map(k=>store.getItem(scoped(k)));
  const verify=(xp,count,lesson,rev)=>{
    qaAssert(!!legacyIDB,'Native IDB migration unavailable');
    qaAssert(JSON.stringify(current())===JSON.stringify(qaExpected(xp,count,lesson)),'Six logical partitions mismatch');
    qaAssert(legacyIDB.manifest.rev===rev,'Durable revision mismatch: '+legacyIDB.manifest.rev);
    qaAssert(legacyIDB.manifest.token===qaGet('token'),'Migration token changed');
  };
  const save=(xp,count)=>gameStorage.runAction(()=>{
    gameStorage.setItem(saveKeys[1],JSON.stringify({xp}));
    const nav=JSON.parse(gameStorage.getItem(saveKeys[3]));nav.count=count;
    gameStorage.setItem(saveKeys[3],JSON.stringify(nav));
  });
  if(phase==='running'){
    qaAssert(!!legacyIDB,'Migration unavailable');
    qaSet('token',legacyIDB.manifest.token);verify(10,0,1,1);
    for(let i=1;i<=100;i++){
      save(10+i,i);await settleLegacyIDB();
      qaAssert(!legacyIDBPending(),'Pending action '+i);
      if(i%20===0)qaLine('Native IDB: '+i+'/100 lượt');
    }
    verify(110,100,1,101);
    qaAssert(qaRefusals===0,'Large localStorage write attempted');
    qaAssert(await checkLegacyIDBCurrent(),'CAS check failed');
    const original=IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put=function(v,k){
      if(this.transaction.db.name===QA_DB&&String(k).endsWith(':manifest'))throw new DOMException('fixture injected IDB quota','QuotaExceededError');
      return original.call(this,v,k);
    };
    try{
      gameStorage.runAction(()=>{gameStorage.setItem(saveKeys[1],JSON.stringify({xp:111}));gameStorage.setItem(saveKeys[2],JSON.stringify({current:2}));});
      let error;try{await settleLegacyIDB()}catch(e){error=e}
      qaAssert(error?.name==='QuotaExceededError'&&gameStorage.fenced,'Expected quota fence missing');
      const rescue=JSON.parse(legacyRecoveryArchive());
      qaAssert(JSON.parse(rescue.partitions[qaKeys[1]]).xp===111&&JSON.parse(rescue.durable[qaKeys[1]]).xp===110,'Recovery draft mismatch');
      const durable=await readLegacyIDB(scope);
      qaAssert(durable.manifest.rev===101,'Aborted transaction changed durable revision');
    }finally{IDBObjectStore.prototype.put=original}
    qaLine('Quota injection: abort + draft PASS; retry…');
    qaSet('phase','retry_wait');await retryLegacyIDBFailure();
    qaAssert(!legacyFailure&&legacyIDB.manifest.rev===102,'Retry did not commit');
    return;
  }
  if(phase==='retry_wait'){
    verify(111,100,2,102);qaAssert(await checkLegacyIDBCurrent(),'CAS after retry failed');
    qaSet('phase','await_offline');qaLine('100/100 native IDB actions; quota abort + retry + reopen PASS');
    qaStatus.textContent=qaDemo?'Demo: mở lại để thử reader rollback (online).':'Bật chế độ máy bay, tắt Wi-Fi, vuốt đóng Hanzi QA rồi mở lại từ icon.';
  }else if(phase==='await_offline'){
    verify(111,100,2,102);save(112,101);await settleLegacyIDB();verify(112,101,2,103);
    qaAssert(await checkLegacyIDBCurrent(),'CAS rollback reader failed');qaSet('phase','await_online');
    qaLine('Rollback reader + exact durable write PASS · '+(qaDemo?'demo online':'offline'));
    qaStatus.textContent=qaDemo?'Demo: mở lại để thử nâng cấp.':'Tắt chế độ máy bay, bật mạng, vuốt đóng Hanzi QA rồi mở lại.';
  }else if(phase==='await_online'||phase==='complete'){
    verify(112,101,2,103);qaAssert(await checkLegacyIDBCurrent(),'CAS upgrade failed');
    qaSet('phase','complete');qaLine('100/100 native IDB writes PASS\nInjected quota abort + retry PASS\nRollback reader + reopen + upgrade PASS\nAll six exact partitions, original token, rev 103 PASS');
    qaStatus.textContent=qaDemo?'DEMO PASS — không phải iPhone gate.':'NATIVE FIXTURE PASS — gửi ảnh này. Chưa phải authenticated production sync test.';
  }else throw Error('Unknown fixture phase');
  if(qaDemo&&phase!=='complete'){qaStart.hidden=false;qaStart.disabled=false;qaStart.textContent='Mở lại (demo)';qaStart.onclick=()=>location.reload();}
}
