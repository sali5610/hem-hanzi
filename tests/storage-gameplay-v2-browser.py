"""Actual app boot and lesson checkpoint through a compile-time gated local V2 adapter.
Only intercepted test source enables the gate, on an isolated localhost origin.
"""
from pathlib import Path
from urllib.parse import urlparse, unquote
import mimetypes
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
def serve(route):
    p=unquote(urlparse(route.request.url).path).lstrip('/') or 'index.html'
    if p=='api/progress/v2':
        route.fulfill(status=401,content_type='application/json',body='{}')
        return
    file=root/p
    if not file.is_file() or not file.resolve().is_relative_to(root):
        route.fulfill(status=404,body='missing')
        return
    if p=='cloud-save.js':
        source=file.read_text()
        assert 'const STORAGE_V2_GAMEPLAY_ENABLED=false;' in source
        route.fulfill(status=200,content_type='text/javascript',body=source.replace('const STORAGE_V2_GAMEPLAY_ENABLED=false;','const STORAGE_V2_GAMEPLAY_ENABLED=true;'))
        return
    typ='text/javascript' if file.suffix in ('.js','.mjs') else mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
    route.fulfill(status=200,content_type=typ,body=file.read_bytes())
def check(engine):
    browser=engine.launch()
    ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
    ctx.route('http://localhost:9473/**',serve)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg:print('app console:',msg.text,flush=True) if msg.type=='error' else None)
    page.on('response',lambda r:print('missing script:',r.url,flush=True) if r.status>=400 and r.request.resource_type=='script' else None)
    page.goto('http://localhost:9473/#lesson/1')
    page.wait_for_function("typeof appReady!=='undefined' && appReady && v2Gameplay && !v2Gameplay.state().pending || !document.getElementById('app-loading-retry').hidden")
    assert page.evaluate("appReady && !v2Gameplay.state().pending"),errors
    assert not errors,errors
    second=ctx.new_page()
    second.goto('http://localhost:9473/#lesson/1')
    second.wait_for_function("!document.getElementById('app-loading-retry').hidden")
    assert not second.evaluate('appReady'), 'second gameplay tab acquired writer lock'
    second.close()
    page.locator('#startlesson').click()
    page.wait_for_function("location.hash.startsWith('#play/') && !v2Gameplay.state().pending && !!playSession")
    before=page.evaluate("""async()=>{
      await v2Gameplay.settled();
      const nav=JSON.parse(gameStorage.getItem('hanzi-match-navigation-v1'));
      const session=nav.sessions[nav.lastSession];
      if(!session||!Object.keys(session.boards).length)throw Error('missing persisted actual board');
      const m=await import('/storage-local-v2.mjs'),r=await m.openProgressV2(),a=await r.currentAccount('guest');
      const stored=await r.hydrate('guest',a.generation,a.epoch);
      const persisted=stored.save['hanzi-match-navigation-v1'];
      if(JSON.stringify(nav)!==JSON.stringify(persisted))throw Error('actual navigation not durable');
      const queue=await r.readOutbox('guest',a.generation,a.epoch);
      if(!queue.entries.length)throw Error('missing durable outbox');
      r.close();
      return {id:session.id,key:Object.keys(session.boards)[0],snapshot:session.boards[Object.keys(session.boards)[0]],generation:a.generation};
    }""")
    # Reopen actual app, with cloud unavailable and same IDB. Static asset
    # interception keeps the app shell available; this is not SW/PWA cache QA.
    page.reload()
    page.wait_for_function("typeof appReady!=='undefined' && appReady && v2Gameplay && !v2Gameplay.state().pending || !document.getElementById('app-loading-retry').hidden")
    assert page.evaluate("appReady && !v2Gameplay.state().pending"),errors
    after=page.evaluate("""async b=>{
      await v2Gameplay.settled();
      const nav=JSON.parse(gameStorage.getItem('hanzi-match-navigation-v1'));
      const saved=nav.sessions[b.id]?.boards[b.key];
      if(!saved)throw Error('board lost on actual app reopen');
      const m=await import('/storage-local-v2.mjs'),r=await m.openProgressV2(),a=await r.currentAccount('guest');
      r.close();
      return {generation:a.generation,board:!!saved,legacy:localStorage.getItem('hanzi-user:guest:hanzi-match-navigation-v1'),session:playSession?.id};
    }""",before)
    assert after['generation']==before['generation'] and after['board'] and after['legacy'] is None and after['session']==before['id'],after
    assert not errors,errors
    # Freeze visual animation in the test, not grading or persistence. Check
    # the persisted pending-match state before the animation callback runs.
    action=page.evaluate("""async()=>{
      const oldTimeout=window.setTimeout;
      let held=null;
      window.setTimeout=(fn,ms,...args)=>{if(ms===matchMotionMs){held=fn;return 987654;}return oldTimeout(fn,ms,...args)};
      try{
       const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
       if(i<0||j<0)throw Error('no match pair');
       pick(i);pick(j);
       await v2Gameplay.settled();
       const m=await import('/storage-local-v2.mjs'),r=await m.openProgressV2(),a=await r.currentAccount('guest');
       const v=await r.hydrate('guest',a.generation,a.epoch),nav=v.save['hanzi-match-navigation-v1'],s=nav.sessions[nav.lastSession],b=s.boards[s.index+':'+s.page];
       const item=v.save['hanzi-garden-v1'][cardId(lastMatch.d)];
       if(!held||b.pending!=='match'||b.matched!==1||!item?.seen)throw Error('reward/checkpoint not committed together');
       const out=(await r.readOutbox('guest',a.generation,a.epoch,{limit:50})).entries;
       if(!out.some(e=>e.puts.some(x=>x.path[0]==='hanzi-garden-v1')&&e.puts.some(x=>x.path[0]==='hanzi-match-navigation-v1')))throw Error('missing atomic reward/board mutation');
       r.close();return {seen:item.seen,id:cardId(lastMatch.d),roundToken:b.roundToken,matched:b.matched};
      }finally{window.setTimeout=oldTimeout;}
    }""")
    page.reload()
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    page.evaluate("""async a=>{
      await v2Gameplay.settled();
      if(matched!==a.matched||roundToken!==a.roundToken||tiles.filter(t=>t.done).length!==2||book[a.id].seen!==a.seen)throw Error('match replayed or lost');
      if($('#detail').open)$('#continue').onclick();
      await v2Gameplay.settled();
      const previous=hints;
      // No timer callback is needed for hint persistence.
      $('#hint').onclick();
      await v2Gameplay.settled();
      const nav=JSON.parse(gameStorage.getItem('hanzi-match-navigation-v1')),s=nav.sessions[nav.lastSession],b=s.boards[s.index+':'+s.page];
      if(b.hints!==previous-1||!b.roundHinted.length)throw Error('hint checkpoint delayed');
    }""",action)
    assert not errors,errors
    # Repository-level fault injection checks same adapter without modifying app.
    page.evaluate("""async()=>{
      const {createGameplayStorage}=await import('/storage-gameplay-v2.mjs');
      let fail=true,calls=0,states=[];
      const repo={commitSave:async(v,next)=>{calls++;if(fail)throw Object.assign(Error('full'),{name:'QuotaExceededError'});return {...v,save:next,localRevision:v.localRevision+1}},close(){}};
      const adapter=createGameplayStorage(repo,{owner:'guest',generation:'test',epoch:'',localRevision:0,save:{}},{onState:s=>states.push(s)});
      adapter.setItem('hanzi-garden-v1','{"a":1}');
      adapter.setItem('hanzi-match-navigation-v1','{"board":1}');
      try{await adapter.settled();throw Error('expected failure')}catch(e){if(e.name!=='QuotaExceededError')throw e}
      if(calls!==1||!adapter.state().error||!adapter.state().pending)throw Error('failure not retained');
      adapter.setItem('hanzi-match-navigation-v1','{"board":2}');
      fail=false;const v=await adapter.retry();
      if(calls!==2||v.save['hanzi-garden-v1'].a!==1||v.save['hanzi-match-navigation-v1'].board!==2||adapter.state().pending||adapter.state().error)throw Error('retry not atomic');
      try{adapter.runAction(()=>{adapter.setItem('hanzi-garden-v1','{"a":99}');throw Error('interrupted action')},()=>{});throw Error('expected failure')}catch(e){if(e.message!=='interrupted action')throw e}
      if(JSON.parse(adapter.getItem('hanzi-garden-v1')).a!==1||adapter.state().error?.code!=='gameplay-action-failed'||calls!==2)throw Error('partial action escaped');
      try{await adapter.retry();throw Error('expected fail closed')}catch(e){if(e.code!=='gameplay-action-failed')throw e}
    }""")
    ctx.close();browser.close()
    print(engine.name+' V2 actual gameplay PASS: boot hydration, actual lesson checkpoint, reopen, no legacy writes, grouped commit and failed write retry',flush=True)
with sync_playwright() as p:
    for engine in [p.chromium,p.webkit]:
        check(engine)
