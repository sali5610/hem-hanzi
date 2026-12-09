"""Paperwood first-group opt-in against the actual app. Isolated local origin; never connects to real user data."""
from pathlib import Path
from urllib.parse import urlparse, unquote
import mimetypes
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]/'public'
origin='http://localhost:9478'
def serve(route):
    p=unquote(urlparse(route.request.url).path).lstrip('/') or 'index.html'
    if p.startswith('api/'):
        route.fulfill(status=401,content_type='application/json',body='{}')
        return
    f=root/p
    if not f.is_file() or not f.resolve().is_relative_to(root):
        route.fulfill(status=404,body='missing')
        return
    typ='text/javascript' if f.suffix in ('.js','.mjs') else mimetypes.guess_type(str(f))[0] or 'application/octet-stream'
    route.fulfill(status=200,content_type=typ,body=f.read_bytes())
def boot(page,url):
    page.goto(origin+url)
    page.wait_for_function("typeof appReady!=='undefined' && appReady || !document.getElementById('app-loading-retry').hidden")
    assert page.evaluate('appReady')
def check(browser,width,height,dpr):
    context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=dpr,reduced_motion='reduce')
    context.route('**/*',lambda route:serve(route) if route.request.url.startswith(origin+'/') else route.abort())
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    boot(page,'/index.html?paperwoodPilot=1#learn')
    assert page.locator('.pw-pilot').count()==1
    assert page.locator('.street-scene').count()==4
    assert page.locator('.pw-actor').count()==0
    assert page.locator('.pw-lamp.lit').count()==0
    assert page.locator('.pw-gate').is_disabled()
    page.wait_for_function("Array.from(document.querySelectorAll('.pw-pilot img')).every(i=>i.complete&&i.naturalWidth>0)")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.locator('.pw-sign[href="#lesson/1"]').click()
    page.wait_for_function("location.hash==='#lesson/1' && !document.querySelector('#lessonpage').hidden")
    page.locator('#startlesson').click()
    page.wait_for_function("currentView==='play' && !!playSession && tiles.length>1")
    # Invoke original match handlers, not a fabricated progress update.
    page.evaluate("""()=>{
      progress.sound=false;
      const i=tiles.findIndex(t=>!t.done),j=tiles.findIndex((t,n)=>n!==i&&!t.done&&matchingTiles(tiles[i],t));
      if(i<0||j<0)throw Error('No valid pair in actual board');
      pick(i);pick(j);settleTransition();
      if($('#detail').open){if(playSession.pendingGrade)$('#grade-yes').onclick();else $('#continue').onclick();}
    }""")
    page.evaluate("go('#learn')")
    page.wait_for_function("location.hash==='#learn' && !document.querySelector('#learnpage').hidden")
    assert page.locator('.pw-actor').count()==3
    assert page.locator('.pw-lamp.lit').count()==1
    assert page.locator('.pw-resume').count()==1
    assert page.evaluate("lessonActivityProgress(1).some(a=>a.progress>0)")
    before=page.evaluate("JSON.stringify(lessonActivityProgress(1))")
    page.reload()
    page.wait_for_function("appReady && !document.querySelector('#learnpage').hidden")
    assert page.evaluate("JSON.stringify(lessonActivityProgress(1))")==before
    assert page.locator('.pw-actor').count()==3
    # Seed completed coverage only for the separate gate/visual scenario; this
    # is not evidence that three entire lessons were played end-to-end.
    page.evaluate("""()=>{for(const n of [1,2,3]){delete navigationData.sessions['lesson-'+n];navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}renderLearn()}""")
    assert page.locator('.pw-actor').count()==6
    assert page.locator('.pw-lamp.lit').count()==5
    assert page.locator('.pw-gate').is_enabled()
    page.wait_for_function("Array.from(document.querySelectorAll('.pw-pilot img')).every(i=>i.complete&&i.naturalWidth>0)")
    page.locator('.pw-pilot').screenshot(path=f'paperwood-pilot-{width}.png')
    page.locator('.pw-gate').click()
    page.wait_for_function("currentView==='play' && playSession.context.type==='challenge'")
    assert page.evaluate("playSession.context.ids.join(',')==='1,2,3' && playSession.context.returnToStreet")
    boot(page,'/index.html#learn')
    assert page.locator('.pw-pilot').count()==0
    assert page.locator('.street-scene').count()==5
    assert not errors,errors
    print(f'PASS {width}x{height}: real lesson entry, match, checkpoint/reload, gate (seeded coverage), opt-in fallback',flush=True)
    context.close()
with sync_playwright() as p:
    browser=p.chromium.launch()
    for args in [(390,844,3),(1440,900,1)]:check(browser,*args)
    browser.close()
