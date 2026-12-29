"""Phase 6.2 Đọc ngoài hẻm styled browser acceptance with local fixtures.

Exercises the real dialog from all three entrances at phone, tablet and desktop
widths in Chromium and WebKit. Asserts layout fit, hint/answer/report flow,
close paths and that no card, schedule or navigation data is written.
Use TRANSFER_BROWSERS=chromium to limit engines.
"""
import json
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / 'public'
html = (root / 'index.html').read_text().split('<script>')[0]
cloud_parts = re.split(r'^\(async\(\)=>\{$', (root / 'cloud-save.js').read_text(), flags=re.MULTILINE)
assert len(cloud_parts) == 2, 'expected exactly one top-level cloud-save bootstrap'
storage_layer = (root / 'save-merge.js').read_text() + '\n' + cloud_parts[0] + '\nappReady=true;onlineOwner=scope;'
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


SNAPSHOT = "JSON.stringify([book,{...navigationData,reading:undefined,patternSeen:undefined},lessonState])"
FIT = """() => {
  const d=document.querySelector('#transfer-reader'), r=d.getBoundingClientRect();
  const bad=[...d.querySelectorAll('button,section,h3,p')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.left<r.left-1||b.right>r.right+1)});
  return {open:d.open, inView:r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,
    overflow:d.scrollWidth>d.clientWidth+1||document.documentElement.scrollWidth>innerWidth, clipped:bad.length,
    close:Math.min(d.querySelector('[data-exit]').getBoundingClientRect().width,d.querySelector('[data-exit]').getBoundingClientRect().height)}
}"""


def check_fit(page, where):
    fit = page.evaluate(FIT)
    assert fit['open'] and fit['inView'] and not fit['overflow'] and not fit['clipped'], (where, fit)
    assert fit['close'] >= 32, (where, 'close target', fit['close'])


engines = os.getenv('TRANSFER_BROWSERS', 'chromium,webkit').split(',')
with sync_playwright() as pw:
    for engine in engines:
        browser = getattr(pw, engine).launch()
        for width, height in [(320, 568), (375, 667), (390, 844), (430, 932), (820, 1180), (1440, 900)]:
            where = f'{engine} {width}px'
            page = browser.new_page(viewport=dict(width=width, height=height))
            page.set_default_timeout(5000)
            page.route('**/*', local)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto('http://localhost/')
            page.evaluate("localStorage.setItem('hanzi-active-player','reader');document.querySelector('#app-loading')?.remove()")
            page.add_script_tag(content=storage_layer)
            for name in scripts:
                if name == 'fsrs-vendor':
                    continue
                page.add_script_tag(path=root / (name + '.js'))
            page.evaluate("""() => {
              window.speak=(text,button,_,done)=>done&&done('muted');
              for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1};
              for(const l of hskLessons){navigationData.coverage[l.id]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(l.id,a.key)]));lessonState.done[l.id]={test:true}}
            }""")
            before = page.evaluate(SNAPSHOT)

            # 1. Medicine-shop cabinet: menu, full real-life batch with hints, report.
            page.evaluate("go('#review/reading',true)")
            page.wait_for_selector('#reviewdrawerpage [data-reading-group]')
            hash0 = page.evaluate('location.hash')
            page.locator('#reviewdrawerpage [data-transfer="0"]').click()
            check_fit(page, where + ' menu')
            # Every card is learned, so no sentence has exactly one unknown word: inference is explained, not offered.
            assert page.locator('#transfer-reader .transfer-mode').count() == 2, where
            assert 'Chưa có câu chỉ chứa một từ chưa học' in page.locator('#transfer-reader').inner_text(), where
            plan = page.evaluate("""()=>transferPlan(readingPool(0,Infinity),transferHistory(transferKey()),'Đọc ngoài đời').map((d,i)=>({h:d.h,kind:readingExercise(d,0,i,{}),answer:drillSpec('listen',d)?.answer}))""")
            assert [x['kind'] for x in plan] == [None,'listen',None], (where,plan)
            page.locator('#transfer-reader .transfer-mode', has_text='Đọc ngoài đời').click()
            for i in range(3):
                check_fit(page, f'{where} item {i}')
                d = page.locator('#transfer-reader')
                if i == 0:
                    d.get_by_role('button', name='Gợi ý', exact=True).click()
                    d.locator('.tips button').first.click()
                    assert d.locator('.tips p button').count() == 0 and d.locator('.tips p').inner_text().count(' · ') == 2, where
                    assert ' · ' in d.locator('.tips p').inner_text(), where
                    face = page.evaluate("""()=>{const f=e=>getComputedStyle(e).fontFamily,r=document.querySelector('#transfer-reader')
                      const text=r.querySelector('.transfer-text'),han=[...r.querySelectorAll('.tips button,.options button,.tips p span,h3 span')].filter(e=>/\\p{Script=Han}/u.test(e.textContent)&&!e.querySelector('span'))
                      return {main:f(text),weight:getComputedStyle(text).fontWeight,bad:han.filter(e=>f(e)!==f(text)).map(e=>e.textContent),count:han.length}}""")
                    assert face['weight'] == '400' and face['count'] >= 2 and not face['bad'], (where, face)
                    d.get_by_role('button', name='Nghe', exact=True).click()
                    assert 'tắt' in d.locator('.tips').inner_text(), where
                if plan[i]['kind']=='listen':
                    # The muted fixture must not bypass the listening guard.
                    assert 'Nghe hiểu' in d.locator('header b').inner_text(), (where,i)
                    answer = d.locator('.options button', has_text=plan[i]['answer'])
                    answer.click()
                    assert 'Nghe hết câu hoặc chọn Xem chữ' in d.locator('.tips').inner_text(), (where,i)
                    assert not d.locator('.feedback').inner_text().strip(), (where,i)
                    d.get_by_role('button', name='Nghe', exact=True).click()
                    assert 'Giọng đọc đang tắt' in d.locator('.tips').inner_text(), (where,i)
                    d.get_by_role('button', name='Xem chữ', exact=True).click()
                    answer.click()
                    assert d.locator('.feedback').inner_text().startswith('✓ Đúng có gợi ý'), (where,i)
                else:
                    d.locator('.options button').first.click()
                assert not errors, (where,i,errors)
                fb = d.locator('.feedback').inner_text()
                assert fb.startswith(('✓ Đúng','✕ Sai','Đã xem lời giải')), (where,i,fb)
                assert d.locator('.analysis .sentence-hanzi').count() >= 1, where
                assert d.locator('.options button:not([disabled])').count() == 0, where
                check_fit(page, f'{where} feedback {i}')
                d.locator('.feedback .primary').click()
            assert page.locator('#transfer-reader').get_by_text('Kết quả đọc').count() == 1, where
            check_fit(page, where + ' report')
            page.locator('#transfer-reader .primary', has_text='Xong').click()
            page.wait_for_function("!document.querySelector('#transfer-reader')")  # close event is async
            assert page.evaluate('location.hash') == hash0, where
            # Reading history is synced in navigationData.reading, not a device-only key.
            assert page.evaluate("Object.keys(localStorage).filter(k=>k.includes('reading-v1')).length") == 0, where
            stored = page.evaluate("navigationData.reading||{}")
            expected = {item['h'] for item in plan}
            drill_key = 'practice/listen/'+plan[1]['h']
            assert set(stored) == expected | {drill_key}, (where, stored)
            assert all(not stored[h].get('seenOnly') for h in expected), (where,stored)
            assert stored[drill_key]['correct'] and stored[drill_key]['hints']==['Gợi ý'] and stored[drill_key]['attempts']==1, (where,stored[drill_key])

            # 1b. Priority groups: the first group opens directly, has no mode menu, and the list re-ranks after close.
            # Pin the format for this reading-specific priority and typography fixture.
            page.evaluate('readingExercise=()=>null')
            first = page.evaluate("transferShopState().groups[0].items.map(d=>d.h)")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#reviewdrawerpage [data-reading-group]')].every(b=>b.getBoundingClientRect().right<=innerWidth+1)"), (where, 'groups overflow')
            page.locator('#reviewdrawerpage #startreading').click()
            wrong = None
            assert page.locator('#transfer-reader .transfer-text').count() == 1
            for i in range(6):
                d = page.locator('#transfer-reader')
                text = d.locator('.transfer-text').inner_text()
                right = page.evaluate("h=>transferBank().find(d=>d.h===h).a[0]", text)
                # Answer the first five correctly and the last one wrong.
                if i < 5:
                    d.locator('.options button', has_text=right).click()
                else:
                    wrong = text
                    d.locator('.options button').filter(has_not_text=right).click()
                check_fit(page, f'{where} group item {i}')
                d.locator('.feedback .primary').click()
            assert page.locator('#transfer-reader').get_by_role('button', name='Chọn cách luyện').count() == 0, where
            page.locator('#transfer-reader .primary', has_text='Xong').click()
            page.wait_for_function("!document.querySelector('#transfer-reader')")
            page.wait_for_selector('#reviewdrawerpage [data-reading-group="0"]')
            assert page.locator('#reviewdrawerpage [data-reading-group]').count() >= 1, where
            top = page.locator('#reviewdrawerpage [data-reading-group="0"]').inner_text()
            # The approved spaced-review rule rests today's wrong prompt for one
            # day. Preserve its mistake, then review the original or a genuinely
            # related unseen prompt on the next day; do not immediately re-drill it.
            review = page.evaluate("""wrong=>{
              const s=transferShopState(), history=s.history, original=s.pool.find(d=>d.h===wrong);
              const saved=history[wrong], items=s.groups.flatMap(g=>g.items.map(d=>d.h));
              const tomorrow=readingReviewGroups(s.pool,history,saved.at+864e5+1);
              const group=tomorrow.find(g=>g.items.some(d=>d.h===wrong||d.reviewSource===wrong));
              const candidate=group?.items.find(d=>d.h===wrong||d.reviewSource===wrong);
              const alternate=candidate?.reviewSource===wrong;
              const target=readingLabels[saved.fault]?saved.fault:readingTarget(original);
              const related=alternate&&(readingFocus(candidate)===readingFocus(original)||
                target&&readingTarget(candidate)===target);
              return {outcome:readingOutcome(saved),items,priority:s.groups[0].priority,
                next:!!candidate,validNext:!!candidate&&(alternate?
                  !!related&&readingOutcome(history[candidate.h])==='pending':
                  candidate.h===wrong&&group.error&&transferPriority(original,history,saved.at+864e5+1)===100)};
            }""", wrong)
            assert review['outcome']=='wrong' and wrong not in review['items'], (where, review)
            assert not set(first).intersection(review['items']), (where, 'same-day prompt repeated', review)
            assert review['next'] and review['validNext'], (where, 'next-day replacement/original', review)
            assert f"{review['priority']}% ưu tiên" in top and 'Từng đọc sai' not in top, (where, top, review)

            # 2. Lesson resources entrance; Escape closes and leaves no dialog.
            page.evaluate("go('#lesson/6',true);renderLessonPage(6)")
            # Opening the lesson pattern panel is measured pattern exposure.
            page.locator('#lessonpage .lesson-pattern-section > summary').click()
            page.wait_for_function("Object.keys(navigationData.patternSeen||{}).some(id=>id.startsWith('6/'))")
            row = page.locator('#lessonpage [data-transfer="6"]')
            assert row.locator('small:not([data-reading-progress])').inner_text() == 'Luyện đọc, nghe và ráp câu theo ngữ cảnh.', where
            fonts = page.evaluate("""() => {
              const row=document.querySelector('#lessonpage [data-transfer="6"]');
              const style=e=>getComputedStyle(e).fontFamily;
              const face=style(row.querySelector('small'));
              const han=document.querySelector('#lessonpage [lang="zh"]');
              return {face, heading:style(row.querySelector('b')),meta:style(row.querySelector('.activity-meta')), han:style(han)};
            }""")
            assert fonts['face'] == fonts['heading'] == fonts['meta'], (where, fonts)
            assert fonts['face'].index('system-ui') < fonts['face'].index('LXGW WenKai Screen'), (where, fonts)
            assert fonts['han'].startswith('"LXGW WenKai Screen"'), (where, fonts)
            row.click()
            check_fit(page, where + ' lesson run')
            # No mode menu and no 3-item cap inside a lesson: the whole lesson run opens at once.
            own = page.evaluate("transferLessonPool(6).length")
            assert own > 3 and page.locator('#transfer-reader .transfer-mode').count() == 0, (where, own)
            assert page.locator('#transfer-reader header b').inner_text().startswith('1 / ' + str(own)), where
            assert 'Mẫu đã gặp' in page.locator('#transfer-reader small').first.inner_text() or 'Mẫu chưa gặp trực tiếp' in page.locator('#transfer-reader small').first.inner_text(), where
            # The row totals all three levels; the easy-level count is this lesson run.
            assert re.search(r'Dễ: [0-9]+/' + str(own) + r'\b', page.locator('#lessonpage [data-transfer="6"]').inner_text()), where
            assert page.locator('#transfer-reader .transfer-text').inner_text().strip(), where
            page.keyboard.press('Escape')
            page.wait_for_function("!document.querySelector('#transfer-reader')")  # close event is async

            # 3. Finish entrance (short): goes straight to new sentences; route change closes.
            page.evaluate("document.querySelector('#complete').showModal();renderTransferFinish(true,6)")
            page.locator('#transfer-finish').click()
            assert page.locator('#transfer-reader .transfer-text').count() == 1, where
            assert page.locator('#transfer-reader .transfer-mode').count() == 0, where
            check_fit(page, where + ' finish')
            top = page.evaluate("(()=>{const r=document.querySelector('#transfer-reader .transfer-text').getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('#transfer-reader')!==null})()")
            assert top, (where, 'reading dialog not on top of results')
            page.locator('#transfer-reader [data-exit]').click()
            page.wait_for_function("!document.querySelector('#transfer-reader')")
            assert page.evaluate("document.querySelector('#complete').open"), (where, 'results dialog lost')
            page.locator('#transfer-finish').click()
            page.locator('#transfer-reader .transfer-skip').click()
            page.evaluate("location.hash='#collection'")
            page.wait_for_function("!document.querySelector('#transfer-reader')")

            assert page.evaluate(SNAPSHOT) == before, (where, 'learning data changed')
            assert not errors, (where, errors)
            print(where, 'OK')
            page.close()
        browser.close()
print('Transfer browser OK')
