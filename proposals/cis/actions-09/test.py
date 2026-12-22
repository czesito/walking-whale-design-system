"""Real offline documents. Use the previous round's home checks."""
import argparse
import importlib.util
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode=True
prior=importlib.util.spec_from_file_location("home08", HERE.parent/"system-08"/"test.py")
h=importlib.util.module_from_spec(prior)
prior.loader.exec_module(h)
h.SITE=HERE.parent/"ww-cis-home-09.html"
h.INTERVIEW=HERE.parent/"ww-cis-review-09.html"
h.GUIDE=HERE.parent/"ww-cis-tape-09.html"
page,act,select,pct=h.page,h.act,h.select,h.pct
DEFAULTS={"next":"n1","save":"c1","link":"l0","field":"f0","error":"v1","send":"s1","pace":"m1"}
TRIALS={"next":"n3","save":"c3","link":"l1","field":"f2","error":"v2","send":"s2","pace":"m2"}


def fit(p):
    p.wait_for_timeout(90)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    issues=p.evaluate("""()=>{
      const area=document.querySelector("dialog[open]")||document;
      return Array.from(area.querySelectorAll('button,a,summary,input,textarea')).filter(n=>{
        if(n.closest('[inert]')||n.matches(".ww-skip-link,.ww-reference,input[type=radio],input[type=checkbox]"))return false;
        const r=n.getBoundingClientRect(),s=getComputedStyle(n);
        return r.width&&s.visibility!=="hidden"&&(r.x<-.9||r.right>innerWidth+1||r.width<43.85||r.height<43.85);
      }).map(n=>[n.id||n.textContent.slice(0,18),n.offsetWidth,n.offsetHeight]);
    }""")
    assert not issues,(p.viewport_size,issues[:10])


def home(b,w,ht):
    h.talk(b,w,ht)
    h.explore(b,w,ht)
    p=page(b,w,ht)
    l=p.locator
    assert l(".ww-copper").count()==14
    assert l("#people [data-cut],#people .ww-copper,#sounding .ww-copper").count()==0
    assert l("#people .ww-print").count()==5
    assert l("#work svg.ww-copper").count()==7
    assert l("#meeting svg.ww-copper").count()==6
    assert l("#column svg.ww-copper").count()==1
    assert l(".ww-hm__next.ww-action").count()==13
    assert l(".ww-dispatch").count()==2
    assert not l(".ww-confirm").count()
    red=l('#work [data-ground=paper] [data-cut=flag]').first.evaluate('n=>getComputedStyle(n).color')
    assert red=="rgb(180, 85, 47)",red
    assert l('#column [data-slice="1"] [data-cut=flag]').first.evaluate('n=>getComputedStyle(n).color')=="rgb(251, 250, 246)"
    l("#opening").fill("Can we find all the old names?")
    expect(l("#dispatch")).to_be_enabled()
    p.close()


def reader(b,w,ht):
    print(b.browser_type.name,w,"transcript navigation, references, validation and undo",flush=True)
    p=page(b,w,ht,doc=h.GUIDE)
    l=p.locator
    fit(p)
    assert p.evaluate("document.documentElement.lang")=="en"
    assert l('#still').is_hidden()
    assert l('#read-prev').is_disabled()
    assert l("[data-cue]").count()==3
    assert l("[data-excerpt]:visible").count()==1
    assert l('#index-title').input_value()=="East Pier and the blue shed"
    bar=l("#playhead")
    bar.press("ArrowRight")
    assert bar.input_value()=="100" and l("[data-counter]").text_content()=="0 5 4 2"
    bar.press("End")
    assert bar.input_value()=="200" and l("[data-counter]").text_content()=="0 9 1 8"
    bar.press("Home")
    p.evaluate("window.scrollTo(0,0)")
    x=l('[data-spool="0"]').get_attribute("transform")
    y=l('#read-next').bounding_box()['y']
    act(p,"#read-next")
    assert x!=l('[data-spool="0"]').get_attribute("transform")
    assert abs(l('#read-next').evaluate('n=>n.getBoundingClientRect().y+scrollY')-y)<1
    assert l('[data-excerpt="1"]').is_visible()
    expect(l('[data-cue="1"]')).to_have_attribute('aria-pressed','true')
    assert l('[data-counter]').text_content()=='0 5 4 2'
    l('[data-cue="1"]').focus()
    for key,index in [('End',2),('ArrowRight',0),('ArrowLeft',2),('Home',0)]:
        p.keyboard.press(key)
        expect(l('[data-cue]').nth(index)).to_be_focused()
        assert l('[data-excerpt]:visible').get_attribute("data-excerpt")==str(index)
        assert l("[data-excerpt]:visible").count()==1
    for i in range(3):
        act(p,f'[data-citation="{i}"]')
        expect(l('#station-card')).to_be_focused()
        if i==0:
            p.keyboard.press("Escape")
        else:
            act(p,'#go-back')
        expect(l('#station-card')).to_be_hidden()
        expect(l(f'[data-citation="{i}"]')).to_be_focused()
        act(p,"#read-next")
    act(p,"#clear-title")
    act(p,'#save-title')
    expect(l('#index-title')).to_be_focused()
    expect(l('#index-title')).to_have_attribute('aria-invalid','true')
    assert l('#entry-error').is_visible() and l('#undo-title').is_hidden()
    act(p,'#fill-title')
    assert l('#entry-error').is_hidden()
    text="An archive <private> & 站牌"
    l('#index-title').fill(text)
    l('#index-title').evaluate("n=>n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))")
    assert l('#tape-name').text_content()!="An archive <private> & 站牌"
    l('#index-title').press('Enter')
    expect(l('#record-value')).to_have_text(text)
    assert l('#tape-name').text_content()==text
    assert not l('private').count()
    act(p,'#undo-title')
    assert l('#tape-name').inner_text()=="East Pier, 1972"
    assert not l('#undo-title').is_visible()
    l('#index-title').fill("W"*110)
    assert len(l('#index-title').input_value())==80
    act(p,'#save-title')
    fit(p)
    p.reload()
    expect(l('body')).to_have_attribute('data-ready','true')
    assert l('#tape-name').inner_text()=="East Pier, 1972" and text not in l('body').inner_text()
    p.close()


def motion(b):
    print(b.browser_type.name,"reels, reversals, reduced motion, and busy state",flush=True)
    p=page(b,390,844,moving=True,doc=h.GUIDE)
    bar=p.locator("#playhead")
    bar.scroll_into_view_if_needed()
    rect=bar.bounding_box()
    x=rect["x"]+rect["width"]*.16
    y=rect["y"]+rect["height"]*.5
    if b.browser_type.name=="chromium":
        session=p.context.new_cdp_session(p)
        def send(kind,x,y):
            session.send("Input.dispatchTouchEvent",dict(type="touch"+kind,
                 touchPoints=[] if kind=="End" else [dict(x=x,y=y)]))
        send('Start',x,y)
        for i in range(15):
            send('Move',x+i*rect['width']*.05,y)
        send('End',x,y)
        before=p.evaluate('scrollY')
        send('Start',x+65,y)
        for j in range(8):
            send('Move',x+65,y-j*32)
        send('End',x,y)
        p.wait_for_timeout(310)
        assert p.evaluate("scrollY")>before+90
        session.detach()
    else:
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+rect["width"]*.685,y,steps=18)
        p.mouse.up()
    assert bar.input_value()=="200"
    expect(p.locator("[data-counter]")).to_have_text("0 9 1 8")
    p.close()
    p=page(b,1280,850,moving=True,doc=h.GUIDE)
    l=p.locator
    assert l('#still').is_visible()
    before=l('[data-spool="0"]').get_attribute('transform')
    act(p,'#read-next')
    p.wait_for_timeout(210)
    during=l('[data-spool="0"]').get_attribute('transform')
    assert before!=during
    act(p,'#read-next')
    act(p,'#read-next')
    p.wait_for_timeout(1060)
    assert l('[data-counter]').text_content()=='0 1 2 7'
    assert l('[data-spool="0"]').get_attribute('transform')==before
    act(p,'#save-title')
    expect(l('#save-title')).to_have_attribute('aria-busy','true')
    l('#save-title').evaluate('n=>n.click()')
    expect(l('#save-title')).to_have_attribute('aria-busy','false')
    assert l('#undo-title').is_visible()
    act(p,'#still')
    expect(l('#still')).to_have_attribute('aria-pressed','true')
    act(p,'#read-next')
    assert l('[data-counter]').text_content()=='0 5 4 2'
    p.close()


def review(b,w,ht):
    print(b.browser_type.name,w,"complete 12-question flow, samples, summary, reversal",flush=True)
    p=page(b,w,ht,q=True)
    l=p.locator
    def step(key):
        act(p,"#advance")
        expect(l("#q-"+key)).to_be_visible()
        expect(l("#q-"+key)).to_have_count(1)
        assert p.evaluate('scrollY')<2
        fit(p)
    assert l("#count").inner_text()=="0 / 12" and pct(p)==0
    assert not l('input:checked').count()
    assert p.evaluate("document.documentElement.lang")=="zh-Hant"
    fit(p)
    act(p,'#read-next')
    assert l('#segment-id').text_content()=='Passage 02 / 03'
    act(p,'#q-scope [data-full]:visible')
    expect(l('#combined')).to_be_visible()
    fit(p)
    act(p,'#combined [data-citation="1"]')
    assert l('#combined').is_visible()
    expect(l('#station-card')).to_be_visible()
    act(p,'#go-back')
    assert l('#combined').is_visible()
    l("#index-title").fill("PRIVATE TEST TITLE")
    act(p,'#save-title')
    expect(l('#tape-name')).to_have_text("PRIVATE TEST TITLE")
    act(p,'[data-test=post]')
    assert l('#post-box').is_hidden() and l('#first-dispatch').is_disabled()
    act(p,"#post-sample")
    expect(l('#first-dispatch')).to_be_enabled()
    act(p,"#first-dispatch")
    assert l("#post-log [data-speaker=you]").count()==1
    fit(p)
    l('#reply-phrase').fill('PRIVATE TEST CHAT <unsafe> & 聊天')
    act(p,'#reply-dispatch')
    assert l("#post-log [data-speaker=you]").count()==2 and not l("unsafe").count()
    act(p,'#post-human')
    assert l('#post-address').is_visible()
    act(p,'#post-fold')
    assert l('#post-ball').is_visible() and l('#resume-post').is_visible()
    act(p,'#post-ball')
    assert l('#post-log [data-speaker=you]').count()==2
    act(p,'#close-room')
    expect(l('#tests #specimen')).to_have_count(1)
    expect(l('#combined')).to_be_hidden()
    assert not l('input:checked').count() and pct(p)==0
    select(p,"scope","send")
    select(p,"scope","next")
    select(p,"scope","all")
    assert l("input[name=scope]:checked").count()==1 and pct(p)>8
    for key,num in zip(DEFAULTS,[4,4,3,3,2,3,3]):
        step(key)
        assert l("#versions button").count()==num
        assert l(f'#versions [data-try="{DEFAULTS[key]}"]').get_attribute('aria-pressed')=='true'
        start=pct(p)
        for chip in l('#versions [data-try]').all():
            chip.click()
            expect(chip).to_have_attribute("aria-pressed","true")
            expect(l("#specimen")).to_have_attribute("data-"+key,chip.get_attribute('data-try'))
        assert pct(p)==start and not l(f'[name="{key}"]:checked').count()
        act(p,f'[data-try={TRIALS[key]}]')
        if key=='next':
            act(p,'#read-next')
            assert l('#segment-id').text_content()=='Passage 02 / 03'
        if key=='save':
            act(p,'#save-title')
            assert l('#undo-title').is_visible()
            act(p,'#undo-title')
        if key=='link':
            act(p,'[data-citation="0"]')
            expect(l('#station-card')).to_be_visible()
            act(p,'#go-back')
        if key=='field':
            l('#index-title').fill('DRAFT TITLE')
            act(p,'[data-try=f1]')
            assert l('#index-title').input_value()=='DRAFT TITLE'
            act(p,'[data-try=f2]')
        if key=='error':
            act(p,'#make-error')
            assert l('#entry-error').is_visible() and l('#entry-help').is_visible()
            act(p,'[data-try=v1]')
            assert l('#entry-help').is_hidden()
            act(p,'[data-try=v2]')
            act(p,'#fill-title')
            assert l('#entry-error').is_hidden()
        if key=="send":
            act(p,"#start-post")
            l("#first-phrase").fill("Draft contact sentence.")
            l("#first-phrase").evaluate("e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))")
            assert l("#post-box").is_hidden()
            l("#first-phrase").press("Enter")
            assert l("#post-box").is_visible()
            l('#reply-phrase').fill("DRAFT MESSAGE")
            act(p,"[data-try=s0]")
            assert l('#reply-phrase').input_value()=="DRAFT MESSAGE"
            act(p,"[data-try=s2]")
        act(p,"#take")
        assert l(f'[name="{key}"][value="{TRIALS[key]}"]').is_checked() and pct(p)>start
        if key=='field':
            act(p,'#memo-panel-field summary')
            l('#memo-field').fill("只討論框線 <note>")
        fit(p)
    step('whole')
    assert l("#selection [data-origin=chosen]").count()==7
    act(p,"#larger")
    for k,v in TRIALS.items():
        assert l('#specimen').get_attribute('data-'+k)==v
    assert l('#combined').is_visible()
    act(p,'#read-next')
    act(p,'#fresh')
    assert l('#segment-id').text_content()=='Passage 01 / 03'
    p.keyboard.press("Escape")
    expect(l('#combined')).to_be_hidden()
    expect(l("#larger")).to_be_focused()
    select(p,'whole','use')
    step("shared")
    expect(l('#revisit .ww-chapters')).to_have_attribute("data-mode","compact")
    act(p,'#revisit .ww-chapters__trigger')
    act(p,'#revisit a[href="#route-en-4"]')
    assert l('#route-en-4').is_visible()
    act(p,'[data-history="1"]')
    act(p,'#sample-en-tab1')
    act(p,'#sample-en-story1 [data-ww-show="1"]')
    assert l('#sample-en-story1 [data-ww-show="0"]').is_visible()
    act(p,'[data-history="2"]')
    assert l('#revisit .ww-project-meta li:visible').count()==3
    select(p,"shared","meta")
    select(p,"shared","nav")
    step("reason")
    select(p,"reason","gestures")
    act(p,"#memo-panel-reason summary")
    l("#memo-reason").fill("重新試試看")
    step("nextStep")
    select(p,"nextStep","plate")
    assert pct(p)==100
    act(p,"#advance")
    expect(l("#result")).to_be_visible()
    value=l("#reply").input_value()
    assert "已答 12 題，共 12 題" in value
    assert "只討論框線 <note>" in value and '重新試試看' in value
    assert all(s.upper() in value for s in TRIALS.values())
    assert not any(t in value for t in ["DRAFT","Draft contact","PRIVATE","unsafe","East Pier"])
    assert not l("note").count()
    act(p,'#quick-copy')
    expect(l('#copied')).to_contain_text('已全選')
    assert l('#reply').evaluate("n=>n.selectionEnd-n.selectionStart===n.value.length")
    p.evaluate(h.CLIP)
    act(p,"#copy")
    assert p.evaluate("window.got")==value
    fit(p)
    act(p,"[data-jump=shared]")
    l('[name=shared][value=nav]').uncheck()
    step("reason")
    assert l('[name=reason][value=gestures]').is_disabled() and l('#memo-reason').is_editable()==False
    act(p,"#results")
    assert "重新試試看" not in l("#reply").input_value()
    act(p,"[data-jump=scope]")
    select(p,"scope","adopt")
    act(p,"#results")
    assert '只討論框線' not in l('#reply').input_value() and 'C3' not in l('#reply').input_value()
    assert 'N1' in l('#reply').input_value()
    act(p,"[data-jump=scope]")
    select(p,"scope","all")
    act(p,"#results")
    assert "只討論框線" not in l("#reply").input_value()
    act(p,"[data-jump=field]")
    assert not l("#memo-field").is_editable()
    act(p,'#q-field [data-use]')
    act(p,"#results")
    assert "只討論框線 <note>" in l("#reply").input_value()
    act(p,"#result details summary")
    act(p,"#cancel")
    assert pct(p)>0
    act(p,"#result details summary")
    act(p,"#reset")
    assert pct(p)==0 and l("#memo-field").input_value()==""
    assert not l("input:checked").count() and not l("#post-log p").count()
    p.close()


def routes(b):
    print(b.browser_type.name,"blank, short, partial, changing a dependant option and reload",flush=True)
    p=page(b,390,844,q=True)
    l=p.locator
    act(p,'#results')
    assert l('#quick-copy').is_disabled() and l("[data-jump]").count()==12
    act(p,'#unanswered')
    act(p,'#memo-panel-scope summary')
    l('#memo-scope').fill('只寫備註')
    assert pct(p)==0
    act(p,"#results")
    assert not l("#copy").is_disabled()
    assert "只寫備註" in l("#reply").input_value()
    p.reload()
    expect(l("body")).to_have_attribute("data-ready","true")
    assert pct(p)==0 and not l("#memo-scope").input_value()
    select(p,"scope","adopt")
    act(p,"#advance")
    assert l("#q-shared").is_visible()
    select(p,"shared","keep")
    act(p,"#advance")
    assert l("#q-nextStep").is_visible() and l('#count').inner_text()=='2 / 3'
    assert l('#q-nextStep [data-row=previous]').is_hidden()
    assert l('#q-nextStep [data-row=tune]').is_hidden()
    select(p,"nextStep","plate")
    act(p,"#advance")
    assert pct(p)==100 and "已答 3 題，共 3 題" in l("#reply").input_value()
    assert 'S1' in l("#reply").input_value() and '沿用建議' in l('#reply').input_value()
    act(p,"[data-jump=scope]")
    select(p,"scope","field")
    act(p,"#advance")
    assert l('#q-field').is_visible()
    select(p,'field','unsure')
    act(p,'#advance')
    assert l('#q-error').is_visible()
    select(p,'error','v2')
    act(p,'#advance')
    assert l('#selection [data-origin=pending]').count()==1
    assert l('#selection [data-origin=proposed]').count()==5
    select(p,'whole','use')
    act(p,'#results')
    assert '待定　工具欄位' in l('#reply').input_value()
    assert 'F0' not in l('#reply').input_value()
    p.close()


def large(b):
    for w,ht in [(320,568),(375,667),(430,932),(768,1024),(844,390),(1024,768),(1440,900)]:
        print(b.browser_type.name,w,"small and landscape layouts",flush=True)
        p=page(b,w,ht,q=True)
        l=p.locator
        fit(p)
        act(p,'#q-scope [data-full]:visible')
        fit(p)
        act(p,'#combined [data-test=post]')
        fit(p)
        l("#first-phrase").fill("M"*590)
        act(p,"#first-dispatch")
        expect(l("#post-box")).to_be_visible()
        fit(p)
        act(p,"#post-human")
        fit(p)
        act(p,"#close-room")
        expect(l("#q-scope #specimen")).to_have_count(1)
        select(p,"scope","all")
        for k in [*TRIALS,"whole","shared"]:
            act(p,"#advance")
            assert l("#q-"+k).is_visible()
            fit(p)
        act(p,"#revisit .ww-chapters__trigger")
        expect(l("#route-en-drawer")).to_be_visible()
        act(p,"#revisit .ww-chapters__close")
        for j in [1,2]:
            act(p,f'[data-history="{j}"]')
            fit(p)
        p.close()
    p=page(b,390,844,moving=True,q=True)
    l=p.locator
    act(p,"#q-scope [data-full]:visible")
    act(p,'[data-test="post"]')
    act(p,'#post-sample')
    act(p,'#first-dispatch')
    expect(l('#post-log')).not_to_have_attribute("data-arriving","")
    get=l("#post-tail")
    a=get.evaluate("n=>n.toDataURL()")
    p.wait_for_timeout(490)
    assert get.evaluate("n=>n.toDataURL()")!=a
    act(p,"#post-fold")
    ball=l("#post-ball canvas")
    a=ball.evaluate("n=>n.toDataURL()")
    p.wait_for_timeout(450)
    assert ball.evaluate("n=>n.toDataURL()")!=a
    act(p,'#close-room')
    p.close()


def previous(b):
    for check in [h.menus,h.keyboard,h.motion,h.widths]:
        check(b)

def static(b):
    p=page(b,390,js=False)
    assert p.locator('#desktop a:visible').count()==6
    assert p.locator('.ww-stories__panel:visible').count()==3
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    p.close()
    p=page(b,390,js=False,doc=h.GUIDE)
    assert p.locator('[data-excerpt]:visible').count()==3
    assert not p.locator('button:visible').count()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    p.close()
    p=page(b,390,js=False,q=True)
    assert p.locator("noscript h2").count()==12 and '靜態閱讀版' in p.locator('body').inner_text()
    p.close()


if __name__=="__main__":
    params=argparse.ArgumentParser()
    params.add_argument('--site',type=Path,default=h.SITE)
    params.add_argument('--review',type=Path,default=h.INTERVIEW)
    params.add_argument('--tape',type=Path,default=h.GUIDE)
    params.add_argument('--engine',choices=['both','chromium','webkit'],default='both')
    params.add_argument('--only',choices=['home','reader','motion','review','routes','previous','static','large'])
    params.add_argument('--quick',action='store_true')
    opts=params.parse_args()
    h.SITE,h.INTERVIEW,h.GUIDE=opts.site.resolve(),opts.review.resolve(),opts.tape.resolve()
    with sync_playwright() as pw:
        for engine in ["chromium","webkit"]:
            if opts.engine not in ("both",engine):
                continue
            b=pw.chromium.launch(channel="chrome") if engine=="chromium" else pw.webkit.launch()
            for case in [home,reader,motion,review,routes,previous,static,large]:
                if opts.only and opts.only!=case.__name__:
                    continue
                if opts.quick and case in (motion,previous,large):
                    continue
                if case in (home,reader,review):
                    case(b,390,844)
                    if not opts.quick:
                        case(b,1280,840)
                else:
                    case(b)
                assert not h.errors,h.errors
            b.close()
    print("Requested browser checks passed.")
