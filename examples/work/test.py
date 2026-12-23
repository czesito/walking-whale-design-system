"""Offline browser regression. Run with Playwright installed after npm run build."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright,expect

HERE=Path(__file__).resolve().parent
REPO=HERE.parents[1]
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
def edition(b,w):
    p=open_file(b,HERE/'index.html',w)
    bounds(p)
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
    assert l('[data-part]').count()==44
    l('#manual-state').select_option('Component')
    assert l('[data-part]:visible').count()==33
    l('#manual-state').select_option('Pattern')
    assert l('[data-part]:visible').count()==11
    l('#manual-state').select_option('')
    shot(p,'guide')
    sources=l('[data-part]').evaluate_all("""buttons=>buttons.map(b=>{b.click();return [b.dataset.part,document.getElementById('manual-title').textContent,document.getElementById('manual-path').textContent,document.getElementById('manual-code').textContent.length]})""")
    for key,title,path,n in sources:
        assert title and n and path.endswith('/'+key+'.html') and (REPO/path).is_file(),key
        assert (REPO/path.replace('.html','.prompt.md')).is_file(),key
    assert not p.issues,p.issues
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
    assert not p.issues,p.issues
    p.close()



if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument('--images',type=Path)
    cli.add_argument('--width',type=int,nargs='+',default=[390,320,768,1280])
    cli.add_argument('--engine',nargs='+',default=['chromium','webkit'])
    args=cli.parse_args()
    if args.images:args.images.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        for name in args.engine:
            b=pw.chromium.launch(channel='chrome') if name=='chromium' else pw.webkit.launch()
            for w in args.width:
                print(name,w,'case, desk, handover, component guide, papers',flush=True)
                edition(b,w)
            b.close()
    print('All work examples passed.')
