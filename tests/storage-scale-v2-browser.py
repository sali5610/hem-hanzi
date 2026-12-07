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
    }""")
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
    assert report['records']==restored['records'] and report['cards']==10000
    print('SCALE IDB '+engine.name+' '+json.dumps({**report,**restored}),flush=True)
    ctx.close();browser.close()
with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:check(engine)
