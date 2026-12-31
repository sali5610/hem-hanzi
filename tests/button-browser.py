"""Computed-style regression using the real public stylesheets in original order.
Synthetic controls isolate CSS and exercise the same class/attribute transitions as the app.
No user data, deployment or app server is needed.
"""
from pathlib import Path
import traceback
import runpy
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.styles = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'link' and a.get('rel') == 'stylesheet':
            self.styles.append(a['href'].split('?')[0])

root = Path(__file__).resolve().parents[1] / 'public'
links = Links()
links.feed((root / 'index.html').read_text())
fixture = """
<body>
<section id="lessonpage" class="hub-page"><button id="startlesson" class="primary">Bắt đầu</button><button class="activity-row" disabled><b>Hoạt động</b></button></section>
<section id="playpage"><div class="match-type"><button id="tab1" aria-pressed="true">Ráp</button><button id="tab2" aria-pressed="false">Nhớ</button></div>
<div id="round-actions"><button id="continue-round" class="primary">Tiếp</button><button id="show-results">Xem kết quả</button></div>
<div class="toolbar"><button id="hint" disabled>Gợi ý</button><button id="restart">Chơi lại</button></div></section>
<section id="usagepage"><div class="usage-menu"><button data-usage-group="g">Nhóm từ</button></div><div class="usage-options"><button data-usage-answer="a" class="usage-valid" disabled>Đúng</button><button data-usage-answer="b" class="usage-invalid" disabled>Sai</button></div><button id="usageNext" class="primary" data-usage-next>Tiếp</button></section>
<section class="archive-page"><button id="clearfilters" class="archive-icon-control" aria-label="Xóa lọc">X</button><button id="reset-progress">Xoá tiến trình</button><div id="radical-options"><button aria-pressed="true">木</button></div></section>
<dialog id="detail" open><div class="card-context-controls"><button id="gallery-prev" data-context-prev>‹</button></div><div class="paired-word-picker"><button id="word-picker" aria-pressed="true">字</button></div><div id="review-grade"><button id="grade-no">Chưa nhớ</button><button id="grade-yes" class="primary">Đã nhớ</button></div></dialog>
</body>
"""
def check(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    page.set_content('<!doctype html><html lang="vi">'+fixture+'</html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    def val(selector, prop):
        return page.locator(selector).evaluate('(e,p)=>getComputedStyle(e).getPropertyValue(p)', prop)
    failures = []
    def eq(selector, prop, expected):
        actual = val(selector, prop)
        if actual != expected:
            failures.append((width, selector, prop, actual, expected))
    for selector in ['#startlesson','#show-results','#hint','#restart','#usageNext','#clearfilters','#grade-no','#grade-yes']:
        if float(val(selector,'min-height').removesuffix('px')) < 44:
            failures.append((width, selector, 'min-height', val(selector,'min-height'), '>=44px'))
    eq('#startlesson','background-color','rgb(150, 59, 44)')
    eq('#usageNext','background-color','rgb(98, 64, 43)')
    eq('#tab1','background-color','rgb(98, 64, 43)')
    eq('#tab2','background-color','rgb(255, 244, 221)')
    eq('#tab1','padding-left','6px')
    page.locator('#tab1').evaluate('(e)=>e.disabled=true')
    eq('#tab1','background-color','rgb(229, 218, 207)')
    page.locator('#tab1').evaluate('(e)=>e.disabled=false')
    eq('#tab1','background-color','rgb(98, 64, 43)')
    page.locator('#tab1').evaluate("(e)=>e.setAttribute('aria-pressed','false')")
    eq('#tab1','background-color','rgb(255, 244, 221)')
    page.locator('#tab2').evaluate("(e)=>e.setAttribute('aria-pressed','true')")
    eq('#tab2','background-color','rgb(98, 64, 43)')
    eq('#show-results','background-color','rgb(255, 244, 221)')
    page.locator('#continue-round').evaluate('(e)=>e.hidden=true')
    page.locator('#show-results').evaluate("(e)=>e.classList.add('primary')")
    eq('#show-results','background-color','rgb(150, 59, 44)')
    eq('#hint','background-color','rgb(229, 218, 207)')
    eq('#hint','opacity','1')
    eq('.activity-row','cursor','not-allowed')
    eq('.usage-valid','background-color','rgb(220, 236, 216)')
    eq('.usage-invalid','background-color','rgb(245, 222, 217)')
    eq('#radical-options button','background-color','rgb(98, 64, 43)')
    eq('#clearfilters','width','44px')
    eq('#clearfilters','padding-left','0px')
    eq('#gallery-prev','width','44px')
    eq('#gallery-prev','font-size','24px')
    eq('#word-picker','font-size','18px')
    eq('#word-picker','background-color','rgb(98, 64, 43)')
    eq('button[data-usage-group]','text-align','left')
    eq('#reset-progress','color','rgb(150, 59, 44)')
    for prop in ('width','height','padding-top','padding-bottom','padding-left','padding-right','border-top-width','border-bottom-width','border-radius','box-shadow'):
        eq('#grade-no',prop,val('#grade-yes',prop))
    left=page.locator('#grade-no').bounding_box()
    right=page.locator('#grade-yes').bounding_box()
    assert abs(left['y']-right['y'])<1 and abs(left['height']-right['height'])<1 and abs(left['width']-right['width'])<1,(width,left,right)
    page.locator('body').evaluate("(e)=>e.classList.add('review-theme')")
    eq('#startlesson','background-color','rgb(98, 64, 43)')
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} computed styles '+('FAIL' if failures else 'PASS'), flush=True)
    for failure in failures:
        print(f'  {failure}', flush=True)
    return failures

# Exercise the real settings markup and event handlers, with fake media and isolated
# storage. No live account, audio playback, or progress mutation is involved.
def check_settings(browser, width, height, touch):
    import re
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    html = (root / 'index.html').read_text()
    gear_markup = re.search(r'<button id="open-settings"[\s\S]*?</button>', html).group()
    settings_markup = re.search(r'<dialog id="settings-dialog"[\s\S]*?</dialog>', html).group()
    markup = gear_markup + settings_markup
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    app = (root / 'app.js').read_text()
    start = app.index("$('#sound').checked=progress.sound!==false;$('#sound').onchange=")
    end = app.index(";$('#continue').onclick", start)
    handler = app[start:end] + ';'
    page.set_content('<!doctype html><html lang="vi"><body><main id="playpage"><button id="board-probe">Bàn chơi</button></main>'+markup+'<div id="appnotice"></div></body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    page.add_script_tag(content="""
        const $ = s => document.querySelector(s);
        let progress = {sound:false}, activeSpeech = null;
        const saved = new Map([['test:lane-audio','off']]);
        Object.defineProperty(window,'localStorage',{value:{
          getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)
        }});
        const scoped = k => 'test:'+k;
        let plays=0, pauses=0, saves=0, stops=0;
        window.Audio = class {constructor(){this.paused=true} play(){plays++;this.paused=false;return Promise.resolve()} pause(){pauses++;this.paused=true}};
        function persist(){saves++}
        function stopSpeech(){stops++}
        function stopGameSounds(){stops++}
        function gameTone(){}
         const mixerLevels={music:1,effects:1,speech:1};
         function unlockAudio(){}
         function setMediaVolume(a,c){a.volume=mixerLevels[c]}
         function saveAudioPreference(k,v){progress.audioPreferences={...progress.audioPreferences,[k]:v}}
         function setAudioLevel(c,v){mixerLevels[c]=v;saveAudioPreference(c,v)}
        """)
    page.add_script_tag(content=handler)
    page.add_script_tag(content=(root / 'feedback.js').read_text())
    gear = page.locator('#open-settings')
    dialog = page.locator('#settings-dialog')
    music = page.get_by_role('switch', name='Nhạc nền')
    sound = page.get_by_role('switch', name='Âm trò chơi')
    assert gear.bounding_box()['width'] == 44 and gear.bounding_box()['height'] == 44
    assert not dialog.is_visible()
    for review in (False, True):
        page.locator('body').evaluate('(e,review)=>e.classList.toggle("review-theme",review)',review)
        gear.click()
        assert dialog.is_visible() and not music.is_checked() and not sound.is_checked(), errors
        assert page.evaluate('plays') == (1 if review else 0)
        bounds = dialog.bounding_box()
        assert bounds['x'] >= 0 and bounds['y'] >= 0
        assert bounds['x']+bounds['width'] <= width+1 and bounds['y']+bounds['height'] <= height+1
        music.check()
        assert music.is_checked() and not sound.is_checked()
        assert page.evaluate("progress.audioPreferences.musicEnabled") is True
        sound.check()
        assert music.is_checked() and sound.is_checked() and page.evaluate('progress.sound')
        sound.uncheck()
        assert music.is_checked() and not sound.is_checked() and not page.evaluate('progress.sound')
        assert page.evaluate('stops') == (2 if review else 1)
        for channel, value in [('music',25),('effects',60),('speech',80)]:
            page.locator(f'[data-volume="{channel}"]').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}',value)
            assert page.locator(f'[data-volume-output="{channel}"]').inner_text() == f'{value}%'
            assert page.evaluate(f'mixerLevels.{channel}') == value/100
        assert page.evaluate("progress.audioPreferences.speech") == 0.8
        music.uncheck()
        assert page.evaluate("progress.audioPreferences.musicEnabled") is False
        # Account settings and the long credits disclosure can outgrow the
        # dialog. Only the content scrolls; the actual Close button keeps
        # its position, its full width and its usual action in both themes.
        content = dialog.locator('.settings-body')
        footer = dialog.locator('.settings-footer')
        close = footer.locator('#settings-close')
        page.locator('#progress-transfer').evaluate('(e)=>e.hidden=false')
        page.locator('#account-settings').evaluate('(e)=>e.hidden=false')
        page.locator('#audio-credits details').evaluate_all('(es)=>es.forEach(e=>e.open=true)')
        content.evaluate('e=>e.scrollTop=0')
        assert content.evaluate('e=>e.scrollHeight>e.clientHeight'), (width,height)
        before = close.bounding_box()
        panel = dialog.bounding_box()
        content_box = content.bounding_box()
        assert before['height']>=44 and before['y']>=content_box['y']+content_box['height']-1
        assert before['y']+before['height']<=panel['y']+panel['height']-1
        assert abs(before['x']-page.locator('#signout-save').bounding_box()['x'])<1
        assert abs(before['width']-page.locator('#signout-save').bounding_box()['width'])<1
        content.evaluate('e=>e.scrollTop=e.scrollHeight')
        assert content.evaluate('e=>e.scrollTop>0&&e.scrollHeight-e.scrollTop-e.clientHeight<2')
        assert dialog.evaluate('e=>e.scrollTop===0')
        assert all(abs(close.bounding_box()[k]-before[k])<1 for k in ('x','y','width','height'))
        # Clicking Close must not rely on Playwright scrolling it into view.
        assert close.evaluate('e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}')
        if touch: close.tap()
        else: close.click()
        assert not dialog.is_visible()
        assert page.locator('#board-probe').is_visible()
    assert not errors, errors
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} settings interaction PASS', flush=True)

# Real arena markup: the completed state hides the instructions and status.
# Cover either/both/no tab groups without changing the active board layout.
def check_result_spacing(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    html = (root / 'index.html').read_text()
    arena = html.split('<section class="arena">', 1)[1].split('</section>', 1)[0]
    page.set_content('<!doctype html><html lang="vi"><body class="screen-play"><main id="playpage" class="game-layout"><section class="arena">'+arena+'</section></main></body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    page.locator('#matchtype').evaluate('(e)=>e.textContent="Úp · Chữ – chữ"')
    page.locator('#gamechoices').evaluate('(e)=>e.innerHTML="<button aria-pressed=true>Ráp</button><button>Nhớ</button>"')
    page.locator('#title').evaluate('(e)=>e.textContent="Nhận mặt bộ thủ"')
    page.locator('#lesson').evaluate('(e)=>e.textContent="Bài 1 · Chào hỏi · lượt 1/6"')
    def bounds(sel):
        return page.locator(sel).bounding_box()
    def bottom(sel):
        box = bounds(sel)
        return box['y'] + box['height']
    for review in (False, True):
        page.locator('body').evaluate('(e,v)=>e.classList.toggle("review-theme",v)',review)
        for choices, match in [(False,True),(True,False),(True,True),(False,False)]:
            page.locator('#gamechoices').evaluate('(e,v)=>e.hidden=!v',choices)
            page.locator('#matchtype').evaluate('(e,v)=>e.hidden=!v',match)
            page.locator('#board').evaluate('(e)=>e.hidden=true')
            page.locator('#prompt').evaluate('(e)=>e.hidden=true')
            page.locator('#round-actions').evaluate('(e)=>e.hidden=false')
            table = bounds('.table-surface')
            last = '#matchtype' if match else '#gamechoices' if choices else '.arena-heading'
            gap = table['y'] - bottom(last)
            margin = page.locator('.table-surface').evaluate('(e)=>parseFloat(getComputedStyle(e).marginBlockStart)')
            assert margin == (16 if choices or match else 0), (review, choices, match, margin)
            assert gap >= (15.5 if choices or match else -0.5), (review, choices, match, gap)
            assert bounds('.toolbar')['y'] - bottom('.table-surface') >= 19.5
            replay = bounds('#restart')
            assert abs(replay['x'] - table['x']) < 1.5, (review, choices, match, replay, table)
            assert abs(replay['x'] + replay['width'] - table['x'] - table['width']) < 1.5
            assert bounds('#show-results')['width'] < replay['width'], 'result CTA retains its internal padding'
            # Restore the ordinary playing state; the completion margin must disappear.
            page.locator('#round-actions').evaluate('(e)=>e.hidden=true')
            page.locator('#board').evaluate('(e)=>e.hidden=false')
            page.locator('#prompt').evaluate('(e)=>e.hidden=false')
            assert not page.locator('.arena').evaluate('(e)=>e.matches(":has(#round-actions:not([hidden]))")')
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} completed-board spacing PASS', flush=True)

def check_drawer_back(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    page.set_content('<body class="screen-hub review-theme"><section id="reviewdrawerpage" class="hub-page"><a class="herb-back" href="#review">← Tiệm thuốc bắc</a><div class="usage-content"><h1>Ôn đến hẹn</h1></div></section><section id="usagepage" class="hub-page" hidden><nav class="usage-crumb"><a class="herb-back" href="#review">← Tiệm thuốc bắc</a></nav><div class="usage-content"><h1>Bắt mạch dùng từ</h1></div></section></body>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    def metrics(selector):
        return page.locator(selector).evaluate('(e)=>{const c=getComputedStyle(e);return [c.height,c.padding,c.borderRadius,c.backgroundColor,c.color,c.borderColor,c.fontSize]}')
    first = metrics('#reviewdrawerpage .herb-back')
    page.locator('#reviewdrawerpage').evaluate('(e)=>e.hidden=true')
    page.locator('#usagepage').evaluate('(e)=>e.hidden=false')
    assert first == metrics('#usagepage .herb-back')
    assert page.locator('#usagepage .herb-back').bounding_box()['height'] >= 44
    page.locator('#usagepage .herb-back').click()
    assert page.evaluate('location.hash') == '#review'
    page.close()

def check_assembly_reveal(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    page.set_content('<body class="screen-play"><main id="playpage" class="game-layout"><section class="arena"><div class="table-surface"><span class="table-mark">漢</span><div id="board" class="board assembly-board"><div class="assembly-target horizontal"><button class="assembly-slot filled"><b>亻</b></button><button class="assembly-slot filled"><b>门</b></button></div></div><div id="round-actions" hidden></div></div></section></main></body>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    table = page.locator('.table-surface')
    assert table.evaluate('(e)=>getComputedStyle(e).borderTopWidth') != '0px'
    part = lambda glyph, role, kind: f'<div class="assembly-solved-slot"><small>Vị trí</small><div class="structure-part {kind}"><span class="part-role">{role}</span><div class="part-identity"><b>{glyph}</b><span class="part-pinyin">mén</span></div><p>Nghĩa thành phần.</p><button class="component-listen">Nghe · mén</button></div></div>'
    for review in (False,True):
        page.locator('body').evaluate('(e,v)=>e.classList.toggle("review-theme",v)',review)
        for layout, content in [('horizontal',part('亻','Gợi nghĩa','meaning')+part('门','Gợi âm','sound')),('vertical',part('宀','Gợi nghĩa','meaning')+part('豕','Gợi âm','sound')),('structured','<div class="piece-group stack">'+part('木','Gợi nghĩa','meaning')+'<div class="piece-group row">'+part('木','Gợi nghĩa','meaning')+part('木','Gợi nghĩa','meaning')+'</div></div>')]:
            page.locator('#board').evaluate('(e,v)=>e.innerHTML=v', '<section class="assembly-result"><header><span>Ráp đúng</span><strong>们</strong></header><div class="assembly-target solved '+layout+'">'+content+'</div><p class="structure-note">Giải thích cấu tạo chữ.</p><button id="nextassembly" class="primary">Mở thẻ</button></section>')
            assert table.evaluate('(e)=>getComputedStyle(e).borderTopWidth') == '0px'
            assert page.locator('.assembly-result').evaluate('(e)=>getComputedStyle(e).borderTopWidth') == '0px'
            assert page.locator('#board').evaluate('(e)=>getComputedStyle(e).paddingLeft') == '0px'
            assert page.locator('.assembly-result').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
            assert page.locator('#nextassembly').bounding_box()['height'] >= 44
    page.locator('#board').evaluate('(e)=>e.innerHTML="<div class=assembly-target></div>"')
    assert table.evaluate('(e)=>getComputedStyle(e).borderTopWidth') != '0px'
    page.close()

# Exercise the production board renderer with real DOM, not a replacement mock.
def check_fast_flip(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, is_mobile=touch)
    styles=''.join('<style>'+(root / name).read_text()+'</style>' for name in links.styles)
    page.set_content('<!doctype html><html lang="vi"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'<body class="screen-play"><main id="playpage" class="game-layout"><section class="arena"><div class="table-surface"><div id="board" class="board recognition-board"></div></div><button id="hint">Gợi ý</button><div id="status"></div></section><aside class="right-rail"></aside></main></body></html>')
    source=(root / 'app.js').read_text()
    renderer=source[source.index('let paintedBoard=null;'):source.index('function animateMatch')]
    hint_handler=next(line for line in source.splitlines() if line.startswith("$('#hint').onclick=()=>{if(mode===4)"))
    page.add_script_tag(content="""
      const $=s=>document.querySelector(s);
      let mode=0,variant='memory',selected=[],tiles=[{text:'亻',d:{h:'亻'},done:false},{text:'口',d:{h:'口'},done:false}];
      let preparations=0,locked=false,hints=3,matched=0,round=0,roundHinted=new Set();
      function total(){return tiles.length/2}
      function matchingTiles(a,b){return a!==b}
      function isHiddenMemoryBoard(){return true}
      const setTimeout=()=>0; // Explicitly restore the hinted face below.
      function prepareRecording(){preparations++}
      function updateHUD(){}
      function currentCardContext(d){return d}
      function quizMeaning(d){return d.m||''}
      function escapeText(s){return String(s)}
      function boardArt(t){return '<span>'+t.text+'</span>'}
      function pick(i){selected=selected.includes(i)?[]:[i];render();$('#board [data-i="'+i+'"]').classList.add('just-flipped')}
    """+renderer+"\n"+hint_handler+"\nrender();window.first=$('#board [data-i=\"0\"]');window.second=$('#board [data-i=\"1\"]');")
    # Use the live screen-play layout rather than the legacy three-column grid.
    columns = page.locator('#board').evaluate('e=>getComputedStyle(e).gridTemplateColumns.trim().split(/\\s+/).length')
    # Recognition boards intentionally use four columns on phones, six on larger screens.
    assert columns == (4 if width <= 680 else 6), (browser.browser_type.name,width,columns)
    def hit_areas():
        return page.locator('#board').evaluate("""e=>Array.from(e.querySelectorAll('.tile:not(.done)')).every(tile=>{
          const r=tile.getBoundingClientRect();
          return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.tile')===tile;
        })""")
    assert hit_areas(), (browser.browser_type.name,width,'initial hit areas')
    tile=page.locator('[data-i="0"]')
    assert tile.get_attribute('lang') == 'vi'
    assert tile.get_attribute('aria-label') == 'Ô úp 1'
    page.locator('#hint').click()
    assert tile.locator('.tile-hanzi').text_content() == '亻'
    assert tile.locator('.tile-hanzi').evaluate("""e=>{
      const s=getComputedStyle(e),m=new DOMMatrixReadOnly(s.transform);
      return Math.abs(m.m42)<.1;
    }"""), (browser.browser_type.name,width,'hinted glyph centred without vertical offset')
    page.evaluate('render()')
    assert tile.get_attribute('lang') == 'vi'
    assert tile.get_attribute('aria-label') == 'Ô úp 1'
    def interact():
        if touch: tile.tap()
        else: tile.click()
    interact()
    assert page.evaluate("first===$('#board [data-i=\"0\"]') && second===$('#board [data-i=\"1\"]')")
    assert tile.get_attribute('lang') == 'zh-CN'
    assert page.locator('[data-i="0"] .tile-face').inner_text().strip() == '亻', (browser.browser_type.name,width,touch,page.evaluate('selected'),tile.get_attribute('class'),tile.inner_text())
    assert page.locator('[data-i="1"] .tile-face').inner_text().strip() == '漢'
    assert page.evaluate('selected') == [0]
    assert tile.get_attribute('aria-pressed') == 'true'
    assert tile.locator('.tile-hanzi').text_content() == '亻'
    assert tile.locator('.tile-hanzi').evaluate("""e=>{
      const s=getComputedStyle(e),m=new DOMMatrixReadOnly(s.transform);
      return Math.abs(m.m42)<.1;
    }"""), (browser.browser_type.name,width,'revealed glyph centred without vertical offset')
    assert page.evaluate('preparations') == 2
    assert hit_areas(), (browser.browser_type.name,width,'revealed hit areas')
    interact()
    assert page.locator('[data-i="0"] .tile-face').inner_text().strip() == '漢'
    assert page.evaluate('selected') == []
    assert tile.get_attribute('aria-pressed') == 'false'
    assert tile.locator('.tile-back').text_content() == '漢'
    page.evaluate("selected=[0];render();tiles[0].done=true;selected=[];render()")
    assert page.locator('[data-i="0"]').is_disabled()
    page.evaluate("tiles=tiles.map(t=>({...t,done:false}));render()")
    assert page.evaluate("first!==$('#board [data-i=\"0\"]')")
    assert page.locator('[data-i="0"]').is_enabled()
    # Check the formerly overflowing face in a constrained grid, without fake clicks.
    page.evaluate("document.querySelector('#board').style.width='100px';document.querySelector('#board').style.gridTemplateColumns='repeat(2,minmax(0,1fr))'")
    assert hit_areas(), (browser.browser_type.name,width,'narrow grid hit areas')
    interact()
    assert tile.locator('.tile-face').inner_text().strip() == '亻'
    print(f'{browser.browser_type.name} {width}x{height} first-tap flip PASS',flush=True)
    page.close()

# The approved glyph layout is geometrically centred with no forced upward offset.
def check_tile_text_alignment(browser, width, height, touch):
    page=browser.new_page(viewport={'width':width,'height':height},has_touch=touch,reduced_motion='reduce')
    styles=''.join('<style>'+(root / name).read_text()+'</style>' for name in links.styles)
    page.set_content('<!doctype html><html lang="vi"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'<body class="screen-play"><main id="playpage" class="game-layout"><section class="arena"><div class="table-surface"><div id="board" class="board"></div></div></section></main></body></html>')
    for board in ['recognition-board','image-board','word-board']:
        for state in ['', 'selected', 'hinted']:
            page.locator('#board').evaluate("""(e,[board,state])=>{
              e.className='board '+board;
              const words=['椅','友','朋','天','子','本','和','学'];
              if(board!=='recognition-board')words.push('大兴机场');
              e.innerHTML=words.map(h=>
                '<button lang="zh-CN" class="tile '+state+(h.length>1?' long-text':'')+'"><span class="tile-face"><span class="tile-hanzi">'+h+'</span></span></button>').join('');
            }""",[board,state])
            for tile in page.locator('#board .tile').all():
                metrics=tile.evaluate("""e=>{
                  const f=e.querySelector('.tile-face'),g=f.firstElementChild;
                  const a=e.getBoundingClientRect(),b=f.getBoundingClientRect(),c=g.getBoundingClientRect();
                  const s=getComputedStyle(g),m=new DOMMatrixReadOnly(s.transform);
                  const dx=(b.x+b.width/2)-(a.x+a.width/2),dy=(b.y+b.height/2)-(a.y+a.height/2);
                  const gx=(c.x+c.width/2)-(b.x+b.width/2),gy=(c.y+c.height/2)-(b.y+b.height/2)-m.m42;
                  const optical=m.m42;
                  const inside=c.top>=a.top-1 && c.bottom<=a.bottom+1;
                  const square=e.parentElement.classList.contains('image-board')?Math.abs(a.width-a.height)<1:true;
                  return {dx,dy,gx,gy,optical,inside,square,face:[b.width,b.height],tile:[a.width,a.height],
                    ok:Math.abs(dx)<1 && Math.abs(dy)<1 && Math.abs(gx)<1 && Math.abs(gy)<1
                    && Math.abs(optical)<.1 && inside && square && b.width>0 && b.height>0};
                }""")
                assert metrics['ok'],(browser.browser_type.name,width,board,state,tile.inner_text(),metrics)
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} tile text alignment PASS',flush=True)

def check_group_status(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    page.set_content('<body class="screen-hub"><main id="lessonpage" class="hub-page"><div class="activity-group" id="groups"></div></main><dialog class="group-menu" id="menu"></dialog></body>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    source=(root / 'navigation.js').read_text()
    renderer=source[source.index('function groupChoiceHTML'):source.index('function lessonGroupChoices')]
    page.add_script_tag(content=renderer+"""
      const cards=[...'言身寸大宀豕夂口气人小門'].map(h=>({h}));
      const rows=[['Đã học',true,true],['12 mục',false,true],['8 mục',false,true],['Chưa mở',false,false],['Còn 8 mục',false,true]];
      const markup=rows.map(([status,done,ready],i)=>groupChoiceHTML({key:'radicals'},i,i+1,cards,status,done,ready)).join('');
      document.querySelector('#groups').innerHTML=markup;
      document.querySelector('#menu').innerHTML=markup;
    """)
    for surface in ['#groups','#menu']:
        if surface=='#menu':
            page.locator('#menu').evaluate('(e)=>e.showModal()')
        rows=page.locator(surface+' .group-choice')
        assert rows.count()==5
        for i in range(5):
            row=rows.nth(i)
            geometry=row.evaluate('e=>{const r=e.getBoundingClientRect(),h=e.querySelector(".activity-heading b").getBoundingClientRect(),m=e.querySelector(".activity-meta").getBoundingClientRect(),s=e.querySelector("small").getBoundingClientRect();return {center:Math.abs((h.top+h.bottom-m.top-m.bottom)/2),horizontal:m.left-h.right,metaInset:r.right-m.right,wordsInset:r.right-s.right,wordsGap:s.top-Math.max(h.bottom,m.bottom),overflow:e.scrollWidth-e.clientWidth}}')
            assert geometry['center']<1.5 and geometry['horizontal']>=9 and geometry['metaInset']>=1 and geometry['wordsInset']>=1 and geometry['wordsGap']>=-0.5 and geometry['overflow']<=1,(width,surface,i,geometry)
        assert rows.nth(0).evaluate('(e)=>getComputedStyle(e).backgroundColor') == 'rgb(228, 239, 218)'
        assert rows.nth(0).evaluate('(e)=>getComputedStyle(e.querySelector(".activity-meta")).color') == 'rgb(48, 88, 61)'
        assert rows.nth(1).evaluate('(e)=>getComputedStyle(e).backgroundColor') != 'rgb(228, 239, 218)'
        assert rows.nth(3).is_disabled()
    page.close()

def check_active_arena_spacing(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    html = (root / 'index.html').read_text()
    arena = html.split('<section class="arena">',1)[1].split('</section>',1)[0]
    page.set_content('<!doctype html><html lang="vi"><body class="screen-play"><main id="playpage" class="game-layout"><section class="arena">'+arena+'</section></main></body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    page.locator('#title').evaluate('(e)=>e.textContent="Ráp thành chữ"')
    page.locator('#lesson').evaluate('(e)=>e.textContent="Bài 1 · Chào hỏi · lượt 1/3"')
    page.locator('#instruction').evaluate('(e)=>e.textContent="Chọn bộ thủ, rồi chạm vào vị trí của bộ trong chữ."')
    page.locator('#matchtype').evaluate('(e)=>e.textContent="Úp · Chữ – chữ"')
    page.locator('#gamechoices').evaluate('(e)=>e.innerHTML="<button>Ráp</button><button>Nhớ</button>"')
    def gap(a,b):
        x,y=page.locator(a).bounding_box(),page.locator(b).bounding_box()
        return y['y']-x['y']-x['height']
    def near(actual,expected,label):
        assert abs(actual-expected)<1.5,(label,actual,expected,width)
    def check_gap(a,b,expected):
        near(gap(a,b),expected,f'{a} → {b}')
    for review in (False,True):
        page.locator('body').evaluate('(e,v)=>e.classList.toggle("review-theme",v)',review)
        for choices,match,prompt in [(False,False,'assembly'),(False,True,''),(True,True,''),(False,False,'word')]:
            page.locator('#gamechoices').evaluate('(e,v)=>e.hidden=!v',choices)
            page.locator('#matchtype').evaluate('(e,v)=>e.hidden=!v',match)
            markup = '<div class="assembly-prompt"><small>RÁP CHỮ 1 / 5</small><strong>cảm ơn</strong><span>xiè</span></div>' if prompt=='assembly' else '<div><small>GHÉP 2 CHỮ</small><strong>xin chào</strong></div>' if prompt=='word' else ''
            page.locator('#prompt').evaluate('(e,v)=>e.innerHTML=v',markup)
            assert not page.locator('#difficulty').is_visible()
            check_gap('.arena-heading','.hud',16)
            check_gap('.hud','.progress-track',8)
            last = '.progress-track'
            for visible, selector in [(choices,'#gamechoices'),(match,'#matchtype')]:
                if visible:
                    check_gap(last,selector,16)
                    last=selector
            check_gap(last,'.play-options',16)
            check_gap('.play-options','#prompt' if prompt else '.table-surface',12)
            if prompt:
                check_gap('#prompt','.table-surface',16)
            if prompt=='assembly':
                label = page.locator('.assembly-prompt small').bounding_box()
                meaning = page.locator('.assembly-prompt strong').bounding_box()
                reading = page.locator('.assembly-prompt span').bounding_box()
                # The 8px rhythm is to the flex line, not to the top of its
                # shorter centred item (reading and meaning use different sizes).
                near(min(meaning['y'],reading['y'])-label['y']-label['height'],8,'round label → meaning/reading row')
                near(reading['x']-meaning['x']-meaning['width'],8,'meaning → reading, horizontal')
                near(reading['y']+reading['height']/2-meaning['y']-meaning['height']/2,0,'meaning/reading centre')
                assert page.locator('.assembly-prompt').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
                if width<=390:
                    page.locator('.assembly-prompt strong').evaluate('(e)=>e.textContent="Một nghĩa dài cần tự xuống dòng khi màn hình hẹp, có nhiều chữ để kiểm tra không bị mất nội dung hay tràn khỏi khung đề bài"')
                    check_gap('.assembly-prompt small','.assembly-prompt strong',8)
                    check_gap('.assembly-prompt strong','.assembly-prompt span',4)
                    assert page.locator('.assembly-prompt').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert page.locator('.hud').evaluate('e=>e.getBoundingClientRect().right-e.firstElementChild.getBoundingClientRect().right>=11')
        page.locator('#difficulty').evaluate('(e)=>e.textContent="TỔNG ÔN"')
        assert page.locator('#difficulty').is_visible()
        page.locator('#difficulty').evaluate('(e)=>e.textContent=""')
    page.close()

# Pointer navigation must not move focus to an unrelated heading or action.
# Modal initial focus belongs to static content, not the first action.
def check_focus_policy(browser, width, height, touch):
    import re
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch)
    html = (root / 'index.html').read_text()
    detail = re.search(r'<dialog id="detail"[\s\S]*?</dialog>',html).group()
    settings = re.search(r'<dialog id="settings-dialog"[\s\S]*?</dialog>',html).group()
    page.set_content('<!doctype html><html lang="vi"><body><button id="entry">Mở</button><h1 id="heading" tabindex="-1">Ôn đến hẹn</h1><button id="nextstage" class="primary">Tiếp</button>'+detail+settings+'<dialog id="groups"><div id="group-content" class="group-menu-content" tabindex="-1" autofocus><button>Đóng</button></div></dialog></body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    app = (root / 'app.js').read_text()
    helper = app.split('// Focus follows intentional keyboard navigation',1)[1].split('const roots=',1)[0]
    page.add_script_tag(content='// Focus follows intentional keyboard navigation'+helper)
    page.evaluate("""() => {
        document.querySelector('#entry').onclick=()=>focusForKeyboard(document.querySelector('#heading'));
    }""")
    entry = page.locator('#entry')
    if touch: entry.tap()
    else: entry.click()
    assert page.evaluate("document.activeElement.id") != 'heading'
    page.evaluate("focusForKeyboard(document.querySelector('#nextstage'))")
    assert page.evaluate("document.activeElement.id") != 'nextstage'
    page.keyboard.press('Tab')
    page.evaluate("focusForKeyboard(document.querySelector('#nextstage'))")
    assert page.evaluate("document.activeElement.id") == 'nextstage'
    assert page.locator('#nextstage').evaluate("e=>getComputedStyle(e).outlineStyle") != 'none'
    if touch: entry.tap()
    else: entry.click()
    assert page.evaluate("document.activeElement.id") != 'heading'
    for selector, expected in [('#detail','detailbody'),('#settings-dialog','settings-title'),('#groups','group-content')]:
        page.locator(selector).evaluate('e=>e.showModal()')
        assert page.evaluate("document.activeElement.id") == expected, (selector,page.evaluate("document.activeElement.outerHTML"))
        assert page.locator('#'+expected).evaluate("e=>getComputedStyle(e).outlineStyle") == 'none'
        page.locator(selector).evaluate('e=>e.close()')
    page.close()


# The card comparison renderer appends sibling sections outside lesson-notes.
# Both comparison types must align to the same reader gutter as examples and CTA.
def check_card_comparison_gutter(browser, width, height, touch):
    import re
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch)
    html = (root / 'index.html').read_text()
    markup = re.search(r'<dialog id="detail"[\s\S]*?</dialog>',html).group()
    page.set_content('<!doctype html><html lang="vi"><body>'+markup+'</body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    script = (root / 'context-practice.js').read_text()
    renderer = script.split(' const oldNotes = renderLesson;',1)[1].split(" if (currentView === 'lesson')",1)[0]
    # Extract the renderer dependencies from source rather than relying on a missing closure.
    escape_helper = script.split(" const esc = ",1)[1].split("\n",1)[0]
    label_helper = " function label(group)" + script.split(" function label(group)",1)[1].split(" function comparison(group)",1)[0]
    graph_source = (root / 'hsk.js').read_text()
    # knowledgeComparisonRelation (f48aada) sits just before the selector and is used by the renderer.
    graph_selector = 'function knowledgeComparisonRelation'+graph_source.split('function knowledgeComparisonRelation',1)[1].split('function knowledgeComponentMap',1)[0]
    page.add_script_tag(content="const esc = "+escape_helper+"\n"+label_helper+"\n"+"""
        let playing=false;
        const usageGroups=[
            {id:'usage',words:[{h:'生'}]},
            {id:'shape',kind:'shape',words:[{h:'生'},{h:'土'}]},
            {id:'shape2',kind:'shape',words:[{h:'生'},{h:'士'}]},
            {id:'sound',kind:'sound',words:[{h:'生'}]}
        ];
        const allGroups=usageGroups;
        const soundCardMatch=(word,card)=>word.h===card.h;
        const radicalByForm=new Map();
        const knowledgeGroups=allGroups;
        const fixtureCard={h:'生'};
        let projected=false;
        const knowledgeCardNode=card=>projected&&card.h==='生'?{id:'fixture:生',card:fixtureCard}:null;
        const knowledgeCatalogue=()=>({neighbours:(id,kind)=>{
            if(id!=='fixture:生'||!['confusable-with','pronunciation-practice'].includes(kind))throw Error('unexpected graph lookup');
            // Sound-rule drills are a separate relation since f48aada; this fixture has none.
            return kind==='confusable-with'?allGroups.map(g=>({node:{groupId:g.id}})):[];
        }});
        const comparisonTerm=word=>esc(word.h);
        let renderLesson=()=> {
            const notes='<div class="lesson-notes visual-lesson compact-lesson"><h3>Câu ví dụ</h3><div class="sentence-example">例句</div></div>';
            return playing ? '<details class="play-card-notes" open><summary>Chi tiết thẻ</summary>'+notes+'</details>' : notes;
        };
        const oldNotes=renderLesson;
    """+graph_selector+renderer)
    assert page.evaluate("()=>knowledgeComparisonGroups([fixtureCard],allGroups).map(g=>g.id)") == ["usage","shape","shape2","sound"]
    page.evaluate("projected=true")
    assert page.evaluate("()=>knowledgeComparisonGroups([fixtureCard],allGroups).map(g=>g.id)") == ["usage","shape","shape2","sound"]
    page.evaluate("document.querySelector('#detail').showModal()")
    for review in (False,True):
        page.locator('body').evaluate('(e,v)=>e.classList.toggle("review-theme",v)',review)
        for play in (False,True):
            page.evaluate("""v=>{
                playing=v;
                document.querySelector('#detailbody').innerHTML=
                    '<div class="study-summary"><div class="summary-copy">生</div></div>'+renderLesson({h:'生'});
            }""",play)
            reference=page.locator('.sentence-example').bounding_box()
            assert page.locator('#detail .usage-entry').count()==3
            shape_entry=page.locator('#detail .usage-entry').filter(has_text='Dễ nhầm mặt chữ')
            assert shape_entry.count()==1
            assert shape_entry.locator('p').inner_text()=='生 / 土 / 士'
            assert shape_entry.locator('button').get_attribute('data-open-usage')=='shape shape2'
            for entry in page.locator('#detail .usage-entry').all():
                bounds=entry.bounding_box()
                assert abs(bounds['x']-reference['x'])<1 and abs(bounds['x']+bounds['width']-reference['x']-reference['width'])<1,(width,review,play,bounds,reference)
                assert entry.evaluate('e=>getComputedStyle(e).marginInlineStart')==page.locator('#detail .lesson-notes').evaluate('e=>getComputedStyle(e).marginInlineStart')
    page.close()


# Collection dashboard shares the paper surface with the other collection cards.
def check_collection_dashboard_surface(browser, width, height, touch):
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch)
    page.set_content('<body class="screen-hub"><section id="book" class="archive-page"><div class="archive-shell"><div class="archive-heading">Bộ sưu tập</div><section class="archive-today archive-dashboard"><h2>Tiến độ hôm nay</h2><dl class="archive-daily-kpis"><div class="archive-kpi"><dt>Thẻ mới</dt><dd>168</dd></div><div class="archive-kpi"><dt>Lần nâng cấp</dt><dd>10</dd></div><div class="archive-kpi"><dt>Đến hẹn ôn</dt><dd>0</dd></div></dl><div class="archive-mastery">Thành quả tích lũy</div><p class="archive-dashboard-note">Không có thẻ đến hẹn ôn.</p></section><div class="archive-cabinet">Ngăn thẻ</div></div></section></body>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    dashboard=page.locator('.archive-dashboard')
    paint=lambda sel: page.locator(sel).evaluate('e=>[getComputedStyle(e).backgroundColor,getComputedStyle(e).backgroundImage]')
    assert paint('.archive-dashboard')==paint('.archive-heading')==paint('.archive-cabinet')
    assert paint('.archive-dashboard')[1]=='none'
    for kpi in page.locator('.archive-kpi').all():
        assert kpi.evaluate('e=>getComputedStyle(e).backgroundImage')=='none'
    assert dashboard.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} collection dashboard surface PASS',flush=True)

# Full-bleed art must not cover the vocabulary cue. Test actual CSS cascade.
def check_vocabulary_image_frame(browser, width, height, touch):
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch, reduced_motion='reduce')
    palette = {'time':'rgb(212, 233, 249)','people':'rgb(244, 182, 195)',
               'verb':'rgb(248, 231, 173)','noun':'rgb(250, 228, 231)',
               'number':'rgb(48, 100, 71)','measure':'rgb(220, 235, 189)',
               'adjective':'rgb(221, 208, 240)','grammar':'rgb(222, 222, 220)'}
    def tile(id, cls, image=True):
        face = '<img class="word-art tile-art" alt="" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27%3E%3Crect width=%27100%27 height=%27100%27 fill=%27black%27/%3E%3C/svg%3E">' if image else '<span class="tile-hanzi">字</span>'
        return f'<button id="{id}" class="tile {cls}"><span class="tile-face">{face}</span></button>'
    tiles = ''.join(tile(k,'vocab-tint vocab-'+k) for k in palette)
    tiles += tile('neutral','') + tile('text','',False) + tile('learning','vocab-tint vocab-people',False)
    tiles += tile('done','vocab-tint vocab-people done') + tile('hidden','vocab-tint vocab-people hidden')
    tiles += tile('selected','vocab-tint vocab-people selected') + tile('hinted','vocab-tint vocab-people hinted')
    page.set_content('<body class="screen-play"><main id="playpage" class="game-layout"><section class="arena"><div class="table-surface"><div id="board" class="board image-board">'+tiles+'</div></div></section></main></body>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    page.locator('#board img').evaluate_all('imgs=>Promise.all(imgs.map(i=>i.decode()))')
    def frame(id):
        return page.locator('#'+id+' .tile-face').evaluate("""e=>{const s=getComputedStyle(e,'::after');return [s.content,s.borderTopWidth,s.borderTopColor,s.position,s.pointerEvents,s.zIndex]}""")
    for review in [False,True]:
        page.locator('body').evaluate('(e,v)=>e.classList.toggle("review-theme",v)',review)
        for k,color in palette.items():
            f=frame(k)
            assert f[0] != 'none' and f[1:] == ['4px',color,'absolute','none','1'],(width,review,k,f)
            face=page.locator('#'+k+' .tile-face')
            bounds=face.evaluate("""e=>{const a=e.getBoundingClientRect(),b=e.querySelector('img').getBoundingClientRect();return {face:[a.x,a.y,a.width,a.height],image:[b.x,b.y,b.width,b.height]}}""")
            assert all(abs(a-b)<1 for a,b in zip(bounds['face'],bounds['image'])),(width,review,k,bounds)
        for k in ['neutral','text','learning','done','hidden']:
            assert frame(k)[0]=='none',(width,review,k,frame(k))
        for k in ['selected','hinted']:
            assert frame(k)[1:3]==['4px',palette['people']]
            assert page.locator('#'+k).evaluate('e=>getComputedStyle(e).outlineStyle')=='solid'
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} vocabulary image frame PASS',flush=True)


# Real annotated renderer, real stylesheet order, all examples and shared detail renderer.
def check_pattern_geometry(browser, width, height, touch):
    import json
    import re
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch)
    index = (root / 'index.html').read_text()
    dialog = re.search(r'<dialog id="detail"[\s\S]*?</dialog>', index).group()
    page.set_content('<!doctype html><html lang="vi"><body class="screen-hub"><section id="lessonpage" class="hub-page"><div class="lesson-resources" id="pattern-fixture"></div></section>'+dialog+'</body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    data = (root / 'hsk-data.js').read_text()
    first = data.index('const lessonPatternGroups = ')
    last = data.index('for (const lesson of hskLessons)', first)
    nav = (root / 'navigation.js').read_text()
    start = nav.index('// Formula-first learning.')
    end = nav.index('function renderLessonPage(', start)
    cards = (root / 'study-cards.js').read_text()
    card_start = cards.index('function sentenceExampleEscape')
    card_end = cards.index('sentencesHTML=function',card_start)
    token_start = cards.index('const supplementalSentenceTokens')
    token_end = cards.index('\n};\n', token_start)+4
    page.add_script_tag(content="""const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); const compactTraditional=()=>'';\n"""+data[first:last]+nav[start:end]+cards[card_start:card_end]+cards[token_start:token_end])
    page.evaluate("""()=>{
        const host=document.querySelector('#pattern-fixture');
        host.innerHTML=lessonPatternGroups.map((gs,i)=>{
            for(const g of gs)for(const p of g.structures)p.exampleLexical=lessonPatternLexical[(i+1)+'/'+p.id];
            return renderLessonPatterns({patternGroups:gs});
        }).join('');
        for(const d of host.querySelectorAll('details'))d.open=true;
        // The app displays one lesson at a time; avoid duplicate help IDs in this fixture.
        [...host.querySelectorAll('[id="pattern-help"]')].forEach((h,i)=>{h.hidden=false;h.id='fixture-help-'+i});
    }""")
    palette = {'object':'rgb(245, 154, 35)','adverbial':'rgb(21, 151, 244)','attribute':'rgb(232, 76, 137)','complement':'rgb(73, 186, 66)'}
    def inspect(scope, detail=False):
        errors = page.locator(scope).evaluate("""(root,{palette,detail})=>{
            const errors=[];
            const fail=(msg,e)=>errors.push(msg+' '+e.textContent.slice(0,100));
            const bound=(outer,e)=>{
                const a=outer.getBoundingClientRect(),b=e.getBoundingClientRect();
                if(b.left<a.left-2||b.right>a.right+2)fail('horizontal overflow',e);
            };
            const roles=Object.keys(palette);
            for(const row of root.querySelectorAll('.sentence-hanzi')){
                if(!row.getBoundingClientRect().width)continue;
                for(const e of row.querySelectorAll('.pattern-example-slot,.pattern-subject,.pattern-predicate,.pattern-object,.pattern-adverbial,.pattern-attribute,.pattern-complement,.pattern-clause-divider'))bound(row,e);
                for(const e of row.querySelectorAll('.pattern-subject,.pattern-predicate'))if(getComputedStyle(e).borderTopWidth!=='0px')fail('unexpected outer border',e);
                for(const d of row.querySelectorAll('.pattern-clause-divider')){
                    const p=d.parentElement,first=d.nextElementSibling;
                    if(!p.matches('.pattern-predicate')||!first||getComputedStyle(d).alignSelf!=='baseline')fail('detached divider',d);
                    else {
                        const a=d.getBoundingClientRect(),b=first.getBoundingClientRect();
                        const token=first.matches('.pattern-example-slot')?first:first.querySelector('.pattern-example-slot');
                        if(token){
                            const t=token.getBoundingClientRect(),style=getComputedStyle(token);
                            const center=t.top+parseFloat(style.paddingTop)+parseFloat(style.lineHeight)/2;
                            if(a.width<1||a.height<1||Math.abs(a.y+a.height/2-center)>2)fail('divider misses first text line',p);
                        }
                        if(a.right>b.left+1||a.top>b.bottom||a.bottom<b.top)fail('divider overlaps or misses first predicate item',p);
                    }
                }
                const button=row.closest('.sentence-example').querySelector('[data-pattern],[data-example]');
                if(button&&row.textContent!==(button.dataset.pattern||button.dataset.example))fail('audio text mismatch',row);
            }
            for(const role of roles){
                for(const e of root.querySelectorAll('.pattern-'+role+',.pattern-formula-'+role)){
                    if(!e.getBoundingClientRect().width)continue;
                    const s=getComputedStyle(e);
                    if(s.borderTopWidth!=='3px'||s.borderTopColor!==palette[role])fail('border color/width '+role,e);
                }
            }
            if(!detail)for(const f of root.querySelectorAll('.pattern-formula')){
                for(const e of f.querySelectorAll('.pattern-slot,.pattern-formula-boundary,.pattern-clause-divider'))bound(f,e);
                for(const d of f.querySelectorAll('.pattern-clause-divider'))if(!d.parentElement.matches('.pattern-formula-boundary')||!d.nextElementSibling)fail('unpaired formula divider',f);
            }
            return errors.slice(0,20);
        }""", {'palette':palette,'detail':detail})
        assert not errors,(width,scope,errors)
    assert page.locator('#pattern-fixture .sentence-hanzi').count()==317
    inspect('#pattern-fixture')
    # Actual shared card renderer, with the same annotations, including an unannotated fallback.
    n=page.evaluate("""()=>{
        const rows=Object.keys(lessonPatternLexicalByText).map(h=>[h,'pinyin','nghĩa']);
        rows.push(['未知。','wèi zhī','chưa biết']);
        document.querySelector('#detailbody').innerHTML='<div class="lesson-notes visual-lesson compact-lesson">'+sentenceExampleRowsHTML(rows)+'</div>';
        document.querySelector('#detail').showModal();
        return rows.length;
    }""")
    assert page.locator('#detail .sentence-hanzi').count()==n
    inspect('#detail', True)
    assert page.locator('#detail .sentence-hanzi').last.text_content()=='未知。'
    assert page.locator('#detail .sentence-hanzi').last.locator('.pattern-slot').count()==0
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} pattern geometry: 317 lesson examples, {n} shared card examples PASS',flush=True)

def check_phase7_controls(browser, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    page.set_content('''<!doctype html><html lang="vi"><body>
    <section id="lessonpage" class="hub-page">
      <button id="other-activity" class="activity-row" data-complete="true"><span class="activity-copy"><b>Hoạt động</b></span></button>
      <button id="reading-activity" class="activity-row" data-complete="true" data-transfer="1"><span class="activity-copy"><b>Ra phố thử chữ</b></span></button>
      <button data-pattern="你好。">Nghe câu</button>
    </section>
    <section id="reviewdrawerpage" class="hub-page"><section class="usage-content"><div class="reading-tabs"><button data-difficulty="0" aria-pressed="true">Dễ</button><button data-difficulty="1" aria-pressed="false">Trung bình</button><button data-difficulty="2" aria-pressed="false">Khó</button></div>
      <div class="recall-options recall-hanzi"><button data-recall-option="a" lang="zh-CN" aria-pressed="true">你</button><button data-recall-option="b" lang="zh-CN" aria-pressed="false">好</button></div>
    </section></section>
    <dialog id="transfer-reader"><header><b id="transfer-reader-title" tabindex="-1" autofocus>1 / 6 · Tin nhắn</b><button data-exit aria-label="Đóng">✕</button></header>
      <div class="tools"><button id="reading-hint">Gợi ý</button><button>Nghe</button><button>Phân tích</button></div>
      <div class="options"><button lang="zh-CN" id="reading-answer">你</button><button disabled id="reader-disabled">Không</button></div>
      <button class="primary">Tiếp tục</button><button class="transfer-skip">Bỏ qua</button>
    </dialog></body></html>''')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    def style(selector, prop):
        return page.locator(selector).evaluate('(e,p)=>getComputedStyle(e).getPropertyValue(p)', prop)
    def eq(selector, prop, target):
        assert style(selector,prop)==target,(width,selector,prop,style(selector,prop),target)
    for theme in ('','review-theme'):
        page.locator('body').evaluate('(e,t)=>e.className=t',theme)
        for prop in ('background-color','border-color','border-radius','padding-left','text-align','font-size'):
            eq('#reading-activity',prop,style('#other-activity',prop))
        eq('#reading-activity','background-color','rgb(228, 239, 218)')
        eq('[data-difficulty="0"]','background-color','rgb(98, 64, 43)')
        eq('[data-difficulty="1"]','background-color',style('[data-pattern]','background-color'))
        eq('[data-recall-option="a"]','background-color','rgb(98, 64, 43)')
        eq('[data-recall-option="b"]','background-color',style('[data-pattern]','background-color'))
        page.locator('[data-recall-option="a"]').evaluate('(e)=>e.disabled=true')
        eq('[data-recall-option="a"]','background-color','rgb(229, 218, 207)')
        page.locator('[data-recall-option="a"]').evaluate('(e)=>e.disabled=false')
        page.locator('#transfer-reader').evaluate('(e)=>e.showModal()')
        eq('[data-exit]','width','44px')
        eq('[data-exit]','padding-left','0px')
        eq('#reading-hint','background-color',style('[data-pattern]','background-color'))
        eq('#reader-disabled','background-color','rgb(229, 218, 207)')
        eq('#reader-disabled','opacity','1')
        assert 'WenKai' in style('#reading-answer','font-family')
        for selector in ('#reading-hint','#reading-answer','#reader-disabled','[data-exit]','.transfer-skip','[data-pattern]','[data-recall-option="a"]'):
            assert float(style(selector,'min-height').removesuffix('px'))>=44,(width,selector)
        assert page.locator('#transfer-reader').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
        page.locator('#transfer-reader').evaluate('(e)=>e.close()')
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} Phase 7 shared reader/recall controls PASS',flush=True)

recall_matrix=runpy.run_path(str(Path(__file__).with_name('recall-browser.py')))['run_matrix']
all_failures = []
def check_town_cat(browser, width, height, touch):
    # The real cat handlers in an actual DOM; late card close must not
    # depend on a map rebuild and must not duplicate or remove the button.
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch, reduced_motion='reduce')
    page.set_content("""<main id="learnpage">
        <div data-street-stop="1"><button class="lane-stray" data-cat-quiz="1"><img alt=""></button></div>
        <div data-street-stop="2"></div><div data-street-stop="3"></div>
        </main><dialog id="detail"><div id="detailbody"></div><button id="close-cat-card">Đóng</button></dialog>""")
    source=(root / 'navigation.js').read_text()
    handlers=source[source.index('function catCardPool()'):source.index('function streetLesson(')]
    page.add_script_tag(content="""
        const $=q=>document.querySelector(q),catStops=new Set([1]);
        const hskLessons=[1,2,3].map(id=>({id})),shuffle=a=>a;
        const catNooks=[{x:9,y:-27},{x:30,y:-33},{x:39,y:-28}],occupiedNooks=[catNooks[0]];
        let cards=[],renderCount=0;
        const acquired=()=>cards,hskCards=[{h:'你',lesson:1}],cardId=c=>c.h,canonical=()=>null,playCatVoice=()=>{};
        function showDetail(c){$('#detailbody').textContent=c.h;$('#detail').showModal()}
        const firstCat=$('[data-cat-quiz]');
    """+handlers+"""
        firstCat.onclick=catReview;
        $('#close-cat-card').onclick=()=>$('#detail').close();
    """)
    page.locator('[data-cat-quiz]').click()
    assert page.locator('#detail').is_visible()
    assert page.locator('[data-street-stop="2"] [data-cat-quiz="2"]').count()==1
    page.locator('#close-cat-card').click()
    assert not page.locator('#detail').is_visible()
    assert page.locator('[data-cat-quiz]').count()==1
    assert page.evaluate("document.querySelector('[data-cat-quiz]')===firstCat")
    page.evaluate("cards=[{h:'你',tier:3,seen:1}]")
    page.locator('[data-cat-quiz]').click()
    assert not page.locator('#detail').is_visible()
    assert page.locator('.cat-praise').inner_text()=='Miao~ các thẻ từ đã học đều có khung vàng!'
    assert page.locator('[data-street-stop="1"] [data-cat-quiz="1"]').count()==1
    assert page.evaluate("document.querySelector('[data-cat-quiz]')===firstCat && catStops.size===1")
    page.close()


def check_assembly_controls(browser, width, height, touch):
    # Actual assembly rendering/placement handlers in a real DOM, same
    # approved visual markup. The fixture's check only switches to reveal.
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch, reduced_motion='reduce')
    page.set_content('<!doctype html><html lang="vi"><body class="screen-play"><main id="playpage"><div id="prompt"></div><div id="status" role="status"></div><div id="board" class="board"></div></main></body></html>')
    for name in links.styles:
        page.add_style_tag(content=(root / name).read_text())
    source=(root / 'app.js').read_text()
    helper=source[source.index('// Focus follows intentional keyboard navigation'):source.index('const roots=')]
    renderer=source[source.index('let paintedAssembly=null;'):source.index('function checkAssembly(){')]
    page.add_script_tag(content="""
        const $=s=>document.querySelector(s);
        let assemblyWords=[{h:'们',parts:['亻','门'],layout:'horizontal'}],
            assemblyIndex=0,assemblySlots=[null,null],assemblyPieces=[{id:0,h:'亻'},{id:1,h:'门'},{id:2,h:'口'}],
            assemblyRevealed=false,chosenPiece=null,locked=false,hydrating=false,prepares=0;
        function updateHUD(){}
        function assemblyCard(t){return {h:t.h,p:'men',m:'chúng'}}
        function prepareRecording(){prepares++}
        function quizMeaning(d){return d.m}
        function escapeText(s){return String(s)}
        function assemblyGlyphHTML(s){return escapeText(s)}
        function assemblySlotLayout(t,parts){return parts.join('')}
        function bindComponentSounds(){}
        function gameTone(){}
        function continueAssembly(){}
        function animateAssemblyReveal(){throw Error('Reduced motion must never animate the reveal')}
        function assemblyResultHTML(){return '<section class="assembly-result"><button id="nextassembly" class="primary">Mở thẻ</button></section>'}
        function checkAssembly(){assemblyRevealed=true;renderAssembly()}
    """+helper+renderer+"""
        renderAssembly();
        window.slot0=$('[data-slot="0"]');window.piece0=$('[data-piece="0"]');
    """)
    piece=page.locator('[data-piece="0"]')
    if touch: piece.tap()
    else: piece.click()
    assert page.evaluate('document.activeElement!==slot0')
    assert page.evaluate("""piece0===$('[data-piece="0"]') && slot0===$('[data-slot="0"]') && prepares===1""")
    if touch: piece.tap()
    else: piece.click()
    piece.focus()
    page.keyboard.press('Enter')
    assert page.evaluate('document.activeElement===slot0')
    page.keyboard.press('Enter')
    assert piece.is_disabled()
    assert page.locator('[data-slot="0"]').get_attribute('aria-label').endswith('亻')
    assert page.evaluate('document.activeElement.dataset.piece==="1"')
    page.keyboard.press('Enter')
    assert page.evaluate('document.activeElement.dataset.slot==="1"')
    page.keyboard.press('Enter')
    assert page.evaluate('document.activeElement.id==="checkassembly" && prepares===1')
    assert page.locator('#checkassembly').is_enabled()
    page.keyboard.press('Enter')
    assert page.locator('#nextassembly').is_visible()
    assert page.evaluate('document.activeElement.id==="nextassembly"')
    page.close()


with sync_playwright() as pw:
    for engine in [pw.chromium, pw.webkit]:
        browser = engine.launch()
        for size in [(390,844,True),(820,1180,True),(1440,900,False)]:
            for test in (check,check_settings,check_result_spacing,check_drawer_back,check_assembly_reveal,check_fast_flip,check_tile_text_alignment,check_group_status,check_active_arena_spacing,check_focus_policy,check_card_comparison_gutter,check_collection_dashboard_surface,check_vocabulary_image_frame,check_pattern_geometry,check_phase7_controls,check_town_cat,check_assembly_controls):
                try:
                    result = test(browser,*size)
                    if result:
                        all_failures.extend(result)
                except Exception as error:
                    label = f'{engine.name} {size[0]}x{size[1]} {test.__name__}'
                    all_failures.append(label + ': ' + repr(error))
                    print(label + ' FAIL',flush=True)
                    traceback.print_exc()
                finally:
                    for context in browser.contexts:
                        context.close()
        try:
            recall_matrix(browser)
        except Exception as error:
            label=f'{engine.name} Recall interaction and account recovery'
            all_failures.append(label+': '+repr(error))
            print(label+' FAIL',flush=True)
            traceback.print_exc()
        finally:
            for context in browser.contexts:
                context.close()
        browser.close()

assert not all_failures, f'{len(all_failures)} failures across browser/viewport matrix: {all_failures}'
