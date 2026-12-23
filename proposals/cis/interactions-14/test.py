"""Local file regression in Chromium and WebKit. No web server or backend."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import argparse, time

HERE=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--review',type=Path,default=HERE.parent/'ww-cis-review-14.html')
parser.add_argument('--web',type=Path,default=HERE.parent/'ww-cis-hant-14.html')
parser.add_argument('--engines',nargs='+',default=['chromium','webkit'])
parser.add_argument('--width',type=int,nargs='+',default=[320,390,768,1280])
parser.add_argument('--suites',nargs='+',default=['review','page','booking','motion','layout'])
parser.add_argument('--images',type=Path)
args=parser.parse_args()
expect.set_options(timeout=4100)

def until(p,expression):
    # Keep the page CSP intact. The page disallows JavaScript string evaluation.
    deadline=time.monotonic()+5
    while not p.evaluate(expression):
        if time.monotonic()>=deadline:raise AssertionError(expression)
        p.wait_for_timeout(28)

def opened(b,w,review=False,quiet=True,js=True,h=None):
    h=h or {320:640,390:844,768:971,1280:890}.get(w,832)
    engine=b.browser_type.name
    p=b.new_page(viewport={'width':w,'height':h},has_touch=w<850,offline=engine=='chromium',
                 java_script_enabled=js,reduced_motion='reduce' if quiet else 'no-preference')
    p.set_default_timeout(4700)
    p.events=[]
    p.on('request',lambda r:p.events.append(r.url[:110]) if r.url.startswith(('http:','https:')) else None)
    p.on('pageerror',lambda e:p.events.append(str(e)))
    for prefix in ('https','http'):p.route(prefix+'://**',lambda route:route.abort())
    p.add_init_script("""Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
       if (!window.copyEnabled) throw new Error('No clipboard');
       window.received=text;
    }}});
    for (const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw Error('Storage blocked')}});
    """)
    p.goto((args.review if review else args.web).resolve().as_uri())
    p.evaluate('document.fonts.ready')
    if js:
        until(p,'document.body.dataset.ready==="true"')
        p.wait_for_timeout(90)
        assert p.locator('[data-ww-pick]').count()==3
        assert p.locator('#questions').count()==int(review)
        assert p.evaluate("Array.from(document.fonts).some(f=>f.family.replaceAll('\"','')==='WW Ryu'&&f.status==='loaded')")
        assert p.locator('footer#contact').inner_text().count('走路鯨魚')==1
        assert '走路鯨魚' not in p.locator('main').inner_text()
        assert p.locator('#surface-title img').get_attribute('alt')=='Walking Whale'
        ids=p.locator('[id]').evaluate_all('ns=>ns.map(n=>n.id)')
        assert len(set(ids))==len(ids),sorted(k for k in ids if ids.count(k)>1)[:4]
        broken=p.evaluate("""()=>Array.from(document.querySelectorAll('[aria-labelledby],[aria-controls],[aria-describedby],[for],a[href^="#"]')).flatMap(n=>['for','aria-labelledby','aria-controls','aria-describedby','href'].flatMap(k=>((n.getAttribute(k)||'').replace(/^#/,'')).split(' '))).filter(k=>k&&!document.getElementById(k))""")
        assert not broken,broken
    checks(p)
    return p

def checks(p):
    assert not p.events,p.events
    overflow=p.evaluate("""()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .ww-guidebook__page')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>[n.tagName,n.id,n.scrollWidth,n.clientWidth])""")
    assert not overflow,overflow
def end(p):
    checks(p)
    p.close()
def grab(p,name):
    if args.images:
        args.images.mkdir(exist_ok=True,parents=True)
        p.screenshot(path=args.images/(p.context.browser.browser_type.name+'-'+name+str(p.viewport_size['width'])+'.png'))
def move(p,selector):
    p.locator(selector).first.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.wait_for_timeout(150)

def review(b,w):
    p=opened(b,w,True)
    l=p.locator
    tap=lambda s:l(s).first.click()
    choice=lambda k,v:tap(f'#q-{k} [data-option={v}] input')
    pct=lambda:int(l('#rail [data-q-meter]').get_attribute('aria-valuenow'))
    assert pct()==0
    assert l('#rail [data-q-meter]').bounding_box()['width']>=w*.76
    for opt in ['b','c','a']:
        tap('#rail [data-face='+opt+']')
        p.evaluate('document.fonts.ready')
        assert l('body').get_attribute('data-type')==opt and pct()==0
        assert ('WW Wan' in l('#thought-title').evaluate('e=>getComputedStyle(e).fontFamily'))==(opt=='c')
        if opt=='c':assert p.evaluate("""Array.from(document.fonts).some(f=>f.family.includes("Wan")&&f.status==="loaded")""")
    tap('#try')
    grab(p,'guide')
    tap('#detail-type summary')
    assert l('.ww-proof-letters strong:visible').count()==6
    move(p,'#detail-type')
    grab(p,'glyph')
    checks(p)
    tap('.ww-proof-letters [data-face=a]')
    expect(l('#guide')).to_be_hidden()
    assert pct()==0
    tap('#try')
    tap('#detail-type summary')
    checks(p)
    tap('[data-locate=buttons]')
    for index in [0,1]:
        row=l('[data-button-set]').nth(index)
        sig=row.locator('[data-sign]')
        expect(sig).to_be_disabled()
        row.locator('[data-first]').click()
        expect(sig).to_be_enabled()
        sig.press('Enter')
        expect(sig).to_have_attribute('aria-busy','true')
        sig.evaluate('el=>{el.click();el.click()}')
        expect(row.locator('[data-return]')).to_contain_text('已保留一位')
        row.locator('[data-unset]').click()
        expect(row.locator('[data-return]')).to_contain_text('已復原')
    tap('[data-pen-link]');expect(l('#pen-note')).to_be_focused()
    tap('#back-to-link');expect(l('[data-pen-link]').first).to_be_focused()
    tap('[data-locate=movement]');tap('#replay')
    expect(l('#pulse-note')).to_contain_text('減少動態')
    tap('[data-locate=source-list]')
    assert l('[data-widget]').count()==44
    l('#part-filter').fill('xyz 不存在')
    expect(l('#remain')).to_contain_text('沒有符合')
    l('#part-filter').fill('分筆')
    assert 1<=l('[data-widget]:not([hidden])').count()<44
    l('#part-filter').fill('')
    expect(l('#remain')).to_contain_text('44 / 44')
    checks(p)
    tap('[data-dismiss=guide]')
    l('#answer').press('Enter')
    grab(p,'vote')
    tap('#summary')
    expect(l('#copy-reply')).to_be_disabled()
    tap('#missing')
    choice('decision','a')
    assert pct()==100
    assert l('#rail [data-q-savings]').text_content().find('4')>=0
    tap('#advance')
    text=l('#reply').input_value()
    assert '已答 1 題，共 1 題' in text and '源流明體' in text and '合併另行決定' in text
    assert '操作線索' not in text
    checks(p)
    tap('#copy-reply')
    expect(l('#copied')).to_contain_text('已全選')
    assert l('#reply').evaluate('e=>e.selectionStart===0&&e.selectionEnd===e.value.length')
    p.evaluate('window.copyEnabled=true')
    l('#copy-reply').press('Enter')
    until(p,'window.received===document.querySelector("#reply").value')
    tap('[data-jump=decision]')
    choice('decision','refine')
    assert 20<pct()<100
    tap('#advance')
    for k in ['action','motion','travel']:choice('parts',k)
    tap('#advance')
    assert l('#q-base [data-option=fresh]').is_hidden()
    choice('base','c');tap('#advance')
    choice('press','sign')
    tap('#q-press [data-note]');l('#note-press').fill('筆畫試記 <img> & 繁中')
    tap('#advance')
    assert 80<pct()<100
    choice('pace','pen');choice('pace','calm');choice('pace','unsure')
    assert l('#q-pace :checked').count()==1
    choice('pace','calm')
    tap('#advance')
    assert pct()==100 and '已答 5 題，共 5 題' in l('#reply').input_value()
    assert '筆畫試記' in l('#reply').input_value()
    tap('[data-jump=decision]');choice('decision','b');tap('#advance')
    assert '筆畫試記' not in l('#reply').input_value() and '思源宋體' in l('#reply').input_value()
    tap('[data-jump=decision]');choice('decision','refine');tap('#summary')
    assert '筆畫試記' not in l('#reply').input_value()
    tap('[data-jump=press]');tap('#q-press [data-keep]');tap('#summary')
    assert '筆畫試記' in l('#reply').input_value()
    tap('#result details summary');tap('#cancel-reset')
    assert pct()==100
    tap('#result details summary');tap('#reset')
    assert pct()==0
    choice('decision','c')
    tap('#q-decision [data-note]');l('#note-decision').fill('不應保留')
    p.reload();until(p,'document.body.dataset.ready==="true"')
    tap('#answer')
    assert pct()==0 and not l('#note-decision').input_value()
    p.keyboard.press('Escape')
    expect(l('#questions')).to_be_hidden()
    end(p)

def page(b,w):
    p=opened(b,w)
    l=p.locator
    tap=lambda s:l(s).first.click()
    assert l('#orb').is_hidden()
    grab(p,'surface')
    l('#ocean').press('Home');expect(l('#ocean')).to_have_attribute('aria-valuenow','0')
    l('#ocean').press('ArrowRight');expect(l('#ocean')).to_have_attribute('aria-valuenow','9')
    tap('#dive')
    expect(l('#thought')).to_be_focused()
    expect(l('#orb')).to_be_visible()
    grab(p,'dive')
    m=l('#mast');trigger=m.locator('.ww-chapters__trigger');box=m.locator('dialog')
    for k,v in [('cut','n2'),('locator','h1'),('tempo','t2'),('emblem','k2')]:expect(m).to_have_attribute('data-ww-'+k,v)
    if w<=1024:
        for mode in ['esc','select']:
            trigger.click()
            expect(box).to_have_attribute('data-phase','open')
            checks(p)
            grab(p,'menu')
            expect(box.locator('[aria-current] .ww-chapters__label')).to_have_css('text-decoration-line','underline')
            if mode=='esc':p.keyboard.press('Escape')
            else:tap('#mast a[href="#services"]')
            expect(box).to_be_hidden()
            if mode=='esc':expect(trigger).to_be_focused()
    else:
        assert trigger.is_hidden()
        tap('#mast a[href="#services"]')
    expect(l('#services')).to_be_focused()
    grab(p,'service')
    tap('[data-part="1"]');expect(l('#level-1')).to_be_visible()
    tap('[data-part="1"]');expect(l('#level-1')).to_be_hidden()
    l('[data-ww-pick]').nth(1).click();expect(l('#level-1')).to_be_visible()
    l('[data-ww-pick]').nth(2).click();expect(l('#level-2')).to_be_visible()
    tap('[data-ww-stack]');expect(l('[data-ww-gap]')).to_have_value('0')
    l('[data-ww-gap]').press('End');expect(l('[data-ww-gap]')).to_have_value('100')
    move(p,'#voices')
    tap('#voice-1')
    expect(l('#talk-1')).to_be_visible()
    p.keyboard.press('ArrowRight')
    expect(l('#talk-2')).to_be_visible()
    expect(l('#voices')).to_have_attribute('data-ww-playback','stopped')
    for s,q,out,want in [('1','[data-archive=artist]','#path','陳安'),('2','[data-layout=apart]','#table-say','分桌')]:
        tap(f'button[data-scene="{s}"]')
        tap(q);expect(l(out)).to_contain_text(want)
        tap('#close-experiment')
        expect(l(f'button[data-scene="{s}"]')).to_be_focused()
    tap('#take-note')
    expect(l('#copy-note')).to_be_visible()
    assert 'Walking Whale' in l('#copy-note textarea').input_value()
    tap('#contact a[href="#surface"]')
    field=l('#first-line')
    field.fill('　 ');expect(l('#start-note')).to_be_disabled()
    field.fill('我們還不知道該從哪裡談起')
    field.dispatch_event('compositionstart')
    field.press('Enter')
    expect(l('#companion')).to_be_hidden()
    field.dispatch_event('compositionend')
    p.wait_for_timeout(110)
    field.press('Shift+Enter')
    expect(l('#companion')).to_be_hidden()
    field.press('Enter')
    expect(l('#companion')).to_be_visible()
    expect(l('#thread')).to_contain_text('該從哪裡')
    l('#message').fill('這段話只留在本頁 <img>')
    tap('#send-more')
    assert l('#thread img').count()==0 and l('#thread p[data-speaker]').count()==2
    grab(p,'chat')
    tap('[data-dismiss=companion]')
    tap('#orb');tap('#human')
    expect(l('#contact')).to_be_focused()
    end(p)


def booking(b,w):
    p=opened(b,w,True)
    l=p.locator
    tap=lambda s:l(s).first.click()
    tap('#try');tap('[data-go=register]')
    expect(l('#register')).to_be_visible()
    tap('#conditions')
    tap('#condition-list [value=last]')
    assert l('[data-slot]:visible').count()==1
    l('#search').fill('鋼琴')
    expect(l('#no-slots')).to_be_visible()
    tap('#drop-filter')
    expect(l('[data-slot="1"]')).to_be_visible()
    l('#search').fill('不存在')
    tap('#drop-phrase')
    assert l('[data-slot]:visible').count()==3
    tap('#refresh')
    expect(l('#result-total')).to_contain_text('正在核對')
    expect(l('[data-slot="2"]')).to_be_disabled()
    assert l('[data-slot]:visible').count()==3
    expect(l('#register-state')).to_contain_text('已核對')
    tap('[data-slot="0"]')
    expect(l('#reservation')).to_be_hidden()
    tap('#back-register')
    tap('[data-slot="1"]')
    tap('[data-ww-step-by="1"]')
    expect(l('#quantity')).to_have_value('2')
    l('#quantity').fill('３')
    expect(l('[data-ww-step-by="1"]')).to_be_disabled()
    tap('[data-ww-step-by="-1"]')
    expect(l('#quantity')).to_have_value('2')
    l('#quantity').fill('2.1')
    tap('#commit')
    expect(l('#quantity')).to_have_attribute('aria-invalid','true')
    expect(l('#quantity')).to_be_focused()
    l('#quantity').fill('２')
    expect(l('#quantity')).to_have_attribute('aria-invalid','false')
    tap('#commit')
    expect(l('#commit')).to_have_attribute('aria-busy','true')
    l('#commit').evaluate('e=>{e.click();e.form.requestSubmit()}')
    expect(l('#booking-notice')).to_contain_text('已暫留 2 位')
    expect(l('#reservation-info')).to_be_hidden()
    grab(p,'reserved')
    checks(p)
    tap('#back-register')
    expect(l('[data-slot="1"] [data-capacity]')).to_contain_text('剩 1 位')
    assert l('[data-slot="1"] [data-place=held]').count()==2
    tap('#undo');expect(l('[data-slot="1"] [data-capacity]')).to_contain_text('剩 3 位')
    tap('.ww-trial__conditions summary')
    tap('[name=exception][value=lost]')
    tap('[data-slot="2"]')
    l('#quantity').fill('2')
    tap('#commit')
    expect(l('#count-help')).to_contain_text('只剩 1 位')
    l('#quantity').fill('１')
    tap('#commit')
    p.keyboard.press('Escape')
    expect(l('#lookup-hold')).to_be_visible()
    expect(l('[data-slot="2"]')).to_be_disabled()
    tap('#lookup-hold')
    expect(l('#booking-notice')).to_contain_text('請先查原紀錄')
    tap('#check-original')
    expect(l('#booking-notice')).to_contain_text('只計一次')
    tap('#back-register')
    expect(l('[data-slot="2"] [data-capacity]')).to_contain_text('額滿')
    tap('#undo')
    tap('[name=exception][value=taken]')
    tap('[data-slot="2"]')
    tap('#commit')
    expect(l('#booking-notice')).to_contain_text('現在剩 0 位')
    tap('#back-register')
    expect(l('#undo')).to_be_hidden()
    tap('#restart')
    assert l('[data-slot]:visible').count()==3
    expect(l('[data-slot="2"] [data-capacity]')).to_contain_text('剩 1 位')
    end(p)

def motion(b,w):
    p=opened(b,w,True,quiet=False)
    l=p.locator
    tap=lambda s:l(s).first.click()
    assert l('#motion').is_enabled()
    if w<850:
        assert '左右撥動' in l('#cue text').text_content()
    def sea():
        return l('#ocean').evaluate('e=>e.toDataURL().slice(0,64000)')
    a=sea()
    p.wait_for_timeout(280)
    assert sea()!=a
    tap('#motion')
    expect(l('#motion')).to_have_attribute('aria-pressed','true')
    p.wait_for_timeout(200)
    a=sea()
    p.wait_for_timeout(230)
    assert sea()==a
    tap('#try')
    tap('[data-locate=movement]')
    tap('#hold')
    expect(l('#motion')).to_have_attribute('aria-pressed','false')
    tap('#replay')
    until(p,'document.querySelector("#show-movement").getAnimations({subtree:true}).length>0')
    tap('#hold')
    until(p,'document.querySelector("#show-movement").getAnimations({subtree:true}).every(a=>a.playState!=="running")')
    tap('[data-dismiss=guide]')
    tap('#motion')
    if w<1025:
        tap('.ww-chapters__trigger')
        expect(l('#mast dialog')).to_have_attribute('data-phase','open')
        tap('.ww-chapters__close')
        expect(l('#mast dialog')).to_be_hidden()
    move(p,'#column')
    tap('[data-ww-stack]')
    until(p,'Number(document.querySelector("[data-ww-gap]").value)<100')
    p.emulate_media(reduced_motion='reduce')
    expect(l('[data-ww-gap]')).to_have_value('0')
    expect(l('#motion')).to_be_disabled()
    move(p,'#voices')
    assert l('#voices').get_attribute('data-ww-playback')!='playing'
    p.emulate_media(reduced_motion='no-preference')
    expect(l('#motion')).to_be_enabled()
    p.mouse.move(0,0)
    expect(l('#voices')).to_have_attribute('data-ww-playback','playing')
    tap('#voice-2')
    expect(l('#voices')).to_have_attribute('data-ww-playback','stopped')
    expect(l('#talk-2')).to_be_visible()
    tap('#motion')
    tap('#motion')
    expect(l('#voices')).to_have_attribute('data-ww-playback','stopped')
    end(p)

def layout(b,w):
    p=opened(b,w,True,h=390 if w>620 else 528)
    assert p.evaluate('document.querySelector("#dive").getBoundingClientRect().top>document.querySelector("#opening").getBoundingClientRect().bottom')
    grab(p,'short')
    p.locator('#dive').click()
    expect(p.locator('#thought')).to_be_focused()
    p.set_viewport_size({'width':w,'height':875})
    p.wait_for_timeout(300)
    checks(p)
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_timeout(250)
    assert p.locator('body').get_attribute('data-flow') is None
    p.locator('#try').click()
    p.locator('[data-locate=source-list]').click()
    checks(p)
    p.locator('[data-dismiss=guide]').first.click()
    p.evaluate('document.documentElement.style.fontSize="125%"')
    p.wait_for_timeout(300)
    checks(p)
    end(p)
    p=opened(b,w,True,js=False)
    assert p.locator('#thought').is_visible() and p.locator('#journal').is_visible() and p.locator('#contact').is_visible()
    assert p.locator('#rail').is_hidden() and p.locator('#opening').is_hidden()
    assert p.locator('#voices article:visible').count()==3
    end(p)

if __name__=='__main__':
    with sync_playwright() as pw:
        for engine in args.engines:
            flags={'channel':'chrome','args':['--enable-unsafe-swiftshader']} if engine=='chromium' else {}
            browser=getattr(pw,engine).launch(**flags)
            for part in args.suites:
                for width in args.width:
                    print(engine,part,width,flush=True)
                    globals()[part](browser,width)
            browser.close()
    print('All requested local browser tests passed.')
