from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    for width in [320,390,768]:
        page=browser.new_page(viewport=dict(width=width,height=800))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(Path('Hem-Hanzi-Phase6.html').resolve().as_uri())
        for i in range(15):
            page.select_option('select',str(i))
            assert page.locator('section').inner_text()==page.evaluate('d.h')
            assert not page.locator('#analysis').inner_text()
            if i==1:
                page.click('text=Gợi ý từng từ')
                page.locator('#tips button').first.click()
                page.click('text=Pinyin')
            if i==2: page.click('text=Phân tích')
            page.evaluate('answer(i%2);answer(0)')
            assert page.evaluate('logs.length===i+1 && logs[i].correct===(i%2===0)')
            assert page.locator('.sentence-hanzi').inner_text().replace('\n','')==page.evaluate('d.h')
            page.locator('summary').click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),i
        assert page.evaluate('logs.filter(x=>x.fresh).length===11')
        assert page.evaluate('logs.slice(0,3).map(x=>x.mode)')==['Tự đọc','Có gợi ý','Đã xem lời giải']
        page.click('text=Kết quả')
        assert not errors,errors
        print(width,'OK')
