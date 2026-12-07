"""Real Chromium/WebKit IndexedDB regression, isolated synthetic accounts; no live server."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]/'public'
allowed={'storage-local-v2.mjs','storage-model-v2.mjs','storage-identity-hsk1.mjs','storage-legacy-registry.mjs','storage-legacy-catalog.mjs','storage-rebase-v2.mjs','storage-reconcile-v2.mjs','storage-recovery-v2.mjs'}
def serve(route):
    path=route.request.url.split('/')[-1]
    if path in allowed:
        route.fulfill(status=200,content_type='text/javascript',body=(root/path).read_text())
    else:
        route.fulfill(status=200,content_type='text/html',body='<!doctype html><title>Storage QA</title>')
def check(engine):
    browser=engine.launch()
    context=browser.new_context()
    context.route('http://localhost:9471/**',serve)
    page=context.new_page()
    page.goto('http://localhost:9471/')
    page.evaluate("""async()=>{
      const m=await import('/storage-local-v2.mjs');window.m=m;
      const assert=(x,msg)=>{if(!x)throw Error(msg)};
      window.assert=assert;
      window.reject=async(p,code)=>{try{await p}catch(e){if(!code||e.code===code||e.name===code)return;throw e}throw Error('expected rejection '+code)};
      const k='hanzi-garden-v1',nav='hanzi-match-navigation-v1',prefix='hanzi-user:a:';
      window.keys={k,nav,prefix};
      const save={[k]:{'水':{h:'水',tier:3,nextReviewAt:123,memorySrs:{face:{events:[[1,'same',3],[1,'same',3]]}}},'水-12':{h:'水',tier:1},'unknown':{h:'未知',future:{emoji:'中文😀'}}},[nav]:{sessions:{s:{pendingGrade:{card:'水',rating:null},boards:{'1:0':{tiles:['水','水'],future:{x:1}}}}}},'hanzi-match-hsk-v1':{done:{1:true}},'hanzi-garden-progress-v2':{xp:15}};
      // Native asynchronous duplicate add must abort the entire batch,
      // including its account cursor, even without per-record callbacks.
      {
       const owner='duplicate-stream',generation='g-dup',epoch='e-dup';
       const id={owner,generation,epoch,revision:1,cursor:0};
       const root={path:[],kind:'save-root',keys:[],children:[],fields:[]};
       const sr=await m.openProgressV2({name:'stream-duplicate-test'});
       const source=()=>m.captureLegacyLocal(localStorage,owner);
       const duplicate={discover:async()=>id,streamSnapshot:async(o,{onPage})=>onPage({after:'',next:'b',records:[root,root],complete:true})};
       await reject(sr.bootstrapStream(id,duplicate,{readSource:source}),'ConstraintError');
       const staged=await sr.currentAccount(owner);
       assert(staged.state==='staging'&&staged.stream.count===0&&!staged.stream.complete,'duplicate batch cursor rolled back');
       const valid={discover:async()=>id,streamSnapshot:async(o,{onPage})=>onPage({after:'',next:'a',records:[root],complete:true})};
       const v=await sr.bootstrapStream(id,valid,{readSource:source});
       assert(!Object.keys(v.save).length&&v.records.length===1,'duplicate batch rows rolled back');
       sr.close();
      }
      // Obsolete incomplete snapshot restart: discard only staging rows,
      // keep verified sibling account and refuse changed legacy sources.
      {
       const sr=await m.openProgressV2({name:'stream-restart-test'});
       const owner='stage-owner',epoch='stage-epoch',generation='stage-gen';
       const root={path:[],kind:'save-root',keys:[],children:[],fields:[]};
       const previous={owner,generation,epoch,revision:1,cursor:0};
       let current=previous;
       const readSource=()=>m.captureLegacyLocal(localStorage,owner);
       const tr={discover:async()=>current,streamSnapshot:async(o,{after,onPage})=>{
        assert(!after,'obsolete stage cursor reused');
        await onPage({after:'',next:'1'.repeat(64),records:[root],complete:current.revision===2});
        if(current.revision===1)throw new TypeError('lost connection');
       }};
       await reject(sr.bootstrapStream(previous,tr,{readSource}),'TypeError');
       assert((await sr.currentAccount(owner)).stream.count===1,'old stream staged');
       current={...previous,revision:2,cursor:1};
       localStorage.setItem('hanzi-user:'+owner+':hanzi-garden-progress-v2','{"xp":5}');
       await reject(sr.bootstrapStream(current,tr,{readSource}),'legacy-reconciliation-required');
       assert((await sr.currentAccount(owner)).stream.count===1,'stage preserved with new local source');
       localStorage.removeItem('hanzi-user:'+owner+':hanzi-garden-progress-v2');
       const restored=await sr.bootstrapStream(current,tr,{readSource});
       assert(!Object.keys(restored.save).length,'fresh snapshot restored');
       await reject(sr.bootstrapStream({...current,revision:3},tr,{readSource}),'snapshot-stage-changed');
       assert((await sr.currentAccount(owner)).state==='imported','verified account retained');
       sr.close();
      }
      window.original=save;
      for(const [key,value] of Object.entries(save))localStorage.setItem(prefix+key,JSON.stringify(value));
      localStorage.setItem(prefix+'reset-epoch','epoch-a');
      localStorage.setItem('hanzi-active-player','b');
      localStorage.setItem('hanzi-user:b:'+k,JSON.stringify({secret:true}));
      // Existing metadata IDB must be read without deleting baseline/pending.
      await new Promise((resolve,reject)=>{const r=indexedDB.open('hanzi-sync-metadata',1);r.onupgradeneeded=()=>r.result.createObjectStore('metadata');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,t=db.transaction('metadata','readwrite');t.objectStore('metadata').put({old:true},prefix+'baseline');t.objectStore('metadata').put({id:'pending-legacy',local:save},prefix+'pending');t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>reject(t.error)}});
      window.capture=()=>m.captureLegacyWithMetadata(localStorage,'a');
      const source=await capture();assert(source.sync.pending.id==='pending-legacy','metadata capture');
      assert(!source.save[k].secret,'account separation');
      window.repo=await m.openProgressV2();
      const view=await repo.importLegacy({capture:source,generation:'g-a',readSource:capture});
      assert(JSON.stringify(view.save)===JSON.stringify(source.save),'lossless import');
      assert((await repo.importBackup('a','g-a')).capture.sync.pending.id==='pending-legacy','backup');
      assert((await repo.importLegacy({capture:source,generation:'g-a',readSource:capture})).localRevision===0,'idempotent import');
      assert(localStorage.getItem(prefix+k)===JSON.stringify(save[k]),'source retained');
      await reject(repo.hydrate('b','g-a','epoch-a'),'generation-changed');
      await reject(repo.hydrate('a','g-a','wrong'),'generation-changed');
      const next=structuredClone(view.save);next[k]['水'].tier=4;next[nav].sessions.s.pendingGrade.rating=3;
      window.next=next;
      window.view=await repo.commitSave(view,next,{mutationId:'m1'});
      assert(window.view.localRevision===1,'revision');
      const out=await repo.readOutbox('a','g-a','epoch-a');
      assert(out.entries.length===1&&out.entries[0].puts.length===2,'incremental changed records');
      assert((await repo.hydrate('a','g-a','epoch-a')).save[nav].sessions.s.pendingGrade.rating===3,'checkpoint persisted');
      await reject(repo.commitSave(view,save,{mutationId:'stale'}),'stale-view');
      const failed=structuredClone(next);failed[k]['水'].tier=9;
      await reject(repo.commitSave(window.view,failed,{mutationId:'m1'}),'ConstraintError');
      assert((await repo.hydrate('a','g-a','epoch-a')).save[k]['水'].tier===4,'failed transaction rolled back');
      assert((await repo.readOutbox('a','g-a','epoch-a')).entries.length===1,'failed outbox rolled back');
      // Simulate quota error from a record write; no successful acknowledgement.
      const originalPut=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(...args){if(this.name==='records')throw new DOMException('quota','QuotaExceededError');return originalPut.apply(this,args)};
      try{await reject(repo.commitSave(window.view,failed,{mutationId:'quota'}),'QuotaExceededError');}
      finally{IDBObjectStore.prototype.put=originalPut;}
      assert((await repo.hydrate('a','g-a','epoch-a')).save[k]['水'].tier===4,'quota rollback');
      assert(m.progressStorageError(new DOMException('quota','QuotaExceededError')).includes('chưa được lưu'),'honest error');
      const b=await m.captureLegacyWithMetadata(localStorage,'b');
      await repo.importLegacy({capture:b,generation:'g-b',readSource:()=>m.captureLegacyWithMetadata(localStorage,'b')});
      assert((await repo.hydrate('b','g-b','')).save[k].secret===true,'second account');
      assert((await repo.readOutbox('b','g-b','')).entries.length===0,'second outbox isolated');
      localStorage.setItem('hanzi-user:guest:'+k,'{}');localStorage.setItem(k,'{"different":true}');
      try{m.captureLegacyLocal(localStorage,'guest');throw Error('expected conflict');}catch(e){assert(e.code==='legacy-source-conflict','guest conflict');}
      localStorage.removeItem(k);localStorage.removeItem('hanzi-user:guest:'+k);
      // Source changed during import: keep original/staged copy, do not return success.
      localStorage.setItem('hanzi-user:c:'+k,'{}');
      const c=m.captureLegacyLocal(localStorage,'c');let reads=0;
      await reject(repo.importLegacy({capture:c,generation:'g-c',readSource:()=>{if(++reads===2)localStorage.setItem('hanzi-user:c:'+k,'{"late":true}');return m.captureLegacyLocal(localStorage,'c')}}),'legacy-source-changed');
      assert(localStorage.getItem('hanzi-user:c:'+k)==='{"late":true}','changed source retained');
      await reject(repo.hydrate('c','g-c',''),'import-not-verified');
      await reject(repo.importLegacy({capture:m.captureLegacyLocal(localStorage,'c'),generation:'g-c',readSource:()=>m.captureLegacyLocal(localStorage,'c')}),'legacy-source-changed');
      repo.close();
    }""")
    # New page, same browser storage, module from local fixture; no cloud fetch.
    page.close()
    page=context.new_page()
    page.goto('http://localhost:9471/')
    page.evaluate("async()=>{window.m=await import('/storage-local-v2.mjs')}")
    context.set_offline(True)
    page.evaluate("""async()=>{
      const a=await m.openProgressV2(),b=await m.openProgressV2();
      const v=await a.hydrate('a','g-a','epoch-a'),stale=await b.hydrate('a','g-a','epoch-a');
      if(v.save['hanzi-match-navigation-v1'].sessions.s.pendingGrade.rating!==3)throw Error('offline checkpoint');
      const changed=structuredClone(v.save);changed['hanzi-garden-progress-v2'].xp=16;
      const v2=await a.commitSave(v,changed,{mutationId:'m2'});
      if(v2.localRevision!==2)throw Error('offline write');
      try{await b.commitSave(stale,changed,{mutationId:'other-tab'});throw Error('expected stale');}catch(e){if(e.code!=='stale-view')throw e}
      const one=await a.readOutbox('a','g-a','epoch-a',{limit:1});
      const two=await a.readOutbox('a','g-a','epoch-a',{after:one.next,limit:1});
      if(one.entries[0].mutationId!=='m1'||two.entries[0].mutationId!=='m2'||two.next!==null)throw Error('durable outbox cursor');
      a.close();b.close();
      const raw=await new Promise((resolve,reject)=>{const r=indexedDB.open('blocked-test',1);r.onupgradeneeded=()=>r.result.createObjectStore('old');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
      let notified=false;
      try{await m.openProgressV2({name:'blocked-test',version:2,onBlocked:()=>notified=true});throw Error('expected blocked');}catch(e){if(e.code!=='upgrade-blocked'||!notified)throw e}
      raw.close();
      const old=await m.openProgressV2({name:'version-test',onVersionChange:()=>window.closedByUpgrade=true});
      const newer=await m.openProgressV2({name:'version-test',version:2});
      if(!old.closed||!window.closedByUpgrade)throw Error('version-change close');
      newer.close();
      const p=await m.requestStoragePersistence({persisted:async()=>false,persist:async()=>false,estimate:async()=>({usage:123,quota:456})});
      if(p.persisted!==false||p.estimate.usage!==123)throw Error('persistence denial');
    }""")
    context.close()
    browser.close()
    print(engine.name+' IndexedDB V2 PASS: migration, checkpoint, durable outbox, rollback, quota, account/epoch isolation, stale tab, blocked upgrade, offline reopen')

with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:
        check(engine)
