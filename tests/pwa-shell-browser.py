"""Real HTTP + service worker + Cache Storage + native IndexedDB (no route mocks).
Test-only V2 and shell flags, synthetic guest API. Not an installed iOS test."""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import functools, shutil, subprocess, time, socket
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def prepare(folder):
    subprocess.run(['node',str(root/'scripts/prepare-pwa-shell.mjs'),str(folder),'--qa-public-offline-navigation'],check=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
    def do_GET(self):
        self.server.requested.append(self.path.split('?')[0])
        # Browser offline emulation does not necessarily block worker-originated
        # fetches on every engine. Also sever the real local HTTP response.
        if self.server.disconnected:
            self.close_connection=True
            try:self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:pass
            return
        if self.path.startswith('/api/') or self.path.startswith('/auth/'):
            self.send_response(401);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(b'{}');return
        return super().do_GET()
def check(engine):
    with TemporaryDirectory() as tmp:
        folder=Path(tmp)
        for f in (root/'public').iterdir():
            if f.is_file():shutil.copyfile(f,folder/f.name)
        (folder/'assets').symlink_to(root/'public/assets',target_is_directory=True)
        html=folder/'index.html';cloud=folder/'cloud-save.js'
        assert 'const PWA_SHELL_ENABLED=false;' in html.read_text()
        assert 'const STORAGE_V2_GAMEPLAY_ENABLED=false;' in cloud.read_text()
        html.write_text(html.read_text().replace('const PWA_SHELL_ENABLED=false;','const PWA_SHELL_ENABLED=true;'))
        cloud.write_text(cloud.read_text().replace('const STORAGE_V2_GAMEPLAY_ENABLED=false;','const STORAGE_V2_GAMEPLAY_ENABLED=true;'))
        prepare(folder)
        server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=tmp))
        server.requested=[];server.disconnected=False
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        origin='http://127.0.0.1:'+str(server.server_port)
        browser=engine.launch()
        ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='allow')
        try:
            page=ctx.new_page()
            page.goto(origin+'/index.html#lesson/1')
            page.wait_for_function("appReady && !v2Gameplay.state().pending")
            page.evaluate("navigator.serviceWorker.ready")
            page.reload()
            page.wait_for_function("navigator.serviceWorker.controller && appReady && !v2Gameplay.state().pending")
            old=page.evaluate("async()=> (await caches.keys()).filter(k=>k.startsWith('hh-static-shell-v1-'))")
            assert len(old)==1,old
            assert page.evaluate("""async()=>{
                const r=await fetch('/api/progress/v2?discover=1');
                return r.status===401 && !(await caches.match('/api/progress/v2?discover=1')) && !(await caches.match('/auth/google/session'));
            }""")
            # Optional media: verify exact image and recorded speech bytes, then
            # exercise offline replay including Safari-style byte ranges.
            media=['/assets/hsk/approved-today.webp','/assets/mandarin/4e00-4e0b.mp3','/assets/audio/warm-lane-48s.wav',
                   '/assets/hsk/part-5c0f.webp','/assets/hsk/modern-feel.webp']
            sizes=page.evaluate("""async paths=>Promise.all(paths.map(async p=>{
              const r=await fetch(p+'?v=qa');if(!r.ok)throw Error('media '+p);
              const b=await r.arrayBuffer();return b.byteLength;
            }))""",media)
            assert all(n>0 for n in sizes)
            page.locator('#startlesson').click()
            page.wait_for_function("currentView==='play' && !v2Gameplay.state().pending")
            # Disconnect the real HTTP origin for every browser and worker request.
            # WebKit's emulated offline switch can block worker responses too.
            server.disconnected=True
            page.evaluate("""async ({paths,sizes})=>{
              for(let i=0;i<paths.length;i++){
                const r=await fetch(paths[i]+'?v=offline');if(!r.ok||(await r.arrayBuffer()).byteLength!==sizes[i])throw Error('offline media missing '+paths[i]);
              }
              for(const path of paths.slice(3)){
                const img=new Image();img.src=path+'?v=leaf-opinion-1';await img.decode();
                if(img.naturalWidth!==512||img.naturalHeight!==512)throw Error('offline image dimensions '+path);
              }
              const p=paths[1],range=await fetch(p,{headers:{Range:'bytes=0-15'}});
              if(range.status!==206||range.headers.get('Content-Range')!=='bytes 0-15/'+sizes[1]||(await range.arrayBuffer()).byteLength!==16)throw Error('offline range failed');
              const full=await fetch(p),bytes=await full.arrayBuffer();
              const a=new OfflineAudioContext(1,44100,44100);if(!(await a.decodeAudioData(bytes)).duration)throw Error('offline recording decode failed');
              const bad=await fetch(p,{headers:{Range:'bytes='+sizes[1]+'-'}});if(bad.status!==416)throw Error('invalid range accepted');
              const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('hh-static-shell-v1-')));
              if(!await cache.delete('/style.css')||await cache.match('/style.css'))throw Error('cache eviction not exercised');
              let missing=false;try{await fetch('/style.css?v=qa')}catch{missing=true}if(!missing)throw Error('missing offline shell accepted');
            }""",{'paths':media,'sizes':sizes})
            # Restore only a byte-identical core entry while online, then
            # disconnect again before gameplay checkpoint and reload.
            server.disconnected=False
            assert page.evaluate("async()=> (await fetch('/style.css?v=repair')).ok")
            server.disconnected=True
            state=page.evaluate("""async()=>{
              const i=tiles.findIndex(t=>!t.done);pick(i);await v2Gameplay.settled();
              let rejected=false;try{await fetch('/api/progress/v2?discover=1')}catch{rejected=true}
              if(!rejected)throw Error('API unexpectedly available offline');
              return {session:playSession.id,token:roundToken,selected:JSON.stringify(selected)};
            }""")
            page.reload()
            page.wait_for_function("appReady && !v2Gameplay.state().pending && !!playSession")
            page.evaluate("""s=>{
              if(scope!=='guest'||playSession.id!==s.session||roundToken!==s.token||JSON.stringify(selected)!==s.selected)throw Error('offline checkpoint lost');
            }""",state)
            server.disconnected=False
            # Reject a partially served release, without corrupting the active one.
            original=html.read_text();css=folder/'style.css';original_css=css.read_bytes()
            html.write_text(original.replace('<title>Hẻm Hanzi</title>','<title>Hẻm Hanzi broken QA</title>'))
            prepare(folder);css.write_bytes(original_css+b'\n/* corrupt release */')
            server.requested.clear()
            page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();try{await r.update()}catch{}}")
            for _ in range(120):
                if '/style.css' in server.requested:break
                page.wait_for_timeout(250)
            assert '/style.css' in server.requested,'failed install was not exercised'
            page.wait_for_function("async()=>{const r=await navigator.serviceWorker.getRegistration();return !r.installing&&!r.waiting&&(await caches.keys()).filter(k=>k.startsWith('hh-static-shell-v1-')).length===1}")
            assert page.title()=='Hẻm Hanzi'
            css.write_bytes(original_css);html.write_text(original)
            # Reload can momentarily leave zero controlled clients. Keep a passive
            # document on the old worker without booting a second game session.
            (folder/'hold.html').write_text('<!doctype html><title>Old client</title>')
            hold=ctx.new_page()
            hold.goto(origin+'/hold.html')
            assert hold.evaluate("""()=>{
              window.originalController=navigator.serviceWorker.controller;
              window.changedController=false;
              navigator.serviceWorker.addEventListener('controllerchange',()=>window.changedController=true);
              return !!window.originalController;
            }""")
            # Simulate next release on same HTTP origin. Old client must not
            # mix new shell assets before natural activation.
            html.write_text(html.read_text().replace('<title>Hẻm Hanzi</title>','<title>Hẻm Hanzi QA next</title>'))
            prepare(folder)
            hold.evaluate("async()=>{window.registration=await navigator.serviceWorker.getRegistration();await window.registration.update()}")
            hold.wait_for_function("!!window.registration.waiting && window.registration.waiting.state==='installed'")
            assert page.title()=='Hẻm Hanzi'
            page.reload()
            page.wait_for_function("appReady && !v2Gameplay.state().pending")
            assert page.title()=='Hẻm Hanzi'
            assert len(page.evaluate("async()=> (await caches.keys()).filter(k=>k.startsWith('hh-static-shell-v1-'))"))==2
            assert hold.evaluate("!window.changedController && navigator.serviceWorker.controller===window.originalController")
            hold.wait_for_function("!!window.registration.waiting && window.registration.waiting.state==='installed'")
            hold.close()
            page.close()
            time.sleep(1)
            # New empty page in same profile; wait for old clients to leave.
            page=ctx.new_page()
            page.goto(origin+'/index.html#play/'+state['session'])
            page.wait_for_function("appReady && !v2Gameplay.state().pending")
            # Worker activation is asynchronous; a new navigation can race it.
            for _ in range(20):
                if page.title()=='Hẻm Hanzi QA next':break
                page.close();time.sleep(.5);page=ctx.new_page()
                page.goto(origin+'/index.html#play/'+state['session'])
                page.wait_for_function("appReady && !v2Gameplay.state().pending")
            assert page.title()=='Hẻm Hanzi QA next'
            page.evaluate("""s=>{
              if(playSession.id!==s.session||roundToken!==s.token||JSON.stringify(selected)!==s.selected)throw Error('update lost checkpoint');
            }""",state)
            page.wait_for_function("async()=> (await caches.keys()).filter(k=>k.startsWith('hh-static-shell-v1-')).length===1")
            print(engine.name+' verified offline shell/checkpoint and natural update PASS',flush=True)
        finally:
            ctx.close();browser.close();server.shutdown();server.server_close();thread.join()
if __name__=='__main__':
    with sync_playwright() as p:
        for engine in [p.chromium,p.webkit]:check(engine)
