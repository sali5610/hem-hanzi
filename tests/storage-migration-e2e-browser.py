"""Legacy API -> actual temporary D1 migration -> browser IDB -> V2 sync/recovery.
All identities and data are synthetic. No production operator or database."""
from pathlib import Path
from urllib.parse import urlparse
import subprocess, json, copy, os
from functools import lru_cache
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
# Real earlier V2-capable development source, not a modified current copy.
ROLLBACK_SHA='7ba7b44f5a7a9c8528b458022e84c22f556af4ef'
@lru_cache(maxsize=None)
def old_module(name):
    return subprocess.check_output(['git','show',ROLLBACK_SHA+':public/'+name],cwd=root.parent)
def check(engine,origin):
    owner='migration-'+engine.name
    device='11111111-1111-1111-1111-111111111111'
    key='hanzi-garden-progress-v2'
    browser=engine.launch()
    def profile():
        release={'old':False}
        ctx=browser.new_context(extra_http_headers={'x-test-owner':owner},service_workers='block')
        def serve(route):
            path=urlparse(route.request.url).path
            if path.startswith('/api/') or path.startswith('/qa/'):
                route.continue_();return
            file=root/path.lstrip('/')
            if file.is_file() and file.suffix=='.mjs' and file.resolve().is_relative_to(root):
                content=old_module(file.name) if release['old'] else file.read_bytes()
                route.fulfill(status=200,content_type='text/javascript',body=content);return
            route.fulfill(status=200,content_type='text/html',body='<!doctype html><title>Migration rehearsal</title>')
        ctx.route(origin+'/**',serve)
        return ctx,release
    ctx,_=profile()
    page=ctx.new_page()
    try:
        page.goto(origin+'/')
        api=ctx.request
        headers={'origin':origin,'content-type':'application/json','x-test-owner':owner}
        # Synthetic but actual storage shapes: retained legacy review events,
        # canonical observations, lesson coverage, a pending review grade and
        # an unfinished matching board with a stable token/selection.
        e1=[1700000000000,'legacy-review-1',3,'self-rating']
        e2=[1700086400000,'legacy-review-2',1,'self-rating']
        def event_key(e):return json.dumps(e,ensure_ascii=False,separators=(',',':'))
        book='hanzi-garden-v1';nav='hanzi-match-navigation-v1';lesson='hanzi-match-hsk-v1'
        sent={book:{'水':{'h':'水','kind':'character','seen':2,'tier':2,'nextReviewAt':1700172800000,'memorySrs':{'face':{'base':None,'events':[e1],'observations':{}}}},'part-儿':{'h':'儿','kind':'character','seen':1,'tier':1}},key:{'xp':2,'completed':{},'current':0,'sound':True},lesson:{'done':{'1':{'0':True}}},nav:{'version':1,'sessions':{'lesson-1':{'id':'lesson-1','context':{'type':'lesson','ids':[1]},'index':0,'page':0,'boards':{'0:0':{'tiles':[{'text':'水','done':False},{'text':'水','done':False}],'selected':[],'matched':0,'roundToken':'migration-board','pending':None}},'pendingGrade':None},'review-due':{'id':'review-due','context':{'type':'review'},'index':0,'page':0,'boards':{'0:0':{'tiles':[{'text':'儿','done':True}],'matched':1,'roundToken':'review-board','pending':'match'}},'pendingGrade':'part-儿'}},'coverage':{'1':{'水':True}},'lastSession':'lesson-1'}}
        baseline=copy.deepcopy(sent);baseline[key]['xp']=1
        local=copy.deepcopy(sent);local[key]['xp']=3
        local[book]['水']['memorySrs']['face']['observations'][event_key(e2)]=e2
        local[nav]['sessions']['lesson-1']['boards']['0:0']['selected']=[0]
        def legacy(revision,save,mutation):
            return api.post(origin+'/api/progress',headers=headers,data={'owner':owner,'device':device,'epoch':'','revision':revision,'mutation':mutation,'data':save})
        def operation(action):
            return api.post(origin+'/qa/migration',headers=headers,data={'action':action})
        assert legacy(0,baseline,'initial').status==200
        assert legacy(1,sent,'lost-legacy-receipt').status==200
        frozen=operation('legacy-digest').json()
        # Browser retains local learning plus pending receipt exactly as a
        # lost old-client acknowledgement would leave it.
        page.evaluate("""({owner,device,baseline,sent,local})=>{
          const p='hanzi-user:'+owner+':';
          localStorage.setItem('hanzi-active-player',owner);
          localStorage.setItem('hanzi-device',device);
          for(const [k,v] of Object.entries(local))localStorage.setItem(p+k,JSON.stringify(v));
          localStorage.setItem(p+'baseline',JSON.stringify(baseline));
          localStorage.setItem(p+'pending',JSON.stringify({id:'lost-legacy-receipt',local:sent}));
        }""",{'owner':owner,'device':device,'baseline':baseline,'sent':sent,'local':local})
        assert operation('begin').status==200
        assert operation('activate').status==409
        step=operation('step')
        assert step.status==200,step.text()
        # Simulate interrupted operator, resume without changing source.
        assert operation('begin').status==200
        for _ in range(100):
            step=operation('step')
            assert step.status==200,step.text()
            if step.json()['status']=='verified':break
        else:raise AssertionError('migration did not verify')
        assert operation('activate').status==200
        assert operation('legacy-digest').json()==frozen
        assert api.get(origin+'/api/progress',headers=headers).status==426
        assert legacy(2,baseline,'stale-client').status==426
        assert api.delete(origin+'/api/progress',headers=headers,data={'owner':owner}).status==426
        result=page.evaluate("""async ({owner,key,device,expected})=>{
          const m=await import('/storage-local-v2.mjs'),g=await import('/storage-gameplay-v2.mjs'),s=await import('/storage-sync-v2.mjs');
          const t=s.createSyncTransport(),readSource=()=>m.captureLegacyWithMetadata(localStorage,owner);
          const before=JSON.stringify(await readSource());
          const repo=await m.openProgressV2();
          const v=await g.prepareAccountGameplay(repo,t,{owner,device,readSource});
          const model=await import('/storage-model-v2.mjs'),reg=await import('/storage-legacy-registry.mjs');
          const rec=await import('/storage-rebase-v2.mjs');
          const diff=rec.recordDelta(model.legacyToRecords(expected,reg.legacyIdentityRegistry()).records,v.records);
          if(diff.puts.length||diff.deletes.length)throw Error('legacy records lost or changed');
          if(v.save[key].xp!==3)throw Error('legacy learning lost or double counted');
          const q=await repo.readOutbox(owner,v.generation,v.epoch);
          if(q.entries.length!==1)throw Error('expected exactly one reconciliation mutation');
          const wire=await repo.prepareSyncMutation(owner,v.generation,v.epoch);
          const archive=await repo.exportRecovery(owner,v.generation,v.epoch);
          if(JSON.stringify(archive.payload.backup.capture)!==before)throw Error('legacy backup changed');
          if(JSON.stringify(await readSource())!==before)throw Error('legacy source changed');
          // Commit real V2 request, deliberately leave receipt unacknowledged.
          const ack=await t.push(wire);
          repo.close();
          return {archive,wire,ack};
        }""",{'owner':owner,'key':key,'device':device,'expected':local})
        assert operation('legacy-digest').json()==frozen
        # Restore in another actual browser profile and replay exact receipt.
        restored,release=profile()
        try:
            p=restored.new_page();p.goto(origin+'/')
            rollback=p.evaluate("""async ({owner,key,archive,wire,ack})=>{
              const m=await import('/storage-local-v2.mjs'),s=await import('/storage-sync-v2.mjs'),r=await import('/storage-recovery-v2.mjs');
              const repo=await m.openProgressV2(),t=s.createSyncTransport();
              const current=await t.snapshot(owner);
              const cloud=await r.exportCloudRecovery(t,owner);
              if((await r.openRecovery(cloud,owner)).save[key].xp!==3)throw Error('cloud archive lost progress');
              const view=await repo.restoreRecovery(archive,{owner,current,confirmed:true});
              if(view.save[key].xp!==3||JSON.stringify(view.save)!==JSON.stringify(archive.payload.backup.capture.save))throw Error('restore mismatch');
              const retry=await repo.prepareSyncMutation(owner,view.generation,view.epoch);
              if(JSON.stringify(retry)!==JSON.stringify(wire))throw Error('frozen wire changed');
              const replay=await t.push(retry);
              if(replay.requestDigest!==ack.requestDigest||replay.revision!==ack.revision)throw Error('receipt was not replayed');
              await repo.acknowledgeSyncMutation(owner,retry,replay);
              const q=await repo.readOutbox(owner,view.generation,view.epoch);
              if(q.entries.length)throw Error('outbox not drained');
              if((await t.snapshot(owner)).revision!==ack.revision)throw Error('duplicate cloud mutation');
              if(r.rollbackCompatibility({storageV2:false}).compatible)throw Error('unsafe downgrade accepted');
              // A new durable write after migration. Commit it remotely but
              // keep the local frozen request unacknowledged before rollback.
              const hydrated=await repo.hydrate(owner,view.generation,view.epoch);
              const next=structuredClone(hydrated.save);next[key].xp=4;
              await repo.commitSave(hydrated,next,{mutationId:'new-before-rollback'});
              const pending=await repo.prepareSyncMutation(owner,view.generation,view.epoch);
              const committed=await t.push(pending);
              repo.close();return {pending,committed,next};
            }""",{'owner':owner,'key':key,**result})
            # Same browser profile, same native IDB; serve actual earlier
            # commit's V2 modules, then exercise its normal boot recovery.
            release['old']=True
            restored.set_extra_http_headers({'x-test-owner':owner,'x-qa-release':'rollback'})
            p.goto(origin+'/?release=rollback')
            old_headers={**headers,'x-qa-release':'rollback'}
            proof=restored.request.get(origin+'/api/progress/v2?discover=1',headers=old_headers)
            assert proof.status==200 and proof.headers.get('x-hh-qa-server')==ROLLBACK_SHA,proof.text()
            assert restored.request.get(origin+'/api/progress',headers=old_headers).status==426
            assert restored.request.post(origin+'/api/progress',headers=old_headers,data={'owner':owner,'device':device,'epoch':'','revision':2,'mutation':'old-server-stale','data':baseline}).status==426
            assert restored.request.delete(origin+'/api/progress',headers=old_headers,data={'owner':owner}).status==426
            after_rollback=p.evaluate("""async ({owner,device,key,pending,committed,next})=>{
              const m=await import('/storage-local-v2.mjs'),s=await import('/storage-sync-v2.mjs'),g=await import('/storage-gameplay-v2.mjs');
              const repo=await m.openProgressV2(),t=s.createSyncTransport();
              const frozen=await repo.prepareSyncMutation(owner,pending.generation,pending.epoch);
              if(JSON.stringify(frozen)!==JSON.stringify(pending))throw Error('rollback lost frozen request');
              const v=await g.prepareAccountGameplay(repo,t,{owner,device,readSource:()=>m.captureLegacyWithMetadata(localStorage,owner)});
              if(JSON.stringify(v.save)!==JSON.stringify(next))throw Error('rollback lost learning or board/history');
              if((await repo.readOutbox(owner,v.generation,v.epoch)).entries.length)throw Error('rollback failed receipt replay');
              if((await t.snapshot(owner)).revision!==committed.revision)throw Error('rollback duplicated mutation');
              // Make progress while running BOTH pinned client and server.
              // Lose the response again; latest release must replay it once.
              const changed=structuredClone(v.save);changed[key].xp=5;
              await repo.commitSave(v,changed,{mutationId:'old-release-learning'});
              const wire=await repo.prepareSyncMutation(owner,v.generation,v.epoch),ack=await t.push(wire);
              if(ack.revision!==committed.revision+1)throw Error('old server did not commit one revision');
              repo.close();return {next:changed,wire,ack};
            }""",{'owner':owner,'device':device,'key':key,**rollback})
            release['old']=False
            restored.set_extra_http_headers({'x-test-owner':owner})
            p.goto(origin+'/?release=forward')
            proof=restored.request.get(origin+'/api/progress/v2?discover=1',headers=headers)
            assert proof.status==200 and proof.headers.get('x-hh-qa-server')=='current',proof.text()
            p.evaluate("""async ({owner,device,next,wire,ack})=>{
              const m=await import('/storage-local-v2.mjs'),s=await import('/storage-sync-v2.mjs'),g=await import('/storage-gameplay-v2.mjs');
              const repo=await m.openProgressV2(),t=s.createSyncTransport();
              const v=await g.prepareAccountGameplay(repo,t,{owner,device,readSource:()=>m.captureLegacyWithMetadata(localStorage,owner)});
              if(JSON.stringify(v.save)!==JSON.stringify(next))throw Error('forward reopen lost data');
              if((await repo.readOutbox(owner,v.generation,v.epoch)).entries.length)throw Error('forward replay incomplete');
              if((await t.snapshot(owner)).revision!==ack.revision)throw Error('forward replay duplicated old-release learning');
              const replay=await t.push(wire);
              if(replay.requestDigest!==ack.requestDigest||replay.revision!==ack.revision)throw Error('old server receipt incompatible');
              repo.close();
            }""",{'owner':owner,'device':device,**after_rollback})
            print(engine.name+' pinned V2 client + server rollback '+ROLLBACK_SHA[:7]+' -> new learning -> current source PASS',flush=True)
        finally:restored.close()
        assert legacy(2,baseline,'rollback-stale').status==426
        assert operation('legacy-digest').json()==frozen
        print(engine.name+' actual legacy API -> D1 migration -> browser reconciliation -> V2 recovery/receipt replay and legacy write fence PASS',flush=True)
    finally:ctx.close();browser.close()
if __name__=='__main__':
    server=subprocess.Popen(['node','tests/storage-e2e-v2-server.cjs'],stdout=subprocess.PIPE,text=True,env={**os.environ,'HH_QA_ROLLBACK_SHA':ROLLBACK_SHA})
    try:
        line=server.stdout.readline().strip()
        if not line.startswith('PORT '):raise RuntimeError('local D1 server failed: '+line)
        origin='http://127.0.0.1:'+line.split()[1]
        with sync_playwright() as p:
            for engine in [p.chromium,p.webkit]:check(engine,origin)
    finally:
        server.terminate()
        try:server.wait(timeout=10)
        except subprocess.TimeoutExpired:server.kill();server.wait()
