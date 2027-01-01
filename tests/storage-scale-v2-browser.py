"""Native IndexedDB benchmark: 10,000 synthetic cards, 30k skill histories."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
root=Path(__file__).resolve().parents[1]
def serve(route):
    name=route.request.url.split('/')[-1]
    path=(root/'tests'/name) if name=='storage-scale-fixture.mjs' else (root/'public'/name)
    if name.endswith('.mjs') and path.is_file():
        route.fulfill(status=200,content_type='text/javascript',body=path.read_text())
    else:
        route.fulfill(status=200,content_type='text/html',body='<!doctype html><title>Scale QA</title>')
def check(engine):
    curriculum='--curriculum' in sys.argv or '--curriculum-lifecycle' in sys.argv
    if '--curriculum-lifecycle' not in sys.argv and '--lifecycle-only' not in sys.argv:
        check_recovery(engine,curriculum=curriculum)
    check_lifecycle(engine,curriculum=curriculum)
def check_recovery(engine,curriculum=False):
    browser=engine.launch()
    ctx=browser.new_context()
    ctx.route('http://localhost:9475/**',serve)
    page=ctx.new_page()
    page.goto('http://localhost:9475/')
    report=page.evaluate("""async curriculum=>{
      const {makeScaleFixture,curriculumScaleCount}=await import('/storage-scale-fixture.mjs');
      const {LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS}=await import('/storage-legacy-catalog.mjs');
      const {legacyIdentityRegistry}=await import('/storage-legacy-registry.mjs');
      const cardCount=curriculum?curriculumScaleCount(LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,legacyIdentityRegistry()):10000;
      const {openProgressV2,captureLegacyLocal}=await import('/storage-local-v2.mjs');
      const save=makeScaleFixture({count:cardCount,matureCards:100,matureReviews:24}),owner='scale-idb',generation='g-scale',epoch='e-scale';
      // Synthetic snapshot, not a legacy localStorage import (legacy quota
      // cannot be assumed to fit this workload).
      const {legacyToRecords}=await import('/storage-model-v2.mjs');
      const records=legacyToRecords(save,legacyIdentityRegistry(),{}).records;
      const repo=await openProgressV2({name:'scale-test'}),source=()=>captureLegacyLocal(localStorage,owner),t=performance.now();
      const identity={owner,generation,epoch,revision:1,cursor:0};
      const sorted=records.map((record,i)=>({record,id:String(i+1).padStart(64,'0')}));
      let stopped=false;
      const transport={discover:async()=>identity,streamSnapshot:async(o,{after,onPage})=>{
       let i=Number(after||0);
       for(;i<sorted.length;){
        const batch=sorted.slice(i,i+200),next=batch.at(-1).id;
        await onPage({after:i?sorted[i-1].id:'',next,records:batch.map(x=>x.record),complete:i+batch.length===sorted.length});
        i+=batch.length;
        if(!stopped&&i>=400){stopped=true;throw new TypeError('test interruption');}
       }
      }};
      try{await repo.bootstrapStream(identity,transport,{readSource:source});throw Error('expected interruption');}catch(e){if(!(e instanceof TypeError))throw e;}
      const staged=await repo.currentAccount(owner);
      if(staged.state!=='staging'||staged.stream.count!==400)throw Error('stage cursor not durable');
      try{await repo.hydrate(owner,generation,epoch);throw Error('stage exposed');}catch(e){if(e.code!=='import-not-verified')throw e;}
      repo.close();
      const resumed=await openProgressV2({name:'scale-test'});
      let stageTransactions=0,stageWriteMs=0,finalReadMs=0;
      const run=resumed.run.bind(resumed);
      resumed.run=async(names,mode,fn)=>{
       const start=performance.now();
       try{return await run(names,mode,fn)}finally{
        if(mode==='readwrite'&&names.includes('records')){
         const a=await resumed.currentAccount(owner);
         if(a.state==='staging'){stageTransactions++;stageWriteMs+=performance.now()-start;}
         else finalReadMs+=performance.now()-start;
        }
       }
      };
      let view=await resumed.bootstrapStream(identity,transport,{readSource:source});
      const bootstrapMs=Math.round(performance.now()-t);
      resumed.run=run;
      if(JSON.stringify(view.save)!==JSON.stringify(save))throw Error('scale boot lost data');
      const next=structuredClone(view.save);
      next['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched=2;
      const commitStart=performance.now();
      view=await resumed.commitSave(view,next,{mutationId:'scale-checkpoint'});
      const commitMs=Math.round(performance.now()-commitStart);
      const out=await resumed.readOutbox(owner,generation,epoch);
      if(out.entries.length!==1||out.entries[0].puts.length!==1)throw Error('not incremental');
      const bytes=new TextEncoder().encode(JSON.stringify(out.entries[0])).length;
      resumed.close();return {cards:Object.keys(view.save['hanzi-garden-v1']).length,records:records.length,bootstrapMs,stageTransactions,stageWriteMs:Math.round(stageWriteMs),finalReadMs:Math.round(finalReadMs),commitMs,outboxBytes:bytes};
    }""",curriculum)
    page.reload()
    # Load module code before switching offline. WebKit rejects a new
    # module network request offline even when the route is intercepted.
    page.evaluate("async()=>{window.scaleStorage=await import('/storage-local-v2.mjs')}")
    ctx.set_offline(True)
    restored=page.evaluate("""async()=>{
      const {openProgressV2}=window.scaleStorage;
      const t=performance.now(),repo=await openProgressV2({name:'scale-test'});
      const view=await repo.hydrate('scale-idb','g-scale','e-scale');
      if(view.save['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched!==2)throw Error('checkpoint lost');
      if((await repo.readOutbox('scale-idb','g-scale','e-scale')).entries.length!==1)throw Error('outbox lost');
      const result={reopenMs:Math.round(performance.now()-t),records:view.records.length};repo.close();return result;
    }""")
    assert report['records']==restored['records']==14*report['cards']+7207
    assert report['cards']>=1000 if curriculum else report['cards']==10000
    print(('CURRICULUM IDB ' if curriculum else 'SCALE IDB ')+engine.name+' '+json.dumps({**report,**restored}),flush=True)
    ctx.set_offline(False)
    recovery=page.evaluate("""async curriculum=>{
      const {openProgressV2}=window.scaleStorage;
      const owner='scale-idb',generation='g-scale',epoch='e-scale';
      const repo=await openProgressV2({name:'scale-test'});
      const wire=await repo.prepareSyncMutation(owner,generation,epoch);
      const t=performance.now(),archive=await repo.exportRecovery(owner,generation,epoch);
      const exportMs=Math.round(performance.now()-t);
      const {reconstructSyncBase}=await import('/storage-rebase-v2.mjs');
      const baseline=reconstructSyncBase({records:archive.payload.records,metadata:archive.payload.account.metadata},archive.payload.outbox);
      const identity={owner,generation,epoch,...archive.payload.account.sync};
      const transport={discover:async()=>identity,snapshot:async()=>{throw Error('bounded snapshot called')},streamSnapshot:async(o,{onPage})=>{
       for(let i=0;i<baseline.length;i+=200){
        const end=Math.min(i+200,baseline.length);
        await onPage({after:i?String(i).padStart(64,'0'):'',next:String(end).padStart(64,'0'),records:baseline.slice(i,end),complete:end===baseline.length});
       }
      }};
      if(!curriculum&&baseline.length<=100000)throw Error('stress fixture did not exceed bounded snapshot');
      // Exercise the new cloud archive protocol at full scale without a
      // second in-memory array of all frames. Use a native Cache Storage
      // sink on the test origin; never persist real account data in a cache.
      const {exportCloudRecoveryStream,verifyCloudRecoveryStream}=await import('/storage-recovery-v2.mjs');
      const cache=await caches.open('synthetic-scale-cloud-archive');
      let frameCount=0;const cloudStart=performance.now();
      const cloud=await exportCloudRecoveryStream(transport,owner,{write:async frame=>{
       await cache.put('/qa-frame/'+frameCount++,new Response(JSON.stringify(frame)));
      }});
      async function* frames(){
       for(let i=0;i<frameCount;i++){
        const response=await cache.match('/qa-frame/'+i);
        if(!response)throw Error('missing frame');yield await response.json();
       }
      }
      let verifiedCount=0;
      const check=await verifyCloudRecoveryStream(frames(),owner,{onPage:async p=>{
       for(const r of p.records){if(JSON.stringify(r)!==JSON.stringify(baseline[verifiedCount++]))throw Error('stream archive changed record');}
      }});
      if(verifiedCount!==baseline.length||check.digest!==cloud.digest)throw Error('stream archive incomplete');
      const cloudStreamMs=Math.round(performance.now()-cloudStart);
      await caches.delete('synthetic-scale-cloud-archive');
      let target=await openProgressV2({name:'scale-recovery'});
      const original=target.run.bind(target);let interrupted=false;
      target.run=async(names,mode,fn)=>{
       const result=await original(names,mode,fn);
       if(!interrupted&&mode==='readwrite'&&names.length===2&&names.includes('records')){
        interrupted=true;throw new TypeError('recovery interrupted after durable batch');
       }
       return result;
      };
      const start=performance.now();
      try{await target.restoreRecovery(archive,{owner,transport,confirmed:true});throw Error('expected interruption')}catch(e){if(!(e instanceof TypeError))throw e;}
      const staged=await target.currentAccount(owner);
      if(staged.state!=='staging'||staged.recoveryStage.count<=0||staged.recoveryStage.count>=baseline.length)throw Error('recovery checkpoint not durable');
      try{await target.hydrate(owner,generation,epoch);throw Error('incomplete recovery exposed')}catch(e){if(e.code!=='import-not-verified')throw e;}
      target.close();target=await openProgressV2({name:'scale-recovery'});
      const result=await target.restoreRecovery(archive,{owner,transport,confirmed:true});
      const restoreMs=Math.round(performance.now()-start);
      if(result.records.length!==baseline.length||result.save['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched!==2)throw Error('recovery lost checkpoint');
      const retry=await target.prepareSyncMutation(owner,generation,epoch);
      if(JSON.stringify(retry)!==JSON.stringify(wire))throw Error('recovery lost frozen wire');
      target.close();target=await openProgressV2({name:'scale-recovery'});
      const v=await target.hydrate(owner,generation,epoch);
      const source=await repo.hydrate(owner,generation,epoch);
      if(JSON.stringify(v.save)!==JSON.stringify(source.save))throw Error('restored save differs');
      const {recordDelta}=await import('/storage-rebase-v2.mjs');
      const delta=recordDelta(source.records,v.records);
      if(delta.puts.length||delta.deletes.length)throw Error('restored records differ');
      target.close();repo.close();
      return {records:baseline.length,exportMs,restoreMs,cloudStreamMs,cloudFrames:frameCount,checkpoint:staged.recoveryStage.count,exactWire:true};
    }""",curriculum)
    assert recovery['records']==report['records'] and recovery['exactWire']
    print(('CURRICULUM RECOVERY ' if curriculum else 'SCALE RECOVERY ')+engine.name+' '+json.dumps(recovery),flush=True)
    ctx.close();browser.close()
def check_lifecycle(engine,curriculum=False):
    # Explicit curriculum-sized safety check, or unchanged 10k stress.
    # Both modes use the same native IndexedDB, reset and exact assertions.
    browser=engine.launch()
    ctx=browser.new_context()
    ctx.route('http://localhost:9475/**',serve)
    page=ctx.new_page()
    page.goto('http://localhost:9475/')
    page.on('console',lambda msg: print(engine.name+' '+msg.text,flush=True) if msg.text.startswith('SCALE STAGE') else None)
    lifecycle=page.evaluate("""async curriculum=>{
      const mark=async phase=>{
       let estimate=null;try{estimate=await navigator.storage.estimate()}catch{}
       console.log('SCALE STAGE '+JSON.stringify({phase,usage:estimate?.usage??null,quota:estimate?.quota??null}));
      };
      await mark('clean-profile');
      const {openProgressV2}=await import('/storage-local-v2.mjs');
      const {makeScaleFixture,curriculumScaleCount}=await import('/storage-scale-fixture.mjs');
      const {legacyToRecords}=await import('/storage-model-v2.mjs');
      const {legacyIdentityRegistry}=await import('/storage-legacy-registry.mjs');
      const {recordDelta}=await import('/storage-rebase-v2.mjs');
      const gp=await import('/storage-gameplay-v2.mjs');
      const owner='scale-reconcile',generation='g-scale-reconcile',epoch='e-scale-reconcile',k='hanzi-garden-progress-v2';
      const {LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS}=await import('/storage-legacy-catalog.mjs');
      // At least the frozen HSK1 catalogue plus radicals, rounded up with
      // headroom. Keep 100 mature cards, and all interruption assertions.
      const cardCount=curriculum?curriculumScaleCount(LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,legacyIdentityRegistry()):10000;
      const save=makeScaleFixture({count:cardCount,matureCards:100,matureReviews:24});
      const records=legacyToRecords(save,legacyIdentityRegistry(),{}).records;
      const device='11111111-1111-1111-1111-111111111111';
      let identity={owner,generation,epoch,revision:7,cursor:0};
      const proof={device,epoch,revision:7,mutation:'scale-legacy-receipt'};
      // The old device had only a small save; the cloud accumulated a
      // large independent collection. One pending local scalar delta.
      const capture={owner,epoch,save:{[k]:{xp:11}},sync:{pending:{id:proof.mutation,local:{[k]:{xp:10}}}}};
      const source=()=>structuredClone(capture);
      let remoteRecords=records,interrupt=true;
      const transport={discover:async()=>({...identity}),discoverLegacy:async()=>({...identity,legacyProof:proof}),snapshot:async()=>{throw Error('bounded snapshot used')},streamSnapshot:async(o,{after='',onPage})=>{
       for(let i=Number(after||0);i<remoteRecords.length;i+=200){
        const end=Math.min(i+200,remoteRecords.length);
        await onPage({after:i?String(i).padStart(64,'0'):'',next:String(end).padStart(64,'0'),records:remoteRecords.slice(i,end),complete:end===remoteRecords.length});
        if(interrupt&&end>=400){interrupt=false;throw new TypeError('scale lifecycle interruption');}
       }
      }};
      let repo=await openProgressV2({name:'scale-reconcile-test'});
      const options={owner,device,readSource:source};
      const start=performance.now();
      try{await gp.prepareAccountGameplay(repo,transport,options);throw Error('expected interruption');}catch(e){if(!(e instanceof TypeError))throw e;}
      let stage=await repo.currentAccount(owner);
      if(stage.state!=='staging'||stage.reconcileFetch.count!==400)throw Error('reconciliation checkpoint missing');
      try{await repo.hydrate(owner,generation,epoch);throw Error('reconciliation exposed');}catch(e){if(e.code!=='import-not-verified')throw e;}
      repo.close();repo=await openProgressV2({name:'scale-reconcile-test'});
      let view=await gp.prepareAccountGameplay(repo,transport,options);
      const reconcileMs=Math.round(performance.now()-start);
      await mark('reconciliation-published');
      const expected=structuredClone(save);expected[k].xp=11;
      const diff=recordDelta(legacyToRecords(expected,legacyIdentityRegistry(),{}).records,view.records);
      if(diff.puts.length||diff.deletes.length||view.records.length!==records.length)throw Error('reconciliation differs from expected: '+JSON.stringify({puts:diff.puts.slice(0,3).map(r=>r.path),deletes:diff.deletes.slice(0,3),expected:records.length,actual:view.records.length}));
      const queue=await repo.readOutbox(owner,generation,epoch);
      if(queue.entries.length!==1||queue.entries[0].puts.length!==1||queue.entries[0].deletes.length)throw Error('reconciliation uploaded more than local delta');
      const archive=await repo.importBackup(owner,generation);
      if(JSON.stringify(archive.capture)!==JSON.stringify(capture))throw Error('legacy source lost');
      console.log('SCALE STAGE '+JSON.stringify({phase:'reconciliation-verified',records:view.records.length,reconcileMs,puts:queue.entries[0].puts.length}));
      // A different epoch contains a full collection learned elsewhere.
      // Old pending writes must not resurrect into that epoch.
      identity={...identity,epoch:'e-scale-reset-next',revision:8,cursor:0};
      const resetExpected=structuredClone(save);resetExpected[k].xp=20;
      remoteRecords=legacyToRecords(resetExpected,legacyIdentityRegistry(),{}).records;
      interrupt=true;
      const resetStart=performance.now();
      await mark('reset-start');
      try{await gp.prepareAccountGameplay(repo,transport,options);throw Error('expected reset interruption');}catch(e){if(!(e instanceof TypeError))throw e;}
      stage=await repo.currentAccount(owner);
      if(stage.state!=='reset-staging'||stage.resetStage.count!==400||stage.resetStage.layout!=='pages-v1')throw Error('reset checkpoint missing');
      const shadowCheckpointRows=await repo.run(['records'],'readonly',tx=>new Promise((ok,bad)=>{const q=tx.objectStore('records').index('account').count([owner,stage.resetStage.storageGeneration]);q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)}));
      if(shadowCheckpointRows<=0||shadowCheckpointRows>=400)throw Error('reset shadow was not packed');
      console.log('SCALE STAGE '+JSON.stringify({phase:'packed-reset-checkpoint',logical:400,physical:shadowCheckpointRows}));
      try{await repo.hydrate(owner,generation,epoch);throw Error('old epoch exposed');}catch(e){if(e.code!=='import-not-verified')throw e;}
      repo.close();repo=await openProgressV2({name:'scale-reconcile-test'});
      await mark('reset-checkpoint');
      let publishMs=0,writeBatches=0,shadowPhysicalRows=0;const run=repo.run.bind(repo);
      repo.run=async(names,mode,fn)=>{
       const t=performance.now();
       if(mode==='readwrite'&&names.includes('imports')&&names.includes('outbox')){
        const a=await repo.currentAccount(owner);
        if(a?.state==='reset-staging')shadowPhysicalRows=await run(['records'],'readonly',tx=>new Promise((ok,bad)=>{const q=tx.objectStore('records').index('account').count([owner,a.resetStage.storageGeneration]);q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)}));
       }
       try{return await run(names,mode,fn);}finally{
        if(mode==='readwrite'&&names.includes('records')){
         const a=await repo.currentAccount(owner);
         if(names.includes('imports')&&names.includes('outbox'))publishMs+=performance.now()-t;
         if(++writeBatches%5===0||names.includes('imports'))console.log('SCALE STAGE '+JSON.stringify({phase:'reset-progress',state:a?.state,count:a?.resetStage?.count??null,complete:a?.resetStage?.complete??null,cleanup:!!a?.resetGarbage,writeBatches,ms:Math.round(performance.now()-t)}));
        }
       }
      };
      try{view=await gp.prepareAccountGameplay(repo,transport,options);}
      catch(e){
       await mark('reset-error-'+e.name);
       const current=await repo.currentAccount(owner);
       console.log('SCALE STAGE '+JSON.stringify({phase:'reset-error-state',state:current?.state,count:current?.resetStage?.count,complete:current?.resetStage?.complete}));
       // A quota failure is not a pass. Confirm that the unpublished
       // generation still fences gameplay and the old outbox/rows survived.
       if(e.name==='QuotaExceededError'){
        if(current?.state!=='reset-staging')throw Error('quota failure did not preserve reset fence');
        const n=await repo.run(['records','outbox'],'readonly',async tx=>{
         const count=q=>new Promise((ok,bad)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)});
         return [await count(tx.objectStore('records').index('account').count([owner,generation])),await count(tx.objectStore('outbox').index('sequence').count(IDBKeyRange.bound([owner,generation,0],[owner,generation,Number.MAX_SAFE_INTEGER])))];
        });
        if(n[0]!==records.length||n[1]!==1)throw Error('quota failure lost old records or outbox');
        console.log('SCALE STAGE quota failure preserved old records/outbox');
       }
       throw e;
      }
      await mark('reset-published');
      if((await repo.currentAccount(owner)).resetGarbage)throw Error('published reset cleanup incomplete');
      const resetMs=Math.round(performance.now()-resetStart);
      if(shadowPhysicalRows<=0||shadowPhysicalRows>=records.length)throw Error('reset shadow physical scale');
      const resetDiff=recordDelta(remoteRecords,view.records);
      if(view.epoch!==identity.epoch||resetDiff.puts.length||resetDiff.deletes.length||view.records.length!==records.length||view.save[k].xp!==20)throw Error('reset projection mismatch');
      if((await repo.readOutbox(owner,generation,identity.epoch)).entries.length)throw Error('old outbox resurrected');
      repo.close();repo=await openProgressV2({name:'scale-reconcile-test'});
      const reopened=await repo.hydrate(owner,generation,identity.epoch);
      if(reopened.save[k].xp!==20||reopened.records.length!==records.length)throw Error('reset not durable');
      repo.close();
      return {cards:cardCount,records:records.length,reconcileMs,resetMs,publishMs:Math.round(publishMs),checkpoint:400,shadowCheckpointRows,shadowPhysicalRows,exact:true};
    }""",curriculum)
    assert lifecycle['exact'] and lifecycle['records']==14*lifecycle['cards']+7207
    if not curriculum:assert lifecycle['cards']==10000 and lifecycle['records']==147207
    else:assert lifecycle['cards']>=1000
    print(('CURRICULUM LIFECYCLE ' if curriculum else 'SCALE LIFECYCLE ')+engine.name+' '+json.dumps(lifecycle),flush=True)
    ctx.close();browser.close()
with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:check(engine)
