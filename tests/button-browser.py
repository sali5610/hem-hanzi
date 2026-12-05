"""Computed-style regression using the real public stylesheets in original order.
Synthetic controls isolate CSS and exercise the same class/attribute transitions as the app.
No user data, deployment or app server is needed.
"""
from pathlib import Path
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
    eq('#grade-no','width',val('#grade-yes','width'))
    page.locator('body').evaluate("(e)=>e.classList.add('review-theme')")
    eq('#startlesson','background-color','rgb(98, 64, 43)')
    page.close()
    print(f'{browser.browser_type.name} {width}x{height} computed styles '+('FAIL' if failures else 'PASS'), flush=True)
    for failure in failures:
        print(f'  {failure}', flush=True)
    return failures

all_failures = []
with sync_playwright() as pw:
    for engine in [pw.chromium, pw.webkit]:
        browser = engine.launch()
        for size in [(390,844,True),(820,1180,True),(1440,900,False)]:
            all_failures.extend(check(browser,*size))
        browser.close()

assert not all_failures, f'{len(all_failures)} computed-style failures across browser/viewport matrix'
