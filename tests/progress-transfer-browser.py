# Synthetic two-account browser fixture. Uses actual settings markup, CSS and transfer handlers; no production data or API.
import json, re, threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'public'
dialog=re.search(r'<dialog id="settings-dialog"[\s\S]*?</dialog>',(root/'index.html').read_text())[0]
cloud_parts=re.split(r'^\(async\(\)=>\{$',(root/'cloud-save.js').read_text(),flags=re.MULTILINE)
assert len(cloud_parts)==2,'expected exactly one top-level cloud-save bootstrap'
cloud=cloud_parts[0]
css='\n'.join((root/p.split('?')[0]).read_text() for p in re.findall(r'<link rel="stylesheet" href="([^"]+)"',(root/'index.html').read_text()))
merge=(root/'save-merge.js').read_text()
data={'hanzi-garden-v1':{'你-1':{'h':'你','p':'nǐ','m':'bạn','seen':4,'wrong':1,'tier':2,'upgradeTimes':[{'tier':1,'at':100},{'tier':2,'at':200}],'nextReviewAt':12345,'memorySrs':{'recognition':{'base':None,'events':[[100,'board-1',3,0]]}}}},'hanzi-garden-progress-v2':{'completed':{'0':1},'current':1,'routeVersion':3,'sound':True},'hanzi-match-hsk-v1':{'current':2,'done':{'1':{'0':True,'1':True,'2':True}},'selected':[2]},'hanzi-match-navigation-v1':{'version':1,'unlocked':2,'coverage':{'1':{'radicals':['你-1']}},'lastSession':'lesson-2','sessions':{'lesson-2':{'id':'lesson-2','context':{'type':'lesson','lesson':2},'activities':[{'key':'characters','pool':[{'h':'你','p':'nǐ','m':'bạn'}]}],'index':0,'page':0,'completed':[],'boards':{'0:0':{'tiles':[],'selected':[],'roundHits':[],'roundHinted':[],'activeWords':[],'assemblyWords':[],'assemblyPieces':[],'assemblySlots':[],'pending':'match'}},'pendingGrade':'你-1'}}}}
html='''<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'''+css+'''</style><button id=show>Settings</button>'''+dialog+'''<script>
const owner=new URLSearchParams(location.search).get('owner');
localStorage.setItem('hanzi-active-player',owner);
</script><script>'''+merge+'\n'+cloud+'''
appReady=true;onlineOwner=scope;setupProgressTransfer();
document.querySelector('#show').onclick=()=>document.querySelector('#settings-dialog').showModal();
document.querySelector('#settings-close').onclick=()=>document.querySelector('#settings-dialog').close();
</script>'''
accounts={'source':{'owner':'source','revision':1,'data':data,'receipts':{}},'target':{'owner':'target','revision':0,'data':{},'receipts':{}},'occupied':{'owner':'occupied','revision':1,'data':data,'receipts':{}}}
writes=[]
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  body=html.encode();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(body)
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 for engine in (p.chromium,p.webkit):
  browser=engine.launch(headless=True)
  for width,height in [(390,844),(820,1180),(1440,900)]:
   context=browser.new_context(viewport={'width':width,'height':height},is_mobile=width<500,has_touch=width<500,accept_downloads=True)
   page=context.new_page()
   errors=[];page.on('pageerror',lambda error: errors.append(str(error)))
   def route(r):
    owner=re.search(r'owner=([^&]+)',r.request.headers['referer'])[1]
    account=accounts[owner]
    if r.request.method=='POST':
     req=r.request.post_data_json
     if req['owner']!=owner or req['revision']!=account['revision']:
      r.fulfill(status=409,json={});return
     writes.append(req);account.update(revision=account['revision']+1,data=req['data'],receipts={req['device']:req['mutation']})
     r.fulfill(status=200,json={})
    else:r.fulfill(status=200,json=account)
   page.route('**/api/progress',route)
   page.goto(base+'/?owner=source')
   page.evaluate('(data)=>{for(const [k,v] of Object.entries(data))localStorage.setItem(scoped(k),JSON.stringify(v))}',data)
   page.click('#show')
   assert page.locator('#export-progress').is_visible()
   assert page.locator('#learning-data #save-status').is_visible()
   for selector in ['#export-progress','#import-progress','#learning-data #reset-progress']:
    box=page.locator(selector).bounding_box(); assert box['height']>=44,box
   box=page.locator('#settings-dialog').bounding_box();assert box['width']<=width and box['height']<=height,(width,height,box)
   with page.expect_download() as action:page.click('#export-progress')
   dl=action.value;raw=Path(dl.path()).read_bytes();assert json.loads(raw)['data']==data
   assert dl.suggested_filename.endswith('.json')
   assert page.locator('#progress-download-link').is_visible()
   # Exercise the installed-iOS capability branch using a mock OS share sheet.
   # Actual native Save to Files is still a real-iPhone verification gate.
   page.evaluate("""() => {
     Object.defineProperty(navigator,'standalone',{value:true,configurable:true});
     Object.defineProperty(navigator,'canShare',{value:({files})=>files[0].type==='text/plain',configurable:true});
     Object.defineProperty(navigator,'share',{value:async({files})=>{window.sharedArchive={name:files[0].name,data:JSON.parse(await files[0].text())}},configurable:true});
   }""")
   page.click('#export-progress')
   page.wait_for_function("!!window.sharedArchive && !document.querySelector('#export-progress').disabled")
   result=page.evaluate('window.sharedArchive')
   assert result['name'].endswith('.txt') and result['data']['data']==data
   assert page.locator('#progress-download-link').is_visible()
   page.evaluate("""() => Object.defineProperty(navigator,'share',{value:()=>Promise.reject(new DOMException('Cancelled','AbortError')),configurable:true})""")
   page.click('#export-progress')
   page.wait_for_function("document.querySelector('#progress-transfer-status').textContent.includes('Đã hủy')")
   assert page.locator('#progress-download-link').is_visible()
   with page.expect_download() as manual:page.click('#progress-download-link')
   assert json.loads(Path(manual.value.path()).read_bytes())['data']==data
   page.click('#settings-close')
   page.wait_for_function("document.querySelector('#progress-download-link').hidden")
   accounts['target']={'owner':'target','revision':0,'data':{},'receipts':{}}
   page.goto(base+'/?owner=target');page.click('#show')
   page.once('dialog',lambda d:d.accept())
   with page.expect_file_chooser() as chooser:page.click('#import-progress')
   with page.expect_navigation(wait_until='load'):
    chooser.value.set_files({'name':'transfer.json','mimeType':'application/json','buffer':raw})
   page.wait_for_function("Object.keys(snapshot()).length===4")
   assert accounts['target']['data']==data
   assert page.evaluate('snapshot()')==data
   page.goto(base+'/?owner=occupied');page.click('#show');page.once('dialog',lambda d:d.accept())
   n=len(writes);page.locator('#progress-file').set_input_files({'name':'transfer.json','mimeType':'application/json','buffer':raw})
   page.wait_for_function("document.querySelector('#progress-transfer-status').textContent.includes('đã có tiến trình')")
   assert len(writes)==n
   page.locator('#progress-file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
   page.wait_for_function("document.querySelector('#progress-transfer-status').textContent.includes('File không hợp lệ')")
   assert len(writes)==n
   assert not errors,errors
   context.close()
   print(f'PASS {engine.name} {width}x{height}: file download, picker, cross-account copy, occupied target, invalid file, dialog bounds and >=44px actions')
  # Native same-origin storage + Web Locks across two documents. The
  # network is synthetic and no production account or device is involved.
  context=browser.new_context(viewport={'width':390,'height':844})
  a=context.new_page();b=context.new_page();errors=[]
  for page in (a,b):
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/?owner=source')
  assert a.evaluate("typeof navigator.locks?.request==='function'"),engine.name
  key='hanzi-garden-progress-v2'
  a.evaluate("""async k=>{
   localStorage.setItem(scoped(k),JSON.stringify({xp:15}));
   await writeMetadata('baseline',{[k]:{xp:10}});
   captureLegacyView();location.hash='#play/lesson-1';
  }""",key)
  b.evaluate("()=>{captureLegacyView();location.hash='#play/lesson-1'}")
  state={'owner':'source','revision':1,'data':{key:{'xp':20}},'receipts':{}}
  posts=[];held=[]
  def receipt_route(route):
   if route.request.method=='POST':
    req=route.request.post_data_json;posts.append(req)
    assert req['revision']==state['revision'],req
    state.update(revision=state['revision']+1,data=req['data'],receipts={req['device']:req['mutation']})
    # Server accepted but the response is held until tab B requests sync.
    if len(posts)==1:held.append(route);return
    route.fulfill(status=200,json={})
   else:route.fulfill(status=200,json=state)
  for page in (a,b):page.route('**/api/progress',receipt_route)
  # Schedule (rather than await) promises so both real documents can run.
  a.evaluate("()=>{window.result=null;sync().then(()=>window.result='ok',()=>window.result='lost')}")
  a.wait_for_function("running && !!window.result===false")
  for _ in range(100):
   if held:break
   a.wait_for_timeout(25)
  assert len(held)==1,'first POST did not reach synthetic server'
  b.evaluate("()=>{window.result=null;sync().then(()=>window.result='ok',e=>window.result=String(e))}")
  b.wait_for_function("running")
  # Inspect actual Web Locks queue (not a simulated lock implementation).
  b.wait_for_function("""async()=> (await navigator.locks.query()).pending.some(l=>l.name==='hem-hanzi-legacy-receipt')""")
  assert len(posts)==1
  held[0].fulfill(status=503,json={})
  a.wait_for_function("window.result!==null")
  b.wait_for_function("window.result!==null")
  assert a.evaluate('window.result')=='ok',a.evaluate('window.result')
  assert b.evaluate('window.result')=='ok',b.evaluate('window.result')
  assert len(posts)==1 and state['data'][key]['xp']==25,(posts,state)
  assert a.evaluate("readMetadata('pending',null)") is None
  assert a.evaluate("readMetadata('baseline',{})")[key]['xp']==15
  assert not errors,errors
  context.close()
  print(f'PASS {engine.name}: native two-document receipt lock, accepted gateway failure, no duplicate POST')
  browser.close()
server.shutdown()
