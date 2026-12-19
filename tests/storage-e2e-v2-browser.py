"""Real app + IndexedDB + actual V2 HTTP routes + temporary Miniflare D1."""
from pathlib import Path
from urllib.parse import urlparse,unquote
import mimetypes,subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
def check(engine,origin):
    browser=engine.launch()
    owner='e2e-'+engine.name
    def new_context(read_only=False):
        headers={'x-test-owner':owner}
        if read_only:headers['x-qa-restore-only']='1'
        return browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce',extra_http_headers=headers,service_workers='block')
    def serve(route):
        p=unquote(urlparse(route.request.url).path).lstrip('/') or 'index.html'
        if p.startswith('api/progress/v2'):
            route.continue_()
            return
        file=root/p
        if not file.is_file() or not file.resolve().is_relative_to(root):
            route.fulfill(status=404,body='missing')
            return
        if p=='memory-srs.js':
            src=file.read_text()
            # FSRS scheduling is active in the shipped source since 2026-12-19; Storage V2 is exercised on top of it.
            assert 'const SRS_ACTIVE=true;' in src
            route.fulfill(status=200,content_type='text/javascript',body=src)
            return
        if p=='cloud-save.js':
            src=file.read_text()
            assert 'const STORAGE_V2_GAMEPLAY_ENABLED=false;' in src
            route.fulfill(status=200,content_type='text/javascript',body=src.replace('const STORAGE_V2_GAMEPLAY_ENABLED=false;','const STORAGE_V2_GAMEPLAY_ENABLED=true;'))
            return
        route.fulfill(status=200,content_type='text/javascript' if file.suffix in ('.js','.mjs') else mimetypes.guess_type(str(file))[0] or 'application/octet-stream',body=file.read_bytes())
    ctx=new_context()
    ctx.route(origin+'/**',serve)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg: print(engine.name+' browser '+msg.text,flush=True) if msg.text.startswith('QA unhandled:') else None)
    page.add_init_script("addEventListener('unhandledrejection',e=>console.error('QA unhandled:', e.reason?.stack||String(e.reason))); ")
    page.goto(origin+'/#lesson/1')
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    assert page.evaluate("scope")==owner
    # Disable only automatic scheduling in this sequential harness; explicit
    # syncCloud still uses the production outbox/transport/retry path.
    page.evaluate("clearTimeout(timer); schedule=()=>{}")
    page.locator('#startlesson').click()
    page.wait_for_function("currentView==='play' && !v2Gameplay.state().pending")
    result=page.evaluate("""async()=>{
      // Game 1 may contain shape-only prerequisites, which intentionally do
      // not produce collection/SRS rewards. Pick an actual collectible pair
      // regardless of the shuffled board order; this is a reward-restore test.
      const i=tiles.findIndex(t=>!t.done&&!t.d.componentOnly);
      if(i<0)throw Error('no collectible on first lesson board');
      const j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
      if(j<0)throw Error('collectible pair missing');
      const expectedId=cardId(tiles[i].d);
      pick(i);pick(j);settleTransition();
      if($('#detail').open)$('#continue').onclick();
      await v2Gameplay.settled();
      clearTimeout(timer);
      const id=cardId(lastMatch.d);
      if(id!==expectedId||!(book[id]?.seen>0))throw Error('collectible reward not recorded');
      return {id,seen:book[id].seen,token:roundToken,matched,session:playSession.id};
    }""")
    lost=[]
    def drop_once(route):
        if route.request.method=='POST' and not lost:
            response=route.fetch()
            assert response.status==200,response.text()
            lost.append(response.json())
            route.abort()
        else:
            route.continue_()
    page.route(origin+'/api/progress/v2/sync',drop_once)
    page.evaluate("""async()=>{try{await v2Gameplay.syncCloud()}catch(e){}}""")
    page.unroute(origin+'/api/progress/v2/sync',drop_once)
    assert lost,'no committed lost response exercised'
    page.evaluate("""async()=>{
      for(let i=0;i<40;i++){
       const r=await v2Gameplay.syncCloud();
       if(r.status==='synced')return;
       if(r.status!=='pending')throw Error('unexpected sync '+r.status);
      }
      throw Error('outbox not drained');
    }""")
    # The restore-only profile must not become a competing writer while
    # the first profile is still testing its next sequential mutation.
    # Server-enforced read-only fixture, including any request that escapes
    # Playwright interception. Prove revision stays fixed, not just UI state.
    before_restore=ctx.request.get(origin+'/api/progress/v2?discover=1').json()
    ctx2=new_context(read_only=True)
    ctx2.route(origin+'/**',serve)
    denied=ctx2.request.post(origin+'/api/progress/v2/sync',data={})
    assert denied.status==503 and denied.json()['error']=='qa-restore-only'
    page2=ctx2.new_page()
    page2.goto(origin+'/#play/'+result['session'])
    page2.wait_for_function("appReady && !v2Gameplay.state().pending")
    page2.evaluate("""r=>{
      if(roundToken!==r.token||matched!==r.matched||book[r.id].seen!==r.seen||playSession.id!==r.session)throw Error('remote board/reward did not restore');
    }""",result)
    response=ctx2.request.get(origin+'/api/progress/v2?generation=gen-'+owner,headers={'x-test-owner':'other-e2e'})
    assert response.status==409
    ctx2.close()
    after_restore=ctx.request.get(origin+'/api/progress/v2?discover=1').json()
    assert before_restore['revision']==after_restore['revision'],(before_restore,after_restore)
    assert page.evaluate("SRS_ACTIVE && gameStorage.atomicActions")
    # Start a genuine skill-specific review of the actually collected card.
    # Explicit candidate is necessary because an unfinished lesson is not
    # eligible for the ordinary due drawer yet.
    pending=page.evaluate("""async r=>{
      const card=reviewCardFor(r.id);
      const due=srsCardStatus(book[r.id],card).rows.find(row=>row.skill==='face').due;
      // Advance the test clock, not the stored appointment. Keep actual
      // scheduler admission and session reconciliation in the test.
      const offset=Math.max(0,due-Date.now()+1),realNow=Date.now.bind(Date);
      Date.now=()=>realNow()+offset;
      const candidate=srsDueCandidates([{id:r.id,card,item:book[r.id],skills:['face']}],Date.now())[0];
      if(!candidate)throw Error('face not due at test clock');
      const session=startAdaptiveDueTurn([candidate]);
      if(!session)throw Error('no adaptive review session');
      await v2Gameplay.settled();
      clearTimeout(timer);
      return session.id;
    }""",result)
    page.wait_for_function("currentView==='play' && playSession.context.adaptiveSrs && !v2Gameplay.state().pending")
    evidence=page.evaluate("""async()=>{
      const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
      pick(i);pick(j);settleTransition();await v2Gameplay.settled();
      if(!playSession.pendingGrade||!$('#detail').open)throw Error('adaptive grade not shown');
      const id=playSession.pendingGrade;$('#grade-yes').onclick();await v2Gameplay.settled();
      clearTimeout(timer);
      const h=book[id].memorySrs?.face,events=Object.values(h?.observations||{});
      if(!events.some(e=>e[2]===3&&e[1]===srsBoardToken(playSession)))throw Error('adaptive evidence missing');
      const due=srsCardStatus(book[id],reviewCardFor(id)).rows.find(r=>r.skill==='face').due;
      if(due<=Date.now())throw Error('adaptive due did not advance');
      return {id,due,history:JSON.stringify(h),session:playSession.id};
    }""")
    page.evaluate("""async()=>{
      clearTimeout(timer);
      for(let i=0;i<40;i++){const r=await v2Gameplay.syncCloud();if(r.status==='synced')return;if(r.status!=='pending')throw Error('adaptive sync '+r.status);}
      throw Error('adaptive outbox not drained');
    }""")
    before_restore=ctx.request.get(origin+'/api/progress/v2?discover=1').json()
    ctx2=new_context(read_only=True);ctx2.route(origin+'/**',serve);page2=ctx2.new_page()
    page2.goto(origin+'/#play/'+pending)
    page2.wait_for_function("appReady && !v2Gameplay.state().pending")
    page2.evaluate("""e=>{
      const h=book[e.id].memorySrs.face;
      if(JSON.stringify(h)!==e.history||srsCardStatus(book[e.id],reviewCardFor(e.id)).rows.find(r=>r.skill==='face').due!==e.due)throw Error('remote adaptive history/deadline mismatch');
      if(navigationData.sessions[e.session].skillAnswers[srsAnswerKey(e.id,'face')]!=='remembered')throw Error('remote grade missing');
    }""",evidence)
    assert not errors,errors
    ctx2.close()
    after_restore=ctx.request.get(origin+'/api/progress/v2?discover=1').json()
    assert before_restore['revision']==after_restore['revision'],(before_restore,after_restore)
    print(engine.name+' adaptive FSRS active test-only -> D1 -> second profile PASS',flush=True)
    # Authenticated offline reopen with actual durable gameplay checkpoint.
    # Block API only, keep static fixtures available; this is not SW cache QA.
    api_pattern=origin+'/api/progress/v2**'
    def offline_api(route):
        route.abort()
    page.route(api_pattern,offline_api)
    page.goto(origin+'/#play/'+result['session'])
    page.reload()
    page.wait_for_function("appReady && !v2Gameplay.state().pending && !!playSession")
    assert page.evaluate("scope")==owner
    page.evaluate("clearTimeout(timer); schedule=()=>{}")
    checkpoint=page.evaluate("""async()=>{
      if($('#detail').open)$('#continue').onclick();
      const i=tiles.findIndex(t=>!t.done);
      if(i<0)throw Error('no unfinished board');
      pick(i);await v2Gameplay.settled();
      const repo=await (await import('/storage-local-v2.mjs')).openProgressV2(),a=await repo.currentAccount(scope);
      const wire=await repo.prepareSyncMutation(scope,a.generation,a.epoch);
      if(!wire)throw Error('offline checkpoint outbox missing');
      repo.close();
      return {session:playSession.id,token:roundToken,selected:JSON.stringify(selected),wire};
    }""")
    page.reload()
    page.wait_for_function("appReady && !v2Gameplay.state().pending && !!playSession")
    page.evaluate("""c=>{
      if(playSession.id!==c.session||roundToken!==c.token||JSON.stringify(selected)!==c.selected)throw Error('offline selection lost');
    }""",checkpoint)
    page.evaluate("clearTimeout(timer); schedule=()=>{}")
    # A second authenticated device explicitly resets via the actual HTTP
    # route (test-only server flag); old outbox must not resurrect anything.
    remote=ctx.request.get(origin+'/api/progress/v2?discover=1').json()
    reset_body={'owner':owner,'generation':remote['generation'],'epoch':remote['resetEpoch'],'baseRevision':remote['revision'],'resetId':'e2e-reset-'+engine.name,'confirmed':True}
    reject_reset=ctx.request.post(origin+'/api/progress/v2/reset',data={**reset_body,'confirmed':False},headers={'Origin':origin})
    assert reject_reset.status==400
    response=ctx.request.post(origin+'/api/progress/v2/reset',data=reset_body,headers={'Origin':origin})
    assert response.status==200,response.text()
    ack=response.json()
    assert ack['epoch']!=remote['resetEpoch']
    old=ctx.request.post(origin+'/api/progress/v2/sync',data=checkpoint['wire'],headers={'Origin':origin})
    assert old.status==409,old.text()
    page.unroute(api_pattern,offline_api)
    page.evaluate("""async c=>{
      const result=await v2Gameplay.syncCloud();
      if(result.status!=='deferred-reset'||v2Gameplay.state().error?.code!=='generation-changed')throw Error('stale live board not fenced');
      let ran=false;
      try{gameStorage.runAction(()=>{ran=true},()=>{});throw Error('stale gameplay accepted')}catch(e){if(e.code!=='generation-changed')throw e}
      if(ran)throw Error('stale action executed');
      const repo=await (await import('/storage-local-v2.mjs')).openProgressV2();
      const a=await repo.currentAccount(scope),q=await repo.readOutbox(scope,a.generation,a.epoch);
      if(a.epoch!==c.wire.epoch||!q.entries.some(e=>e.mutationId===c.wire.mutationId))throw Error('old local data deleted before verified refresh');
      repo.close();
    }""",checkpoint)
    page.on('dialog',lambda dialog:dialog.accept())
    page.goto(origin+'/#learn')
    page.reload()
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    page.evaluate("""async a=>{
      const repo=await (await import('/storage-local-v2.mjs')).openProgressV2(),local=await repo.currentAccount(scope);
      if(local.epoch!==a.epoch||acquired().length!==0)throw Error('reset progress resurrected');
      const q=await repo.readOutbox(scope,local.generation,local.epoch);
      if(q.entries.some(e=>e.epoch!==a.epoch))throw Error('old mutation crossed reset');
      repo.close();
    }""",ack)
    print(engine.name+' Phase 8 authenticated offline checkpoint -> remote reset -> stale writer fence -> verified reopen PASS',flush=True)
    # Same physical browser profile, distinct authenticated owners.
    # Header changes simulate provider identity only; actual route/IDB/game
    # code runs unchanged. A network failure is not a confirmed sign-out.
    page.goto(origin+'/#lesson/1')
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    page.evaluate("clearTimeout(timer); schedule=()=>{}")
    page.locator('#startlesson').click()
    page.wait_for_function("currentView==='play' && !v2Gameplay.state().pending")
    account_a=page.evaluate("""async()=>{
      // Account isolation checks an acquired card, not a shape checkpoint.
      const i=tiles.findIndex(t=>!t.done&&!t.d.componentOnly);
      if(i<0)throw Error('no collectible on account switch board');
      const j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
      if(j<0)throw Error('collectible pair missing');
      const expectedId=cardId(tiles[i].d);
      pick(i);pick(j);settleTransition();
      if($('#detail').open)$('#continue').onclick();
      await v2Gameplay.settled();
      const id=cardId(lastMatch.d),repo=await (await import('/storage-local-v2.mjs')).openProgressV2(),a=await repo.currentAccount(scope);
      const wire=await repo.prepareSyncMutation(scope,a.generation,a.epoch);
      repo.close();
      if(!wire)throw Error('account switch test missing durable outbox');
      if(id!==expectedId||!(book[id]?.seen>0))throw Error('account switch collectible reward missing');
      return {id,seen:book[id].seen,session:playSession.id,token:roundToken,wire,owner:scope};
    }""")
    other='other-e2e-'+engine.name
    before_other=ctx.request.get(origin+'/api/progress/v2?discover=1',headers={'x-test-owner':other}).json()
    ctx.set_extra_http_headers({'x-test-owner':other})
    fence_test="""async()=>{
      const r=await v2Gameplay.syncCloud();
      if(r.status!=='deferred-reset'||v2Gameplay.state().error?.code!=='generation-changed')throw Error('confirmed identity change did not fence board: '+JSON.stringify({status:r.status,error:v2Gameplay.state().error?.code}));
      let ran=false;
      try{gameStorage.runAction(()=>{ran=true},()=>{});throw Error('old action allowed')}catch(e){if(e.code!=='generation-changed')throw e}
      if(ran)throw Error('old action executed');
      try{await v2Gameplay.retry();throw Error('old retry allowed')}catch(e){if(e.code!=='generation-changed')throw e}
    }"""
    page.evaluate(fence_test)
    # B may legitimately save its own initial navigation on boot. For this
    # isolation check keep B restore-only at the network boundary, not merely
    # clear the timer after boot (which races on slower engines).
    def block_b_posts(route):
        if route.request.method=='POST':route.fulfill(status=503,content_type='application/json',body='{"error":"qa-restore-only"}')
        else:route.continue_()
    page.route(origin+'/api/progress/v2**',block_b_posts)
    page.goto(origin+'/index.html?qa=account-b#learn')
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    assert page.evaluate("scope")==other
    page.evaluate("clearTimeout(timer); schedule=()=>{}")
    page.evaluate("""async a=>{
      if(acquired().length!==0||book[a.id]||navigationData.sessions[a.session])throw Error('previous account state exposed');
      const repo=await (await import('/storage-local-v2.mjs')).openProgressV2(),old=await repo.currentAccount(a.owner);
      const q=await repo.readOutbox(a.owner,old.generation,old.epoch);
      if(!q.entries.some(e=>e.mutationId===a.wire.mutationId))throw Error('old outbox lost on switch');
      repo.close();
    }""",account_a)
    after_other=ctx.request.get(origin+'/api/progress/v2?discover=1',headers={'x-test-owner':other}).json()
    assert before_other['revision']==after_other['revision']
    page.unroute(origin+'/api/progress/v2**',block_b_posts)
    ctx.set_extra_http_headers({'x-test-owner':owner})
    # A hash-only navigation in B's document resolves the A session against
    # B's in-memory navigation and redirects to #learn before reload. Use a
    # full document navigation; verify the persisted session before routing.
    page.goto(origin+'/index.html?qa=return-a#learn')
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    page.evaluate("""a=>{
      if(scope!==a.owner||!navigationData.sessions[a.session])throw Error('return account session absent after boot');
      clearTimeout(timer);schedule=()=>{};
    }""",account_a)
    page.goto(origin+'/index.html?qa=return-a#play/'+account_a['session'])
    page.wait_for_function("appReady && !v2Gameplay.state().pending && !!playSession")
    page.evaluate("""a=>{
      if(scope!==a.owner||book[a.id]?.seen!==a.seen||playSession.id!==a.session||roundToken!==a.token)throw Error('original account failed to restore');
    }""",account_a)
    page.evaluate("clearTimeout(timer); schedule=()=>{}")
    # Confirmed 401 is deliberately distinct from a TypeError offline path.
    # Drain any automatic boot sync before changing the synthetic identity.
    # Explicitly verify the real server response, rather than assuming WebKit
    # applies a context header update to an already open document immediately.
    page.wait_for_function("!running")
    page.evaluate("async()=>{await v2Gameplay.syncCloud();if(v2Gameplay.state().error)throw v2Gameplay.state().error;}")
    ctx.set_extra_http_headers({'x-test-owner':'signed-out'})
    signed_out_responses=[]
    def confirmed_signout(route):
        response=route.fetch(headers={**route.request.headers,'x-test-owner':'signed-out'})
        signed_out_responses.append(response.status)
        assert response.status==401, response.text()
        route.fulfill(response=response)
    page.route(api_pattern,confirmed_signout)
    page.evaluate(fence_test)
    assert signed_out_responses and all(s==401 for s in signed_out_responses),signed_out_responses
    page.goto(origin+'/index.html?qa=signed-out#learn')
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    assert page.evaluate("scope==='guest' && acquired().length===0")
    assert not errors,errors
    print(engine.name+' Phase 8 same-browser account switch, original restore and confirmed sign-out fence PASS',flush=True)
    ctx.close();browser.close()
    print(engine.name+' V2 actual browser -> API -> D1 -> second device PASS (lost receipt, owner isolation, reward and checkpoint)',flush=True)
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
