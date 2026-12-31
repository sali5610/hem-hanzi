"""Real HTTP + actual legacy learner, native Cache Storage/IDB and SW.
No real login, learner data, or cloud writes. Optional small-media QA fixture
is for local source-only checkouts; the release job uses the full asset tree.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
import base64, copy, functools, gzip, json, os, re, shutil, socket, subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
owner='offline-fixture-owner'
key='hanzi-garden-v1'
nav='hanzi-match-navigation-v1'

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
    def send_body(self, status, body, content='text/html; charset=utf-8', **headers):
        self.send_response(status)
        self.send_header('Content-Type',content)
        self.send_header('Content-Length',str(len(body)))
        for k,v in headers.items(): self.send_header(k,v)
        self.end_headers()
        self.wfile.write(body)
    def disconnect(self):
        if not self.server.disconnected:return False
        self.close_connection=True
        try:self.connection.shutdown(socket.SHUT_RDWR)
        except OSError:pass
        return True
    def do_GET(self):
        if self.disconnect():return
        path=urlsplit(self.path).path
        if path=='/api/progress':
            if not self.server.signed_in:
                self.send_body(401,b'{}','application/json',**{'X-HH-Hosting':'standalone'});return
            if getattr(self.server,'packed',False) and self.headers.get('X-HH-Progress-Protocol')=='2':
                body=copy.deepcopy(self.server.account);raw=json.dumps(body.pop('data'),ensure_ascii=False).encode()
                body['packed']=['hanzi-gzip-json-v1',len(raw),base64.b64encode(gzip.compress(raw)).decode()]
                self.send_body(200,json.dumps(body).encode(),'application/json',**{'X-HH-Hosting':'standalone','X-HH-Progress-Packed':'1'});return
            self.send_body(200,json.dumps(self.server.account).encode(),'application/json',**{'X-HH-Hosting':'standalone'});return
        if path in ('/','/index.html'):
            if not self.server.signed_in:
                self.send_body(200,b'<html><title>Fixture login</title>Log in</html>');return
            html=(Path(self.directory)/'index.html').read_text().replace('<html ','<html data-hh-hosting="standalone" ',1)
            self.send_body(200,html.encode(),**{'X-HH-Shell':'direct-v1'});return
        if path=='/hh-offline-shell.html' and (not self.server.signed_in or self.headers.get('X-HH-Offline-Shell')!='1'):
            self.send_body(401,b'');return
        if path.startswith('/auth/') or path.startswith('/api/'):
            self.send_body(401,b'{}','application/json');return
        return super().do_GET()
    def do_POST(self):
        if self.disconnect():return
        if urlsplit(self.path).path!='/api/progress' or not self.server.signed_in:
            self.send_body(401,b'{}','application/json');return
        body=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        account=self.server.account
        if body['owner']!=owner or body['revision']!=account['revision'] or body['epoch']!=(account['receipts'].get('reset') or ''):
            self.send_body(409,b'{}','application/json');return
        # Use the actual server portable validator for every submitted snapshot.
        check=subprocess.run(['node','--input-type=module','-e',
            "import {validateTransferData} from './worker/portable-progress-validation.mjs'; import {readFileSync} from 'node:fs'; validateTransferData(JSON.parse(readFileSync(0,'utf8')));"],
            input=json.dumps(body['data']),text=True,capture_output=True,cwd=root)
        if check.returncode:
            self.server.rejected.append(check.stderr)
            self.send_body(400,b'{}','application/json');return
        self.server.posts.append(copy.deepcopy(body))
        account.update(revision=account['revision']+1,data=body['data'])
        account['receipts'][body['device']]=body['mutation']
        self.send_body(200,b'{}','application/json')

def prepare(folder):
    for f in (root/'public').iterdir():
        if f.is_file():shutil.copyfile(f,folder/f.name)
    if os.environ.get('HH_OFFLINE_TEST_SMALL_MEDIA')=='1':
        # Synthetic assets only: tests game state, SW, storage and CAS, not
        # artwork/audio quality. CI uses the real full media directory.
        paths={'favicon.svg','apple-touch-icon.png','assets/hanzi-loading.gif','assets/review-kitten.webp','assets/hsk/fixture.webp'}
        for css in folder.glob('*.css'):
            paths.update(re.findall(r"""url\(\s*['"]?(assets/[^'"\)\s?#]+)""",css.read_text()))
        (folder/'assets/pho').mkdir(parents=True,exist_ok=True)
        png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+eZ3sAAAAASUVORK5CYII=')
        for name in paths:
            path=folder/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(png)
        fixture=folder/'assets/living-world/recovery-fixture.json'
        fixture.parent.mkdir(parents=True,exist_ok=True);fixture.write_text('{}')
        media='/assets/hsk/fixture.webp'
    else:
        (folder/'assets').symlink_to(root/'public/assets',target_is_directory=True)
        media='/assets/hsk/approved-today.webp'
    subprocess.run(['node',str(root/'scripts/prepare-pwa-shell.mjs'),str(folder),'--standalone-offline-navigation'],check=True)
    return media

def check(engine):
    with TemporaryDirectory() as tmp, TemporaryDirectory() as profile:
        folder=Path(tmp)/'public';folder.mkdir();(Path(tmp)/'worker').mkdir();media=prepare(folder)
        server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(folder)))
        server.disconnected=False;server.signed_in=True;server.posts=[];server.rejected=[]
        server.account={'owner':owner,'revision':1,'data':{key:{'好':{'h':'好','p':'hǎo','m':'tốt','tier':1,'seen':2,'wrong':0}}},'receipts':{}}
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        origin='http://127.0.0.1:'+str(server.server_port)
        launch={}
        if engine.name=='chromium' and os.environ.get('HH_TEST_CHROMIUM'):launch['executable_path']=os.environ['HH_TEST_CHROMIUM']
        persistent=os.environ.get('HH_OFFLINE_TEST_PERSISTENT')=='1'
        browser=None if persistent else engine.launch(**launch)
        errors=[]
        def open_context():
            options=dict(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='allow')
            context=engine.launch_persistent_context(profile,**launch,**options) if persistent else browser.new_context(**options)
            context.route('https://**',lambda route:route.abort()) # no external dependencies
            tab=context.pages[0] if context.pages else context.new_page()
            tab.on('pageerror',lambda error:errors.append(str(error)))
            return context,tab
        ctx,page=open_context()
        try:
            page.goto(origin+'/#lesson/1',wait_until='domcontentloaded')
            page.wait_for_function('typeof appReady!=="undefined" && appReady',timeout=60000)
            page.wait_for_function('async()=>(await navigator.serviceWorker.getRegistration())?.active?.state==="activated"',timeout=120000)
            # Establish a verified, settled online baseline before measuring
            # normal PWA reopen. Do not abort a fixture POST by reloading an
            # uncontrolled document while its boot/receipt exchange is active.
            def settle_online():
                page.wait_for_function('typeof appReady!=="undefined" && appReady',timeout=60000)
                page.evaluate('async()=>{await sync()}')
                page.wait_for_function('!running && !queued && !syncWriteBlocked && !legacyFailure && offlineAdmissionCurrent()',timeout=60000)
            settle_online()
            # Chromium may route a navigation straight after activation to the
            # network. Wait for each uncontrolled document to settle before retry.
            try:
                for attempt in range(15):
                    page.reload(wait_until='domcontentloaded')
                    if page.evaluate('!!navigator.serviceWorker.controller'):break
                    settle_online()
                    page.wait_for_timeout(1000)
                page.wait_for_function('navigator.serviceWorker.controller && typeof appReady!=="undefined" && appReady',timeout=60000)
            except Exception as error:
                diagnostic=page.evaluate("""()=>({controller:!!navigator.serviceWorker.controller,
                  appReady:typeof appReady!=='undefined'&&appReady,bootStage:typeof bootStage!=='undefined'?bootStage:null,
                  running:typeof running!=='undefined'&&running,writeBlocked:typeof syncWriteBlocked!=='undefined'?syncWriteBlocked:null,
                  loading:document.querySelector('#app-loading-status')?.textContent})""")
                raise AssertionError((engine.name,'native reopen failed',diagnostic,errors,len(server.posts),server.rejected)) from error
            page.wait_for_function("document.querySelector('#offline-media-status').textContent==='Đã sẵn sàng học ngoại tuyến'",timeout=180000)
            assert page.evaluate('offlineAdmissionCurrent() && !offlineMode && scope===onlineOwner')
            assert page.evaluate("""async()=> !(await caches.match('/')) && !(await caches.match('/api/progress')) && !(await caches.match('/auth/google/session'))""")
            assert page.evaluate('async p=>!!(await caches.match(p))',media)
            # Deny every large account Web Storage write. Real gameplay
            # storage must commit in native IndexedDB instead, and the same
            # logical data must survive worker activation and a cold reopen.
            packed_snapshot=page.evaluate('''async()=>{
                const original=Storage.prototype.setItem;
                let refusals=0;
                Storage.prototype.setItem=function(k,v){
                    if(k.startsWith('hanzi-user:'+scope+':')&&v.length>32768){
                        refusals++;
                        throw new DOMException('fixture quota','QuotaExceededError');
                    }
                    return original.call(this,k,v);
                };
                try{
                    navigationData.reading=Object.fromEntries(Array.from({length:1500},(_,i)=>
                        ['fixture-'+i,{at:1000,hints:['Giải nghĩa chữ Hán','𠮷 🐱'],answer:'synthetic'}]));
                    navPersist();
                    await settleLegacyIDB();
                    if(refusals||gameStorage.fenced||legacyIDBPending()||!legacyIDB||
                        !localStorage.getItem(legacyIDB.markerKey).startsWith('!HH-LEGACY-IDB1:'))
                        throw Error('native IndexedDB save did not bypass localStorage quota');
                    return JSON.stringify(navigationData.reading);
                }finally{Storage.prototype.setItem=original;}
            }''')
            settle_online()
            # Force an error after real native IDB chunk requests, before
            # publishing the revision. The exact in-memory draft can be
            # exported and retried; the previous transaction is still intact.
            packed_snapshot=page.evaluate('''async()=>{
                const original=IDBObjectStore.prototype.put;
                const previous=legacyIDB.manifest.rev;
                IDBObjectStore.prototype.put=function(value,key){
                    if(String(key).endsWith(':manifest'))throw new DOMException('fixture quota','QuotaExceededError');
                    return original.call(this,value,key);
                };
                try{
                    navigationData.reading['fixture-recovery']={at:1001,hints:['未保存'],answer:'pending'};
                    navPersist();
                    let failed=false;
                    try{await settleLegacyIDB()}catch(e){failed=e.name==='QuotaExceededError'}
                    const stored=await readLegacyIDB(scope);
                    if(!failed||!gameStorage.fenced||stored.manifest.rev!==previous||
                       JSON.parse(stored.values[3]).reading['fixture-recovery']||
                       document.getElementById('app-loading-backup').hidden||
                       !JSON.parse(JSON.parse(legacyRecoveryArchive()).partitions[saveKeys[3]]).reading['fixture-recovery'])
                        throw Error('native IDB abort did not retain recovery draft');
                    return JSON.stringify(navigationData.reading);
                }finally{IDBObjectStore.prototype.put=original;}
            }''')
            page.locator('#app-loading-retry').click()
            page.wait_for_function('typeof appReady!=="undefined" && appReady && !legacyReloadPending && !legacyFailure && !legacyIDBPending() && !!navigationData.reading["fixture-recovery"]',timeout=60000)
            assert page.evaluate('JSON.stringify(navigationData.reading)')==packed_snapshot
            settle_online()
            # Explicit recovery exercises the actual worker and native cache.
            # The injected quota persists until that worker really removes a
            # verified optional entry. No simulated worker or cache deletion.
            if os.environ.get('HH_OFFLINE_TEST_SMALL_MEDIA')=='1':
                counts=page.evaluate("""async()=>{
                    const cache=await caches.open('hh-static-media-v1');
                    const shell=(await caches.keys()).find(k=>k.startsWith('hh-static-shell-v1-'));
                    return {media:(await cache.keys()).length,shell:(await (await caches.open(shell)).keys()).length};
                }""")
                packed_snapshot=page.evaluate("""async()=>{
                    const original=IDBObjectStore.prototype.put,send=shellMessage;
                    let fail=true;
                    IDBObjectStore.prototype.put=function(v,k){
                        if(fail&&String(k).endsWith(':manifest'))throw new DOMException('fixture quota','QuotaExceededError');
                        return original.call(this,v,k);
                    };
                    const cache=await caches.open('hh-static-media-v1'),before=(await cache.keys()).length;
                    shellMessage=async(...args)=>{
                        const result=await send(...args);
                        if(args[1]?.type==='hh-reclaim-optional-media'&&result.removed>0&&
                           (await cache.keys()).length<before)fail=false;
                        return result;
                    };
                    navigationData.reading['fixture-reclaim']={at:1002,hints:['保留'],answer:'pending'};
                    navPersist();
                    let failure=null;try{await settleLegacyIDB()}catch(e){failure={name:e.name,message:e.message}}
                    if(failure?.name!=='QuotaExceededError'||!legacyFailure||document.getElementById('app-loading-reclaim').hidden)
                        throw Error('explicit recovery control missing '+JSON.stringify({failure,storedError:legacyIDB?.error?.name,controller:!!navigator.serviceWorker.controller,visible:!document.getElementById('app-loading-reclaim').hidden}));
                    return JSON.stringify(navigationData.reading);
                }""")
                page.set_viewport_size({'width':320,'height':568})
                page.emulate_media(reduced_motion='no-preference')
                page.locator('#app-loading-reclaim').click()
                page.wait_for_function('typeof appReady!=="undefined" && appReady && !legacyReloadPending && !legacyFailure && !legacyIDBPending() && !!navigationData.reading["fixture-reclaim"]',timeout=60000)
                assert page.evaluate('JSON.stringify(navigationData.reading)')==packed_snapshot
                after=page.evaluate("""async()=>{
                    const cache=await caches.open('hh-static-media-v1');
                    const shell=(await caches.keys()).find(k=>k.startsWith('hh-static-shell-v1-'));
                    return {media:(await cache.keys()).length,shell:(await (await caches.open(shell)).keys()).length,
                        json:!!(await cache.match('/assets/living-world/recovery-fixture.json')),
                        pause:mediaRecoveryPauseRemaining()};
                }""")
                assert after['media']<counts['media'] and after['shell']==counts['shell'] and after['json'] and after['pause']>0,after
                settle_online()
                page.emulate_media(reduced_motion='reduce')
                page.set_viewport_size({'width':390,'height':844})
                print(engine.name+' injected IDB refusal recovery: real worker/cache, exact draft, shell/JSON preserved PASS',flush=True)
            # The pointer may be evicted independently of the durable DB.
            # A verified owner with an otherwise empty legacy view reattaches
            # the exact revision, rather than treating it as empty progress.
            original_pointer=page.evaluate("localStorage.getItem(legacyIDB.markerKey)")
            before_repair=copy.deepcopy(server.account)
            page.evaluate("localStorage.removeItem(legacyIDB.markerKey)")
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function('typeof appReady!=="undefined" && appReady && !legacyFailure && !legacyIDBPending()',timeout=60000)
            assert page.evaluate("localStorage.getItem(legacyIDB.markerKey)")==original_pointer
            assert page.evaluate("JSON.stringify(navigationData.reading)")==packed_snapshot
            settle_online()
            assert server.account==before_repair,'marker repair must not upload a duplicate'
            print(engine.name+' native IDB quota retry and lost-marker recovery PASS',flush=True)
            # Simulate a real installed worker from a release with no reader
            # declaration (browser can discover one independently of our
            # manifest preflight). It must never be activated on an IDB device.
            boot_file=folder/'cloud-save.js'
            old_boot=boot_file.read_text()
            # Preserve the actual normal bundle metadata for the same pair
            # gate that protects the production release.
            prior=Path(tmp)/'primary';prior.mkdir()
            for name in ['cloud-save.js','hh-release.json','hh-offline-shell.html']:
                shutil.copyfile(folder/name,prior/name)
            for name,directory in [('primary-config.json','primary'),('rollback-config.json','public')]:
                (Path(tmp)/name).write_text(json.dumps({'assets':{'directory':directory}}))
            current_release=page.locator('meta[name="hh-shell-release"]').get_attribute('content')
            boot_file.write_text(old_boot.replace('const legacyIDBReadVersions=[1];','// fixture: no legacy storage reader advertised'))
            try:
                subprocess.run(['node',str(root/'scripts/prepare-pwa-shell.mjs'),str(folder),'--standalone-offline-navigation'],check=True)
                incompatible=json.loads((folder/'hh-release.json').read_text())
                assert incompatible['legacyStorageReaders']==[]
                page.evaluate('async()=>{await (await navigator.serviceWorker.getRegistration()).update()}')
                page.wait_for_function('''async r=>{
                    const w=(await navigator.serviceWorker.getRegistration())?.waiting;
                    return w?.state==='installed'&&(await shellMessage(w,{type:'hh-shell-info'})).release===r;
                }''',arg=incompatible['release'],timeout=120000)
                result=page.evaluate('r=>applyShellUpdate(r)',incompatible['release'])
                assert 'chưa hỗ trợ bản lưu' in result.get('message',''),result
                assert page.locator('meta[name="hh-shell-release"]').get_attribute('content')==current_release
                assert page.evaluate("JSON.stringify(navigationData.reading)")==packed_snapshot
                print(engine.name+' incompatible worker activation blocked PASS',flush=True)
            finally:
                boot_file.write_text(old_boot)
            # Build a genuinely new release while the existing worker controls
            # this document; the actual snackbar CTA must update and reload,
            # preserving admission/progress and the verified media cache.
            # Simulate the expiration of the disposable fixture's media cooldown.
            if os.environ.get('HH_OFFLINE_TEST_SMALL_MEDIA')=='1':
                page.evaluate("localStorage.removeItem('hanzi-media-recovery-pause-v1')")
            old_release=page.locator('meta[name="hh-shell-release"]').get_attribute('content')
            account_before=copy.deepcopy(server.account)
            subprocess.run(['node',str(root/'scripts/prepare-legacy-idb-rollback.mjs'),'--prepare','--root',tmp],check=True)
            subprocess.run(['node',str(root/'scripts/prepare-pwa-shell.mjs'),str(folder),'--standalone-offline-navigation'],check=True)
            rollback_manifest=json.loads((folder/'hh-release.json').read_text())
            assert rollback_manifest['legacyStorageReaders']==[1]
            subprocess.run(['node',str(root/'scripts/check-legacy-idb-release-pair.mjs'),str(Path(tmp)/'primary-config.json'),str(Path(tmp)/'rollback-config.json')],check=True)
            new_release=rollback_manifest['release']
            assert new_release!=old_release
            server.packed=True
            page.evaluate('r=>window.noteLiveRelease(r)',new_release)
            page.wait_for_function("!document.querySelector('#system-notice').hidden && document.querySelector('#system-notice button').textContent==='Cập nhật ngay'",timeout=60000)
            # Recheck the guard before clicking; no in-flight write or game.
            page.wait_for_function('shellUpdateSafe()',timeout=30000)
            page.locator('#system-notice button').first.click()
            try:
                page.wait_for_function("""r=>document.querySelector('meta[name="hh-shell-release"]')?.content===r""",arg=new_release,timeout=120000)
            except Exception as error:
                diagnostic=page.evaluate("""async()=>{
                    const reg=await navigator.serviceWorker.getRegistration(),workers={};
                    for(const k of ['active','waiting','installing']){
                        const w=reg?.[k];if(w)workers[k]={state:w.state,info:await shellMessage(w,{type:'hh-shell-info'},1000).catch(()=>null)};
                    }
                    return {workers,notice:document.querySelector('#system-notice span')?.textContent,
                        loading:document.querySelector('#app-loading-status')?.textContent,
                        busy:typeof shellUpdateInProgress!=='undefined'&&shellUpdateInProgress,
                        manifest:await fetch('/hh-release.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>null)};
                }""")
                raise AssertionError((engine.name,'compatible update failed',diagnostic,errors)) from error
            page.wait_for_function('typeof appReady!=="undefined" && appReady && offlineAdmissionCurrent() && !running',timeout=60000)
            assert server.account==account_before,'update must not change saved progress'
            assert page.evaluate('legacyIDBMigrationEnabled===false'), 'actual rollback client must pause new migrations'
            print(engine.name+' compatible rollback worker update PASS',flush=True)
            assert page.evaluate("JSON.stringify(navigationData.reading)")==packed_snapshot,'update must restore exact native IndexedDB history'
            assert page.evaluate("legacyIDB && !legacyIDBPending() && localStorage.getItem(legacyIDB.markerKey).startsWith('!HH-LEGACY-IDB1:')")

            page.wait_for_function("document.querySelector('#offline-media-status').textContent==='Đã sẵn sàng học ngoại tuyến'",timeout=180000)
            assert page.evaluate('async p=>!!(await caches.match(p))',media)
            # Continue using the actual negotiated gzip read path.
            # Sever the real origin. Both the worker and document lose the API.
            server.disconnected=True
            page.evaluate('async()=>{try{await sync()}catch(e){syncError(e)}}')
            assert page.evaluate('offlineMode')
            # The persistent transport warning may overlap the start CTA.
            # Keep it visible and exercise a genuine click instead of dismissing it.
            page.wait_for_function("!document.querySelector('#system-notice').hidden")
            assert page.locator('#system-notice').evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
            for width in (320,390,820):
                page.set_viewport_size({'width':width,'height':844})
                geometry=page.locator('#system-notice').evaluate("""e=>{
                    const [label,action,close]=e.children;
                    const bar=e.getBoundingClientRect(),text=label.getBoundingClientRect();
                    const controls=[action,close].filter(el=>!el.hidden).map(el=>{
                        const r=el.getBoundingClientRect();
                        return {left:r.left,right:r.right,width:r.width,height:r.height,
                            hit:getComputedStyle(el).pointerEvents};
                    });
                    return {left:bar.left,right:bar.right,height:bar.height,text:text.width,controls,
                        close:close.getBoundingClientRect().width};
                }""")
                assert geometry['left']>=0 and geometry['right']<=width,geometry
                assert geometry['text']>=130 and geometry['height']<180,geometry
                assert geometry['close']==44,geometry
                assert all(c['left']>=geometry['left'] and c['right']<=geometry['right']
                           and c['height']>=44 and c['hit']=='auto' for c in geometry['controls']),geometry
            # The legacy checkpoint notice is a separate component; exercise
            # its actual caller and geometry, not just system-notice.
            page.evaluate('recallCheckpointNotice()')
            for width in (320,390,820):
                page.set_viewport_size({'width':width,'height':844})
                legacy=page.locator('#appnotice').evaluate('''e=>{
                    const r=e.getBoundingClientRect(),t=e.querySelector('span').getBoundingClientRect(),
                    b=e.querySelector('button'),a=b.getBoundingClientRect();
                    return {left:r.left,right:r.right,height:r.height,text:t.width,
                        actionLeft:a.left,actionRight:a.right,actionHeight:a.height,
                        hit:getComputedStyle(b).pointerEvents};
                }''')
                assert legacy['left']>=0 and legacy['right']<=width,legacy
                assert legacy['text']>=130 and legacy['height']<180,legacy
                assert legacy['actionLeft']>=legacy['left'] and legacy['actionRight']<=legacy['right'] and legacy['actionHeight']>=44 and legacy['hit']=='auto',legacy
            page.evaluate("document.querySelector('#appnotice').textContent=''")
            page.set_viewport_size({'width':390,'height':844})
            page.locator('#startlesson').click()
            page.wait_for_function("currentView==='play' && !!playSession")
            page.evaluate('()=>pick(tiles.findIndex(t=>!t.done))')
            page.evaluate('async()=>{await settleLegacyIDB()}')
            state=page.evaluate("""()=>({session:playSession.id,token:roundToken,selected:JSON.stringify(selected),raw:gameStorage.getItem('hanzi-match-navigation-v1')})""")
            assert state['raw'] and state['selected']!='[]'
            if persistent:
                # Close the actual browser context/process, and reopen the
                # same disk profile while the server is unreachable.
                resume_url=page.url
                ctx.close()
                ctx,page=open_context()
                page.goto(resume_url,wait_until='domcontentloaded')
            else:
                page.reload(wait_until='domcontentloaded')
            page.wait_for_function('typeof appReady!=="undefined" && appReady && offlineMode && !!playSession',timeout=60000)
            assert page.evaluate("""s=>playSession.id===s.session&&roundToken===s.token&&JSON.stringify(selected)===s.selected""",state)
            print(engine.name+(' persistent browser-process reopen' if persistent else ' offline reload')+' PASS',flush=True)
            # Every actual card illustration renders from the offline media pack.
            if os.environ.get('HH_OFFLINE_TEST_SMALL_MEDIA')!='1':
                art=page.evaluate('''async()=>{const src=[...new Set(hskCards.map(c=>/src="([^"]+)"/.exec(art(c,'tile-art'))?.[1]).filter(Boolean))],bad=[];
                  await Promise.all(src.map(u=>new Promise(r=>{const i=new Image();i.onload=()=>r();i.onerror=()=>{bad.push(u);r()};i.src=u})));return {total:src.length,bad}}''')
                assert art['total']>400 and not art['bad'],art
            assert page.evaluate("async p=>(await fetch(p)).ok",media)
            assert page.evaluate("async()=>{try{await fetch('/api/progress');return false}catch{return true}}")
            # Reconnection must flush once through real revision/receipt logic.
            server.disconnected=False
            page.evaluate("window.dispatchEvent(new Event('online'))")
            page.wait_for_function('!offlineMode && !running',timeout=60000)
            page.evaluate('async()=>{await sync()}')
            assert not server.rejected,server.rejected
            assert state['session'] in server.account['data'][nav]['sessions']
            n=len(server.posts);page.evaluate('async()=>{await sync()}');assert len(server.posts)==n
            # A successful online navigation to login is authoritative, not
            # replaced by the cached authenticated shell.
            server.signed_in=False
            page.reload(wait_until='domcontentloaded')
            assert page.title()=='Fixture login',errors
            print(engine.name+' standalone offline shell, real legacy board recovery and CAS reconnect PASS',flush=True)
        finally:
            ctx.close()
            if browser is not None:browser.close()
            server.shutdown();server.server_close();thread.join()

if __name__=='__main__':
    with sync_playwright() as p:
        engines=[p.chromium] if os.environ.get('HH_TEST_CHROMIUM') else [p.chromium,p.webkit]
        for engine in engines:check(engine)
