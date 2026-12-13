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

# Read-only room pilot: original app runtime and isolated empty data.
def check_room(browser, width, height, dpr):
    import json, base64, re
    context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=dpr,reduced_motion='reduce')
    context.route('**/*',lambda route:serve(route) if route.request.url.startswith(origin+'/') else route.abort())
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    boot(page,'/index.html?livingWorld=1#learn')
    page.evaluate("""()=>{navigationData.unlocked=15;go('#lesson/10')}""")
    page.wait_for_function("location.hash==='#lesson/10' && document.querySelectorAll('.lesson-room-hotspot').length===2")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    # Read-only card browsing must not alter any learning checkpoint or coverage.
    before=page.evaluate("JSON.stringify({navigationData,book})")
    cards={}
    for glyph in ['苹果','杯子']:
        button=page.locator('.lesson-room-hotspot[aria-label^="Mở thẻ '+glyph+'"]')
        assert button.count()==1
        button.click()
        page.wait_for_function("document.querySelector('#detail').open")
        assert glyph in page.locator('#detailbody').inner_text()
        cards[glyph]=page.locator('#detailbody').inner_html()
        page.locator('#continue').click()
        assert page.evaluate("JSON.stringify({navigationData,book})")==before
    page.screenshot(path=f'paperwood-pilot-room-{width}.png')
    if width==390:
        # Snapshot actual user-facing DOM from a test account, without engine or any private data.
        fixture=page.evaluate("""()=>{
          const node=document.querySelector('#lessonpage').cloneNode(true);
          const scene=node.querySelector('.lesson-room-scene');scene.replaceChildren();scene.id='room-mount';
          node.querySelector('.town-lesson-heading').style.removeProperty('--shop-art');
          const nav=document.querySelector('#mainnav').cloneNode(true);
          return {lesson:node.outerHTML,nav:nav.outerHTML,bodyClass:document.body.className};
        }""")
        fixture['cards']=cards
        fixture['source']='Actual Hẻm Hanzi isolated browser render, Bài 10, empty test progress.'
        raw=json.dumps(fixture,ensure_ascii=False,separators=(',',':')).encode()
        # Log only public-facing fixture markup, no storage or account data.
        encoded=base64.b64encode(raw).decode()
        for i in range(0,len(encoded),3000): print('ROOM_FIXTURE_'+str(i//3000).zfill(4)+':'+encoded[i:i+3000],flush=True)
        print('ROOM_FIXTURE_END:'+str(len(encoded)),flush=True)
        Path('paperwood-pilot-room-fixture.json').write_bytes(raw)
    # Default route remains unchanged when pilot flag is absent.
    boot(page,'/index.html#lesson/1')
    assert page.locator('.lesson-room-scene').count()==0
    assert not errors,errors
    context.close()

with sync_playwright() as p:
    browser=p.chromium.launch()
    for args in [(390,844,1),(1280,800,1)]:check_room(browser,*args)
    browser.close()
