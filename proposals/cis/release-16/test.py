"""Test the delivered HTML as a local file, without network, clipboard or storage."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE=Path(__file__).resolve().parent
cmd=argparse.ArgumentParser()
cmd.add_argument('--source',type=Path,default=HERE.parent/'ww-cis-review-16.html')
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
    assert l('main .ww-leaf__entry').count()==3
    assert l('#q-decision input:checked').count()==0
    ids=l('[id]').evaluate_all('ns=>ns.map(n=>n.id)')
    assert len(set(ids))==len(ids)
    broken=p.evaluate("""Array.from(document.querySelectorAll('a[href^="#"],[for],[aria-labelledby],[aria-controls]')).flatMap(n=>['for','href','aria-controls','aria-labelledby'].map(k=>n.getAttribute(k))).filter(k=>k&&!document.getElementById(k.replace(/^#/,'')))""")
    assert not broken,broken
    assert p.evaluate('Array.from(document.fonts).some(f=>f.family.includes("GenRyu")&&f.status==="loaded")')
    assert l('#rail [data-q-meter]').bounding_box()['width']>=min(300,w*.77)
    assert meter()==0
    bounds();shot('open')
    # Read the scope, then inspect the unanswered path.
    click('#start-reading');expect(l('#part-use')).to_be_focused()
    click('#directory')
    expect(l('#index')).to_be_visible()
    click('[data-target=version]');expect(l('#part-version')).to_be_focused()
    click('#part-version details summary');bounds();shot('scope')
    click('#answer')
    expect(l('#q-decision')).to_be_visible()
    bounds();shot('decision')
    click('#summary');expect(l('#copy-reply')).to_be_disabled()
    assert '未授權合併' in contents() and meter()==0
    click('#missing')
    choose('decision','yes')
    assert meter()==100 and '1' in l('#rail [data-q-savings]').text_content()
    expect(l('#advance')).to_contain_text('看回覆')
    click('#advance')
    assert '已答 1 題，共 1 題' in contents() and '同意，' in contents() and '未授權合併' not in contents()
    assert '需要修整' not in contents()
    expect(l('#copy-reply')).to_be_in_viewport()
    bounds();shot('yes')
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
    click('#directory');click('#index [data-fill]')
    choose('decision','edit')
    assert 78<=meter()<=81
    click('#advance')
    choose('areas','brand');choose('areas','start')
    assert meter()==100 and l('#q-areas input:checked').count()==2
    choose('areas','unsure')
    assert l('#q-areas input:checked').count()==1
    choose('areas','use');choose('areas','files')
    choose('areas','other')
    entry=l('#note-areas')
    expect(entry).to_be_focused()
    entry.fill('例外說明 <img src=x>')
    bounds();shot('edit')
    click('#advance')
    assert '例外說明' in contents() and '未授權合併' in contents()
    assert l('#questions img').count()==0
    assert '已答 2 題，共 2 題' in contents()
    click('[data-jump=decision]');choose('decision','hold');click('#advance')
    assert '例外說明' not in contents() and '需要修整' not in contents() and '未授權合併' in contents()
    click('[data-jump=decision]');choose('decision','edit')
    assert '恢復 1 題' in l('#revision').inner_text()
    click('#advance')
    expect(l('#q-areas [data-keep]')).to_be_visible()
    assert entry.is_editable()==False
    click('#q-areas [data-keep]');click('#advance')
    assert '例外說明' in contents()
    click('[data-jump=decision]');choose('decision','yes');click('#advance')
    assert '例外說明' not in contents() and '需要修整' not in contents()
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
        assert p.locator('.ww-leaf__entry:visible').count()==3
        assert p.locator('noscript').count()>=1
        p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        for name in args.engines:
            b=pw.chromium.launch(channel='chrome') if name=='chromium' else pw.webkit.launch()
            for w in args.widths:
                print(name,w,flush=True)
                check(b,w)
            b.close()
    print('Merge scope, decisions, copy, privacy and adaptive paths passed.')
