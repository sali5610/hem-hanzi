"""Browser protocol regression using real IndexedDB and a deterministic mock transport.
The server's real D1 transaction is tested separately by storage-sync-v2.cjs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
allowed={'storage-local-v2.mjs','storage-model-v2.mjs','storage-identity-hsk1.mjs','storage-legacy-registry.mjs','storage-legacy-catalog.mjs','storage-sync-v2.mjs'}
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
     const reject=async(p,code)=>{try{await p}catch(e){if(e.code===code)return;throw e}throw Error('expected '+code)};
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
     repo.close();
    }""")
    ctx.close()
    browser.close()
    print(engine.name+' V2 sync client PASS: durable retry, digest receipt, delayed ack, revision conflict, pending checkpoint guard, verified delta and stale view')
with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:
        check(engine)
