"""Legacy API -> actual temporary D1 migration -> browser IDB -> V2 sync/recovery.
All identities and data are synthetic. No production operator or database."""
from pathlib import Path
from urllib.parse import urlparse
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
def check(engine,origin):
    owner='migration-'+engine.name
    device='11111111-1111-1111-1111-111111111111'
    key='hanzi-garden-progress-v2'
    browser=engine.launch()
    def profile():
        ctx=browser.new_context(extra_http_headers={'x-test-owner':owner},service_workers='block')
        def serve(route):
            path=urlparse(route.request.url).path
            if path.startswith('/api/') or path.startswith('/qa/'):
                route.continue_();return
            file=root/path.lstrip('/')
            if file.is_file() and file.suffix=='.mjs' and file.resolve().is_relative_to(root):
                route.fulfill(status=200,content_type='text/javascript',body=file.read_text());return
            route.fulfill(status=200,content_type='text/html',body='<!doctype html><title>Migration rehearsal</title>')
        ctx.route(origin+'/**',serve)
        return ctx
    ctx=profile()
    page=ctx.new_page()
    try:
        page.goto(origin+'/')
        api=ctx.request
        headers={'origin':origin,'content-type':'application/json','x-test-owner':owner}
        def legacy(revision,xp,mutation):
            return api.post(origin+'/api/progress',headers=headers,data={'owner':owner,'device':device,'epoch':'','revision':revision,'mutation':mutation,'data':{key:{'xp':xp}}})
        def operation(action):
            return api.post(origin+'/qa/migration',headers=headers,data={'action':action})
        assert legacy(0,1,'initial').status==200
        assert legacy(1,2,'lost-legacy-receipt').status==200
        frozen=operation('legacy-digest').json()
        # Browser retains local learning plus pending receipt exactly as a
        # lost old-client acknowledgement would leave it.
        page.evaluate("""({owner,key,device})=>{
          const p='hanzi-user:'+owner+':';
          localStorage.setItem('hanzi-active-player',owner);
          localStorage.setItem('hanzi-device',device);
          localStorage.setItem(p+key,JSON.stringify({xp:3}));
          localStorage.setItem(p+'baseline',JSON.stringify({[key]:{xp:1}}));
          localStorage.setItem(p+'pending',JSON.stringify({id:'lost-legacy-receipt',local:{[key]:{xp:2}}}));
        }""",{'owner':owner,'key':key,'device':device})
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
        assert legacy(2,99,'stale-client').status==426
        assert api.delete(origin+'/api/progress',headers=headers,data={'owner':owner}).status==426
        result=page.evaluate("""async ({owner,key,device})=>{
          const m=await import('/storage-local-v2.mjs'),g=await import('/storage-gameplay-v2.mjs'),s=await import('/storage-sync-v2.mjs');
          const t=s.createSyncTransport(),readSource=()=>m.captureLegacyWithMetadata(localStorage,owner);
          const before=JSON.stringify(await readSource());
          const repo=await m.openProgressV2();
          const v=await g.prepareAccountGameplay(repo,t,{owner,device,readSource});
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
        }""",{'owner':owner,'key':key,'device':device})
        assert operation('legacy-digest').json()==frozen
        # Restore in another actual browser profile and replay exact receipt.
        restored=profile()
        try:
            p=restored.new_page();p.goto(origin+'/')
            p.evaluate("""async ({owner,key,archive,wire,ack})=>{
              const m=await import('/storage-local-v2.mjs'),s=await import('/storage-sync-v2.mjs'),r=await import('/storage-recovery-v2.mjs');
              const repo=await m.openProgressV2(),t=s.createSyncTransport();
              const current=await t.snapshot(owner);
              const cloud=await r.exportCloudRecovery(t,owner);
              if((await r.openRecovery(cloud,owner)).save[key].xp!==3)throw Error('cloud archive lost progress');
              const view=await repo.restoreRecovery(archive,{owner,current,confirmed:true});
              if(view.save[key].xp!==3)throw Error('restore mismatch');
              const retry=await repo.prepareSyncMutation(owner,view.generation,view.epoch);
              if(JSON.stringify(retry)!==JSON.stringify(wire))throw Error('frozen wire changed');
              const replay=await t.push(retry);
              if(replay.requestDigest!==ack.requestDigest||replay.revision!==ack.revision)throw Error('receipt was not replayed');
              await repo.acknowledgeSyncMutation(owner,retry,replay);
              const q=await repo.readOutbox(owner,view.generation,view.epoch);
              if(q.entries.length)throw Error('outbox not drained');
              if((await t.snapshot(owner)).revision!==ack.revision)throw Error('duplicate cloud mutation');
              if(r.rollbackCompatibility({storageV2:false}).compatible)throw Error('unsafe downgrade accepted');
              repo.close();
            }""",{'owner':owner,'key':key,**result})
        finally:restored.close()
        assert legacy(2,99,'rollback-stale').status==426
        assert operation('legacy-digest').json()==frozen
        print(engine.name+' actual legacy API -> D1 migration -> browser reconciliation -> V2 recovery/receipt replay and legacy write fence PASS',flush=True)
    finally:ctx.close();browser.close()
if __name__=='__main__':
    server=subprocess.Popen(['node','tests/storage-e2e-v2-server.cjs'],stdout=subprocess.PIPE,text=True)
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
