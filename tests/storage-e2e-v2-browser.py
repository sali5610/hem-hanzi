"""Real app + IndexedDB + actual V2 HTTP routes + temporary Miniflare D1."""
from pathlib import Path
from urllib.parse import urlparse,unquote
import mimetypes,subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
def check(engine,origin):
    browser=engine.launch()
    owner='e2e-'+engine.name
    def new_context():
        return browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce',extra_http_headers={'x-test-owner':owner},service_workers='block')
    def serve(route):
        p=unquote(urlparse(route.request.url).path).lstrip('/') or 'index.html'
        if p.startswith('api/progress/v2'):
            route.continue_()
            return
        file=root/p
        if not file.is_file() or not file.resolve().is_relative_to(root):
            route.fulfill(status=404,body='missing')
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
    page.goto(origin+'/#lesson/1')
    page.wait_for_function("appReady && !v2Gameplay.state().pending")
    assert page.evaluate("scope")==owner
    page.locator('#startlesson').click()
    page.wait_for_function("currentView==='play' && !v2Gameplay.state().pending")
    result=page.evaluate("""async()=>{
      const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
      pick(i);pick(j);settleTransition();
      if($('#detail').open)$('#continue').onclick();
      await v2Gameplay.settled();
      clearTimeout(timer);
      const id=cardId(lastMatch.d);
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
    ctx2=new_context()
    ctx2.route(origin+'/**',serve)
    page2=ctx2.new_page()
    page2.goto(origin+'/#play/'+result['session'])
    page2.wait_for_function("appReady && !v2Gameplay.state().pending")
    page2.evaluate("""r=>{
      if(roundToken!==r.token||matched!==r.matched||book[r.id].seen!==r.seen||playSession.id!==r.session)throw Error('remote board/reward did not restore');
    }""",result)
    response=ctx2.request.get(origin+'/api/progress/v2?generation=gen-'+owner,headers={'x-test-owner':'other-e2e'})
    assert response.status==409
    assert not errors,errors
    ctx2.close();ctx.close();browser.close()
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
