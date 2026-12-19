"""Offline styled smoke test. Use RECALL_BROWSER_EXECUTABLE for system Chromium."""
import json
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / 'public'
html = (root / 'index.html').read_text().split('<script>')[0]
scripts = json.loads(re.search(r"for\(const src of (\['compound-notes'.*?\])",
                              (root / 'cloud-save.js').read_text())[1].replace("'", '"'))


def local(route):
    url = route.request.url.split('?')[0]
    if url == 'http://localhost/':
        return route.fulfill(content_type='text/html', body=html + '</body></html>')
    path = root / url.removeprefix('http://localhost/')
    if path.is_file() and path.suffix in ('.css', '.js', '.mjs') and path.resolve().is_relative_to(root):
        return route.fulfill(path=path, content_type='text/css' if path.suffix == '.css' else 'application/javascript')
    route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('RECALL_BROWSER_EXECUTABLE'))
    for width, height in [(320, 640), (390, 844), (820, 1180), (1440, 900)]:
        page = browser.new_page(viewport=dict(width=width, height=height))
        page.set_default_timeout(5000)
        page.route('**/*', local)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost/')
        page.evaluate("window.gameStorage=localStorage;document.querySelector('#app-loading')?.remove()")
        for name in scripts:
            if name == 'fsrs-vendor':
                continue  # Shadow grading is outside this display-only test.
            if name == 'memory-srs':
                # Learning advice explains legacy due groups; keep it covered as the rollback path after FSRS activation.
                page.add_script_tag(content=(root / 'memory-srs.js').read_text().replace('const SRS_ACTIVE=true', 'const SRS_ACTIVE=false'))
                continue
            page.add_script_tag(path=root / (name + '.js'))
        page.evaluate("""() => {
          lessonState.done[1]={test:true};lessonState.done[2]={test:true};
          window.fixture=hskCards.find(c=>c.h==='人');
          book[cardId(fixture)]={...fixture,seen:2,tier:3,needsReview:true,nextReviewAt:Date.now()-86400000*90};
          navigationData.usageMisses={intent:{[knowledgeGroups.find(g=>g.id==='intent').questions[0].scene]:true}};
        }""")
        for kind, label in [('due','Quá hạn 90 ngày'), ('mistakes','Theo tình huống'), ('card','Chưa đủ dữ liệu')]:
            page.evaluate("""k=>{
              go(k==='card'?'#collection':'#review/'+k,true);
              if(k==='card')showDetail(fixture);
            }""", kind)
            panel = page.locator(('#detailbody' if kind == 'card' else '#reviewdrawerpage')+' .learning-advice')
            snapshot = 'JSON.stringify([book,navigationData,{...localStorage}])'
            before = page.evaluate(snapshot)
            panel.locator(':scope > summary').click()
            expect(panel).to_contain_text(label)
            assert panel.evaluate('e=>e.clientWidth>0 && e.scrollWidth<=e.clientWidth+1')
            if kind == 'card':
                expect(panel.locator('.skill-state')).to_have_count(6)
            if kind == 'mistakes':
                expect(panel.locator('a').first).to_have_attribute('href','#review/usage/intent')
            panel.locator(':scope > summary').click()
            expect(panel.locator(':scope > div')).to_be_empty()
            assert page.evaluate(snapshot) == before
        assert not errors, errors
        print(width, 'three styled panels, no horizontal overflow or progress changes PASS', flush=True)
        page.close()
    browser.close()
