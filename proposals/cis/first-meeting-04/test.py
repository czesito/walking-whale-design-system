"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import argparse
import math
import re

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-first-meeting-04.html"
errors = []
FORBID = """for(const name of ['localStorage','sessionStorage'])
  Object.defineProperty(window,name,{get(){throw Error('No storage')}});
  Object.defineProperty(navigator,"clipboard",{value:{writeText(){throw Error('denied')}}});"""


def launch(b, width, js=True, gpu=True, reduced=True):
    mobile = width < 640
    p = b.new_page(viewport=dict(width=width, height=856), device_scale_factor=2 if width==390 else 1,
                   is_mobile=mobile, has_touch=mobile, java_script_enabled=js, reduced_motion="reduce" if reduced else "no-preference")
    p.set_default_timeout(8500)
    p.add_init_script(FORBID)
    if not gpu:
        p.add_init_script("""const context=HTMLCanvasElement.prototype.getContext;
         HTMLCanvasElement.prototype.getContext=function(k,...args){
          return k==='webgl2'?null:context.call(this,k,...args)
         };""")
    if b.browser_type.name == "chromium":
        p.context.set_offline(True)
    p.route("http**://**", lambda r: r.abort())
    p.on("pageerror",lambda error:errors.append(str(error)))
    p.on("request",lambda request:errors.append(request.url[:90]) if request.url.startswith("http") else None)
    p.goto(doc.as_uri())
    if js:
        p.evaluate("document.fonts.ready.then(()=>true)")
        p.wait_for_function('document.body.dataset.ready==="true"')
    return p


def check_width(p):
    err=p.evaluate("""()=>[...document.querySelectorAll("button:enabled")].filter(b=>{
      const r=b.getBoundingClientRect();
      return r.width>0&&(r.x<-.8||r.right>innerWidth+1||r.height<43.8||r.width<43.8)
    }).map(b=>[b.id,b.textContent.slice(0,20),b.offsetWidth,b.offsetHeight])""")
    assert not err,err[:5]
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")


def progress(p):
    l=p.locator
    n=int(l("[data-q-meter]").get_attribute("aria-valuenow"))
    assert l("[data-q-fill]").get_attribute("width")==str(n)+"%"
    assert l("[data-q-percent]").inner_text()==str(n)+"%"
    r=l("[data-q-meter]").bounding_box()
    assert r["height"]>=10 and r["width"]>p.viewport_size['width']*.84 and r["y"]<122
    return n


def choose(p,id,k):
    x=p.locator(f'input[name="{id}"][value="{k}"]')
    x.check()
    assert x.is_checked()


def trial(p,id,val):
    b=p.locator(f'[data-change="{id}"][data-value="{val}"]:visible').first
    b.click()
    assert b.get_attribute("aria-pressed")=="true"


def visit(p,id):
    p.locator("#contents").click()
    p.locator(f'#directory [data-location="{id}"]').click()
    expect(p.locator("#tour")).to_be_visible()


def jump(p,id):
    p.locator(f'#jumps [data-jump="{id}"]').click()
    expect(p.locator("#q-"+id)).to_be_visible()


def copy(p,fragment):
    l=p.locator
    out=l("#reply")
    assert out.get_attribute("readonly") is not None
    assert fragment in out.input_value()
    for k in ("#quick-copy","#select"):
        l(k).click()
        expect(l("#copied")).to_contain_text("全選")
        assert out.evaluate("e=>!e.selectionStart&&e.selectionEnd===e.value.length")


def advance(p,id):
    p.locator("#advance").click()
    expect(p.locator("#q-"+id if id!="result" else "#result")).to_be_visible()
    check_width(p)


def answer_all(p,short=False):
    l=p.locator
    assert l("#tour").is_visible() and progress(p)==0
    check_width(p)
    assert p.evaluate("document.fonts.check('400 42px Marcellus')")
    assert p.evaluate("()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}")
    l("#respond").click()
    trial(p,"service","objects")
    assert progress(p)==0 and not l("#q-service input:checked").count()
    path=dict(service="slice",scope="same",process="book",close="fit",evidence="both",caseArt="both",team="letter",
              choose="set",tested="grip",touch="grip",feel="fine",entry="invite",assist="one",limit="offer",handoff="human",
              action="mix",input="frame",identity="fine",day="article",article="fine",desk="state",stock="form")
    if short:
        path.update(service="question",scope="map",team="none",tested="watch",assist="person",day="later",stock="none")
        for k in ("choose","touch","feel","limit","article","desk"):del path[k]
    for i,(id,k) in enumerate(path.items()):
        if i:advance(p,id)
        if id=="day" and not short:choose(p,id,"desk")
        if id=="tested" and not short:choose(p,id,"tap")
        if id=="touch":
            l("#q-touch [data-test][data-value=tap]").click()
            assert l("#tour").is_visible()
            expect(l("#leader [data-word]")).to_have_text("TAP" if p.viewport_size["width"]<640 else "MOVE")
            l("#respond").click()
            assert l("#q-touch").is_visible()
        if id=="identity":
            expect(l("#fit-note")).to_contain_text("26 px")
            trial(p,"logoSize","220")
            l("#fit-test").click()
            expect(l("#fit-note")).to_contain_text("放得下")
            trial(p,"identity","night")
            assert l("#identity .ww-logo-slot:visible").first.evaluate("e=>e.offsetWidth===268&&e.offsetHeight===122")
        if id=="stock" and not short:
            assert l("#q-stock [data-annotation]").count()==38
            l("[data-batch=conversation] summary").click()
        if id=="scope" and short:
            assert not l('[name=scope][value=same]').is_visible()
        choose(p,id,k)
        if id=="stock" and not short:
            l("#annotation-form").fill("FIELD NOTE")
            choose(p,id,"button")
            l("#annotation-button").fill("BUTTON NOTE")
        expected=min(99,math.floor(100*math.log1p(24*(i+1)/len(path))/math.log1p(24)+.5))
        if i==len(path)-1:expected=100
        if not short:assert progress(p)==expected,(id,progress(p),expected)
        if i==7:assert progress(p)>i*100/len(path)
    assert progress(p)==100 and l("#count").inner_text()==f"{len(path)} / {len(path)}"
    if short:expect(l("[data-q-savings]")).to_contain_text("省下 6 題")
    advance(p,"result")
    assert l("#jumps button").count()==len(path)
    copy(p,"暫無其他修正" if short else "FIELD NOTE")
    assert "@" not in l("#reply").input_value()
    if short:
        assert "誰挑這個物種" not in l("#reply").input_value()
        jump(p,"team")
        choose(p,"team","plate")
        assert progress(p)<100
        expect(l("#notice")).to_contain_text("恢復")
        l("#results").click()
        l("#unanswered").click()
        assert l("#q-choose").is_visible()
        return
    l("#assemble").click()
    assert l("#tour").is_visible()
    l("#respond").click()
    assert l("#result").is_visible()
    jump(p,"service")
    choose(p,"service","question")
    advance(p,"scope")
    assert not l("[name=scope][value=same]").is_visible()
    l("#results").click()
    assert "整座換成" not in l("#reply").input_value()
    jump(p,"stock")
    choose(p,"stock","none")
    assert "BUTTON NOTE" not in l("#reply").input_value()
    choose(p,"stock","button")
    assert l("#annotation-button").get_attribute("readonly") is not None
    assert "BUTTON NOTE" not in l("#reply").input_value()
    l("[data-annotation=button] [data-accept]").click()
    l("#results").click()
    assert "BUTTON NOTE" in l("#reply").input_value() and "FIELD NOTE" not in l("#reply").input_value()
    jump(p,"touch")
    l("#memo-panel-touch summary").click()
    l("#memo-touch").fill("DRAG ONLY")
    l("#q-touch [data-prev]").first.click()
    choose(p,"tested","watch")
    assert "DRAG ONLY" not in l("#reply").input_value()
    choose(p,"tested","grip")
    advance(p,"touch")
    assert l("#memo-touch").get_attribute("readonly") is not None and "DRAG ONLY" not in l("#reply").input_value()
    l("#q-touch [data-use]").click()
    assert "DRAG ONLY" in l("#reply").input_value()
    l("#results").click()
    l("#result details:has(#reset) summary").click()
    l("#cancel").click()
    assert progress(p)>0
    l("#result details:has(#reset) summary").click()
    l("#reset").click()
    assert progress(p)==0 and not l("#annotation-button").input_value()
    l("#results").click()
    assert l("#copy").is_disabled()
    l("#unanswered").click()
    l("#memo-panel-service summary").click()
    l("#memo-service").fill("NOTE ONLY")
    l("#results").click()
    copy(p,"NOTE ONLY")
    p.reload()
    p.wait_for_function('document.body.dataset.ready==="true"')
    assert progress(p)==0 and not l("input:checked").count()
    assert "NOTE ONLY" not in l("#reply").input_value()


def examples(p):
    l=p.locator
    def show(s):
        expect(l(s)).to_be_visible()
        check_width(p)
    show("#cover")
    l("#cover [data-talk]").click()
    show("#prompt-0")
    l("#unsure").click()
    show("#prompt-1")
    l("#leave-open").click()
    show("#prompt-2")
    l('[data-next-step="3"]').click()
    show("#contact-status")
    l("#fake").click()
    assert "@" in l("#contact-value").input_value()
    l('[data-next-step="3"]').click()
    show("#prompt-3")
    assert "sam@example.com" in l("#summary-contact").inner_text()
    l('#assistant [data-close]').first.click()
    l("#dive").click()
    show("#approach")
    show("#dock")
    expect(l("#ocean")).to_have_attribute("data-depth","100")
    expect(l("#ocean")).to_have_attribute("data-section","78")
    l("#dock [data-talk]").click()
    show("#prompt-3")
    l("#discard").click()
    l("#clear-draft").click()
    assert l("#contact-value").input_value()==""
    l("#approach button").click()
    show("#service")
    trial(p,"layer","1")
    expect(l("#pool-print")).to_have_attribute("data-active","2")
    trial(p,"layer","2")
    trial(p,"service","objects")
    trial(p,"layer","0")
    trial(p,"service","question")
    trial(p,"layer","2")
    l("#service [data-case]:visible").first.click()
    show("#evidence")
    show('#evidence [data-panel=file][data-value="2"]')
    trial(p,"evidence","index")
    assert l('[data-case-row="2"]').get_attribute("open") is not None
    l('[data-case-row="0"] summary').click()
    assert l("[data-case-row][open]").count()>=2
    visit(p,"process")
    trial(p,"moment","2")
    trial(p,"process","pair")
    trial(p,"moment","1")
    check_width(p)
    visit(p,"team")
    trial(p,"team","letter")
    l("#initial").fill("w")
    expect(l("#team .ww-print__initial").first).to_have_text("W")
    visit(p,"conversation")
    trial(p,"entry","write")
    l('#conversation [data-seek]').click()
    show("#opening")
    l("#opening").fill("PRIVATE EXAMPLE")
    l("#opening").press("Enter")
    show("#prompt-1")
    assert "PRIVATE EXAMPLE" in l("#echo").inner_text()
    l("#detail").fill("SECOND LINE")
    l("[data-cycle=action]").click()
    l("[data-cycle=input]").click()
    assert l("#detail").input_value()=="SECOND LINE"
    expect(l("#assistant")).to_have_attribute("data-input","line")
    l('[data-next-step="2"]').click()
    l("[data-contact=phone]").click()
    l("#contact-value").fill("abcd")
    l("[data-next-step='3']").click()
    show("#contact-status")
    l("#fake").click()
    l("#contact-value").press("Enter")
    show("#prompt-3")
    assert "SECOND LINE" in l("#summary-detail").inner_text()
    l('#assistant [data-close]').first.click()
    assert progress(p)==0
    l("#respond").click()
    l("#memo-panel-service summary").click()
    l("#memo-service").fill("PUBLISH THIS")
    l("#results").click()
    reply=l("#reply").input_value()
    assert "PUBLISH THIS" in reply and not any(s in reply for s in ["PRIVATE EXAMPLE","SECOND LINE","555","@"])
    visit(p,"article")
    l("#bench [data-open-index]").click()
    show("#notes-menu")
    l('#notes-menu [data-page-note="1"]').click()
    expect(l("#notes-number")).to_have_text("02 / 03")
    l('#note-pages [data-page-note="2"]').click()
    l("#copy-rule").click()
    expect(l("#code-status")).to_contain_text("selected")
    trial(p,"day","desk")
    trial(p,"filter","Held")
    assert l("[data-record]:visible").count()==2
    l("[data-peek]:visible").first.click()
    assert l("[data-line-note]:visible").count()==1
    trial(p,"filter","Waiting")
    show("#no-records")
    l("#all-bookings").click()
    assert l("[data-record]:visible").count()==5
    l("[data-run=fail]").click()
    show("#desk-busy")
    show("#desk-failed")
    l("#retry").click()
    expect(l("#desk-feedback")).to_contain_text("up to date")
    assert l("[data-record]:visible").count()==5
    visit(p,"water")
    expect(l("#leader")).to_have_attribute("aria-valuemax","100")
    start_y=int(l("#leader").get_attribute("data-vertical"))
    l("#leader").press("Home")
    l("#leader").press("ArrowRight")
    expect(l("#leader")).to_have_attribute("aria-valuenow","5")
    l("#leader").press("Shift+ArrowUp")
    expect(l("#leader")).to_have_attribute("data-vertical",str(max(0,start_y-8)))
    p.close()


def touch(b):
    p=launch(b,390,reduced=False)
    c=p.context.new_cdp_session(p)
    def status():
        return p.locator("#leader").evaluate("""e=>[scrollY,+e.getAttribute('aria-valuenow'),+e.dataset.vertical,
          ...e.dataset.handle.split(',').map(Number),e.getBoundingClientRect().top]""")
    def drag(event,x,y):
        c.send("Input.dispatchTouchEvent",dict(type="touch"+event,touchPoints=[] if event=="End" else [dict(x=x,y=y)]))
    def move(x,y,dx,dy):
        drag("Start",x,y)
        for i in range(1,12):
            drag("Move",x+dx*i/11,y+dy*i/11)
            p.wait_for_timeout(24)
        p.wait_for_timeout(140)
        drag("End",0,0)
        p.wait_for_timeout(650)
        return status()
    p.wait_for_timeout(260)
    a=status()
    btm=move(a[3],a[4]+a[5],-20,116)
    assert btm[0]<3 and btm[2]>a[2]+22,btm
    turn=move(btm[3]-62,btm[4]+btm[5]-32,-90,-77)
    assert turn[0]<3 and turn[1]<btm[1]-16 and turn[2]<btm[2]-15,turn
    dive=move(79,666,46,-442)
    assert dive[0]>345 and abs(dive[1]-turn[1])<2 and abs(dive[2]-turn[2])<2,dive
    visit(p,"water")
    p.locator("#contents").tap()
    p.locator('#directory [data-visit="tested"]').tap()
    p.locator('#q-tested [data-test="touch"][data-value="tap"]').tap()
    p.touchscreen.tap(110,495)
    p.wait_for_timeout(670)
    tap=status()
    assert abs(tap[1]-28)<3,tap
    down=move(tap[3],tap[4]+tap[5],4,-247)
    assert down[0]>170 and abs(down[1]-tap[1])<2,down
    p.close()


def desktop(b,gpu):
    p=launch(b,1280,gpu=gpu,reduced=False)
    l=p.locator
    expect(l("#leader [data-word]")).to_have_text("MOVE")
    r=l("#ocean").bounding_box()
    p.mouse.move(r["width"]*.23,r["height"]*.69+r["y"])
    p.wait_for_timeout(980)
    assert abs(int(l("#leader").get_attribute("aria-valuenow"))-23)<3
    assert abs(int(l("#leader").get_attribute("data-vertical"))-69)<3
    p.mouse.wheel(0,295)
    p.wait_for_timeout(520)
    assert 15<int(l("#ocean").get_attribute("data-depth"))<90
    l("#bar [data-pause]").click()
    p.evaluate("window.scrollTo(0,590)")
    p.wait_for_timeout(470)
    if not gpu:expect(l("#ocean")).to_have_attribute("data-shading","ink")
    frame=lambda:l("#ocean").evaluate("c=>c.toDataURL('image/jpeg',.62)")
    a=frame()
    p.wait_for_timeout(300)
    assert frame()==a
    l("#bar [data-pause]").click()
    p.wait_for_timeout(640)
    assert frame()!=a
    p.close()


def ongoing(b):
    p=launch(b,468,reduced=False)
    visit(p,"identity")
    p.locator("#identity .ww-fw__roles canvas").scroll_into_view_if_needed()
    p.wait_for_timeout(1180)
    assert p.evaluate("innerWidth===468&&document.documentElement.scrollWidth===468")
    assert p.locator("#identity .ww-fw__roles canvas").evaluate("c=>c.width<250 && c.clientWidth<=76")
    p.locator("#dock [data-talk]").click()
    rect=p.locator("#assistant").bounding_box()
    assert rect["x"]>=0 and rect["y"]>=0 and rect["x"]+rect["width"]<=468
    p.close()


def static(b):
    p=launch(b,390,js=False)
    assert p.locator("#bar").is_hidden() and p.locator("#flow").is_hidden()
    assert p.locator("noscript img.ww-engraving").count()==14
    assert p.locator("noscript img.ww-engraving").evaluate_all("ns=>ns.every(n=>n.naturalWidth>=650)")
    assert "初談" in p.locator("main").inner_text()
    check_width(p)
    p.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--file",type=Path,default=DEFAULT)
    parser.add_argument("--quick",action="store_true")
    args=parser.parse_args()
    doc=args.file.resolve()
    with sync_playwright() as ps:
        for b in (ps.chromium.launch(channel="chrome"),ps.webkit.launch()):
            print(b.browser_type.name,flush=True)
            static(b)
            for w in ([390] if args.quick else [320,390,768,1280]):
                p=launch(b,w)
                answer_all(p)
                if w==390:answer_all(p,True)
                p.close()
                if w in (390,1280):examples(launch(b,w))
                print("Offline study",w,flush=True)
            if not args.quick:
                for gpu in (True,False):desktop(b,gpu)
                ongoing(b)
                if b.browser_type.name=="chromium":touch(b)
            b.close()
    assert not errors,errors
    print("Illustrations, native scroll, trial notes, filters, meter and offline copy verified.")
