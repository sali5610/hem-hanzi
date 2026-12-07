"""Browser protocol regression using real IndexedDB and a deterministic mock transport.
The server's real D1 transaction is tested separately by storage-sync-v2.cjs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
allowed={'storage-local-v2.mjs','storage-model-v2.mjs','storage-identity-hsk1.mjs','storage-legacy-registry.mjs','storage-legacy-catalog.mjs','storage-sync-v2.mjs','storage-rebase-v2.mjs','storage-reconcile-v2.mjs','storage-recovery-v2.mjs','storage-gameplay-v2.mjs','storage-lifecycle-v2.mjs'}
def serve(route):
    path=route.request.url.split('/')[-1]
    if path in allowed:
        route.fulfill(status=200,content_type='text/javascript',body=(root/path).read_text())
    else:
        route.fulfill(status=200,content_type='text/html',body='<!doctype html><title>Sync QA</title>')
def check(engine):
    browser=engine.launch()
    ctx=browser.new_context()
    ctx.route('http://localhost:9472/**',serve)
    p=ctx.new_page()
    p.goto('http://localhost:9472/')
    p.evaluate("""async()=>{
     const m=await import('/storage-local-v2.mjs'),s=await import('/storage-sync-v2.mjs');
     const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
     const reject=async(p,code)=>{try{await p}catch(e){if(e.code===code||code==='TypeError'&&e instanceof TypeError)return;throw e}throw Error('expected '+code)};
     const hash=async(str)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)))].map(x=>x.toString(16).padStart(2,'0')).join('');
     const owner='a',generation='g-a',epoch='e-a',k='hanzi-garden-progress-v2',scope={owner,generation,epoch};
     localStorage.setItem('hanzi-user:a:'+k,'{"xp":1}');
     localStorage.setItem('hanzi-user:a:reset-epoch',epoch);
     const source=()=>m.captureLegacyLocal(localStorage,owner);
     let repo=await m.openProgressV2(),v=await repo.importLegacy({capture:source(),generation,readSource:source});
     await reject(repo.prepareSyncMutation(owner,generation,epoch),'sync-base-required');
     await reject(repo.bindSyncBase(v,{generation,epoch,revision:7,cursor:0,records:[]}),'baseline-conflict');
     await repo.bindSyncBase(v,{generation,epoch,revision:7,cursor:0,records:v.records});
     v=await repo.commitSave(v,{[k]:{xp:2}},{mutationId:'m1'});
     let sent=null,receipt=null;
     const transport={push:async wire=>{
       sent=JSON.stringify(wire);receipt={version:2,generation,epoch,mutationId:wire.mutationId,requestDigest:await hash(sent),revision:8,cursor:1};
       throw Object.assign(Error('lost response'),{code:'offline'});
     }};
     await reject(s.flushOne(repo,transport,scope),'offline');
     assert((await repo.readOutbox(owner,generation,epoch)).entries.length===1,'lost response retained');
     repo.close();repo=await m.openProgressV2();
     const wire=await repo.prepareSyncMutation(owner,generation,epoch);
     assert(JSON.stringify(wire)===sent,'exact retry after reopen');
     v=await repo.hydrate(owner,generation,epoch);
     v=await repo.commitSave(v,{[k]:{xp:3}},{mutationId:'m2'});
     await reject(repo.acknowledgeSyncMutation(owner,wire,{...receipt,requestDigest:'wrong'}),'invalid-receipt');
     assert(await repo.acknowledgeSyncMutation(owner,wire,receipt),'first ack');
     assert(!await repo.acknowledgeSyncMutation(owner,wire,receipt),'duplicate ack');
     const w2=await repo.prepareSyncMutation(owner,generation,epoch);
     assert(w2.mutationId==='m2'&&w2.baseRevision===8,'newer outbox survives delayed ack');
     const pendingDelta={generation,epoch,baseRevision:8,baseCursor:1,revision:9,cursor:2,puts:[],deletes:[]};
     await reject(repo.applyRemoteDelta(v,pendingDelta,{safeToRefresh:true}),'pending-local-changes');
     await reject(s.flushOne(repo,{push:async()=>{throw Object.assign(Error('conflict'),{code:'revision-conflict'})}},scope),'revision-conflict');
     assert((await repo.readOutbox(owner,generation,epoch)).entries.length===1,'conflict retained');
     const ack2={version:2,generation,epoch,mutationId:'m2',requestDigest:await hash(JSON.stringify(w2)),revision:9,cursor:2};
     await repo.acknowledgeSyncMutation(owner,w2,ack2);
     assert((await repo.readOutbox(owner,generation,epoch)).entries.length===0,'second ack');
     const before=await repo.hydrate(owner,generation,epoch);
     const record=structuredClone(before.records.find(r=>r.path[0]===k));
     record.value.xp=4;
     const raw=JSON.stringify(record),id=await hash(JSON.stringify(record.path)),digest=await hash(raw);
     const mocked=s.createSyncTransport(async path=>{
      const u=new URL(path,'http://localhost:9472');
      if(u.pathname.endsWith('/sync')){
       return new Response(JSON.stringify({version:2,generation,epoch,revision:10,cursor:3,changes:[{cursor:3,record_id:id,operation:'put',revision:10}],next:null}));
      }
      assert(u.searchParams.get('revision')==='10','revision-fenced fetch');
      return new Response(JSON.stringify({version:2,generation,resetEpoch:epoch,revision:10,manifest:{record_id:id,path_json:JSON.stringify(record.path),kind:record.kind,bytes:new TextEncoder().encode(raw).length,digest,parts:0},encoding:'json',data:raw}));
     });
     const delta=await mocked.pull(before,await repo.syncBase(owner,generation,epoch));
     assert(delta.puts.length===1&&delta.puts[0].value.xp===4,'incremental fetch');
     await reject(repo.applyRemoteDelta(before,delta),'gameplay-active');
     const after=await repo.applyRemoteDelta(before,delta,{safeToRefresh:true});
     assert(after.save[k].xp===4,'applied delta');
     await reject(repo.commitSave(before,{[k]:{xp:8}},{mutationId:'stale'}),'stale-view');
     assert((await repo.syncBase(owner,generation,epoch)).revision===10,'remote cursor durable');
     assert((await repo.hydrate(owner,generation,epoch)).save[k].xp===4,'remote persisted');
     // Two independent paths can rebase. Old wire must first be rejected.
     let v3=await repo.commitSave(after,{...after.save,'hanzi-match-hsk-v1':{done:{1:true}}},{mutationId:'m3'});
     const remoteRecord=structuredClone(after.records.find(r=>r.path[0]===k));remoteRecord.value.xp=5;
     const network={push:async()=>{throw Object.assign(Error('conflict'),{code:'revision-conflict'})},pull:async(v,b)=>{
       assert(v.records.every(r=>r.path[0]!=='hanzi-match-hsk-v1'),'pull uses acknowledged base');
       return {generation,epoch,baseRevision:b.revision,baseCursor:b.cursor,revision:11,cursor:4,puts:[remoteRecord],deletes:[]};
     }};
     const deferred=await s.syncWithRebase(repo,network,v3);assert(deferred.status==='deferred','live game guard');
     const result=await s.syncWithRebase(repo,network,v3,{safeToRefresh:true});
     assert(result.status==='rebased'&&result.view.save[k].xp===5&&result.view.save['hanzi-match-hsk-v1'].done[1],'disjoint merge');
     const rebased=await repo.prepareSyncMutation(owner,generation,epoch);
     assert(rebased.mutationId!=='m3'&&rebased.baseRevision===11,'new id for rebased wire');
     await repo.acknowledgeSyncMutation(owner,rebased,{version:2,generation,epoch,mutationId:rebased.mutationId,requestDigest:await hash(JSON.stringify(rebased)),revision:12,cursor:4+rebased.puts.length+rebased.deletes.length});
     const clean=await repo.hydrate(owner,generation,epoch);
     const localConflict=await repo.commitSave(clean,{...clean.save,[k]:{xp:6}},{mutationId:'m4'});
     const other=structuredClone(clean.records.find(r=>r.path[0]===k));other.value.xp=6;
     const conflict=await s.syncWithRebase(repo,{push:network.push,pull:async(v,b)=>({generation,epoch,baseRevision:b.revision,baseCursor:b.cursor,revision:13,cursor:b.cursor+1,puts:[other],deletes:[]})},localConflict,{safeToRefresh:true});
     assert(conflict.status==='conflict'&&conflict.conflicts[0].reason==='counter-evidence-required','ambiguous counter');
     assert((await repo.readOutbox(owner,generation,epoch)).entries[0].mutationId==='m4','conflict retained');
     assert((await repo.hydrate(owner,generation,epoch)).save[k].xp===6,'no overwrite');
     // Bootstrap a clean device from a verified revision-fenced manifest.
     const newOwner='new-user',newGeneration='g-new',newEpoch='new-epoch';
     const snapshotRecords=clean.records;
     const manifests=await Promise.all(snapshotRecords.map(async r=>{const raw=JSON.stringify(r);return {record_id:await hash(JSON.stringify(r.path)),path_json:JSON.stringify(r.path),kind:r.kind,bytes:new TextEncoder().encode(raw).length,digest:await hash(raw),parts:0,inline_json:raw}}));
     manifests.sort((a,b)=>a.record_id<b.record_id?-1:1);
     const info={version:2,owner:newOwner,generation:newGeneration,resetEpoch:newEpoch,revision:20,cursor:4};
     const freshTransport=s.createSyncTransport(async path=>{const u=new URL(path,'http://localhost:9472');return new Response(JSON.stringify(u.searchParams.has('discover')?info:{...info,records:manifests,next:null}));});
     // Both bounded and streaming paths reject corrupt inline records before
     // exposing the page; independent hash completion preserves manifest order.
     const streamPages=[];
     const streamIdentity=await freshTransport.discover(newOwner);
     await freshTransport.streamSnapshot(newOwner,{identity:streamIdentity,onPage:async p=>streamPages.push(p)});
     assert(streamPages.length===1&&streamPages[0].complete,'stream page complete');
     assert(JSON.stringify(streamPages[0].records)===JSON.stringify(manifests.map(m=>JSON.parse(m.inline_json))),'stream order');
     const snap=await freshTransport.snapshot(newOwner);
     await reject(freshTransport.snapshot('wrong-user'),'snapshot-identity');
     const newSource=()=>m.captureLegacyLocal(localStorage,newOwner);
     localStorage.setItem('hanzi-user:'+newOwner+':'+k,'{"xp":99}');
     await reject(repo.bootstrapSnapshot(snap,{readSource:newSource}),'legacy-reconciliation-required');
     localStorage.removeItem('hanzi-user:'+newOwner+':'+k);
     let newView=await repo.bootstrapSnapshot(snap,{readSource:newSource});
     assert(newView.save[k].xp===5,'fresh device restores snapshot');
     assert((await repo.syncBase(newOwner,newGeneration,newEpoch)).revision===20,'bootstrap sync base');
     newView=await repo.commitSave(newView,{...newView.save,[k]:{xp:8}},{mutationId:'old-offline'});
     const oldWire=await repo.prepareSyncMutation(newOwner,newGeneration,newEpoch);
     const resetSnapshot={owner:newOwner,generation:newGeneration,epoch:'reset-epoch',revision:21,cursor:0,records:[{path:[],kind:'save-root',keys:[],children:[],fields:[]}]};
     await reject(repo.adoptResetSnapshot(newView,resetSnapshot),'gameplay-active');
     const resetView=await repo.adoptResetSnapshot(newView,resetSnapshot,{safeToRefresh:true});
     assert(Object.keys(resetView.save).length===0,'reset clears local save');
     assert((await repo.readOutbox(newOwner,newGeneration,'reset-epoch')).entries.length===0,'reset clears stale outbox');
     await reject(repo.commitSave(newView,newView.save,{mutationId:'late-old'}),'generation-changed');
     await reject(repo.acknowledgeSyncMutation(newOwner,oldWire,{version:2,generation:newGeneration,epoch:newEpoch,mutationId:oldWire.mutationId,requestDigest:await hash(JSON.stringify(oldWire)),revision:21,cursor:5}),'generation-changed');
     assert((await repo.hydrate(owner,generation,epoch)).save[k].xp===6,'other account intact');
     // Legacy pending receipt is proven by the migrated source, not guessed.
     const oldOwner='legacy-user',oldGen='g-legacy',oldEpoch='e-legacy',dev='11111111-1111-1111-1111-111111111111';
     const oldPrefix='hanzi-user:'+oldOwner+':';
     localStorage.setItem(oldPrefix+k,'{"xp":3}');
     localStorage.setItem(oldPrefix+'reset-epoch',oldEpoch);
     localStorage.setItem(oldPrefix+'baseline',JSON.stringify({[k]:{xp:1}}));
     localStorage.setItem(oldPrefix+'pending',JSON.stringify({id:'old-m',local:{[k]:{xp:2}}}));
     const oldSource=()=>m.captureLegacyLocal(localStorage,oldOwner);
     const model=await import('/storage-model-v2.mjs');
     const oldSnap={owner:oldOwner,generation:oldGen,epoch:oldEpoch,revision:7,cursor:0,records:model.legacyToRecords({[k]:{xp:2}},null,{}).records,legacyProof:{device:dev,epoch:oldEpoch,revision:7,mutation:'old-m'}};
     const blocked=await repo.reconcileLegacy({...oldSnap,legacyProof:null},{readSource:oldSource,device:dev});
     assert(blocked.status==='conflict','unknown receipt blocks');
     const recovered=await repo.reconcileLegacy(oldSnap,{readSource:oldSource,device:dev,mutationId:'legacy-reconciled'});
     assert(recovered.status==='reconciled'&&recovered.view.save[k].xp===3,'only unacknowledged delta');
     assert(localStorage.getItem(oldPrefix+k)==='{"xp":3}','legacy original retained');
     const legacyWire=await repo.prepareSyncMutation(oldOwner,oldGen,oldEpoch);
     assert(legacyWire.baseRevision===7&&legacyWire.puts.length===1,'legacy durable delta');
     await repo.acknowledgeSyncMutation(oldOwner,legacyWire,{version:2,generation:oldGen,epoch:oldEpoch,mutationId:legacyWire.mutationId,requestDigest:await hash(JSON.stringify(legacyWire)),revision:8,cursor:1});
     const guestKey='hanzi-garden-v1';
     localStorage.setItem('hanzi-user:guest:'+guestKey,JSON.stringify({'水':{h:'水',tier:2}}));
     const guestSource=()=>m.captureLegacyLocal(localStorage,'guest');
     const guest=await repo.importLegacy({capture:guestSource(),generation:'g-guest',readSource:guestSource});
     const target=await repo.hydrate(oldOwner,oldGen,oldEpoch);
     await reject(repo.claimGuest(guest,target),'claim-confirmation-required');
     const claimed=await repo.claimGuest(guest,target,{confirmed:true,safeToRefresh:true,mutationId:'guest-claim'});
     assert(claimed.status==='claimed'&&claimed.view.save[guestKey]['水'].tier===2,'guest claimed');
     assert((await repo.readOutbox(oldOwner,oldGen,oldEpoch)).entries[0].mutationId==='guest-claim','claim durable outbox');
     await reject(repo.claimGuest(guest,resetView,{confirmed:true,safeToRefresh:true}),'guest-already-claimed');
     await reject(repo.commitSave(guest,guest.save,{mutationId:'stale-guest'}),'import-not-verified');
     assert(localStorage.getItem('hanzi-user:guest:'+guestKey)!==null,'guest original retained');
     // Large client upload: retry missing parts after interrupted network.
     const bigWire={generation:'g-big',epoch:'e-big',baseRevision:4,mutationId:'large',puts:Array.from({length:25},(_,i)=>({path:['r',String(i)],kind:'unknown',value:'中文'.repeat(10000)})),deletes:[]};
     const uploaded=new Map();let nextOp=0,failed=false,largeReceipt=null;
     const large=s.createSyncTransport(async(path,opts)=>{
      assert(path.endsWith('/large'),'large endpoint');const b=JSON.parse(opts.body);
      const reply=x=>new Response(JSON.stringify({version:2,...x}));
      if(largeReceipt)return reply(largeReceipt);
      if(b.action==='begin')return reply({status:'staging',ordinals:[...uploaded.keys()],nextOp});
      if(b.action==='part'){if(b.ordinal===1&&!failed){failed=true;throw Object.assign(Error('offline'),{code:'offline'});}uploaded.set(b.ordinal,b.data);return reply({status:'staging'});}
      if(b.action==='prepare'){nextOp=Math.min(b.opCount,nextOp+10);return reply({status:'staging',nextOp});}
      if(b.action==='publish'){
       const bytes=Uint8Array.from([...uploaded.entries()].sort((a,c)=>a[0]-c[0]).map(x=>atob(x[1])).join(''),c=>c.charCodeAt(0));
       const raw=new TextDecoder().decode(bytes);assert(raw===JSON.stringify(bigWire),'exact upload bytes');
       assert(await hash(raw)===b.requestDigest,'upload checksum');
       largeReceipt={mutationId:b.mutationId,requestDigest:b.requestDigest,generation:b.generation,epoch:b.epoch,revision:5,cursor:25};return reply(largeReceipt);
      }
      throw Error('unexpected action');
     });
     await reject(large.push(bigWire),'offline');
     assert(uploaded.size===1,'partial upload retained');
     const bigAck=await large.push(bigWire);assert(bigAck.revision===5&&bigAck.cursor===25,'resume publication');
     assert((await large.push(bigWire)).requestDigest===bigAck.requestDigest,'largeReceipt replay');
     // Recovery must keep pending requests, not only the last cloud snapshot.
     const recovery=await import('/storage-recovery-v2.mjs');
     const archive=await repo.exportRecovery(owner,generation,epoch);
     const opened=await recovery.openRecovery(archive,owner);
     assert(opened.save[k].xp===6&&opened.payload.outbox[0].mutationId==='m4','local archive pending evidence');
     const tampered=structuredClone(archive);tampered.payload.records[0].kind='corrupt';
     await reject(recovery.openRecovery(tampered,owner),'recovery-checksum');
     await reject(recovery.openRecovery(archive,'wrong'),'recovery-identity');
     // Equal-revision restore must compare exact baseline records, but
     // need not fetch the capped materialized snapshot at all.
     const rebase=await import('/storage-rebase-v2.mjs');
     const baseRecords=rebase.reconstructSyncBase({records:opened.payload.records,metadata:opened.payload.account.metadata},opened.payload.outbox);
     const sameIdentity={owner,generation,epoch,...opened.payload.account.sync};
     const streamedRepo=await m.openProgressV2({name:'recovery-stream-test'});
     const streamRecovery=(records,change=false)=>({
      discover:async()=>({...sameIdentity}),
      snapshot:async()=>{throw Error('bounded snapshot must not be called')},
      streamSnapshot:async(o,{identity,onPage})=>{
       assert(JSON.stringify(identity)===JSON.stringify(sameIdentity),'fresh recovery identity');
       await onPage({after:'',next:'a',records,complete:true});
       if(change)throw Object.assign(Error('revision changed'),{code:'snapshot-changed'});
      }
     });
     await reject(streamedRepo.restoreRecovery(archive,{owner,transport:streamRecovery(baseRecords.slice(1)),confirmed:true}),'recovery-baseline-conflict');
     await reject(streamedRepo.restoreRecovery(archive,{owner,transport:streamRecovery([...baseRecords,baseRecords[0]]),confirmed:true}),'recovery-baseline-conflict');
     await reject(streamedRepo.restoreRecovery(archive,{owner,transport:streamRecovery(baseRecords,true),confirmed:true}),'snapshot-changed');
     assert(!await streamedRepo.currentAccount(owner),'failed verification published no account');
     // Freeze verified archive contents across the async checksum.
     const mutable=structuredClone(archive);
     const opening=recovery.openRecovery(mutable,owner);
     mutable.payload.records[0].kind='changed-after-hash-start';
     assert((await opening).payload.records[0].kind===archive.payload.records[0].kind,'verified archive cannot mutate during hash');
     const streamed=await streamedRepo.restoreRecovery(archive,{owner,transport:streamRecovery(baseRecords),confirmed:true});
     assert(streamed.save[k].xp===6,'streamed recovery exact');
     assert(JSON.stringify(await streamedRepo.prepareSyncMutation(owner,generation,epoch))===JSON.stringify(opened.payload.outbox[0].wire),'streamed recovery frozen wire');
     streamedRepo.close();
     const restoreRepo=await m.openProgressV2({name:'recovery-test'});
     const current={owner,generation,epoch,revision:13,cursor:opened.payload.account.sync.cursor+1};
     await reject(restoreRepo.restoreRecovery(archive,{owner,current:{...current,epoch:'reset'},confirmed:true}),'recovery-generation-changed');
     await reject(restoreRepo.restoreRecovery(archive,{owner,current}),'recovery-confirmation-required');
     const restored=await restoreRepo.restoreRecovery(archive,{owner,current,confirmed:true});
     assert(restored.save[k].xp===6,'local recovery exact');
     const recoveredWire=await restoreRepo.prepareSyncMutation(owner,generation,epoch);
     assert(JSON.stringify(recoveredWire)===JSON.stringify(opened.payload.outbox[0].wire),'frozen mutation retained');
     await reject(restoreRepo.restoreRecovery(archive,{owner,current,confirmed:true}),'recovery-existing-account');
     assert(!recovery.rollbackCompatibility({storageV2:true}).compatible,'old binary blocked');
     const cloudArchive=await recovery.exportCloudRecovery(freshTransport,newOwner);
     assert((await recovery.openRecovery(cloudArchive,newOwner)).save[k].xp===5,'cloud archive exact');
     restoreRepo.close();
     const gp=await import('/storage-gameplay-v2.mjs');
     // Interrupt after the strict staging transaction, before publication.
     // Boot must resume only byte-identical captured source and remote snapshot.
     const migOwner='resume-legacy',migGen='resume-g',migEpoch='resume-e',migDevice='11111111-1111-1111-1111-111111111111';
     const pre='hanzi-user:'+migOwner+':',migSent={[k]:{xp:2}},migLocal={[k]:{xp:3}};
     localStorage.setItem(pre+k,JSON.stringify(migLocal[k]));
     localStorage.setItem(pre+'reset-epoch',migEpoch);
     localStorage.setItem(pre+'baseline',JSON.stringify({[k]:{xp:1}}));
     localStorage.setItem(pre+'pending',JSON.stringify({id:'legacy-ack',local:migSent}));
     const migSource=()=>m.captureLegacyLocal(localStorage,migOwner);
     const originalSource=JSON.stringify(migSource());
     const migSnapshot={owner:migOwner,generation:migGen,epoch:migEpoch,revision:7,cursor:0,records:model.legacyToRecords(migSent,null,{}).records,legacyProof:{device:migDevice,epoch:migEpoch,revision:7,mutation:'legacy-ack'}};
     let reads=0;
     const interrupted=()=>{if(++reads===3)throw new TypeError('interrupted');return migSource()};
     await reject(repo.reconcileLegacy(migSnapshot,{readSource:interrupted,device:migDevice}),'TypeError');
     assert((await repo.currentAccount(migOwner)).state==='staging','migration staged durably');
     await reject(repo.hydrate(migOwner,migGen,migEpoch),'import-not-verified');
     const migTransport={discover:async()=>migSnapshot,snapshot:async()=>structuredClone(migSnapshot)};
     const migBoot={owner:migOwner,readSource:migSource,device:migDevice};
     await reject(gp.prepareAccountGameplay(repo,{...migTransport,snapshot:async()=>({...migSnapshot,revision:8})},migBoot),'reconciliation-existing-account');
     localStorage.setItem(pre+k,'{"xp":4}');
     await reject(gp.prepareAccountGameplay(repo,migTransport,migBoot),'reconciliation-existing-account');
     assert((await repo.currentAccount(migOwner)).state==='staging','changed source not published');
     localStorage.setItem(pre+k,JSON.stringify(migLocal[k]));
     const migView=await gp.prepareAccountGameplay(repo,migTransport,migBoot);
     assert(migView.save[k].xp===3,'resume only unacknowledged delta');
     assert(JSON.stringify(migSource())===originalSource,'legacy original untouched');
     const migQueue=await repo.readOutbox(migOwner,migGen,migEpoch);
     assert(migQueue.entries.length===1,'one reconciliation mutation');
     const migArchive=await repo.exportRecovery(migOwner,migGen,migEpoch);
     assert(JSON.stringify(migArchive.payload.backup.capture)===originalSource,'exact migration source archived');
     // Interrupt at the end of a durable reconciliation batch, not only
     // after the complete plan. Existing source/snapshot digests gate retry.
     {
      const o='partial-reconcile',g='partial-g',e='partial-e';
      const src=()=>({owner:o,epoch:e,save:{[k]:{xp:3}},sync:{baseline:{[k]:{xp:2}}}});
      const snap={owner:o,generation:g,epoch:e,revision:1,cursor:0,records:model.legacyToRecords({[k]:{xp:2}},null,{}).records};
      const rr=await m.openProgressV2({name:'partial-reconcile-test'});
      const original=rr.run.bind(rr);let stopped=false;
      rr.run=async(names,mode,fn)=>{
       const v=await original(names,mode,fn);
       if(!stopped&&mode==='readwrite'&&names.length===2&&names.includes('records')){stopped=true;throw new TypeError('interrupted batch');}
       return v;
      };
      await reject(rr.reconcileLegacy(snap,{readSource:src}),'TypeError');
      const stage=await rr.currentAccount(o);
      assert(stage.state==='staging'&&stage.reconcileCount>0,'reconciliation batch durable');
      await reject(rr.hydrate(o,g,e),'import-not-verified');
      rr.run=original;
      await reject(rr.reconcileLegacy({...snap,revision:2},{readSource:src}),'reconciliation-existing-account');
      const restored=await rr.reconcileLegacy(snap,{readSource:src});
      assert(restored.view.save[k].xp===3,'reconciliation exact resume');
      assert((await rr.readOutbox(o,g,e)).entries.length===1,'one outbox after partial resume');
      rr.close();
     }
     // Actual streamed reconciliation path: retain an interrupted prefix
     // and receipt proof, reject changed revision, apply only local delta.
     {
      const o='stream-reconcile',g='stream-reconcile-g',e='stream-reconcile-e';
      const id={owner:o,generation:g,epoch:e,revision:7,cursor:0};
      const proof={device:migDevice,epoch:e,revision:7,mutation:'ack'};
      const src=()=>({owner:o,epoch:e,save:{[k]:{xp:3}},sync:{pending:{id:'ack',local:{[k]:{xp:2}}}}});
      const records=model.legacyToRecords({[k]:{xp:2}},null,{}).records;
      let stop=true,info={...id,legacyProof:proof};
      const tr={discover:async()=>id,discoverLegacy:async()=>info,snapshot:async()=>{throw Error('bounded snapshot used')},streamSnapshot:async(o,{after,onPage})=>{
       for(let i=Number(after||0);i<records.length;i++){
        await onPage({after:i?String(i).padStart(64,'0'):'',next:String(i+1).padStart(64,'0'),records:[records[i]],complete:i+1===records.length});
        if(stop){stop=false;throw new TypeError('interrupted');}
       }
      }};
      await reject(gp.prepareAccountGameplay(repo,tr,{owner:o,device:migDevice,readSource:src}),'TypeError');
      const stage=await repo.currentAccount(o);
      assert(stage.state==='staging'&&stage.reconcileFetch.count===1,'remote prefix durable');
      await reject(repo.hydrate(o,g,e),'import-not-verified');
      info={...info,legacyProof:null};
      await reject(gp.prepareAccountGameplay(repo,tr,{owner:o,device:migDevice,readSource:src}),'reconciliation-existing-account');
      info={...id,legacyProof:proof};
      const result=await gp.prepareAccountGameplay(repo,tr,{owner:o,device:migDevice,readSource:src});
      assert(result.save[k].xp===3,'stream reconciliation exact');
      const queue=await repo.readOutbox(o,g,e);
      assert(queue.entries.length===1&&queue.entries[0].puts.length===1,'only local delta queued');
      assert(JSON.stringify((await repo.exportRecovery(o,g,e)).payload.backup.capture)===JSON.stringify(src()),'legacy backup exact');
     }
     // Also resume older bounded empty-device snapshot path.
     const emptyOwner='resume-empty',emptySnapshot={owner:emptyOwner,generation:'empty-g',epoch:'empty-e',revision:1,cursor:0,records:model.legacyToRecords({},null,{}).records};
     const emptySource=()=>m.captureLegacyLocal(localStorage,emptyOwner);
     let emptyReads=0;
     await reject(repo.bootstrapSnapshot(emptySnapshot,{readSource:()=>{if(++emptyReads===2)throw new TypeError('interrupted');return emptySource()}}),'TypeError');
     const emptyView=await gp.prepareAccountGameplay(repo,{discover:async()=>emptySnapshot,snapshot:async()=>emptySnapshot},{owner:emptyOwner,readSource:emptySource});
     assert(!Object.keys(emptyView.save).length,'resume bounded snapshot');
     const gameOwner='gameplay-owner',gameGen='g-gameplay',gameEpoch='e-gameplay';
     const empty=model.legacyToRecords({},null,{}).records;
     const identity={owner:gameOwner,generation:gameGen,epoch:gameEpoch,revision:1,cursor:0};
     let server={...identity,records:empty},gameSent=0,offline=false;
     const remote={discover:async owner=>{if(offline)throw new TypeError('offline');if(owner!==gameOwner)throw Object.assign(Error('identity'),{code:'snapshot-identity'});return {...server};},
       snapshot:async()=>structuredClone(server),
       push:async wire=>{gameSent++;const ack={version:2,generation:wire.generation,epoch:wire.epoch,mutationId:wire.mutationId,requestDigest:await hash(JSON.stringify(wire)),revision:wire.baseRevision+1,cursor:server.cursor+wire.puts.length+wire.deletes.length};server={...server,revision:ack.revision,cursor:ack.cursor};return ack;},
       pull:async(v,b)=>({generation:v.generation,epoch:v.epoch,baseRevision:b.revision,baseCursor:b.cursor,revision:server.revision,cursor:server.cursor,puts:[],deletes:[]})};
     const sourceGame=()=>m.captureLegacyLocal(localStorage,gameOwner);
     let gv=await gp.prepareAccountGameplay(repo,remote,{owner:gameOwner,readSource:sourceGame});
     assert(Object.keys(gv.save).length===0,'account boot');
     const ga=gp.createGameplayStorage(repo,gv,{transport:remote});
     ga.setItem(k,'{"xp":1}');
     await ga.settled();
     assert((await ga.syncCloud()).status==='synced'&&gameSent===1,'gameplay outbox push');
     server.revision++;server.cursor++;
     assert((await ga.syncCloud()).status==='deferred','incoming during board deferred');
     assert((await ga.syncCloud({safeToRefresh:()=>true})).status==='refresh-required','incoming safe reload');
     assert(JSON.parse(ga.getItem(k)).xp===1,'no hot replacement');
     offline=true;
     const reopened=await gp.prepareAccountGameplay(repo,remote,{owner:gameOwner,readSource:sourceGame});
     assert(reopened.save[k].xp===1,'offline authenticated reopen');
     offline=false;
     server={...identity,epoch:'reset-gameplay',revision:4,cursor:0,records:empty};
     const resetGame=await gp.prepareAccountGameplay(repo,remote,{owner:gameOwner,readSource:sourceGame});
     assert(resetGame.epoch==='reset-gameplay'&&!Object.keys(resetGame.save).length,'reset on boot');
     assert((await ga.syncCloud()).status==='deferred-reset','stale adapter cannot upload old epoch');
     assert(ga.state().error?.code==='generation-changed','stale adapter freezes gameplay');
     let ran=false;
     try{ga.runAction(()=>{ran=true},()=>{});throw Error('stale action allowed')}catch(e){if(e.code!=='generation-changed')throw e}
     assert(!ran,'stale action never executed');
     try{ga.setItem(k,'{"xp":999}');throw Error('stale write allowed')}catch(e){if(e.code!=='generation-changed')throw e}
     await reject(ga.retry(),'generation-changed');
     // Concurrent callers must both receive the normalized 401 fence,
     // including sign-out during the second discovery after a sync.
     {
      const o='concurrent-auth',g='concurrent-g',e='concurrent-e';
      const id={owner:o,generation:g,epoch:e,revision:1,cursor:0};
      const source=()=>m.captureLegacyLocal(localStorage,o);
      const vv=await repo.bootstrapSnapshot({...id,records:empty},{readSource:source});
      let calls=0,release,started;
      const blocked=new Promise(resolve=>{release=resolve});
      const second=new Promise(resolve=>{started=resolve});
      const tr={discover:async()=>{
       if(++calls===1)return id;
       started();await blocked;throw Object.assign(Error('sync-http-401'),{code:'sync-http-401'});
      }};
      const a=gp.createGameplayStorage(repo,vv,{transport:tr});
      const first=a.syncCloud();await second;const other=a.syncCloud();release();
      const results=await Promise.all([first,other]);
      assert(results.every(r=>r.status==='deferred-reset')&&calls===2,'all concurrent callers fenced');
      assert(a.state().error?.code==='generation-changed','401 fences old writer');
      assert((await a.syncCloud()).status==='deferred-reset'&&calls===2,'fenced writer does not retry network');
      await reject(a.retry(),'generation-changed');
     }
     // Persist reset intent, simulate lost response and resume exact ID on boot.
     const resetLife=await import('/storage-lifecycle-v2.mjs');
     const intentOwner='intent-owner',intentGen='g-intent',intentEpoch='e-intent';
     let intentServer={owner:intentOwner,generation:intentGen,epoch:intentEpoch,revision:1,cursor:0,records:empty},intentAck=null,resetCalls=0;
     const intentTransport={discover:async()=>({...intentServer}),snapshot:async()=>structuredClone(intentServer),reset:async(o,w)=>{
      assert(o===intentOwner,'reset scope');resetCalls++;
      if(!intentAck){intentAck={owner:o,generation:intentGen,epoch:'e-next',revision:w.baseRevision+1,cursor:0,resetId:w.resetId};
       intentServer={...intentServer,...intentAck};throw new TypeError('lost response');}
      assert(w.resetId===intentAck.resetId,'same reset request');return intentAck;
     }};
     const intentSource=()=>m.captureLegacyLocal(localStorage,intentOwner);
     let iv=await gp.prepareAccountGameplay(repo,intentTransport,{owner:intentOwner,readSource:intentSource});
     iv=await repo.commitSave(iv,{[k]:{xp:8}},{mutationId:'pending-reset-local'});
     const ri=await repo.beginAccountReset(iv,{confirmed:true,remote:intentServer,resetId:'reset-once'});
     await reject(repo.commitSave(iv,{[k]:{xp:9}}),'reset-pending');
     await reject(repo.prepareSyncMutation(intentOwner,intentGen,intentEpoch),'reset-pending');
     try{await resetLife.finishAccountReset(repo,intentTransport,iv,ri);throw Error('expected lost response')}catch(e){assert(e instanceof TypeError,'network failure');}
     assert((await repo.currentAccount(intentOwner)).pendingReset.resetId==='reset-once','intent retained');
     const resumed=await gp.prepareAccountGameplay(repo,intentTransport,{owner:intentOwner,readSource:intentSource});
     assert(resumed.epoch==='e-next'&&!Object.keys(resumed.save).length&&resetCalls===2,'reset resumed once');
     assert(!(await repo.currentAccount(intentOwner)).pendingReset,'intent removed after snapshot adoption');
     // Streamed reset with post-reset learning on another device.
     {
      const so='stream-reset-owner',sg='stream-reset-g',se='stream-reset-old';
      const source=()=>m.captureLegacyLocal(localStorage,so);
      let ident={owner:so,generation:sg,epoch:se,revision:1,cursor:0},rs=empty,interruption=false;
      const tr={discover:async()=>({...ident}),snapshot:async()=>{throw Error('bounded snapshot used')},streamSnapshot:async(o,{after,onPage})=>{
       for(let i=Number(after||0);i<rs.length;i++){
        await onPage({after:i?String(i).padStart(64,'0'):'',next:String(i+1).padStart(64,'0'),records:[rs[i]],complete:i+1===rs.length});
        if(interruption){interruption=false;throw new TypeError('reset interrupted');}
       }
      }};
      let v=await gp.prepareAccountGameplay(repo,tr,{owner:so,readSource:source});
      v=await repo.commitSave(v,{[k]:{xp:80}},{mutationId:'old-epoch-unsynced'});
      ident={...ident,epoch:'stream-reset-new',revision:3,cursor:1};rs=model.legacyToRecords({[k]:{xp:5}},null,{}).records;interruption=true;
      await reject(gp.prepareAccountGameplay(repo,tr,{owner:so,readSource:source}),'TypeError');
      const stage=await repo.currentAccount(so);
      assert(stage.state==='reset-staging'&&stage.resetStage.count===1,'reset stage persisted');
      await reject(repo.hydrate(so,sg,se),'import-not-verified');
      await reject(repo.commitSave(v,{[k]:{xp:81}}),'import-not-verified');
      await reject(gp.prepareAccountGameplay(repo,{...tr,discover:async()=>{throw new TypeError('offline')}},{owner:so,readSource:source}),'TypeError');
      const count=q=>new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
      const oldRows=await repo.run(['records','outbox'],'readonly',async tx=>[await count(tx.objectStore('records').index('account').count([so,sg])),await count(tx.objectStore('outbox').index('sequence').count(IDBKeyRange.bound([so,sg,0],[so,sg,Number.MAX_SAFE_INTEGER])))]);
      assert(oldRows[0]===v.records.length&&oldRows[1]===1,'old learning retained until publication');
      ident={...ident,revision:4,cursor:2};rs=model.legacyToRecords({[k]:{xp:6}},null,{}).records;
      const refreshed=await gp.prepareAccountGameplay(repo,tr,{owner:so,readSource:source});
      assert(refreshed.epoch===ident.epoch&&refreshed.save[k].xp===6,'new epoch exact');
      assert((await repo.readOutbox(so,sg,refreshed.epoch)).entries.length===0,'old outbox cannot cross epoch');
      assert(await repo.run(['records'],'readonly',tx=>count(tx.objectStore('records').index('account').count([so,stage.resetStage.storageGeneration])))===0,'obsolete stage cleaned');
      assert(!(await repo.currentAccount(so)).resetGarbage,'published shadow cleaned');
      const realRun=repo.run.bind(repo),realCleanup=repo.cleanupResetGarbage.bind(repo);
      let failedCleanup=false;
      repo.cleanupResetGarbage=async(...args)=>{
       if(!failedCleanup){failedCleanup=true;repo.run=async(names,mode,fn)=>{if(mode==='readwrite'&&names.length===2&&names.includes('records'))throw new DOMException('synthetic quota','QuotaExceededError');return realRun(names,mode,fn);};try{return await realCleanup(...args)}finally{repo.run=realRun;}}
       return realCleanup(...args);
      };
      ident={...ident,epoch:'stream-reset-third',revision:5,cursor:3};rs=model.legacyToRecords({[k]:{xp:7}},null,{}).records;
      const third=await gp.prepareAccountGameplay(repo,tr,{owner:so,readSource:source});
      assert(third.save[k].xp===7&&third.epoch===ident.epoch,'cleanup failure does not undo verified epoch');
      const garbage=(await repo.currentAccount(so)).resetGarbage;
      assert(garbage&&garbage!==sg,'cleanup pointer durable');
      assert((await repo.hydrate(so,sg,third.epoch)).save[k].xp===7,'new epoch playable');
      assert(!(await repo.exportRecovery(so,sg,third.epoch)).payload.account.resetGarbage,'cleanup pointer not exported');
      repo.cleanupResetGarbage=realCleanup;
      assert(await repo.cleanupResetGarbage(so),'resume cleanup');
      assert(!(await repo.currentAccount(so)).resetGarbage,'cleanup marker cleared');
      assert(await repo.run(['records'],'readonly',tx=>count(tx.objectStore('records').index('account').count([so,garbage])))===0,'shadow only deleted');
      assert((await repo.hydrate(so,sg,third.epoch)).save[k].xp===7,'active scope retained');
     }
     // Existing claimed guest is not imported again, even with confirmation.
     assert((await resetLife.claimGuestAtBoot(repo,intentTransport,resumed,{readGuest:()=>{throw Error('claimed guest reread')},confirmClaim:()=>true})).epoch==='e-next','claimed guest fenced');
     // A claimed guest generation remains exportable but cannot be replayed
     // into a fresh guest or a second account.
     const retiredGuest=await repo.currentAccount('guest');
     assert(retiredGuest.state==='claimed','claimed guest before rotation');
     const retiredArchive=await repo.exportRecovery('guest',retiredGuest.generation,retiredGuest.epoch);
     const freshGuest=await repo.rotateGuest(retiredGuest,{reason:'claimed',safeToRefresh:true,generation:'guest-fresh',epoch:'guest-fresh-epoch'});
     assert(!Object.keys(freshGuest.save).length,'fresh guest no duplicate learning');
     const archivedGuest=await repo.exportRecovery('guest',retiredGuest.generation,retiredGuest.epoch);
     assert(JSON.stringify(archivedGuest)===JSON.stringify(retiredArchive),'retired guest exact recoverable');
     await reject(repo.commitSave(guest,{[k]:{xp:99}}),'generation-changed');
     await reject(repo.rotateGuest(freshGuest,{reason:'reset',safeToRefresh:true}),'invalid-guest-rotation');
     const newGuest=await repo.commitSave(freshGuest,{[k]:{xp:3}},{mutationId:'guest-new-learning'});
     const clearedGuest=await repo.rotateGuest(newGuest,{reason:'reset',confirmed:true,safeToRefresh:true,generation:'guest-reset',epoch:'guest-reset-epoch'});
     assert(!Object.keys(clearedGuest.save).length,'explicit guest reset');
     await reject(repo.commitSave(newGuest,{[k]:{xp:100}}),'generation-changed');
     await reject(repo.exportRecovery('guest',newGuest.generation,newGuest.epoch),'generation-changed');
     assert((await repo.exportRecovery('guest',retiredGuest.generation,retiredGuest.epoch)).digest===retiredArchive.digest,'claimed recovery not destroyed by guest reset');
     // A definite reset CAS conflict is not a license to reset a newer revision.
     const conflictOwner='reset-conflict-owner',conflictGen='reset-conflict-gen',conflictEpoch='reset-conflict-epoch';
     let conflictRemote={owner:conflictOwner,generation:conflictGen,epoch:conflictEpoch,revision:1,cursor:0,records:empty},conflictCalls=0;
     const conflictTransport={discover:async()=>({...conflictRemote}),snapshot:async()=>structuredClone(conflictRemote),reset:async()=>{conflictCalls++;throw Object.assign(Error('revision-conflict'),{code:'revision-conflict'});}};
     const conflictSource=()=>m.captureLegacyLocal(localStorage,conflictOwner);
     let cv=await gp.prepareAccountGameplay(repo,conflictTransport,{owner:conflictOwner,readSource:conflictSource});
     cv=await repo.commitSave(cv,{[k]:{xp:17}},{mutationId:'keep-progress'});
     const ci=await repo.beginAccountReset(cv,{confirmed:true,remote:conflictRemote,resetId:'conflict-reset'});
     await reject(repo.cancelRejectedReset(cv,ci,{...conflictRemote,revision:2},{code:'timeout',intent:ci}),'reset-rejection-proof-required');
     conflictRemote={...conflictRemote,revision:2,cursor:1};
     await reject(resetLife.finishAccountReset(repo,conflictTransport,cv,ci),'reset-conflict-cancelled');
     assert(conflictCalls===1&&!(await repo.currentAccount(conflictOwner)).pendingReset,'no automatic reset retry at new revision');
     assert((await repo.hydrate(conflictOwner,conflictGen,conflictEpoch)).save[k].xp===17,'local progress kept');
     assert((await repo.readOutbox(conflictOwner,conflictGen,conflictEpoch)).entries.length===1,'local outbox kept');
     repo.close();
    }""")
    ctx.close()
    browser.close()
    print(engine.name+' V2 sync client PASS: durable retry, digest largeReceipt, delayed ack, revision conflict, pending checkpoint guard, verified delta and stale view')
with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:
        check(engine)
