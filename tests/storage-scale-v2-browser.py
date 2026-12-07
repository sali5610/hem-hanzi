"""Native IndexedDB benchmark: 10,000 synthetic cards, 30k skill histories."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
def serve(route):
    name=route.request.url.split('/')[-1]
    path=(root/'tests'/name) if name=='storage-scale-fixture.mjs' else (root/'public'/name)
    if name.endswith('.mjs') and path.is_file():
        route.fulfill(status=200,content_type='text/javascript',body=path.read_text())
    else:
        route.fulfill(status=200,content_type='text/html',body='<!doctype html><title>Scale QA</title>')
def check(engine):
    browser=engine.launch()
    ctx=browser.new_context()
    ctx.route('http://localhost:9475/**',serve)
    page=ctx.new_page()
    page.goto('http://localhost:9475/')
    report=page.evaluate("""async()=>{
      const {makeScaleFixture}=await import('/storage-scale-fixture.mjs');
      const {openProgressV2,captureLegacyLocal}=await import('/storage-local-v2.mjs');
      const save=makeScaleFixture({matureCards:100,matureReviews:24}),owner='scale-idb',generation='g-scale',epoch='e-scale';
      // Synthetic snapshot, not a legacy localStorage import (legacy quota
      // cannot be assumed to fit this workload).
      const {legacyToRecords}=await import('/storage-model-v2.mjs');
      const {legacyIdentityRegistry}=await import('/storage-legacy-registry.mjs');
      const records=legacyToRecords(save,legacyIdentityRegistry(),{}).records;
      const repo=await openProgressV2({name:'scale-test'}),source=()=>captureLegacyLocal(localStorage,owner),t=performance.now();
      let view=await repo.bootstrapSnapshot({owner,generation,epoch,revision:1,cursor:0,records},{readSource:source});
      const bootstrapMs=Math.round(performance.now()-t);
      if(JSON.stringify(view.save)!==JSON.stringify(save))throw Error('scale boot lost data');
      const next=structuredClone(view.save);
      next['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched=2;
      const commitStart=performance.now();
      view=await repo.commitSave(view,next,{mutationId:'scale-checkpoint'});
      const commitMs=Math.round(performance.now()-commitStart);
      const out=await repo.readOutbox(owner,generation,epoch);
      if(out.entries.length!==1||out.entries[0].puts.length!==1)throw Error('not incremental');
      const bytes=new TextEncoder().encode(JSON.stringify(out.entries[0])).length;
      repo.close();return {cards:Object.keys(view.save['hanzi-garden-v1']).length,records:records.length,bootstrapMs,commitMs,outboxBytes:bytes};
    }""")
    page.reload()
    ctx.set_offline(True)
    # Route-intercepted modules are still provided by test fixture while
    # browser network is offline; no backend or cloud requests.
    restored=page.evaluate("""async()=>{
      const {openProgressV2}=await import('/storage-local-v2.mjs');
      const t=performance.now(),repo=await openProgressV2({name:'scale-test'});
      const view=await repo.hydrate('scale-idb','g-scale','e-scale');
      if(view.save['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched!==2)throw Error('checkpoint lost');
      if((await repo.readOutbox('scale-idb','g-scale','e-scale')).entries.length!==1)throw Error('outbox lost');
      const result={reopenMs:Math.round(performance.now()-t),records:view.records.length};repo.close();return result;
    }""")
    assert report['records']==restored['records'] and report['cards']==10000
    print('SCALE IDB '+engine.name+' '+json.dumps({**report,**restored}),flush=True)
    ctx.close();browser.close()
with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:check(engine)
