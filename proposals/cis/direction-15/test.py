"""Test the delivered HTML as a local file, without network, clipboard or storage."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE=Path(__file__).resolve().parent
cmd=argparse.ArgumentParser()
cmd.add_argument('--source',type=Path,default=HERE.parent/'ww-cis-review-15.html')
cmd.add_argument('--engines',nargs='+',default=['chromium','webkit'])
cmd.add_argument('--widths',nargs='+',type=int,default=[320,390,768,1280])
cmd.add_argument('--images',type=Path)
args=cmd.parse_args()
expect.set_options(timeout=4000)

def check(b,w):
    engine=b.browser_type.name
    h={320:650,390:844,768:915,1280:900}.get(w,814)
    p=b.new_page(viewport={'width':w,'height':h},has_touch=w<850,offline=engine=='chromium',
        reduced_motion='no-preference' if w in (390,1280) else 'reduce')
    problems=[]
    for scheme in ['http','https']:p.route(scheme+'://**',lambda r:r.abort())
    p.on('request',lambda r:problems.append(r.url[:100]) if r.url.startswith(('http:','https:')) else None)
    p.on('pageerror',lambda err:problems.append(str(err)))
    p.add_init_script("""for(const k of ['localStorage','sessionStorage']) Object.defineProperty(window,k,{get(){throw Error('Storage disabled')}});
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{if(!window.okCopy)throw Error('Clipboard disabled');window.copiedText=v}}});""")
    p.set_default_timeout(4800)
    p.goto(args.source.resolve().as_uri())
    p.evaluate('document.fonts.ready')
    l=p.locator
    def click(selector):l(selector).click()
    def choose(q,v):click(f'#q-{q} [data-option="{v}"] input')
    def meter():return int(l('#rail [data-q-meter]').get_attribute('aria-valuenow'))
    def contents():return l('#reply').input_value()
    def bounds():
        assert not problems,problems
        overflow=p.evaluate("""[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .ww-guidebook__page')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>[n.id,n.scrollWidth,n.clientWidth])""")
        assert not overflow,overflow
        assert all(k==str(meter()) for k in l('[data-q-meter]').evaluate_all('nodes=>nodes.map(n=>n.getAttribute("aria-valuenow"))'))
    def shot(s):
        if args.images:
            args.images.mkdir(exist_ok=True,parents=True)
            p.wait_for_timeout(330)
            p.screenshot(path=args.images/(engine+'-'+s+str(w)+'.png'))
    assert l('article [data-mark],main [data-mark]').count()==10
    ids=l('[id]').evaluate_all('ns=>ns.map(n=>n.id)')
    assert len(set(ids))==len(ids)
    broken=p.evaluate("""Array.from(document.querySelectorAll('a[href^="#"],[for],[aria-labelledby],[aria-controls]')).flatMap(n=>['for','href','aria-controls','aria-labelledby'].map(k=>n.getAttribute(k))).filter(k=>k&&!document.getElementById(k.replace(/^#/,'')))""")
    assert not broken,broken
    assert p.evaluate('Array.from(document.fonts).some(f=>f.family.includes("GenRyu")&&f.status==="loaded")')
    assert l('#rail [data-q-meter]').bounding_box()['width']>=min(300,w*.77)
    assert meter()==0
    bounds();shot('open')
    # Blank and shortest routes. The preview must not count as an answer.
    l('#answer').press('Enter')
    click('#summary');expect(l('#copy-reply')).to_be_disabled()
    click('#missing')
    choose('decision','yes')
    assert meter()==100 and '2' in l('#rail [data-q-savings]').text_content()
    expect(l('#advance')).to_contain_text('看回覆')
    click('#advance')
    assert '已答 1 題，共 1 題' in contents() and '合併另行決定' in contents()
    assert '圈選修正' not in contents()
    expect(l('#copy-reply')).to_be_in_viewport()
    bounds();shot('one')
    click('#copy-reply')
    expect(l('#copied')).to_contain_text('已全選')
    assert l('#reply').evaluate('n=>n.selectionStart===0&&n.selectionEnd===n.value.length')
    p.evaluate('window.okCopy=true')
    l('#copy-reply').press('Enter')
    expect(l('#copied')).to_contain_text('已複製')
    assert p.evaluate('window.copiedText')==contents()
    click('[data-jump=decision]')
    click('#q-decision [data-clear]')
    assert meter()==0
    p.keyboard.press('Escape')
    expect(l('#questions')).to_be_hidden()
    click('#start-reading');expect(l('#part-name')).to_be_focused()
    click('#part-name summary')
    assert l('#part-name details p').is_visible()
    # Notes beside the text and in the review must represent the same draft.
    click('[data-mark=name]')
    assert meter()==100
    entry=l('#memo-reading-name')
    entry.fill('名字，改這一句 <img src=x>')
    click('#directory')
    expect(l('[data-target=name] small')).to_be_visible()
    click('[data-target=scenes]');expect(l('#part-scenes')).to_be_focused()
    for i in [1,2]:
        l('.ww-case-note summary').nth(i).click()
        assert l('.ww-case-note').nth(i).locator('p').last.is_visible()
    click('[data-mark=scenes]')
    l('#memo-reading-scenes').fill('情境測試')
    click('#answer')
    expect(l('#q-decision [data-option=edit] input')).to_be_checked()
    click('#advance')
    assert not l('#q-stock [data-option=order]').is_visible()
    assert '名字，' in l('#memo-dialog-name').input_value()
    l('#memo-dialog-name').fill('修改後的名字 <img src=x>')
    bounds();shot('edit')
    click('#advance')
    assert '情境測試' in contents() and '修改後的名字' in contents()
    assert l('#questions img').count()==0
    assert '已答 2 題，共 2 題' in contents()
    click('[data-jump=decision]');choose('decision','yes');click('#advance')
    assert '情境測試' not in contents() and '修改後的名字' not in contents()
    click('[data-jump=decision]');choose('decision','focus')
    assert 0<meter()<100
    click('#advance')
    choose('first','people')
    click('#q-first [data-note]');l('#note-first').fill('讓彼此相遇')
    click('#advance')
    assert l('#q-stock [data-option=order]').is_visible()
    expect(l('#memo-dialog-name')).to_have_attribute('readonly','')
    click('#questions [data-remark=name] [data-admit]')
    click('#questions [data-remark=scenes] [data-erase]')
    click('#advance')
    assert '已答 3 題，共 3 題' in contents() and meter()==100
    assert '修改後的名字' in contents() and '情境測試' not in contents()
    assert '讓彼此相遇' in contents()
    click('[data-jump=stock]');choose('stock','unsure')
    assert l('#q-stock :checked').count()==1
    choose('stock','order');click('#advance')
    assert '修改後的名字' not in contents() and '只改重心' in contents()
    click('[data-jump=decision]');choose('decision','edit')
    assert 50<meter()<100
    click('#summary');click('#missing')
    expect(l('#q-stock h3')).to_be_focused()
    choose('stock','other')
    l('#note-stock').fill('補一段合作關係')
    click('#advance')
    assert '讓彼此相遇' not in contents() and '補一段合作關係' in contents()
    click('#result details summary');click('#cancel-reset')
    assert meter()==100
    click('#result details summary');click('#reset')
    assert meter()==0
    assert not entry.input_value()
    choose('decision','unsure')
    click('#q-decision [data-note]');l('#note-decision').fill('關閉後不保留')
    click('#advance')
    assert '關閉後不保留' in contents()
    p.reload();p.evaluate('document.fonts.ready')
    expect(l('#answer')).to_be_visible()
    assert meter()==0
    click('#answer')
    assert not l('#note-decision').input_value()
    p.keyboard.press('Escape')
    p.set_viewport_size({'width':w,'height':458})
    p.evaluate('document.documentElement.style.fontSize="125%"')
    p.wait_for_timeout(220)
    click('#directory');bounds()
    click('#index [data-fill]');bounds()
    p.close()
    if w in (390,1280):
        p=b.new_page(viewport={'width':w,'height':h},java_script_enabled=False)
        p.goto(args.source.resolve().as_uri())
        assert p.locator('#rail').is_hidden()
        assert p.locator('.ww-leaf__entry:visible').count()==10
        assert p.locator('[data-mark]:visible').count()==0
        p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        for name in args.engines:
            b=pw.chromium.launch(channel='chrome') if name=='chromium' else pw.webkit.launch()
            for w in args.widths:
                print(name,w,flush=True)
                check(b,w)
            b.close()
    print('Typography, reading, feedback, copy, privacy and adaptive paths passed.')
