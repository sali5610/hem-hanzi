"""Authenticated legacy bootstrap using real production JS and native browser storage.
Synthetic API only: no real account, no production writes, no enabled V2 flags.
"""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import mimetypes
import copy
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]/'public'
ORIGIN='http://localhost:9474'
OWNER='synthetic-existing-player'
KEY='hanzi-garden-v1'

def check(engine):
    browser=engine.launch()
    context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    account={'owner':OWNER,'revision':1,'data':{KEY:{'好':{'h':'好','p':'hǎo','m':'tốt','tier':1,'seen':2,'wrong':0,'upgradeTimes':[{'tier':1,'at':123}]} }},'receipts':{}}
    errors=[]; posts=[]; faults={'script':False,'sync':False}
    def serve(route):
        path=unquote(urlsplit(route.request.url).path).lstrip('/') or 'index.html'
        if path=='api/progress':
            headers={'X-HH-Hosting':'standalone','Cache-Control':'no-store'}
            if faults['sync']:
                route.fulfill(status=503,headers=headers,json={});return
            if route.request.method=='POST':
                body=route.request.post_data_json
                assert body['owner']==OWNER
                if body['revision']!=account['revision']:
                    route.fulfill(status=409,headers=headers,json={});return
                posts.append(copy.deepcopy(body))
                account.update(revision=account['revision']+1,data=body['data'])
                account['receipts'][body['device']]=body['mutation']
                route.fulfill(status=200,headers=headers,json={});return
            route.fulfill(status=200,headers=headers,json=account);return
        file=ROOT/path
        if not file.is_file() or not file.resolve().is_relative_to(ROOT):
            route.fulfill(status=404,body='missing');return
        if path=='hsk.js' and faults['script']:
            route.fulfill(status=200,content_type='text/javascript',body="throw Error('synthetic boot fault');");return
        kind='text/javascript' if file.suffix in ('.js','.mjs') else mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
        route.fulfill(status=200,content_type=kind,body=file.read_bytes())
    context.route(ORIGIN+'/**',serve)
    page=context.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    def boot():
        page.wait_for_function("document.getElementById('app-loading').hidden || !document.getElementById('app-loading-retry').hidden",timeout=60000)
        assert page.locator('#app-loading').is_hidden(),(engine.name,page.locator('#app-loading-status').text_content(),errors)
        assert page.evaluate("appReady && standaloneHosting && !v2Gameplay && !legacyFailure && scope===onlineOwner")
        assert page.evaluate("book['好'].seen")==2
    try:
        page.goto(ORIGIN+'/#learn')
        boot()
        page.goto(ORIGIN+'/#lesson/1')
        boot()
        page.locator('#startlesson').click()
        page.wait_for_function("location.hash.startsWith('#play/') && !!playSession")
        # Persist an actual board, then reopen the same route and storage.
        page.evaluate("async()=>{savePlayState();await sync();}")
        state=page.evaluate("({session:playSession.id,token:roundToken,selected:JSON.stringify(selected)})")
        page.reload()
        boot()
        assert page.evaluate("({session:playSession.id,token:roundToken,selected:JSON.stringify(selected)})")==state
        assert not errors,errors
        # A script failure must block startup with a code, not proceed with
        # half-loaded definitions. Retry without clearing learner data.
        faults['script']=True
        page.goto(ORIGIN+'/?bootFault=1#learn')
        page.wait_for_function("!document.getElementById('app-loading-retry').hidden",timeout=60000)
        assert 'BOOT-RUNTIME-hsk' in page.locator('#app-loading-status').text_content()
        assert page.evaluate("!appReady")
        assert page.evaluate("(owner)=>JSON.parse(localStorage.getItem('hanzi-user:'+owner+':hanzi-garden-v1'))['好'].seen",OWNER)==2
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
        assert page.evaluate("(owner)=>JSON.parse(localStorage.getItem('hanzi-user:'+owner+':hanzi-garden-v1'))['好'].seen",OWNER)==2
        faults['sync']=False
        page.locator('#app-loading-retry').click()
        boot()
        print('PASS',engine.name,'authenticated existing account, board reopen, script retry and sync failure recovery',flush=True)
    finally:
        context.close()
        browser.close()

with sync_playwright() as p:
    for engine in (p.chromium,p.webkit):
        check(engine)
