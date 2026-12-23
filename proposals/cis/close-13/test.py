"""Offline browser regression. Run after build.mjs, with Playwright installed."""
from pathlib import Path
import argparse, sys
from playwright.sync_api import sync_playwright,expect

HERE=Path(__file__).resolve().parent
REPO=HERE.parents[2]
def open_file(browser,source,w,*,reduced=True,js=True,h=844,allow_deps=False):
    page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce' if reduced else 'no-preference',java_script_enabled=js,offline=browser.browser_type.name=='chromium')
    page.route('http://**',lambda route:route.abort())
    page.route('https://**',lambda route:route.abort())
    page.issues=[]
    page.on('pageerror',lambda e: page.issues.append(str(e)))
    page.on('request',lambda r: page.issues.append(r.url[:140]) if not allow_deps and r.url.startswith(('http:','https:')) else None)
    page.set_default_timeout(4800)
    page.add_init_script("""Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('Off')}}});
     Object.defineProperty(window,'localStorage',{get:()=>{throw Error('No storage')}});""")
    page.goto(source.as_uri(),wait_until='load')
    page.evaluate('document.fonts.ready')
    return page
def bounds(p):
    assert not p.issues,p.issues
    width=p.evaluate("document.documentElement.scrollWidth-innerWidth")
    assert width<=1,(p.url,p.viewport_size,width)
def shot(p,file):
    if args.images and p.context.browser.browser_type.name=='chromium':
        p.screenshot(path=args.images/(file+str(p.viewport_size['width'])+'.png'))
def navigation(b,w):
    source=REPO/'components/chapter-nav/chapter-nav.html'
    p=open_file(b,source,w,reduced=w!=390,allow_deps=True)
    l=p.locator
    mast=l('[data-ww-chapters]').first
    box=mast.locator("dialog")
    menu=mast.locator(".ww-chapters__trigger")
    expect(mast).to_have_attribute("data-ww-cut","n2")
    for k,v in [('tempo','t2'),('locator','h1'),('emblem','k2')]:
        expect(mast).to_have_attribute('data-ww-'+k,v)
    assert not l('.ww-chapters__shore').count()
    if w<1025:
        for mode in ['esc','outside','key','link']:
            menu.click()
            expect(box).to_have_attribute('data-phase','open')
            expect(menu).to_have_attribute("aria-expanded","true")
            assert box.locator('.ww-chapters__head img:visible,.ww-chapters__number:visible,.ww-chapters__shore').count()==0
            expect(box.locator('[aria-current] .ww-chapters__label')).to_have_css('text-decoration-line','underline')
            bounds(p)
            if mode=='esc':
                shot(p,'nav')
                p.keyboard.press('Escape')
            elif mode=='outside':p.mouse.click(7,223)
            elif mode=='key':box.locator('.ww-chapters__close').press('Enter')
            else:box.locator('[href="#route-en-4"]').click()
            expect(box).to_be_hidden()
            expect(menu).to_have_attribute("aria-expanded","false")
            expect(l('#route-en-4') if mode=='link' else menu).to_be_focused()
    else:
        assert menu.is_hidden() and mast.locator("nav a:visible").count()==6
    bounds(p)
    p.close()
    p=open_file(b,source,w,js=False,allow_deps=True)
    assert p.locator('nav a:visible').count()>=12
    bounds(p)
    p.close()

def edition(b,w):
    p=open_file(b,args.edition,w)
    l=p.locator
    def act(s): l(s).first.click()
    expect(l('body')).to_have_attribute('data-ready','true')
    r=l('#fieldbook')
    for key,value in dict(shelf='i1',find='f2',trail='r2',jacket='c1',intro='d1',loading='l1',race='x1',partial='p1',handover='j1',lookup='g1',recipe='u1',snippet='s2',meeting='a1',plan='w1',estimate='q1',header='b1',sign='y1',cover='c1').items():
        expect(r).to_have_attribute('data-'+key,value)
    assert l('[data-entry]').count()==9 and l('#tag-list').is_hidden()
    shot(p,'index')
    act('#tags-toggle')
    act('[data-subject=Bookings]')
    assert l('[data-entry]:visible').count()==3
    l('#query-12').fill('table')
    assert l('[data-entry]:visible').count()==1
    act('[data-read=tables]')
    act('#short-options button:last-child')
    expect(l('#operation')).to_have_text('Join two tables')
    act('#pass-short')
    expect(l('#card-canvas')).to_have_attribute('data-ready','yes')
    act('[data-crop=square]')
    expect(l('#card-canvas')).to_have_attribute('width','1080')
    act('[data-copy-kind=intro] button')
    expect(l('[data-copy-kind=intro] textarea')).to_be_visible()
    act('#return-pass')
    act('.ww-book__nav [data-page=index]')
    l('#query-12').fill('nothing at all')
    act('#reset-search')
    act('[data-read=case]')
    act('#case [data-approach=j1] a')
    expect(l('#arrival-name')).to_contain_text('17:00')
    assert l('#map i').count()==24
    act('#set-hold')
    expect(l('#open-count')).to_have_text('0')
    act('#undo-hold')
    act('#return-case')
    expect(l('#case [data-approach=j1] a')).to_be_focused()
    act('.ww-book__nav [data-page=desk]')
    act('#filter-open')
    act('[data-only=last]')
    assert l('#sheet-entries tr:visible').count()==3
    act('#select-list')
    act('#select-found')
    act('#examine')
    assert l('#check-list li').count()==3
    act('#mark-rows')
    assert l('[data-stamp]:visible').count()==3
    act('#undo-check')
    act('button[data-page=shift]')
    act('[data-step=refresh]')
    for scenario,a,z in [('empty','e1','e2'),('lost','z1','z2')]:
        act('[data-scene='+scenario+']')
        for v in [z,a,z]:
            act('[data-context-'+scenario+'='+v+']')
            expect(l('[data-display='+v+']')).to_be_visible()
            bounds(p)
        shot(p,scenario)
        if scenario=='empty':
            act('[data-step=later]:visible')
            expect(l('#near-list')).to_contain_text('South')
        else:
            act('[data-step=verify]:visible')
            assert not l('[data-step=renew]').is_visible()
            expect(l('#verified-text')).to_contain_text('already confirmed')
    act('[data-scene=race]')
    act('[data-step=compare]')
    act('[data-step=refer]')
    act('[data-scene=partial]')
    act('[data-step=review]')
    act('[data-step=finish]')
    act('[data-step=undo]')
    act('[data-scene=handover]')
    assert l('#shift-memo').inner_text()
    act('.ww-book__nav [data-page=manual]')
    bounds(p)
    assert l('[data-part]').count()==44 and not l('#before-card').count()
    shot(p,'guide')
    sources=l('[data-part]').evaluate_all("""buttons=>buttons.map(b=>{b.click();return [b.dataset.part,document.getElementById('manual-title').textContent,document.getElementById('manual-path').textContent,document.getElementById('manual-code').textContent.length]})""")
    assert all(title and (REPO/path).is_file() and n for key,title,path,n in sources)
    l('#manual-term').fill('zzzz-no-such-item')
    expect(l('#manual-miss')).to_be_visible()
    act('#manual-all')
    act('.ww-book__nav [data-page=papers]')
    for i,k in enumerate(['profile','meeting','cover','plan','decisions','estimate','agreement','sign']):
        if i:act('#paper-next')
        assert l('[data-present]').get_attribute('data-sheet')==k
        if k=='cover':
            for v in ['v1','v2','v1']:
                act('[data-context-cover='+v+']')
                expect(l('[data-paper-choice='+v+']')).to_be_visible()
                assert l('[data-sheet=cover] [data-paper-choice]:visible').count()==1
                shot(p,v)
        bounds(p)
    assert l('#black-only').is_disabled()
    if args.images and w==1280 and b.browser_type.name=='chromium':
        import fitz
        for cover in ['v1','v2']:
            p.evaluate("value=>document.getElementById('papers').dataset.cover=value",cover)
            data=p.pdf(prefer_css_page_size=True,print_background=True)
            doc=fitz.open(stream=data,filetype='pdf')
            assert len(doc)==8,len(doc)
            assert all(len(x.get_text().strip())>70 for x in doc)
            (args.images/(cover+'.pdf')).write_bytes(data)
    p.close()


def review(b,w):
    p=open_file(b,args.review,w)
    l=p.locator
    def act(s):
        el=l(s).first
        el.click()
    def choose(q,v):
        act('#q-'+q+' [data-option='+v+'] input')
    def jump(id):
        if not l('#result').is_visible():act('#results')
        act('[data-jump='+id+']')
        expect(l('#q-'+id)).to_be_visible()
    def note(id,text):
        details=l('#memo-panel-'+id)
        if not details.get_attribute('open') and details.locator('textarea').is_hidden():act('#memo-panel-'+id+' summary')
        l('#memo-'+id).fill(text)
    def meter():
        return int(l('[data-q-meter]').get_attribute('aria-valuenow'))
    def check_screen():
        bounds(p)
        rect=l('[data-q-meter]').bounding_box()
        assert rect['height']>=9 and rect['width']>=w*.8 and 0<rect['y']<150,rect
        assert l('[data-q-fill]').get_attribute('width')==str(meter())+'%'
        assert l('[data-q-percent]').inner_text()==str(meter())+'%'
    def reset():
        if not l('#result').is_visible():act('#results')
        act('#result details summary')
        act('#reset')
    expect(l('body')).to_have_attribute('data-ready','true')
    assert l('#count').inner_text()=='0 / 11' and meter()==0
    assert not l('input:checked').count()
    check_screen()
    shot(p,'main')
    act('[data-audit-open]')
    expect(l('#audit')).to_be_visible()
    act('[data-section-target=r-records]')
    assert l('[data-entry-name]:visible').count()==44
    act('#open-gaps')
    assert l('[data-entry-name]:visible').count()==10
    l('#lookup').fill('components/table/')
    assert l('[data-entry-name]:visible').count()==1
    act('[data-entry-name=table] summary')
    assert 'components/table/table.html' in l('[data-entry-name=table]').text_content()
    l('#lookup').fill('zj12345')
    assert l('[data-entry-name]:visible').count()==0 and '沒有符合' in l('#found').inner_text()
    act('#clear-parts')
    assert l('[data-entry-name]:visible').count()==44
    for item in l('[data-entry-name]').all():
        item.evaluate('d=>d.open=true')
    check_screen()
    act('#r-state details summary')
    nav=l('#audit [data-ww-chapters]')
    expect(nav).to_have_attribute('data-mode','compact' if w<=1024 else 'wide')
    if nav.locator('.ww-chapters__trigger').is_visible():
        nav.locator('.ww-chapters__trigger').click()
        expect(nav.locator('dialog')).to_be_visible()
        p.keyboard.press('Escape')
        expect(nav.locator('dialog')).to_be_hidden()
        assert l('#audit').is_visible()
        nav.locator('.ww-chapters__trigger').click()
    nav.locator('a[href="#r-plan"]').click()
    expect(l('#r-plan')).to_be_focused()
    assert l('#r-plan').bounding_box()['y']>l('#bar').bounding_box()['height']-1
    act('#from-audit')
    check_screen()
    assert meter()==0
    act('#advance')
    expect(l('#q-areas')).to_be_visible()
    act('#results')
    assert l('#copy').is_disabled()
    act('#unanswered')
    expect(l('#title-route')).to_be_focused()
    l('#q-route input').first.focus()
    p.keyboard.press('Space')
    assert meter()>12 and meter()<90
    assert '省下 1 題' in l('[data-q-savings]').inner_text()
    choose('route','refine')
    act('#advance')
    choose('areas','identity')
    choose('areas','docs')
    note('areas','秘密備註甲')
    act('#advance')
    choose('clients','code')
    jump('slides')
    choose('slides','retire')
    note('slides','秘密備註乙')
    jump('clients')
    choose('clients','deck')
    assert l('#q-clients input:checked').count()==2
    jump('slides')
    expect(l('#q-slides [data-row=retire]')).to_be_hidden()
    expect(l('#q-slides [data-held]')).to_be_visible()
    act('#results')
    assert '秘密備註乙' not in l('#reply').input_value() and '秘密備註甲' in l('#reply').input_value()
    jump('route')
    choose('route','pause')
    assert l('#count').inner_text()=='1 / 1' and meter()==100
    assert '省下 10 題' in l('[data-q-savings]').inner_text()
    act('#advance')
    assert '秘密' not in l('#reply').input_value()
    assert l('[data-jump]').count()==1
    act('#copy')
    expect(l('#copied')).to_contain_text('已全選')
    assert l('#reply').evaluate("el=>el.selectionStart===0&&el.selectionEnd===el.value.length")
    jump('route')
    choose('route','refine')
    expect(l('#notice')).to_contain_text('恢復')
    act('#advance')
    expect(l('#q-areas [data-held]')).to_be_visible()
    act('#q-areas [data-use]')
    act('#results')
    assert '秘密備註甲' in l('#reply').input_value()
    reset()
    assert meter()==0 and not l('input:checked').count() and l('#memo-areas').input_value()==''
    # All questions left open, then explicitly answered.
    answers=[('route','refine'),('areas','author'),('clients','code'),('paths','keep'),('channels','skill'),('skill','both'),('type','brand'),('slides','align'),('papers','separate'),('zh','before'),('zhscope','document')]
    values=[]
    for id,option in answers:
        expect(l('#q-'+id)).to_be_visible()
        if id=='type':
            shot(p,'fonts')
            assert l('#q-type figure p').evaluate_all("xs=>xs.map(x=>getComputedStyle(x).fontSize).join('/')")=='17px/17px'
            assert p.evaluate("""async()=>{const fonts=await Promise.all(['500 26px "Cormorant Garamond"','400 17px "Source Serif 4"','400 26px Marcellus','400 17px "Libre Baskerville"'].map(x=>document.fonts.load(x)));return fonts.every(a=>a.length>0&&a.every(f=>f.status==='loaded'))}""")
        if id=='slides':
            for code in ('fit','base','both'):
                act('[data-proof='+code+']')
                expect(l('#compare-'+code)).to_be_visible()
                assert l('#q-slides figure:visible').count()==1
                assert not l('#q-slides input:checked').count()
                check_screen()
            shot(p,'slidequestion')
        if id=='clients':
            act('#q-clients details summary')
            check_screen()
        choose(id,option)
        if id=='zhscope': choose(id,'mixed')
        check_screen()
        values.append(meter())
        act('#advance')
    assert values[4]>50 and values[-2]<100 and values[-1]==100 and values==sorted(values),values
    assert l('[data-jump]').count()==11
    assert '已答 11 題，共 11 題' in l('#reply').input_value()
    assert '秘密' not in l('#reply').input_value()
    shot(p,'result')
    # Exercise success and failure paths of Clipboard separately.
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.saw=t},configurable:true})")
    act('#quick-copy')
    expect(l('#copied')).to_contain_text('已複製')
    assert p.evaluate('window.saw')==l('#reply').input_value()
    check_screen()
    jump('clients')
    choose('clients','none')
    assert l('#q-clients input:checked').count()==1
    assert not l('[data-jump=paths]:visible').count()
    jump('channels')
    choose('channels','only')
    act('#results')
    assert not l('[data-jump=skill]').count() and not l('[data-jump=paths]').count()
    assert '保留原路徑和輸出' not in l('#reply').input_value()
    jump('zh')
    choose('zh','later')
    act('#results')
    assert not l('[data-jump=zhscope]').count()
    p.reload()
    expect(l('body')).to_have_attribute('data-ready','true')
    assert meter()==0 and not l('input:checked').count()
    check_screen()
    assert p.evaluate("Array.from(document.images).every(n=>n.complete&&n.naturalWidth>0)")
    p.close()
    if w in (390,1280):
        p=open_file(b,args.review,w,js=False)
        assert p.locator('#audit').is_visible()
        assert p.locator('[data-entry-name]').count()==44
        bounds(p)
        p.close()

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--edition',type=Path,default=HERE.parent/'ww-cis-edition-13.html')
    cli.add_argument('--review',type=Path,default=HERE.parent/'ww-cis-review-13.html')
    cli.add_argument('--images',type=Path)
    cli.add_argument('--width',type=int,nargs='+',default=[390,320,768,1280])
    cli.add_argument('--engine',nargs='+',default=['chromium','webkit'])
    cli.add_argument('--suite',nargs='+',default=['navigation','edition','review'])
    args=cli.parse_args()
    with sync_playwright() as pw:
        for name in args.engine:
            b=pw.chromium.launch(channel='chrome') if name=='chromium' else pw.webkit.launch()
            for w in args.width:
                for key in args.suite:
                    print(name,w,key,flush=True)
                    globals()[key](b,w)
            b.close()
    print('All selected checks passed.')
