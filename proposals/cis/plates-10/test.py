"""Real offline pages with no browser storage, no server and no services."""
import argparse
import importlib.util
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location("controls09",HERE.parent/"actions-09"/"test.py")
previous=importlib.util.module_from_spec(spec)
spec.loader.exec_module(previous)
h=previous.h
h.SITE=HERE.parent/"ww-cis-home-10.html"
h.INTERVIEW=HERE.parent/"ww-cis-review-10.html"
h.GUIDE=HERE.parent/"ww-cis-room-10.html"
page,act,select,pct=h.page,h.act,h.select,h.pct
ORDER=["scope","technique","leaders","caption","use","first","craft","search","paper","amount","response","whole","nextStep"]
CHOICES={"technique":"d2","leaders":"l0","caption":"g3","first":"s3","craft":"s2","search":"r2","paper":"p2","amount":"q1","response":"a2"}


def fit(p):
    previous.fit(p)
    assert p.evaluate("""()=>Array.from(document.querySelectorAll('dialog[open]')).every(d=>d.scrollWidth<=d.clientWidth+1)""")
    assert p.evaluate("""()=>[...document.querySelectorAll("input[type=checkbox],input[type=radio]")].every(n=>{
        const l=n.closest('label');return !n.offsetWidth||l&&l.offsetHeight>=43.8})""")


def arrows(p):
    items=p.locator("button.ww-dispatch")
    assert items.count()==2
    assert items.evaluate_all("""nodes=>nodes.every(b=>b.getAttribute("aria-label")==="Send message"&&
      !b.textContent.trim()&&b.querySelectorAll("svg").length===1&&
      getComputedStyle(b.querySelector(".ww-action__lead"),"::before").display==="none"&&
      getComputedStyle(b.querySelector("svg")).transform==="none")&&
      nodes[0].querySelector("svg").outerHTML===nodes[1].querySelector("svg").outerHTML""")


def home(b,w,ht):
    previous.home(b,w,ht)
    p=page(b,w,ht)
    l=p.locator
    arrows(p)
    assert l("#meeting [data-style=s2] .ww-voices__stream").is_visible()
    assert l("#meeting [data-style=s2] [role=tab]").count()==3
    assert l(".ww-action__lead>span,.ww-action__join").count()==0
    assert l("#opening-row").evaluate("n=>getComputedStyle(n).borderTopWidth")=="0px"
    assert l("#dispatch .ww-action__lead").evaluate("n=>n.offsetWidth")==24
    p.close()


def plate(p):
    l=p.locator
    fit(p)
    assert l("#expose").input_value()=="86"
    assert l("[data-film]").count()==3
    start=l("[data-film='1']").get_attribute("transform")
    act(p,"#join")
    assert len(set(l("[data-film]").evaluate_all("a=>a.map(n=>n.getAttribute('transform'))")))==1
    act(p,"#join")
    assert l("[data-film='1']").get_attribute("transform")==start
    l("#expose").press("ArrowLeft")
    assert l("#expose").input_value()=="85"
    l("#expose").press("End")
    assert l("#expose").input_value()=="100"
    act(p,'[data-tech=d2]')
    assert l('#expose').input_value()=="34" and 'Offset' in l('#proof label').inner_text()
    assert l('[data-film="2"]').get_attribute("transform")!=l('[data-film="1"]').get_attribute("transform")
    act(p,"#join")
    expect(l("output")).to_have_text("Aligned")
    assert l('[data-film="2"]').get_attribute("transform")==l('[data-film="1"]').get_attribute("transform")
    act(p,'[data-tech=d3]')
    assert l('[data-lens]').get_attribute("visibility")=="visible"
    act(p,'[data-detail="0"]')
    expect(l('.ww-edition10__readout')).to_contain_text("eye")
    x=l("#expose").input_value()
    y=l("[data-view]").get_attribute("transform")
    l("#expose").press("ArrowDown")
    assert x==l("#expose").input_value() and y!=l("[data-view]").get_attribute("transform")
    l("#expose").press("ArrowLeft")
    assert int(x)-11==int(l("#expose").input_value())
    g=l("[data-view]").get_attribute("transform")
    act(p,"#join")
    assert l("[data-view]").get_attribute("transform")!=g
    assert l('[data-detail="1"]').get_attribute('aria-pressed')=="true"
    act(p,'[data-pin="2"] [data-index]')
    expect(l('[data-detail="2"]')).to_have_attribute("aria-pressed","true")
    act(p,'[data-tech=d1]')
    l("#proof").scroll_into_view_if_needed()
    r=l(".ww-edition10__stage").bounding_box()
    p.mouse.move(r["x"]+r["width"]*.67,r["y"]+r["height"]*.5)
    p.mouse.down()
    p.mouse.move(r["x"]+r["width"]*.32,r["y"]+r["height"]*.5,steps=5)
    p.mouse.up()
    assert int(l("#expose").input_value())<60


def tools(p):
    l=p.locator
    expect(l("#found .ww-desk__result:visible")).to_have_count(4)
    l("#find-proof").fill("missing")
    expect(l('#empty-found')).to_be_visible()
    assert not l("#found").is_visible()
    act(p,"#all-proofs")
    l("#find-proof").fill("FIN")
    expect(l('[data-file]:visible')).to_have_count(1)
    l("#find-proof").press("Enter")
    expect(l('[data-file="2"]')).to_be_focused()
    act(p,'[data-file="2"]')
    expect(l(".ww-desk__edit h3")).to_have_text("Fin detail")
    act(p,'#clear-proof')
    act(p,"#more")
    assert l("#copies").input_value()=="3"
    act(p,"#less")
    assert l("#copies").input_value()=="2"
    l("#copies").fill("51")
    act(p,"#save-proof")
    expect(l("#copies")).to_have_attribute("aria-invalid","true")
    expect(l("#copies")).to_be_focused()
    l("#copies").fill("0.3")
    l("#copies").press("Enter")
    expect(l("#copies")).to_have_attribute("aria-invalid","true")
    l("#copies").fill("30")
    expect(l("#copies")).to_have_attribute("aria-invalid","false")
    l("#stocks input").nth(1).check()
    assert l("#paper-kind").input_value()=="1"
    l("#crosses").uncheck()
    l("#instructions").fill("PRIVATE PRINT <data>")
    act(p,'[data-file="0"]')
    act(p,'[data-file="2"]')
    assert l("#instructions").input_value()=="PRIVATE PRINT <data>"
    l("#interrupt").check()
    act(p,"#save-proof")
    expect(l("#save-proof")).to_have_attribute("aria-busy","true")
    assert l("#copies").is_disabled()
    l("#save-proof").evaluate("b=>b.click()")
    expect(l("#desk")).to_have_attribute("data-phase","failed")
    assert l("#instructions").input_value()=="PRIVATE PRINT <data>" and not l("#interrupt").is_checked()
    assert "Try again" in l("#save-proof").inner_text()
    act(p,'#save-proof')
    expect(l("#desk")).to_have_attribute("data-phase","saved")
    expect(l("#message")).to_contain_text("Fin detail · 30 copies · Laid · No marks")
    act(p,'#undo')
    expect(l("#desk")).to_have_attribute("data-phase","undone")
    assert l("#copies").input_value()=="2"
    assert l("#instructions").input_value()=="" and l("#crosses").is_checked()
    assert l("#undo").is_hidden()
    fit(p)


def room(b,w,ht):
    print(b.browser_type.name,w,"three plates, details, story navigation and proof desk",flush=True)
    p=page(b,w,ht,doc=h.GUIDE)
    l=p.locator
    assert p.evaluate("document.documentElement.lang")=="en"
    assert l("#still").is_hidden()
    plate(p)
    l("#craft-tab-0").press("ArrowDown" if w>=1100 else "ArrowRight")
    expect(l("#craft-panel-1")).to_be_visible()
    act(p,"#craft-panel-1 [data-visit]")
    expect(l('#proof')).to_have_attribute("data-technique","d2")
    expect(l('[data-tech=d2]')).to_be_focused()
    act(p,"#return-note")
    expect(l("#craft-panel-1 [data-visit]")).to_be_focused()
    act(p,"#craft-panel-1 [data-visit]")
    act(p,"#join")
    act(p,"#open-fin")
    expect(l(".ww-desk__edit h3")).to_have_text("Fin detail")
    expect(l("#copies")).to_be_focused()
    tools(p)
    p.emulate_media(media="print")
    assert l(".ww-stories__panel:visible").count()==3
    assert l("[data-note]:visible").count()==3
    p.close()


def touch(b):
    if b.browser_type.name!="chromium":
        return
    print("Chromium touch across SVG descendants, native vertical scroll and tap",flush=True)
    p=page(b,390,844,doc=h.GUIDE)
    c=p.context.new_cdp_session(p)
    def sweep(dx,dy):
        p.evaluate("document.getElementById('proof').scrollIntoView()")
        p.wait_for_timeout(130)
        rect=p.locator(".ww-edition10__stage").bounding_box()
        x,y=rect["x"]+rect["width"]*.74,rect["y"]+rect["height"]*.55
        def send(kind,ratio):
            point=dict(x=x+dx*ratio,y=y+dy*ratio,id=1)
            c.send("Input.dispatchTouchEvent",dict(type=kind,touchPoints=[] if kind=="touchEnd" else [point]))
        start=p.evaluate("window.scrollY")
        send("touchStart",0)
        for i in range(1,11):
            send("touchMove",i/10)
            p.wait_for_timeout(16)
        send("touchEnd",1)
        p.wait_for_timeout(350)
        return p.evaluate("window.scrollY")-start,int(p.locator("#expose").input_value())
    vertical,value=sweep(0,-100)
    assert vertical>45 and value==86,(vertical,value)
    vertical,value=sweep(-155,10)
    assert abs(vertical)<2 and value<12,(vertical,value)
    act(p,'[data-tech=d3]')
    vertical,value=sweep(-120,-35)
    assert abs(vertical)<2 and 335<value<380,(vertical,value)
    p.close()


def motion(b):
    print(b.browser_type.name,"interruption, pause and reduced motion",flush=True)
    p=page(b,1120,850,moving=True,doc=h.GUIDE)
    l=p.locator
    x=lambda:l('[data-film="1"]').get_attribute("transform")
    start=x()
    act(p,"#join")
    p.wait_for_timeout(330)
    assert start!=x() and x()!="matrix(1 0 0 1 120 180)"
    act(p,"#join")
    p.wait_for_timeout(1260)
    assert start==x()
    act(p,"#join")
    act(p,"#still")
    assert x()=="matrix(1 0 0 1 120 180)"
    act(p,"#join")
    assert x()==start
    act(p,"#still")
    act(p,"#join")
    p.emulate_media(reduced_motion="reduce")
    expect(l("#still")).to_be_hidden()
    assert x()=="matrix(1 0 0 1 120 180)"
    p.close()


def static(b):
    print(b.browser_type.name,"readable without JavaScript",flush=True)
    p=page(b,390,js=False,doc=h.GUIDE)
    assert p.locator("[data-film]").count()==3 and p.locator(".ww-stories__panel:visible").count()==3
    assert not p.locator('button:visible:enabled').count()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    p.close()
    p=page(b,390,js=False,q=True)
    assert p.locator("noscript h2").count()==13 and '靜態閱讀版' in p.locator('body').inner_text()
    p.close()
    p=page(b,390,js=False)
    assert p.locator(".ww-stories__panel:visible").count()==3
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    p.close()


def visit(p,name):
    act(p,f'[data-test="{name}"]')
    expect(p.locator(f'[data-test="{name}"]')).to_have_attribute("aria-pressed","true")
    fit(p)


def review(b,w,ht):
    print(b.browser_type.name,w,"13 answers, 26 trials, five scenes, privacy, copy and reset",flush=True)
    p=page(b,w,ht,q=True)
    l=p.locator
    assert pct(p)==0 and l("#count").inner_text()=="0 / 13"
    assert not l("[data-option] input:checked").count()
    fit(p)
    assert p.evaluate('document.documentElement.lang')=="zh-Hant"
    act(p,"#q-scope [data-full]:visible")
    expect(l("#combined")).to_be_visible()
    visit(p,"first")
    act(p,"#first-tab-1")
    act(p,'#first-panel-1 [data-ww-show="1"]')
    expect(l('#first-panel-1 [data-ww-frame="1"]')).to_be_visible()
    visit(p,"craft")
    act(p,"#craft-tab-1")
    act(p,"#craft-panel-1 [data-visit]")
    expect(l('#proof')).to_have_attribute("data-technique","d2")
    visit(p,"desk")
    l("#instructions").fill("PRIVATE INPUT")
    visit(p,"post")
    arrows(p)
    act(p,"#post-sample")
    act(p,"#first-dispatch")
    l("#reply-phrase").fill("PRIVATE CHAT <testtag>")
    act(p,"#reply-dispatch")
    assert l("#post-log [data-speaker=you]").count()==2 and not l("testtag").count()
    act(p,"#post-human")
    assert l("#post-address").is_visible()
    act(p,"#post-fold")
    act(p,"#post-ball")
    assert l("#post-box").is_visible()
    visit(p,"plate")
    p.keyboard.press("Escape")
    expect(l("#combined")).to_be_hidden()
    expect(l("#q-scope #specimen")).to_have_count(1)
    assert pct(p)==0
    select(p,"scope","all")
    assert pct(p)==32
    last=32
    total=0
    for id in ORDER[1:]:
        act(p,"#advance")
        expect(l("#q-"+id)).to_be_visible()
        fit(p)
        if id in CHOICES:
            variants=l("#versions button")
            for option in variants.all():
                trial=option.get_attribute("data-try")
                act(p,'[data-try="'+trial+'"]')
                expect(option).to_have_attribute("aria-pressed","true")
                assert not l(f"input[name={id}]:checked").count()
                assert pct(p)==last
                total+=1
                if trial.startswith("s"):
                    if trial=="s3":
                        fold=l(f"#{id}-fold-2")
                        if fold.get_attribute("aria-expanded")=="true":
                            fold.click()
                        fold.click()
                        expect(l(f"#{id}-panel-2")).to_be_visible()
                        fold.click()
                        assert not l(f"#{id}-panel-2").is_visible()
                        fold.click()
                    else:
                        act(p,f"#{id}-tab-1")
                        expect(l(f"#{id}-panel-1")).to_be_visible()
                if trial=="p3":
                    l("#paper-kind").select_option("1")
                    assert l("#stocks input").nth(1).is_checked()
                if trial=="g2":
                    assert l("[data-note]:visible").count()==3
                if trial=="q2":
                    act(p,"#more")
                    act(p,"#make-error")
                    expect(l("#copies")).to_have_attribute("aria-invalid","true")
                    l("#copies").fill("37")
                if trial=="a1":
                    act(p,"#fail-next")
                    expect(l("#desk")).to_have_attribute("data-phase","failed")
                    act(p,"#save-proof")
                    expect(l("#desk")).to_have_attribute("data-phase","saved")
                fit(p)
            act(p,f'[data-try="{CHOICES[id]}"]')
            act(p,"#take")
            assert l(f"input[name={id}]:checked").input_value()==CHOICES[id]
        elif id=="use":
            select(p,id,"cases")
            select(p,id,"services")
            assert l("#q-use input:checked").count()==2
        elif id=="whole":
            assert l('#selection [data-origin=chosen]').count()==9
            act(p,"#larger")
            assert l("#proof").get_attribute("data-caption")=="g3"
            assert l("#proof").get_attribute("data-leaders")=="l0"
            visit(p,"first")
            assert l('[data-voices=first]').get_attribute("data-style")=="s3"
            visit(p,"desk")
            assert l("#desk").get_attribute("data-paper")=="p2"
            assert l("#instructions").input_value()=="PRIVATE INPUT"
            act(p,"#close-room")
            expect(l("#q-whole #specimen")).to_have_count(1)
            select(p,id,"use")
            act(p,"#memo-panel-whole summary")
            l("#memo-whole").fill("公開回覆 <markup> & notes")
        elif id=="nextStep":
            select(p,id,"reading")
        assert pct(p)>last
        last=pct(p)
    assert total==26,total
    assert last==100
    act(p,"#advance")
    assert l("#result").is_visible() and l("[data-jump]").count()==13
    value=l("#reply").input_value()
    assert "已答 13 題，共 13 題" in value and "公開回覆 <markup> & notes" in value
    assert "PRIVATE" not in value and "待定" not in value
    assert l("#reply").get_attribute("readonly") is not None
    act(p,"#copy")
    expect(l("#copied")).to_contain_text("已全選")
    assert l("#reply").evaluate("t=>t.selectionEnd-t.selectionStart===t.value.length")
    p.evaluate(h.CLIP)
    act(p,"#quick-copy")
    assert p.evaluate("window.got")==value
    act(p,"#select")
    l("#result details summary").click()
    act(p,"#cancel")
    assert l("#reply").input_value()==value
    l("#result details summary").click()
    act(p,"#reset")
    assert pct(p)==0 and not l("[data-option] input:checked").count()
    assert not l("#memo-whole").input_value()
    assert not l("#instructions").input_value() and not l("#post-log p").count()
    p.close()


def routes(b):
    for width in [390,1280]:
        print(b.browser_type.name,width,"blank, shortcut, optional notes, dependent answers and recovery",flush=True)
        p=page(b,width,844,q=True)
        l=p.locator
        act(p,"#results")
        assert l("#quick-copy").is_disabled() and l("[data-jump]").count()==13
        act(p,"#unanswered")
        act(p,"#memo-panel-scope summary")
        l("#memo-scope").fill("只留備註")
        assert pct(p)==0
        act(p,"#results")
        assert "只留備註" in l("#reply").input_value()
        p.reload()
        expect(l("body")).to_have_attribute("data-ready","true")
        assert pct(p)==0 and not l("#memo-scope").input_value()
        select(p,"scope","adopt")
        assert l("#count").inner_text()=="1 / 2"
        assert "11" in l("[data-q-savings]").inner_text()
        assert pct(p)==80
        act(p,"#advance")
        assert l("#q-nextStep [data-row=revise]").is_hidden()
        select(p,"nextStep","reading")
        act(p,"#advance")
        assert pct(p)==100 and "已答 2 題，共 2 題" in l("#reply").input_value()
        assert '首頁初談 S2' in l("#reply").input_value() and '沿用建議' in l("#reply").input_value()
        act(p,"[data-jump=scope]")
        select(p,"scope","plate")
        assert "4" in l("#notice").inner_text() or "5" in l("#notice").inner_text()
        act(p,"#results")
        act(p,"[data-jump=technique]")
        select(p,"technique","d3")
        act(p,"#memo-panel-technique summary")
        l("#memo-technique").fill("HIDDEN-TEST")
        act(p,"#results")
        act(p,"[data-jump=nextStep]")
        select(p,"nextStep","teach")
        act(p,"#memo-panel-nextStep summary")
        l("#memo-nextStep").fill("HIDDEN-OPTION")
        act(p,"#results")
        act(p,"[data-jump=use]")
        select(p,"use","fewer")
        assert not l('#q-nextStep input[value=teach]').is_enabled()
        act(p,"#results")
        assert "HIDDEN-OPTION" not in l("#reply").input_value()
        act(p,"[data-jump=scope]")
        select(p,"scope","voices")
        l("[name=scope][value=plate]").uncheck()
        act(p,"#results")
        assert "HIDDEN-" not in l("#reply").input_value() and l("[data-jump=technique]").count()==0
        act(p,"[data-jump=scope]")
        select(p,"scope","all")
        act(p,"#advance")
        assert l("#memo-technique").is_visible() and not l("#memo-technique").is_editable()
        assert l("[name=technique][value=d3]").is_checked()
        assert "HIDDEN-TEST" not in l("#reply").input_value()
        act(p,"#q-technique [data-use]")
        assert "HIDDEN-TEST" in l("#reply").input_value()
        select(p,"technique","d1")
        assert "HIDDEN-TEST" not in l("#reply").input_value()
        act(p,"#q-technique [data-drop]")
        assert not l("#memo-technique").input_value()
        act(p,"#q-technique [data-clear]")
        act(p,"#results")
        act(p,"#unanswered")
        assert l("#q-technique").is_visible()
        p.close()


def layouts(b):
    print(b.browser_type.name,"small, portrait, landscape and desktop",flush=True)
    for w,ht in [(320,568),(375,667),(430,932),(640,500),(768,1024),(844,390),(1024,768),(1440,900)]:
        p=page(b,w,ht,q=True)
        fit(p)
        act(p,"#q-scope [data-full]:visible")
        fit(p)
        for part in ["first","craft","desk","post"]:
            visit(p,part)
        p.locator("#first-phrase").fill("W"*470)
        act(p,"#first-dispatch")
        fit(p)
        act(p,"#close-room")
        expect(p.locator("#q-scope #specimen")).to_have_count(1)
        select(p,"scope","all")
        for id in ORDER[1:]:
            act(p,"#advance")
            expect(p.locator("#q-"+id)).to_be_visible()
            fit(p)
        p.close()
        p=page(b,w,ht,doc=h.GUIDE)
        fit(p)
        p.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--site",type=Path,default=h.SITE)
    parser.add_argument("--review",type=Path,default=h.INTERVIEW)
    parser.add_argument("--room",type=Path,default=h.GUIDE)
    parser.add_argument("--engine",choices=["both","chromium","webkit"],default="both")
    parser.add_argument("--only")
    parser.add_argument("--quick",action="store_true")
    opts=parser.parse_args()
    h.SITE,h.INTERVIEW,h.GUIDE=opts.site.resolve(),opts.review.resolve(),opts.room.resolve()
    with sync_playwright() as pw:
        for engine in ["chromium","webkit"]:
            if opts.engine not in ("both",engine):
                continue
            b=pw.chromium.launch(channel="chrome") if engine=="chromium" else pw.webkit.launch()
            for case in [room,touch,motion,static,review,routes,layouts,home]:
                if opts.only and case.__name__ not in opts.only.split(","):
                    continue
                if opts.quick and case in (motion,layouts):
                    continue
                if case in (home,room,review):
                    case(b,390,844)
                    if not opts.quick:
                        case(b,1280,840)
                else:
                    case(b)
                assert not h.errors,h.errors
            b.close()
    print("Requested browser checks passed.")
