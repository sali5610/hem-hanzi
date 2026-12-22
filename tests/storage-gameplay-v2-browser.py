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
      const oldTimeout=window.setTimeout,oldReduced=prefersReducedMotion;
      let held=null;
      // Reduced motion skips the match delay; restore it here so the animation callback can be held.
      prefersReducedMotion=()=>false;
      window.setTimeout=(fn,ms,...args)=>{if(ms===matchMotionMs){held=fn;return 987654;}return oldTimeout(fn,ms,...args)};
      try{
       // Shape-only prerequisites have a checkpoint but intentionally no
       // collection reward. This assertion must exercise a collectible pair.
       const i=tiles.findIndex(t=>!t.done&&!t.d.componentOnly);
       if(i<0)throw Error('no collectible on first lesson board');
       const j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
       if(j<0)throw Error('collectible pair missing');
       const expectedId=cardId(tiles[i].d);
       pick(i);pick(j);
       await v2Gameplay.settled();
       const m=await import('/storage-local-v2.mjs'),r=await m.openProgressV2(),a=await r.currentAccount('guest');
       const v=await r.hydrate('guest',a.generation,a.epoch),nav=v.save['hanzi-match-navigation-v1'],s=nav.sessions[nav.lastSession],b=s.boards[s.index+':'+s.page];
       const item=v.save['hanzi-garden-v1'][cardId(lastMatch.d)];
       if(!held||b.pending!=='match'||b.matched!==1||cardId(lastMatch.d)!==expectedId||!(item?.seen>0))throw Error('reward/checkpoint not committed together');
       const out=(await r.readOutbox('guest',a.generation,a.epoch,{limit:50})).entries;
       if(!out.some(e=>e.puts.some(x=>x.path[0]==='hanzi-garden-v1')&&e.puts.some(x=>x.path[0]==='hanzi-match-navigation-v1')))throw Error('missing atomic reward/board mutation');
       r.close();return {seen:item.seen,id:cardId(lastMatch.d),roundToken:b.roundToken,matched:b.matched};
      }finally{window.setTimeout=oldTimeout;prefersReducedMotion=oldReduced;}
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
    # Traverse actual lesson prerequisites, without seeding progress or
    # overriding unlocks. Drive the real game handlers and verify IDB on reload.
    def reopen():
        page.reload()
        page.wait_for_function("appReady && !v2Gameplay.state().pending")
        assert not errors,errors
    def advance_to(target):
        page.evaluate("""async target=>{
          const flush=()=>v2Gameplay.settled();
          const close=async()=>{if($('#detail').open){if(playSession.pendingGrade)$('#grade-yes').onclick();else $('#continue').onclick();await flush();}};
          for(let board=0;board<60;board++){
            if(mode===target)return;
            await close();
            for(let i=0;i<40 && matched<total();i++){
              if(mode===4){
                if(!assemblyRevealed){
                  const used=new Set();
                  for(const [slot,h] of assemblyWords[assemblyIndex].parts.entries()){
                    if(assemblySlots[slot]!==null){chosenPiece=null;placeAssembly(slot);}
                    const p=assemblyPieces.find(x=>x.h===h&&!used.has(x.id));
                    if(!p)throw Error('missing component');used.add(p.id);chosenPiece=p.id;placeAssembly(slot);
                  }
                  checkAssembly();await flush();
                }
                continueAssembly();
              }else if(mode===3){
                const parts=wordTiles(activeWords[wordIndex]);
                for(const h of parts){const idx=tiles.findIndex((t,n)=>t.text===h&&!selected.includes(n));pick(idx);}
                settleTransition();
              }else{
                const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
                if(i<0||j<0)throw Error('missing match');
                if(selected.length&&selected[0]!==i)pick(selected[0]);
                if(!selected.length)pick(i);
                pick(j);settleTransition();
              }
              await flush();await close();
            }
            await close();
            if(matched!==total())throw Error('board did not complete');
            if(!$('#nextstage').onclick)throw Error('no progression');
            $('#nextstage').onclick();await flush();
            if(currentView!=='play')throw Error('left lesson before mode '+target);
          }
          throw Error('prerequisite traversal stalled');
        }""",target)
    advance_to(4)
    partial=page.evaluate("""async()=>{
      const t=assemblyWords[assemblyIndex],piece=assemblyPieces.find(p=>p.h===t.parts[0]);
      chosenPiece=piece.id;placeAssembly(0);
      await v2Gameplay.settled();
      return {slots:JSON.stringify(assemblySlots),pieces:JSON.stringify(assemblyPieces),token:roundToken};
    }""")
    reopen()
    page.evaluate("""p=>{if(mode!==4||JSON.stringify(assemblySlots)!==p.slots||JSON.stringify(assemblyPieces)!==p.pieces||roundToken!==p.token)throw Error('partial assembly not restored');}""",partial)
    reveal=page.evaluate("""async()=>{
      const used=new Set();
      for(const [slot,h] of assemblyWords[assemblyIndex].parts.entries()){
        if(assemblySlots[slot]!==null){chosenPiece=null;placeAssembly(slot);}
        const p=assemblyPieces.find(x=>x.h===h&&!used.has(x.id));used.add(p.id);chosenPiece=p.id;placeAssembly(slot);
      }
      checkAssembly();await v2Gameplay.settled();
      if(!assemblyRevealed)throw Error('assembly not revealed');
      const id=cardId(lastMatch.d);return {id,seen:book[id].seen,matched,token:roundToken};
    }""")
    reopen()
    page.evaluate("""r=>{if(!assemblyRevealed||matched!==r.matched||roundToken!==r.token||book[r.id].seen!==r.seen||!$('#nextassembly'))throw Error('assembly reward or reveal replayed');}""",reveal)
    # Continue the revealed card first, then traverse remaining prerequisites.
    page.evaluate("""async()=>{continueAssembly();if($('#detail').open)$('#continue').onclick();await v2Gameplay.settled();}""")
    advance_to(3)
    word=page.evaluate("""async()=>{
      const target=activeWords[wordIndex],parts=wordTiles(target);
      if(parts.length<2)throw Error('missing compound');
      pick(tiles.findIndex(t=>t.text===parts[0]));await v2Gameplay.settled();
      return {tiles:JSON.stringify(tiles),selection:JSON.stringify(selected),token:roundToken,id:cardId(target),index:wordIndex};
    }""")
    reopen()
    page.evaluate("""w=>{if(mode!==3||JSON.stringify(tiles)!==w.tiles||JSON.stringify(selected)!==w.selection||roundToken!==w.token||wordIndex!==w.index)throw Error('partial word lost');}""",word)
    word_reward=page.evaluate("""async()=>{
      const parts=wordTiles(activeWords[wordIndex]),id=cardId(activeWords[wordIndex]);
      for(const h of parts.slice(selected.length))pick(tiles.findIndex((t,i)=>t.text===h&&!selected.includes(i)));
      settleTransition();await v2Gameplay.settled();
      return {id,seen:book[id].seen,matched,token:roundToken};
    }""")
    reopen()
    page.evaluate("""w=>{if(matched!==w.matched||roundToken!==w.token||book[w.id].seen!==w.seen)throw Error('word reward replayed or lost');}""",word_reward)
    # Selected-card review uses an actually collected single-character card.
    page.evaluate("""async()=>{
      if($('#detail').open)$('#continue').onclick();
      const card=acquired().find(d=>!d.radical&&d.h.length===1);
      if(!card)throw Error('no collected single');
      startContext({type:'review',selection:true,reviewIds:[cardId(card)],ids:[1],origin:'#collection'},'characters');
      await v2Gameplay.settled();
    }""")
    page.wait_for_function("currentView==='play' && practice && playSession.context.selection && !v2Gameplay.state().pending")
    grade=page.evaluate("""async()=>{
      const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
      pick(i);pick(j);settleTransition();await v2Gameplay.settled();
      if(!playSession.pendingGrade||!$('#detail').open)throw Error('missing explicit grade');
      return {id:playSession.pendingGrade,token:roundToken,session:playSession.id};
    }""")
    reopen()
    graded=page.evaluate("""async g=>{
      if(playSession.pendingGrade!==g.id||!$('#detail').open||roundToken!==g.token)throw Error('pending grade not restored');
      $('#grade-no').onclick();await v2Gameplay.settled();
      if(playSession.pendingGrade||playSession.recall.answers[g.id]!=='forgotten')throw Error('forgotten grade not saved');
      const histories=Object.values(book[g.id].memorySrs||{}),events=histories.flatMap(h=>Object.values(h.observations||{}));
      if(!events.some(e=>e[2]===1))throw Error('V2 review observation not retained');
      const repo=await (await import('/storage-local-v2.mjs')).openProgressV2(),a=await repo.currentAccount('guest'),v=await repo.hydrate('guest',a.generation,a.epoch);
      if(!v.records.some(r=>r.kind==='review-event'&&r.path[1]===g.id&&r.path[4]==='observations'&&r.eventId))throw Error('missing stable event record');
      repo.close();
      return {wrong:book[g.id].wrong,tier:book[g.id].tier,session:g.session,id:g.id,evidence:JSON.stringify(book[g.id].memorySrs)};
    }""",grade)
    reopen()
    page.evaluate("""g=>{
      const s=navigationData.sessions[g.session];
      if(s.pendingGrade||s.recall.answers[g.id]!=='forgotten'||book[g.id].wrong!==g.wrong||book[g.id].tier!==g.tier||JSON.stringify(book[g.id].memorySrs)!==g.evidence)throw Error('grade duplicated or lost');
    }""",graded)
    assert not errors,errors
    print(engine.name+' V2 full-mode traversal PASS: actual prerequisite sequence, partial assembly, reveal, partial compound, reward, pending grade and grade once',flush=True)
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
