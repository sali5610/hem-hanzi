"""Scoped Recall interaction/recovery regression on real browser DOM + localStorage/Web Locks.

Uses exact production preview/render/checkpoint functions and bank, real styles and
detail dialog markup. Route shell, study-card body, due catalogue subset and challenge
plan are fixtures. The account-host test also uses actual IDB metadata, Web Locks,
client validators, sync/boot and a disposable CAS transport, not actual authentication.
No full-game, production schedule writes or real user data.
Run: python tests/recall-browser.py
Optional RECALL_BROWSER_ENGINE=webkit or RECALL_BROWSER_EXECUTABLE=/usr/bin/chromium.
"""
import json
import os
import re
import threading
import traceback
from functools import partial
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / 'public'
nav = (root / 'navigation.js').read_text()
app = (root / 'app.js').read_text()
focus_policy = app[app.index('// Focus follows intentional keyboard navigation'):app.index('function prefersReducedMotion')]
cloud = (root / 'cloud-save.js').read_text()
html = (root / 'index.html').read_text()

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.styles = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'link' and attrs.get('rel') == 'stylesheet':
            self.styles.append(attrs['href'])

links = Links()
links.feed(html)
styles = ''.join(f'<link rel="stylesheet" href="{x}">' for x in links.styles)
detail = re.search(r'<dialog id="detail"[^>]*>[\s\S]*?</dialog>', html).group()
preview = nav[nav.index('// Phase 4.3c'):nav.index('function startDueTurn(groupIds=null)')]
checkpoint = cloud[cloud.index('function createLocalRecallCheckpoint('):cloud.index('function localRecallCheckpoint(')]
reset = nav[nav.index('function resetGradeButtons()'):nav.index('const displayMatchedCard=')]
back = nav[nav.index('function herbBackLink('):nav.index('function renderReview(')]
fixture = f'''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{styles}
<body class="review-theme screen-hub"><main><nav id="fixture-nav"><a href="#review/due" id="to-due">Đến hẹn</a> <a href="#review/mistakes" id="to-mistakes">Hay nhầm</a> <a href="#learn" id="to-learn">Học</a> <a href="#collection" id="to-collection">Bộ sưu tập</a></nav>
<p id="appnotice" role="status"></p><section id="reviewdrawerpage" class="hub-page"></section>{detail}</main><script type="module" src="/__recall_fixture.js"></script></body></html>'''

script = """
import {recallEngine} from '/active-recall.js';
import {createSmartReview} from '/smart-review.js';
import {createCumulativeRecall} from '/cumulative-recall.js';
import {createRecallCommitProtocol} from '/recall-commit.js';
const $=s=>document.querySelector(s), cardId=c=>c.senseId||c.h;
const sharedEarlier=[
 {h:'么',senseId:'part-么',p:'me',m:'ghép với 什 để hỏi “cái gì?”',lesson:2,support:true},
 {h:'儿',senseId:'part-儿',p:'ér',m:'con, con trai',lesson:4,support:true},
 {h:'子',senseId:'part-子',p:'zǐ',m:'con',lesson:4,support:true},
 {h:'好',senseId:'part-好',p:'hǎo',m:'tốt; đứng trước động từ để đánh giá trải nghiệm nhìn',lesson:5,support:true}
];
const sharedLater=[
 {h:'么',senseId:'part-么',p:'me',m:'ghép với 怎 để hỏi cách làm: “làm thế nào?”',lesson:6,support:true},
 {h:'儿',senseId:'part-儿',p:'ér',m:'đuôi uốn lưỡi -r',lesson:6,support:true},
 {h:'子',senseId:'part-子',p:'zǐ',m:'hậu tố danh từ, đọc nhẹ zi',lesson:6,support:true},
 {h:'好',senseId:'part-好',p:'hǎo',m:'tốt; đứng trước động từ để đánh giá trải nghiệm ăn',lesson:6,support:true}
];
const sharedCase=new URLSearchParams(location.search).get('case');
const cards=sharedCase==='shared-earlier'?sharedEarlier.slice():sharedCase==='shared-later'?sharedLater.slice():[{h:'休',p:'xiū',m:'nghỉ',lesson:1},{h:'好',p:'hǎo',m:'tốt; khỏe',lesson:1},{h:'妈妈',p:'māma',m:'mẹ',lesson:1},{h:'外',p:'wài',m:'ngoài',lesson:1},{h:'多',p:'duō',m:'bao nhiêu; đến mức nào (多大)',lesson:4},{h:'星期天',p:'xīngqītiān',m:'Chủ nhật (cũng gọi là 星期日)',lesson:4},{h:'看',senseId:'part-12-看',p:'kàn',m:'khám',lesson:12,support:true},{h:'鼻',senseId:'radical-鼻',p:'bí',m:'mũi; khởi đầu (trong 鼻祖)',kind:'radical',radical:true}];
const book=Object.fromEntries(cards.map(c=>[cardId(c),{tier:0,nextReviewAt:1,seen:1}]));
const original=JSON.stringify(book),navigationData={sessions:{}},SRS_ACTIVE=false;
const review=createSmartReview(recallEngine),cumulative=createCumulativeRecall(recallEngine,review),protocol=createRecallCommitProtocol();
const session={id:'challenge-1-2-3-all',context:{type:'challenge',ids:[1,2,3]},groupedCurriculum:true,boards:{},completed:[],activities:[{key:'characters',pool:[cards[0],cards[1]]}],finished:false,index:0,page:0};
const lessonComplete=()=>true, currentDueTurn=()=>null,dueReviewCards=()=>cards,characterPath=()=>({tasks:[]}),playableAssemblyTask=()=>true,dueGroupPriority=()=>90;
const makeSession=ctx=>ctx.type==='challenge'?session:{context:ctx,activities:[{pool:ctx.reviewIds}],boards:{}};
const packedPositions=()=>[{index:0,page:0},{index:0,page:1}],activityBoards=()=>[[cards[0],cards[1]]],duePracticeCount=()=>3;
const escapeText=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const displayCard=c=>{$('#detailbody').textContent=c.h+' · '+c.m;$('#detail').showModal()};
const reapAbandonedSpeech=()=>{},gameTone=()=>{},scoreCue=()=>{},soundEffect=()=>{};
let currentView='review',started=0,held=false,releaseLock=null;
const go=hash=>{location.hash=hash};
const startContext=()=>{started++;go('#play/fixture')};
const lock=fn=>navigator.locks.request('recall-fixture-lock',async()=>{if(held){held=false;await new Promise(resolve=>releaseLock=resolve);releaseLock=null}return fn()});
""" + focus_policy + checkpoint + """
const storage=createLocalRecallCheckpoint({store:localStorage,scopeKey:k=>'fixture:'+k,identity:()=>({owner:'fixture',epoch:'a'}),available:()=>true,lock});
const smartReviewRuntime={engine:recallEngine,review,cumulative,protocol,checkpoint:storage};
""" + reset + back + preview + """
function renderReview(kind){
 if(kind==='due'){
  smartDueDraft=smartDueDraft||restoreRecallDraft('due');
  if(renderSmartDuePreview())return;
  $('#reviewdrawerpage').innerHTML='<h1>Ôn đến hẹn</h1><button id="begin">Bắt đầu</button>';
  $('#begin').onclick=()=>startSmartDuePreview(cards);
 }else if(kind==='recall-challenge'){
  smartChallengeDraft=smartChallengeDraft||restoreRecallDraft('cumulative');
  if(!renderSmartDuePreview())go('#learn');
 }else $('#reviewdrawerpage').innerHTML='<h1 id="other">Chữ hay nhầm</h1>';
}
function route(){
 if($('#detail').open)$('#detail').close();
 resetGradeButtons();
 const hash=location.hash||'#review/due',kind=reviewDrawerKey(hash);
 currentView=kind||hash==='#review'?'review':'learn';
 if(kind){renderReview(kind);return}
 if(hash==='#learn'){
  $('#reviewdrawerpage').innerHTML='<h1>Học</h1><button id="begin-cumulative">Tổng ôn</button>';
  $('#begin-cumulative').onclick=()=>startCumulativeRecallPreview(session);
 }else $('#reviewdrawerpage').innerHTML='<h1 id="other">'+hash+'</h1>';
}
$('#detail').addEventListener('cancel',e=>{e.preventDefault();$('#continue').click()});
$('#continue').onclick=()=>{if(!$('#continue').hidden)$('#detail').close()};
window.addEventListener('hashchange',route);
function rejectsChangedPrompt(prompt){
 const saved=storage.read('due'),copy=JSON.parse(JSON.stringify(saved));
 const entry=review.current(copy.payload.turn);
 entry.question.prompt=prompt;
 return restoreRecallDraft('due',copy)===null;
}
function swapSharedContext(id){
 const index=cards.findIndex(c=>cardId(c)===id);
 if(index<0||!['shared-earlier','shared-later'].includes(sharedCase))throw Error('not a shared context fixture');
 cards[index]=cards[index]===sharedEarlier[index]?sharedLater[index]:sharedEarlier[index];
}
window.fixture={swapSharedContext,restoreAccepts:()=>!!restoreRecallDraft('due'),decision:()=>review.finalize(storage.read('due').payload.turn,smartDueRecords(cards),Date.now()),rejectsChangedPrompt,hold:()=>held=true,waiting:()=>!!releaseLock,release:()=>releaseLock(),saved:kind=>storage.read(kind)?.payload,raw:kind=>storage.read(kind)?.raw,busy:()=>recallCheckpointBusy,unchanged:()=>JSON.stringify(book)===original,started:()=>started};
route();
"""

account_script = """
import {exerciseAccountHost} from '/tests/recall-account-host-fixture.mjs';
const source=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path+' '+r.status);return r.text()};
(async()=>{
 if(!indexedDB||!navigator.locks?.request)throw Error('native IndexedDB/Web Locks required');
 const contextual=new URLSearchParams(location.search).get('case')==='context';
 const result=await exerciseAccountHost({
   ...(contextual?{card:{h:'多',p:'duō',m:'bao nhiêu; đến mức nào (多大)',lesson:4},expectedPrompt:'Hỏi mức độ: bao nhiêu tuổi, cao bao nhiêu, lớn đến mức nào.'}:{}),
   cloudSource:await source('/cloud-save.js'),mergeSource:await source('/save-merge.js'),rewardsSource:await source('/rewards.js'),
   store:localStorage,navigator,document,makeLocation:()=>({reload(){throw Error('unexpected reload')}}),
   assert:(ok,message)=>{if(!ok)throw Error(message||'account host assertion')}
 });
 window.accountResult={checks:result};
})().catch(error=>window.accountResult={error:String(error.stack||error)});
"""
# Standalone reads (ff8130d) update the sign-in link and hide the reset button, as on the real page.
account_html = '<!doctype html><meta charset="utf-8"><a id="signin-save"></a><button id="reset-progress"></button><button id="sync-now" hidden></button><script type="module" src="/__recall_account.js"></script>'

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
    def do_GET(self):
        path = self.path.split('?')[0]
        routes={'/__recall_fixture':fixture,'/__recall_fixture.js':script,'/__recall_account':account_html,'/__recall_account.js':account_script}
        if path in routes:
            body = routes[path].encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript; charset=utf-8' if path.endswith('.js') else 'text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(body)
        elif path == '/tests/recall-account-host-fixture.mjs':
            body=(root.parent/'tests'/'recall-account-host-fixture.mjs').read_bytes()
            self.send_response(200)
            self.send_header('Content-Type','text/javascript; charset=utf-8')
            self.end_headers()
            self.wfile.write(body)
        else:
            # The shared Node/browser fixture imports the exact modules via
            # ../public. Keep serving only the public tree, not repository files.
            if self.path.startswith('/public/'):
                self.path=self.path[len('/public'):]
            super().do_GET()

def check(browser, url, width, height, touch):
    context = browser.new_context(viewport={'width':width,'height':height},has_touch=touch,reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror', lambda error: errors.append(str(error)))
    def click(selector):
        loc=page.locator(selector)
        (loc.tap() if touch else loc.click())
    def wait_idle():
        page.wait_for_function('window.fixture&&!fixture.busy()')
    def ready():
        page.wait_for_function('!!window.fixture')
    def saved(kind='due'):
        return page.evaluate('(kind)=>fixture.saved(kind)',kind)
    def hold():
        page.evaluate('fixture.hold()')
    def wait_lock():
        page.wait_for_function('fixture.waiting()')
    def release():
        page.evaluate('fixture.release()')
        wait_idle()
    def option(label):
        return page.locator('[data-recall-option]').filter(has_text=re.compile('^'+re.escape(label)+'$'))
    def assert_geometry():
        for loc in page.locator('[data-recall-option]').all():
            box=loc.bounding_box()
            assert box and box['height']>=44 and box['x']>=0 and box['x']+box['width']<=width+1,(width,box)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    page.goto(url+'#review/due')
    ready()
    click('#begin');wait_idle()
    expect(page.locator('.recall-prompt')).to_have_text('nghỉ')
    assert page.locator('[data-recall-option]').count()==0 and page.locator('.recall-screen').inner_text().find('休')<0
    # Known race: the durable write may finish after navigation to another drawer.
    hold();click('#recall-options');wait_lock();click('#to-mistakes')
    expect(page.locator('#other')).to_have_text('Chữ hay nhầm')
    release()
    expect(page.locator('#other')).to_have_text('Chữ hay nhầm')
    assert saved()['turn']['items'][0]['state']['stage']=='choices'
    click('#to-due');expect(option('休')).to_be_visible()
    assert_geometry()
    choices=saved()['turn']['items'][0]['question']['options']
    page.reload();ready()
    assert saved()['turn']['items'][0]['question']['options']==choices
    # Two open documents share storage but keep independent in-memory drafts.
    # A stale tab must not change the first answer after a successful CAS.
    other=context.new_page()
    other.on('pageerror',lambda error: errors.append(str(error)))
    other.goto(url+'#review/due')
    other.wait_for_function('!!window.fixture')
    expect(other.locator('[data-recall-option]').filter(has_text=re.compile('^休$'))).to_be_visible()
    # The first wrong answer is irrevocable, even after browser reload.
    wrong=page.locator('[data-recall-option]').filter(has_not_text=re.compile('^休$')).first
    (wrong.tap() if touch else wrong.click());wait_idle()
    expect(page.locator('#detail')).to_be_visible()
    expect(page.locator('#detailbody')).to_contain_text('休')
    stale=other.locator('[data-recall-option]').filter(has_text=re.compile('^休$'))
    (stale.tap() if touch else stale.click())
    # A refused stale write keeps the screen and offers an explicit reopen instead of reloading itself.
    retry=other.locator('#appnotice button')
    expect(retry).to_have_text('Mở lại để kiểm tra')
    (retry.tap() if touch else retry.click())
    other.wait_for_function('!!window.fixture')
    expect(other.locator('#detail')).to_be_visible()
    assert other.evaluate("fixture.saved('due').turn.items[0].state.outcome")=='incorrect'
    assert saved()['turn']['items'][0]['state']['outcome']=='incorrect'
    other.close()
    page.reload();ready()
    expect(page.locator('#detail')).to_be_visible()
    assert saved()['turn']['items'][0]['state']['outcome']=='incorrect'
    click('#grade-yes');wait_idle()
    expect(page.locator('.recall-prompt')).to_have_text('tốt; khỏe')
    click('#recall-skip');wait_idle();expect(page.locator('#detail')).to_be_visible()
    click('#grade-no');wait_idle()
    expect(page.locator('.recall-prompt')).to_have_text('mẹ')
    click('#recall-options');wait_idle();assert_geometry()
    expect(page.locator('#recall-submit')).to_be_disabled()
    first=option('妈').first
    (first.tap() if touch else first.click());wait_idle()
    selection=saved()['selection']
    assert len(selection)==1
    page.reload();ready()
    expect(page.locator('.recall-response')).to_have_text('妈')
    expect(page.locator('[data-recall-option][aria-pressed="true"]')).to_have_count(1)
    assert saved()['selection']==selection
    click('[data-recall-option][aria-pressed="true"]');wait_idle()
    expect(page.locator('.recall-response')).to_have_text('')
    (option('妈').first.tap() if touch else option('妈').first.click());wait_idle()
    (option('妈').last.tap() if touch else option('妈').last.click());wait_idle()
    expect(page.locator('#recall-submit')).to_be_enabled()
    click('#recall-submit');wait_idle();expect(page.locator('#detail')).to_be_visible()
    click('#grade-yes');wait_idle()
    # Newly covered questions have explicit neutral prompts even when the
    # source gloss embeds Hanzi; the canonical question survives reload.
    def clue(text, forbidden):
        expect(page.locator('.recall-prompt')).to_have_text(text)
        assert not any(h in page.locator('.recall-screen').inner_text() for h in forbidden)
        assert page.locator('[data-recall-option]').count()==0
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    def choose(label):
        loc=option(label).first
        (loc.tap() if touch else loc.click())
        wait_idle()
    multi_clue='Hỏi mức độ: bao nhiêu tuổi, cao bao nhiêu, lớn đến mức nào.'
    clue(multi_clue,['多','大'])
    assert page.evaluate("(p)=>fixture.rejectsChangedPrompt(p)",'bao nhiêu; đến mức nào (多大)')
    page.reload();ready();clue(multi_clue,['多','大'])
    click('#recall-options');wait_idle();assert_geometry()
    choose('多');expect(page.locator('#detailbody')).to_contain_text('多大')
    page.reload();ready();expect(page.locator('#detail')).to_be_visible()
    click('#grade-yes');wait_idle()
    clue('Chủ nhật; cách gọi kết thúc bằng chữ mang nghĩa “ngày, trời”.',['星','期','天','日'])
    click('#recall-options');wait_idle();assert_geometry()
    expect(page.locator('#recall-submit')).to_be_disabled()
    choose('星');page.reload();ready()
    expect(page.locator('.recall-response')).to_have_text('星')
    choose('期');expect(page.locator('#recall-submit')).to_be_disabled()
    choose('天');expect(page.locator('#recall-submit')).to_be_enabled()
    expect(page.locator('.recall-response')).to_have_text('星期天')
    click('#recall-submit');wait_idle()
    expect(page.locator('#detailbody')).to_contain_text('星期日')
    click('#grade-yes');wait_idle()
    clue('Khám hoặc đi khám bệnh; chữ đầu trong cụm nói về việc đi khám.',['看'])
    click('#recall-options');wait_idle();assert_geometry()
    wrong=page.locator('[data-recall-option]').filter(has_not_text=re.compile('^看$')).first
    (wrong.tap() if touch else wrong.click());wait_idle()
    expect(page.locator('#detailbody')).to_contain_text('看')
    assert next(i for i in saved()['turn']['items'] if i['id']=='part-12-看')['state']['outcome']=='incorrect'
    click('#grade-yes');wait_idle()
    clue('Bộ thủ chỉ mũi; nghĩa mở rộng là khởi đầu.',['鼻','祖'])
    click('#recall-options');wait_idle();assert_geometry()
    choose('鼻');expect(page.locator('#detailbody')).to_contain_text('鼻祖')
    click('#grade-yes');wait_idle()
    expect(page.locator('.recall-screen')).to_contain_text('4 thẻ vượt qua · 4 thẻ cần ôn lại')
    assert page.evaluate('fixture.unchanged()')
    hold();click('#recall-close');wait_lock();click('#to-mistakes');release()
    expect(page.locator('#other')).to_have_text('Chữ hay nhầm')
    assert saved() is None
    # Cumulative start must not pull a learner back from a different route.
    click('#to-learn');hold();click('#begin-cumulative');wait_lock();click('#to-collection');release()
    expect(page.locator('#other')).to_have_text('#collection')
    assert saved('cumulative') is not None
    click('#to-learn');click('#begin-cumulative');wait_idle()
    expect(page.locator('.recall-prompt')).to_have_text('nghỉ')
    click('#recall-options');wait_idle()
    click('[data-recall-option]:has-text("休")');wait_idle()
    click('#grade-yes');wait_idle()
    click('#recall-skip');wait_idle();click('#grade-no');wait_idle()
    expect(page.locator('.recall-screen')).to_contain_text('Giữ nguyên lượt nhận diện')
    hold();click('#recall-close');wait_lock();click('#to-collection');release()
    expect(page.locator('#other')).to_have_text('#collection')
    assert saved('cumulative') is None and page.evaluate('fixture.started()')==0
    assert page.evaluate('fixture.unchanged()') and not errors,errors
    context.close()
    print(f'{browser.browser_type.name} {width}x{height}: recall interaction/reload/route races PASS',flush=True)

def check_shared_contexts(browser, url):
    # Same legacy ID, glyph and SRS record, but different lesson senses.
    # Test both directions without creating another acquisition key.
    cases={
        'shared-earlier':[
            ('part-么','么','Chữ cuối của từ hai chữ hỏi “cái gì?”, đọc âm nhẹ me.'),
            ('part-儿','儿','Con, con trai; chữ đầu trong từ hai chữ nghĩa là con trai.'),
            ('part-子','子','Con; chữ sau trong từ hai chữ nghĩa là con trai.'),
            ('part-好','好','Tốt; đứng trước chữ “nhìn” để diễn tả thứ gì đẹp mắt, dễ nhìn.')
        ],
        'shared-later':[
            ('part-么','么','Chữ cuối của từ hai chữ hỏi cách làm “làm thế nào?”, đọc âm nhẹ me.'),
            ('part-儿','儿','Chữ biểu thị hậu tố uốn lưỡi -r trong cách viết một số từ.'),
            ('part-子','子','Hậu tố danh từ, thường đọc âm nhẹ zi; không dịch thành “con” trong từ đó.'),
            ('part-好','好','Tốt; đứng trước chữ “ăn” để diễn tả đồ ăn ngon.')
        ]
    }
    for case, rows in cases.items():
        context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
        try:
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.set_default_timeout(4500)
            page.goto(url+'/__recall_fixture?case='+case+'#review/due')
            page.wait_for_function('!!window.fixture')
            def tap(selector):
                page.locator(selector).tap()
                page.wait_for_function('window.fixture&&!fixture.busy()')
            tap('#begin')
            for index,(card_id,glyph,prompt) in enumerate(rows):
                expect(page.locator('.recall-prompt')).to_have_text(prompt)
                assert glyph not in page.locator('.recall-screen').inner_text()
                assert page.locator('[data-recall-option]').count()==0
                assert page.evaluate("fixture.saved('due').turn.items.map(i=>i.id)")==[r[0] for r in rows]
                assert page.evaluate('fixture.restoreAccepts()')
                page.evaluate('(id)=>fixture.swapSharedContext(id)',card_id)
                assert not page.evaluate('fixture.restoreAccepts()')
                page.evaluate('(id)=>fixture.swapSharedContext(id)',card_id)
                assert page.evaluate('fixture.restoreAccepts()')
                tap('#recall-options')
                choices=page.evaluate("(i)=>fixture.saved('due').turn.items[i].question.options",index)
                page.reload()
                page.wait_for_function('!!window.fixture')
                assert page.evaluate("(i)=>fixture.saved('due').turn.items[i].question.options",index)==choices
                for loc in page.locator('[data-recall-option]').all():
                    box=loc.bounding_box()
                    assert box and box['height']>=44 and box['x']>=0 and box['x']+box['width']<=391
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                page.locator('[data-recall-option]').filter(has_text=re.compile('^'+re.escape(glyph)+'$')).tap()
                page.wait_for_function('window.fixture&&!fixture.busy()')
                expect(page.locator('#detail')).to_be_visible()
                page.reload()
                page.wait_for_function('!!window.fixture')
                expect(page.locator('#detail')).to_be_visible()
                if case=='shared-later' and index==len(rows)-1:
                    # Simulate all four saved lesson contexts changing before the
                    # in-memory turn finishes, without changing SRS revision.
                    for changed_id,_,_ in rows:
                        page.evaluate('(id)=>fixture.swapSharedContext(id)',changed_id)
                    assert not page.evaluate('fixture.restoreAccepts()')
                tap('#grade-yes')
            result=page.evaluate('fixture.decision()')
            ids=[r[0] for r in rows]
            if case=='shared-earlier':
                expect(page.locator('.recall-screen')).to_contain_text('4 thẻ vượt qua · 0 thẻ cần ôn lại')
                assert [r['id'] for r in result['pass']]==ids and len(result['observations'])==4
                assert not result['defer']
            else:
                expect(page.locator('.recall-screen')).to_contain_text('4 thẻ đã đổi lịch hoặc được ôn ở phiên khác')
                assert result['defer']==ids and not result['pass'] and not result['observations']
            assert not result['remediate'] and page.evaluate('fixture.unchanged()') and not errors
            print(f'{browser.browser_type.name}: {case} 4 exact context prompts, reload and grade guards PASS',flush=True)
        finally:
            context.close()


def check_account(browser, url):
    for case in ['original','context']:
        context=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
        try:
            page=context.new_page()
            errors=[]
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url+'/__recall_account?case='+case)
            page.wait_for_function('!!window.accountResult',timeout=30000)
            result=page.evaluate('window.accountResult')
            assert result.get('checks')==17 and not errors,(browser.browser_type.name,case,result,errors)
            print(f'{browser.browser_type.name}: {result["checks"]} {case} account host/boot scenarios with native IndexedDB/Web Locks PASS',flush=True)
        finally:
            context.close()

def run_matrix(browser):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
    worker=threading.Thread(target=server.serve_forever,daemon=True)
    worker.start()
    try:
        url=f'http://127.0.0.1:{server.server_port}'
        failures=[]
        for size in [(390,844,True),(820,1180,True),(1440,900,False)]:
            try:
                check(browser,url+'/__recall_fixture',*size)
            except Exception as error:
                failures.append(f'{size}: {error!r}')
                traceback.print_exc()
            finally:
                for context in browser.contexts:
                    context.close()
        try:
            check_shared_contexts(browser,url)
        except Exception as error:
            failures.append(f'shared contexts: {error!r}')
            traceback.print_exc()
        try:
            check_account(browser,url)
        except Exception as error:
            failures.append(f'account host: {error!r}')
            traceback.print_exc()
        assert not failures,failures
    finally:
        server.shutdown()
        server.server_close()
        worker.join()

if __name__=='__main__':
    with sync_playwright() as pw:
        engine=getattr(pw,os.getenv('RECALL_BROWSER_ENGINE','chromium'))
        executable=os.getenv('RECALL_BROWSER_EXECUTABLE')
        browser=engine.launch(**({'executable_path':executable} if executable else {}))
        try:
            run_matrix(browser)
        finally:
            browser.close()
