"""Exercise the actual artifact in offline browser engines without a server."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import argparse

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "ww-cis-entrance-05.html"
errors = []
LOCKED = """for(const key of ['sessionStorage','localStorage'])
 Object.defineProperty(window,key,{get(){throw Error("no storage")}});
 Object.defineProperty(navigator,'clipboard',{value:{writeText(){throw Error("unavailable")}},configurable:true});"""
FAKE = """Object.defineProperty(navigator,'clipboard',{value:{writeText(v){window.savedText=v;return Promise.resolve();}},configurable:true});"""
PERSONAL = "Only in this demo <example> & 我們"
CHOICES = dict(base="a", parts="all", place="center", edge="desk", hint="ticket", body="orb", at="near",
               flight="fold", room="pearl", resume="again", mobile="sheet", invite="top", fit="yes")


def launch(b, width=390, height=844, reduced=True, js=True, gpu=False):
    size = dict(width=width, height=height)
    mobile = width < 680
    p = b.new_page(viewport=size, is_mobile=mobile, has_touch=mobile, device_scale_factor=1,
                   reduced_motion="reduce" if reduced else "no-preference", java_script_enabled=js)
    p.set_default_timeout(11000)
    # This WebKit port rejects file: itself under set_offline. Block HTTP(S)
    # at routing level in both engines and independently assert zero requests.
    if b.browser_type.name=="chromium":
        p.context.set_offline(True)
    p.route("http**://**", lambda route: route.abort())
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.on("request", lambda req: errors.append(req.url[:80]) if req.url.startswith("http") else None)
    p.add_init_script(LOCKED)
    if not gpu:
        p.add_init_script("""const method=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(type,...args){
            return type==="webgl2"?null:method.call(this,type,...args);
          };""")
    p.goto(doc.as_uri())
    if js:
        ready(p)
    return p


def ready(p):
    expect(p.locator('body')).to_have_attribute('data-ready','true')
    assert p.locator("#font-note").is_hidden()
    assert not p.evaluate("""()=>[...document.fonts].some(f=>f.status==='error')""")
    assert p.evaluate("""()=>[...document.querySelectorAll('[id]')].map(n=>n.id).length===
        new Set(Array.from(document.querySelectorAll('[id]'),n=>n.id)).size""")
    assert pct(p) == 0
    assert p.locator("#conversation").is_hidden()


def size_ok(p):
    problems = p.evaluate("""()=>[...document.querySelectorAll('button:enabled')].filter(n=>{
      let b=n.getBoundingClientRect(),vis=getComputedStyle(n).visibility==='visible';
      return !n.closest('[inert]')&&b.width&&vis&&(b.height<43.8||b.width<43.8||b.x<-.8||b.right>innerWidth+.8);
    }).map(n=>[n.id,n.textContent.slice(0,12),n.offsetWidth,n.offsetHeight])""")
    assert not problems, (p.viewport_size,problems)
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), p.viewport_size


def pct(p):
    l = p.locator
    value = int(l("[data-q-meter]").get_attribute("aria-valuenow"))
    assert l("[data-q-fill]").get_attribute("width") == str(value) + "%"
    assert l("[data-q-percent]").inner_text() == str(value) + "%"
    bar = l("[data-q-meter]").bounding_box()
    assert bar["height"] >= 10 and bar["width"] >= p.viewport_size["width"] * .84
    assert bar["y"] < 125
    return value


def pick(p, key, value):
    c = p.locator(f'[name="{key}"][value="{value}"]')
    c.check()
    assert c.is_checked()


def click(p, selector):
    n = p.locator(selector)
    if p.viewport_size["width"] < 680:
        n.tap()
    else:
        n.click()


def jump(p, key):
    if p.locator("#result").is_hidden():
        click(p,"#results")
    click(p, f'[data-jump="{key}"]')
    assert p.locator("#q-"+key).is_visible()


def user_text(p):
    return p.locator("#history [data-by=visitor] p").all_text_contents()


def inspect_chat(p):
    l = p.locator
    assert l("#conversation").is_visible() and l("#fold").is_visible()
    rec, parent = l("#conversation").bounding_box(), l("#stage").bounding_box()
    assert rec["x"]+rec["width"] <= parent["x"]+parent["width"]+1
    assert rec["y"]+rec["height"] <= parent["y"]+parent["height"]+1
    assert rec["y"] >= parent["y"]-1
    assert l("#history").evaluate("e=>e.clientHeight") > 38
    assert not l("#conversation input, #conversation form, #conversation select").count()
    size_ok(p)


def check_chat(b, width):
    p = launch(b,width,844 if width<600 else 800)
    l = p.locator
    print(b.browser_type.name,width,"trial",flush=True)
    size_ok(p)
    click(p,"#manual")
    assert l("#help").is_visible()
    click(p,"#help [aria-label='關閉說明']")
    click(p,"#loupe")
    assert l("[data-species]").count()==3
    click(p,"#invert")
    click(p,"#turn-all")
    assert l('#shapes [aria-pressed="true"]').count()==3
    click(p,'[data-species="orb"]')
    assert l('#shapes [aria-pressed="true"]').count()==2
    click(p,"#study-forms [data-close]")
    prior = l("#opening").get_attribute("placeholder")
    click(p,"#reroll")
    assert prior != l("#opening").get_attribute("placeholder")
    assert l("#dispatch").is_disabled()
    click(p,"#beacon")
    assert l("#conversation").is_hidden() and l("#opening").evaluate("e=>document.activeElement===e")
    l("#opening").fill("    ")
    assert l("#dispatch").is_disabled()
    l("#opening").fill(PERSONAL)
    assert l("#conversation").is_hidden()
    assert l("#reroll").is_disabled()
    l("#opening").evaluate("""e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))""")
    assert l("#conversation").is_hidden()
    if width>680:
        l("#opening").press("Shift+Enter")
        l("#opening").press("Enter")
    else:
        click(p,"#dispatch")
    inspect_chat(p)
    assert user_text(p)==[PERSONAL]
    assert not l("#history example").count()
    click(p,"#top-mail [data-mail]")
    assert "agiblida@gmail.com" in l("#address").inner_text()
    click(p,"#unmail")
    l("#answer").fill("I would like to talk.")
    click(p,"#fold")
    assert l("#opening").input_value()=="I would like to talk."
    click(p,"#beacon")
    assert l("#answer").input_value()=="I would like to talk."
    click(p,"#reply-send")
    assert len(user_text(p))==2 and l("#history [data-by=guide]").count()==2
    click(p,"#fold")
    click(p,"#dive")
    assert l("#reading").is_visible() and l("#water").get_attribute("data-line")=="78"
    click(p,"#beacon")
    assert len(user_text(p))==2
    click(p,"#fold")
    click(p,"#dive")
    for variant in ("b","c","a"):
        click(p,'[data-preview="'+variant+'"]')
        size_ok(p)
        click(p,"#replay")
        inspect_chat(p)
        assert user_text(p)==[PERSONAL,"I would like to talk."]
        click(p,"#fold")
    assert pct(p)==0
    click(p,"#fresh")
    assert l("#wipe").is_visible()
    click(p,"#wipe-ok")
    assert not user_text(p)
    click(p,'[data-preview="b"]')
    given=l("#borrow").inner_text()
    click(p,"#borrow")
    assert l("#opening").input_value()==given and l("#conversation").is_hidden()
    click(p,"#dispatch")
    assert user_text(p)==[given]
    click(p,"#fold")
    assert l("#rejoin").is_visible()
    click(p,"#rejoin")
    assert user_text(p)==[given]
    click(p,"#return")
    pick(p,"base","b")
    click(p,"#results")
    assert given not in l("#reply").input_value() and PERSONAL not in l("#reply").input_value()
    p.close()


def full_path(b, width, all_tests=True):
    p=launch(b,width,844 if width<650 else 900)
    l=p.locator
    print(b.browser_type.name,width,"full path",flush=True)
    click(p,"#return")
    values=[]
    for key,choice in CHOICES.items():
        assert l("#q-"+key).is_visible(),key
        size_ok(p)
        if all_tests and key!="parts":
            before=pct(p)
            click(p,"#test")
            assert l("#show").is_visible()
            for i in range(l("#compares [data-preview]").count()):
                l("#compares [data-preview]").nth(i).click()
                if key in ("flight","room","mobile","invite"):
                    assert l("#conversation").is_visible(),key
                size_ok(p)
            assert pct(p)==before
            click(p,"#return")
        pick(p,key,choice)
        values.append(pct(p))
        if key=="body":
            click(p,"#memo-panel-body summary")
            l("#memo-body").fill("問卷的文字")
        if key=="fit":
            click(p,"#test")
            assert l("#stage").get_attribute("data-place")=="center"
            for attr,setting in [("body","orb"),("room","pearl"),("at","near"),("edge","desk"),("mobile","sheet")]:
                assert l("#stage").get_attribute("data-"+attr)==setting
            l("#opening").fill(PERSONAL)
            click(p,"#dispatch")
            assert user_text(p)[-1]==PERSONAL
            click(p,"#return")
        click(p,"#advance")
    assert values[-1]==100 and values[5]>60 and all(i<j for i,j in zip(values,values[1:])),values
    report=l("#reply").input_value()
    assert "已答 13 題，共 13 題" in report and "問卷的文字" in report
    assert "P1" in report and PERSONAL not in report and "agiblida@" not in report
    click(p,"#copy")
    assert "全選" in l("#copied").inner_text()
    assert l("#reply").evaluate("n=>n.selectionEnd===n.value.length&&n.selectionStart===0")
    p.evaluate(FAKE)
    click(p,"#quick-copy")
    assert p.evaluate("window.savedText")==report
    click(p,'[data-jump="parts"]')
    pick(p,"parts","talk")
    assert "省下 7 題" in l("[data-q-savings]").inner_text()
    click(p,"#results")
    assert "問卷的文字" not in l("#reply").input_value()
    assert "P1" not in l("#reply").input_value()
    assert l("[data-jump=body]").count()==0
    click(p,'[data-jump="parts"]')
    pick(p,"parts","all")
    assert "恢復" in l("#notice").inner_text()
    jump(p,"body")
    assert l("#memo-body").is_visible() and not l("#memo-body").is_editable()
    click(p,"#q-body [data-use]")
    click(p,"#results")
    assert l("#reply").input_value()==report
    click(p,"#result details summary")
    click(p,"#cancel")
    assert pct(p)==100
    click(p,"#result details summary")
    click(p,"#reset")
    assert pct(p)==0 and l("#q-base").is_visible() and not l("#reply").input_value().endswith("問卷的文字")
    click(p,"#results")
    assert l("#copy").is_disabled()
    click(p,"#unanswered")
    assert l("#q-base").is_visible()
    pick(p,"base","mix")
    assert "少看 1 個選項" in l("[data-q-savings]").inner_text()
    click(p,"#advance")
    assert l("#q-parts [data-row=keep]").is_hidden()
    pick(p,"parts","write")
    l("#memo-parts").fill("只想寫清楚")
    click(p,"#advance")
    assert pct(p)==100 and "已答 2 題" in l("#reply").input_value() and "只想寫清楚" in l("#reply").input_value()
    p.reload()
    ready(p)
    assert "只想寫清楚" not in l("#reply").input_value()
    p.close()


def animation(b):
    print(b.browser_type.name,"motion",flush=True)
    p=launch(b,390,844,reduced=False,gpu=True)
    l=p.locator
    for variant,style in (("a","line"),("b","wake"),("c","fold")):
        click(p,f'[data-preview="{variant}"]')
        l("#replay").evaluate("e=>e.click()")
        assert l("#stage").get_attribute("data-in-flight")==style
        assert l(".ww-ac__echo").count()==1 and l(".ww-ac__echo [id]").count()==0
        expect(l('[data-in-flight]')).to_have_count(0)
        assert len(user_text(p))==1
        head=l("[data-figure=header]")
        h1=head.evaluate("n=>n.toDataURL()")
        p.wait_for_timeout(350)
        assert h1!=head.evaluate("n=>n.toDataURL()")
        click(p,"#fold")
        l("#replay").evaluate("e=>e.click()")
        l("#fold").evaluate("e=>e.click()")
        assert not l(".ww-ac__echo").count() and len(user_text(p))==1
    click(p,"#dive")
    expect(l('#water')).to_have_attribute('data-depth','1.000')
    assert l("#reading").is_visible()
    click(p,"#dive")
    expect(l('#water')).to_have_attribute('data-depth','0.000')
    click(p,"#pause")
    p.wait_for_timeout(120)
    still=l("[data-figure=beacon]").evaluate("e=>e.toDataURL()")
    p.wait_for_timeout(220)
    assert still==l("[data-figure=beacon]").evaluate("e=>e.toDataURL()")
    if b.browser_type.name=="chromium":
        click(p,"#pause")
        p.evaluate("scrollTo(0,0)")
        c=p.context.new_cdp_session(p)
        def drag(event,x=0,y=0):
            points=[] if event=="End" else [dict(x=x,y=y)]
            c.send("Input.dispatchTouchEvent",{"type":"touch"+event,"touchPoints":points})
        read=lambda:float(l("#water").get_attribute("data-focus"))
        before=read()
        drag("Start",270,582)
        for i in range(1,8):
            drag("Move",270-i*22,582-i*5)
        drag("End")
        end=read()
        p.wait_for_timeout(470)
        after=read()
        assert before>after+.18 and end>after+.01,(before,end,after)
        assert p.evaluate("scrollY")<3
        drag("Start",150,551)
        for i in range(1,7):
            drag("Move",150,551-26*i)
        drag("End")
        p.wait_for_timeout(320)
        assert p.evaluate("scrollY")>40
    p.close()


def keyboard_space(b):
    for w,h in [(320,568),(390,844)]:
        p=launch(b,w,h)
        l=p.locator
        l("#opening").fill("Every shift starts with a phone call. "*6)
        p.evaluate("""()=>{
          Object.defineProperty(window.visualViewport,"height",{get(){return innerHeight*.47}});
          visualViewport.dispatchEvent(new Event("resize"));
        }""")
        expect(l("body")).to_have_attribute("data-writing","")
        p.wait_for_timeout(130)
        assert p.evaluate("document.querySelector('#dispatch').getBoundingClientRect().bottom<=visualViewport.height")
        l("#dispatch").evaluate("e=>e.click()")
        l("#answer").focus()
        l("#answer").fill("We still need to check every booking. "*3)
        p.wait_for_timeout(190)
        assert p.evaluate("document.querySelector('#reply-send').getBoundingClientRect().bottom<=visualViewport.height")
        assert l("#history").evaluate("e=>e.clientHeight")>=44
        p.close()
    print(b.browser_type.name,"simulated keyboard space passed",flush=True)


def widths(b):
    for w,h in [(320,568),(360,740),(430,932),(768,1024),(820,490),(1024,768),(1280,720),(1440,960)]:
        p=launch(b,w,h)
        for v in "abc":
            p.locator(f'[data-preview="{v}"]').click()
            size_ok(p)
            p.locator("#opening").fill(("That’s a long sentence. "*30))
            assert int(p.locator("#opening").get_attribute("rows"))>=2
            size_ok(p)
            p.locator("#dispatch").click()
            inspect_chat(p)
            p.locator("#fold").click()
        p.close()
    print(b.browser_type.name,"widths passed",flush=True)


def offline_reading(b):
    p=launch(b,390,js=False)
    assert "靜態閱讀版" in p.locator("body").inner_text()
    for n in p.locator("noscript img").all():
        n.scroll_into_view_if_needed()
        p.wait_for_function("n=>n.complete&&n.naturalWidth>0",arg=n.element_handle())
    assert p.locator("noscript figcaption").count()==3
    p.close()


if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--doc",type=Path,default=BASE)
    ap.add_argument("--webkit",action="store_true")
    ap.add_argument("--chrome",action="store_true")
    ap.add_argument("--quick",action="store_true")
    ap.add_argument("--only",choices=("motion","survey","chat","widths","offline"))
    flags=ap.parse_args()
    doc=flags.doc.resolve()
    with sync_playwright() as pw:
        for wk in (False,True):
            if (wk and flags.chrome) or (not wk and flags.webkit):
                continue
            b=pw.webkit.launch() if wk else pw.chromium.launch(channel="chrome")
            if not flags.only or flags.only=="chat":
                check_chat(b,390)
                if not flags.quick:
                    check_chat(b,1280)
            if not flags.only or flags.only=="survey":
                full_path(b,390,not flags.quick)
                if not flags.quick:
                    full_path(b,1280,False)
            if not flags.only or flags.only=="offline":
                offline_reading(b)
            if not flags.quick:
                if not flags.only or flags.only=="motion":
                    animation(b)
                if not flags.only or flags.only=="widths":
                    keyboard_space(b)
                    widths(b)
            b.close()
            assert not errors,errors
    print("Chat, selection, recovery and offline checks passed for requested paths.")
