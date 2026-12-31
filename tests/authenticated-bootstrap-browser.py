"""Authenticated legacy bootstrap using real production JS and native browser storage.
Synthetic API only: no real account, no production writes, no enabled V2 flags.
"""
import re
from pathlib import Path
from urllib.parse import urlsplit, unquote
import mimetypes
import copy
import json
import os
import subprocess
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]/'public'
ORIGIN='http://localhost:9474'
OWNER='synthetic-existing-player'
KEY='hanzi-garden-v1'

def check(engine):
    launch={}
    if engine.name=='chromium' and os.environ.get('HH_TEST_CHROMIUM'):launch['executable_path']=os.environ['HH_TEST_CHROMIUM']
    browser=engine.launch(**launch)
    context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce',service_workers='block')
    account={'owner':OWNER,'revision':1,'data':{KEY:{'好':{'h':'好','p':'hǎo','m':'tốt','tier':1,'seen':2,'wrong':0,'upgradeTimes':[{'tier':1,'at':123}]} }},'receipts':{}}
    errors=[]; posts=[]; faults={'script':False,'sync':False,'write':False,'recallOff':False,'transportRead':0}; rejected=[]
    def serve(route):
        path=unquote(urlsplit(route.request.url).path).lstrip('/') or 'index.html'
        if path=='api/progress':
            if route.request.method=='GET' and faults['transportRead']>0:
                faults['transportRead']-=1
                route.abort('failed');return
            headers={'X-HH-Hosting':'standalone','Cache-Control':'no-store'}
            if faults['sync']:
                route.fulfill(status=503,headers={**headers,'X-HH-Progress-Error':'save-unverified'},json={});return
            if route.request.method=='POST':
                body=route.request.post_data_json
                assert body['owner']==OWNER
                if body['revision']!=account['revision']:
                    route.fulfill(status=409,headers=headers,json={});return
                # Validate actual runtime-generated data with the real Worker
                # portable validator, not an unconditional mock acceptance.
                check=subprocess.run(['node','--input-type=module','-e',
                    "import {validateTransferData} from './worker/portable-progress-validation.mjs'; import {readFileSync} from 'node:fs'; validateTransferData(JSON.parse(readFileSync(0,'utf8')));"],
                    input=json.dumps(body['data']),text=True,capture_output=True,cwd=ROOT.parent)
                assert check.returncode==0,check.stderr
                if faults['write']:
                    rejected.append(copy.deepcopy(body))
                    route.fulfill(status=400,headers={**headers,'X-HH-Progress-Error':'PORTABLE-BOARD'},json={});return
                posts.append(copy.deepcopy(body))
                account.update(revision=account['revision']+1,data=body['data'])
                account['receipts'][body['device']]=body['mutation']
                route.fulfill(status=200,headers=headers,json={});return
            route.fulfill(status=200,headers=headers,json=account);return
        file=ROOT/path
        if not file.is_file() or not file.resolve().is_relative_to(ROOT):
            route.fulfill(status=404,body='missing');return
        if path=='index.html' and faults['script']:
            # A changed file always ships with a new content hash in the shell.
            html=re.sub(r'("hsk\.js":")[0-9a-f]+"',r'\1fault"',file.read_text())
            route.fulfill(status=200,content_type='text/html',body=html);return
        if path=='hsk.js' and faults['script']:
            route.fulfill(status=200,content_type='text/javascript',body="throw Error('synthetic boot fault');");return
        if path=='cloud-save.js' and faults['recallOff']:
            source=file.read_text()
            route.fulfill(status=200,content_type='text/javascript',body=source.replace('const SMART_REVIEW_ACCOUNT_ENABLED=true;','const SMART_REVIEW_ACCOUNT_ENABLED=false;'));return
        kind='text/javascript' if file.suffix in ('.js','.mjs') else mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
        route.fulfill(status=200,content_type=kind,body=file.read_bytes())
    context.route(ORIGIN+'/**',serve)
    page=context.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    def boot():
        # A disabled retry button means an in-shell retry is still syncing, not a settled failure.
        page.wait_for_function("document.getElementById('app-loading').hidden || (!document.getElementById('app-loading-retry').hidden && !document.getElementById('app-loading-retry').disabled)",timeout=60000)
        assert page.locator('#app-loading').is_hidden(),(engine.name,page.locator('#app-loading-status').text_content(),errors)
        assert page.evaluate("appReady && standaloneHosting && !v2Gameplay && !legacyFailure && scope===onlineOwner")
        assert page.evaluate("SRS_ACTIVE && !SMART_REVIEW_PREVIEW_ENABLED")  # FSRS scheduling active since 2026-12-19; preview gate stays closed
        assert page.evaluate("SMART_REVIEW_ACCOUNT_ENABLED ? (!!smartReviewRuntime?.accountCommit && !!smartReviewRuntime?.checkpoint && !!smartReviewRuntime?.cumulative && !smartReviewRuntime?.localCommit) : !smartReviewRuntime"), (engine.name, errors)
        assert page.evaluate("book['好'].seen")==2
    # Read the actual durable revision even when the application cannot boot.
    # The partition must never be reconstructed from the now-redundant raw
    # Web Storage source or from a mirror hydrated only in memory.
    def durable_account():
        return page.evaluate("""async owner=>{
            const {manifest,values}=await readLegacyIDB(owner);
            if(!manifest||manifest.owner!==owner||!legacyIDBSourceCurrent(owner,manifest))
                throw Error('missing or inconsistent native durable save');
            return JSON.parse(values[0]);
        }""",OWNER)
    try:
        # Fail the first real fetch, then verify the signed-in bootstrap retries
        # without replacing the current account or its progress.
        faults['transportRead']=1
        page.goto(ORIGIN+'/#learn')
        boot()
        assert faults['transportRead']==0
        page.goto(ORIGIN+'/#lesson/1')
        boot()
        page.locator('#startlesson').click()
        page.wait_for_function("location.hash.startsWith('#play/') && !!playSession")
        # Persist an actual board, then reopen the same route and storage.
        # Generate real shadow memory evidence, which uses quoted JSON keys.
        event=page.evaluate("""()=>{const item=book['好'];const event=[Date.now(),'synthetic-memory-round',3,'assembly'];if(!srsRecordItem(item,'assembly',event,Date.now()+SRS_DAY))throw Error('no memory observation');persist();return event}""")
        page.evaluate("async()=>{await sync()}")
        # Legacy (non-v2) path stores bounded evidence in events, not retained observations.
        assert event in account['data'][KEY]['好']['memorySrs']['assembly']['events']
        page.evaluate("async()=>{savePlayState();await sync();}")
        state=page.evaluate("({session:playSession.id,token:roundToken,selected:JSON.stringify(selected)})")
        page.reload()
        boot()
        assert page.evaluate("({session:playSession.id,token:roundToken,selected:JSON.stringify(selected)})")==state
        assert page.evaluate("book['好'].memorySrs.assembly.events.some(e=>e[1]==='synthetic-memory-round')")
        assert not errors,errors
        # Canonical radical match in an isolated review fixture: native click,
        # checkpoint sync, reload with pending detail, no shape rewards or premature grading.
        page.evaluate("()=>go('#review')")
        page.wait_for_function("currentView==='review' && activePageRoute==='#review'")
        target=page.evaluate("""()=>{const d=cardFor('你'),s=makeSession({type:'review',selection:true,ids:[1],reviewIds:[cardId(d)],origin:'#review'}),g=groupsForSession(s);
          s.index=s.activities.findIndex(a=>a.key==='radicals');const board=g.radicals.findIndex(b=>b.some(x=>x.radical));
          if(s.index<0||board<0||g.radicals.flat().some(x=>x.componentOnly))throw Error('Expected canonical radicals');
          s.page=2*board+1;
          navigationData.sessions[s.id]=s;navPersist();go(sessionLink(s));return {id:s.id,index:s.index,page:s.page}}""")
        page.wait_for_function("(s)=>currentView==='play'&&playSession?.id===s.id&&playSession.index===s.index&&playSession.page===s.page&&activePageRoute===location.hash&&mode===1&&tiles.every(t=>t.d.radical&&!t.d.componentOnly)&&tiles.length>0",arg=target)
        pair=page.evaluate("""()=>{const first=tiles.findIndex(t=>t.d.radical),second=tiles.findIndex((t,j)=>j!==first&&matchingTiles(tiles[first],t));
          if(first<0||second<0)throw Error('No radical pair');return [first,second,cardId(tiles[first].d),roundToken]}""")
        page.locator('#board [data-i="'+str(pair[0])+'"]').click()
        assert page.evaluate("({selected,token:roundToken,fenced:gameStorage.fenced})")=={'selected':[pair[0]],'token':pair[3],'fenced':False}, (errors,page.locator('#app-loading-status').text_content())
        page.locator('#board [data-i="'+str(pair[1])+'"]').click()
        page.wait_for_function("document.querySelector('#detail').open")
        assert page.locator('#review-grade').is_visible()
        assert page.evaluate("playSession.pendingGrade") == pair[2]
        assert page.locator('#detailbody').get_by_text('Nhận diện hình dạng',exact=True).count()==0
        assert page.evaluate("!playSession.recall?.answers?.[playSession.pendingGrade] && !Object.keys(book).some(k=>k.startsWith('shape-'))")
        state=page.evaluate("({id:playSession.id,token:roundToken,matched})")
        page.evaluate("async()=>{savePlayState();await sync();}")
        page.reload()
        boot()
        assert page.evaluate("({id:playSession.id,token:roundToken,matched})")==state
        assert page.locator('#review-grade').is_visible()
        assert page.evaluate("playSession.pendingGrade") == pair[2]
        assert page.locator('#detailbody').get_by_text('Nhận diện hình dạng',exact=True).count()==0
        page.locator('#grade-yes').click()
        assert page.evaluate("!playSession.pendingGrade && !Object.keys(book).some(k=>k.startsWith('shape-'))")
        assert not errors,errors
        # A script failure must block startup with a code, not proceed with
        # half-loaded definitions. Retry without clearing learner data.
        faults['script']=True
        page.goto(ORIGIN+'/?bootFault=1#learn')
        page.wait_for_function("!document.getElementById('app-loading-retry').hidden",timeout=60000)
        assert 'BOOT-RUNTIME-hsk' in page.locator('#app-loading-status').text_content()
        assert page.evaluate("!appReady")
        assert durable_account()['好']['seen']==2
        faults['script']=False
        page.locator('#app-loading-retry').click()
        boot()
        assert 'hhRetry=' in page.url
        # A failing account read must keep the local account intact.
        faults['sync']=True
        n=len(posts)
        page.reload()
        page.wait_for_function("!document.getElementById('app-loading-retry').hidden",timeout=60000)
        assert 'SYNC-READ-503' in page.locator('#app-loading-status').text_content()
        assert len(posts)==n
        assert durable_account()['好']['seen']==2
        faults['sync']=False
        # Plain gateway errors now open the verified local copy; an unverified
        # server save is not transient, so retry is a fresh boot, never a write.
        page.locator('#app-loading-retry').click()
        boot()
        assert 'hhRetry=' in page.url and len(posts)==n
        # A valid unsynced local change plus HTTP 400 must not trap the user
        # behind the startup overlay or overwrite the acknowledged baseline.
        faults['write']=True
        page.evaluate("""async()=>{
            gameStorage.runAction(()=>{
                const key='hanzi-garden-progress-v2',p=JSON.parse(gameStorage.getItem(key)||'{}');
                p.xp=123;gameStorage.setItem(key,JSON.stringify(p));
            });
            await settleLegacyIDB();
        }""")
        page.reload()
        boot()
        # Warm boot may display the verified local snapshot before the deferred
        # upload. Wait for the actual rejection; do not accept a missing POST.
        page.wait_for_function("syncWriteBlocked === 'WRITE-400-PORTABLE-BOARD' && !running",timeout=60000)
        assert page.evaluate("syncWriteBlocked")== 'WRITE-400-PORTABLE-BOARD'
        assert page.evaluate("JSON.parse(gameStorage.getItem('hanzi-garden-progress-v2')).xp")==123
        assert rejected
        assert account['data'].get('hanzi-garden-progress-v2',{}).get('xp')!=123
        assert page.evaluate("!!document.querySelector('#sync-now')&&!document.querySelector('#sync-now').hidden")
        faults['write']=False
        page.evaluate("()=>sync().catch(syncError)")
        page.wait_for_function("appReady && !syncWriteBlocked",timeout=60000)
        assert account['data']['hanzi-garden-progress-v2']['xp']==123
        assert page.evaluate("book['好'].seen")==2
        # Simulate returning to the prior feature-off build without deleting
        # any account storage. The production provider is not touched.
        if page.evaluate("SMART_REVIEW_ACCOUNT_ENABLED"):
            before=copy.deepcopy(account['data'])
            faults['recallOff']=True
            page.reload()
            boot()
            assert page.evaluate("!SMART_REVIEW_ACCOUNT_ENABLED && !smartReviewRuntime")
            assert account['data']==before
            assert page.evaluate("book['好'].memorySrs.assembly.events.some(e=>e[1]==='synthetic-memory-round')")
            faults['recallOff']=False
            page.reload()
            boot()
            assert page.evaluate("SMART_REVIEW_ACCOUNT_ENABLED && !!smartReviewRuntime?.accountCommit")
            assert account['data']==before
        print('PASS',engine.name,'authenticated bootstrap, feature gate/rollback fixture, board reopen, payload, script retry, 503 and rejected 400 recovery',flush=True)
    finally:
        context.close()
        browser.close()

with sync_playwright() as p:
    for engine in (p.chromium,p.webkit):
        check(engine)
