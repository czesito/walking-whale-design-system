"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import argparse
import math
import re

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-key-visual-03.html"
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
        p.wait_for_timeout(75)
    return p


def static(b):
    p=launch(b,390,False)
    assert p.locator("#bar").is_hidden() and p.locator("#flow").is_hidden()
    assert p.locator("noscript img.ww-engraving").count()==15
    assert p.locator("noscript img.ww-engraving").evaluate_all("nodes=>nodes.every(n=>n.naturalWidth>=1100)")
    assert '按鈕' in p.locator("main").inner_text()
    width(p)
    p.close()


def width(p):
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),p.url
    assert p.evaluate("""()=>Array.from(document.querySelectorAll("button:enabled")).every(b=>{
      const r=b.getBoundingClientRect();
      return !r.width || (r.height>=43.95 && r.width>=43.95 && r.x>=-1 && r.right<=innerWidth+1);
    })"""),p.evaluate("""()=>Array.from(document.querySelectorAll('button:enabled')).filter(n=>n.offsetWidth&&
        (n.offsetHeight<44||n.offsetWidth<44||n.getBoundingClientRect().right>innerWidth+1)).map(n=>n.textContent)""")


def answer(p,id,k):
    p.locator(f'input[name="{id}"][value="{k}"]').check()
    assert p.locator(f'input[name="{id}"][value="{k}"]').is_checked()


def key(p,id,v):
    p.locator(f'[data-select="{id}"][data-val="{v}"]').click()


def progress(p):
    l=p.locator("#bar").locator
    n=int(l('[data-q-meter]').get_attribute("aria-valuenow"))
    assert l('[data-q-fill]').get_attribute("width")==f'{n}%'
    assert l('[data-q-percent]').inner_text()==f'{n}%'
    assert l('[data-q-meter] svg').bounding_box()['height']>=10
    return n


def advance(p,id):
    p.locator("#advance").click()
    assert p.locator("#q-"+id if id!="result" else "#result").is_visible(),id
    width(p)


def go(p,id):
    p.locator(f'[data-jump="{id}"]').click()
    expect(p.locator("#q-"+id)).to_be_visible()


def copy_check(p,word):
    l=p.locator
    reply=l("#reply")
    assert word in reply.input_value()
    assert reply.get_attribute("readonly") is not None
    for k in ("#quick-copy","#select"):
        l(k).click()
        expect(l("#copied")).to_contain_text("全選")
        assert reply.evaluate("e=>!e.selectionStart&&e.selectionEnd===e.value.length")


def complete(p):
    l=p.locator
    assert progress(p)==0 and l("#count").inner_text()=="0 / 25"
    assert p.evaluate("document.fonts.check('400 64px Marcellus')")
    assert p.evaluate("()=>{const a=[...document.querySelectorAll('[id]')].map(n=>n.id);return a.length===new Set(a).size}")
    width(p)
    for k in (1,2,3,0):
        key(p,"depth",str(k))
        expect(l("#ocean")).to_have_attribute("data-depth",str(k*100))
    l("#ocean").focus()
    l("#ocean").press("Home")
    l("#ocean").press("ArrowRight")
    expect(l("#ocean")).to_have_attribute("aria-valuenow","4")
    y=int(l("#ocean").get_attribute("data-level"))
    l("#ocean").press("Shift+ArrowUp")
    expect(l("#ocean")).to_have_attribute("data-level",str(y-8))
    l("#respond").click()
    width(p)
    assert l("#journey").is_hidden()
    assert l("#q-voice").is_visible()
    key(p,"voice","together")
    assert progress(p)==0 and not l("#q-voice :checked").count()
    expect(l("#caption-voice")).to_contain_text("first meeting")
    path=dict(voice="each",promise="intent",origin="shore",pod="inside",principle="listen",cover="split",cut="roll",
              paper="pearl",tested="touch",feel="fine",arrival="clear",first="fit",evidence="turn",inquiry="talk",
              returning="partner",collab="approval",outcome="share",reach="desk",areas="all",stock="button",
              reasons="old",action="both",entry="list",input="frame",next="read")
    ids=list(path)
    for i,(id,k) in enumerate(path.items()):
        if i:advance(p,id)
        if id=="cut":
            l("#q-cut [data-trace]").click()
            key(p,"cut","roll")
            l("#q-cut [data-open]").click()
            expect(l("#ocean")).to_have_attribute("data-depth","46")
            expect(l("#ocean")).to_have_attribute("data-slice","48")
            assert l("#follow-line").is_visible()
            assert l("#follow-line").get_attribute("aria-pressed")=="true"
            l("#follow-line").click()
            key(p,"depth","2")
            l("#ocean").press("Escape")
            assert l("#journey").is_hidden()
            l("#q-cut [data-plate] summary").click()
            l("#q-cut [data-attach]").click()
            assert "L2" in l("#memo-cut").input_value()
        if id=="paper":
            key(p,"paper","pearl")
            key(p,"step-paper","3")
            expect(l("#caption-paper")).to_contain_text("夥伴")
        if id=="tested":answer(p,id,"mouse")
        if id=="returning":answer(p,id,"member")
        if id=="stock":
            assert l("#q-stock [data-group]").count()==8
            assert l("#q-stock img").count()==41
            assert l("#q-stock img").evaluate_all("""async ns=>{
             for(const im of ns)im.loading='eager';
             await Promise.all(ns.map(im=>im.decode()));return ns.every(n=>n.naturalWidth>100)}""")
            l("[data-group=act] summary").click()
        if id in ("action","entry","input"):
            key(p,"mode-"+id,"2")
            expect(l(f'[data-select="mode-{id}"][data-val="2"]')).to_have_attribute("aria-pressed","true")
            assert l("#q-"+id+" canvas").evaluate_all("ns=>ns.every(n=>n.width>900)&&ns[0].toDataURL()!==ns[1].toDataURL()")
            if id=="input":key(p,"mode-input","1")
        answer(p,id,k)
        if id=="stock":
            l("[data-annotation=button] [data-adopt]").click()
            assert l("[data-annotation=button] [data-adopt]").is_disabled()
            assert "先試" in l("#annotation-button").input_value()
            answer(p,id,"form")
            l("#annotation-form").fill("FIELD NOTE")
            width(p)
        n=progress(p)
        assert n==min(99,math.floor(100*math.log1p(24*(i+1)/25)/math.log1p(24)+.5)) if i<24 else n==100,(i,id,n)
    advance(p,"result")
    assert "25 題，共 25 題" in l("#real-count").inner_text()
    assert l("#jumps button").count()==25
    assert "先試" in l("#reply").input_value()
    assert "依您指定的情境" in l("#result [data-direction]").inner_text()
    assert "依您指定的情境" not in l("#reply").input_value()
    key(p,"assembled",".46")
    assert l('[data-select="assembled"][data-val=".46"]').get_attribute("aria-pressed")=="true"
    l("#reopen").click()
    expect(l("#ocean")).to_have_attribute("data-depth","46")
    l("#respond").click()
    copy_check(p,"FIELD NOTE")
    go(p,"areas")
    answer(p,"areas","read")
    expect(l("#bar [data-q-savings]")).to_contain_text("35 個選項")
    advance(p,"stock")
    assert l("[data-group]:visible").count()==1
    assert l("#q-stock input:enabled").count()==8
    l("#view-result").click()
    assert "FIELD NOTE" not in l("#reply").input_value()
    go(p,"areas")
    answer(p,"areas","all")
    expect(l("#notice")).to_contain_text("恢復")
    advance(p,"stock")
    l("[data-group=act] summary").click()
    assert l("#annotation-form").get_attribute("readonly") is not None
    assert "FIELD NOTE" not in l("#reply").input_value()
    l("[data-annotation=form] [data-accept]").click()
    l("[data-annotation=button] [data-discard]").click()
    l("#view-result").click()
    assert "FIELD NOTE" in l("#reply").input_value() and "先試　主要承諾" not in l("#reply").input_value()
    go(p,"voice")
    l("#q-voice [data-clear]").click()
    assert progress(p)<100
    l("#view-result").click()
    l("#unanswered").click()
    assert l("#q-voice").is_visible()
    l("#view-result").click()
    l("#result details:has(#reset) summary").click()
    l("#cancel").click()
    assert progress(p)>0
    l("#result details:has(#reset) summary").click()
    l("#reset").click()
    assert progress(p)==0 and l("#journey").is_visible()
    assert l("#annotation-form").input_value()==""
    assert "FIELD NOTE" not in l("#reply").input_value()


def shortest(p):
    l=p.locator
    l("#respond").click()
    l("#view-result").click()
    assert l("#copy").is_disabled()
    go(p,"promise")
    l("#memo-panel-promise summary").click()
    l("#memo-promise").fill("ONLY A NOTE")
    l("#view-result").click()
    copy_check(p,"ONLY A NOTE")
    assert progress(p)==0
    l("#unanswered").click()
    short=dict(voice="know",promise="intent",origin="private",principle="listen",cover="note",cut="near",paper="deep",
               tested="watch",arrival="clear",first="later",evidence="use",returning="later",reach="public",areas="delegate",
               reasons="generic",action="solid",entry="list",input="frame",next="designer")
    for i,(id,k) in enumerate(short.items()):
        if i:advance(p,id)
        answer(p,id,k)
        if id=="next":
            assert not l('#q-next [value=project]').is_visible() and not l('#q-next [value=tool]').is_visible()
    assert progress(p)==100
    assert l("#count").inner_text()=="19 / 19"
    expect(l("#bar [data-q-savings]")).to_contain_text("省下 6 題")
    advance(p,"result")
    assert l("#jumps button").count()==19 and "互動修整" not in l("#reply").input_value()
    go(p,"tested")
    answer(p,"tested","touch")
    assert progress(p)<100
    advance(p,"feel")
    assert not l("[name=feel][value=delay]").is_visible()
    answer(p,"feel","grip")
    l("#memo-panel-feel summary").click()
    l("#memo-feel").fill("PRIVATE TOUCH")
    l("#q-feel [data-prev]").first.click()
    answer(p,"tested","watch")
    assert "PRIVATE TOUCH" not in l("#reply").input_value()
    answer(p,"tested","touch")
    assert "PRIVATE TOUCH" not in l("#reply").input_value()
    advance(p,"feel")
    assert l("#memo-feel").get_attribute("readonly") is not None
    l("#q-feel [data-use]").click()
    assert "PRIVATE TOUCH" in l("#reply").input_value()
    p.reload()
    p.wait_for_timeout(120)
    assert progress(p)==0 and not l("input:checked").count()
    assert "PRIVATE TOUCH" not in l("#reply").input_value()


def movement(b,gpu=True):
    p=launch(b,1240,gpu=gpu,reduced=False)
    l=p.locator
    camera=l("#ocean")
    box=camera.bounding_box()
    p.mouse.move(box["width"]*.19,box["height"]*.76+box["y"])
    p.wait_for_timeout(1100)
    assert abs(int(camera.get_attribute("aria-valuenow"))-19)<4
    assert abs(int(camera.get_attribute("data-level"))-76)<4
    p.mouse.wheel(0,288)
    p.wait_for_timeout(550)
    assert 16<int(camera.get_attribute("data-depth"))<96
    l("#frame [data-pause]").click()
    key(p,"depth","1")
    expect(camera).to_have_attribute("data-depth","100")
    if not gpu:expect(camera).to_have_attribute("data-optics","canvas")
    p.wait_for_timeout(330)
    still=lambda:camera.evaluate("c=>c.toDataURL('image/jpeg',.58)")
    a=still()
    p.wait_for_timeout(320)
    assert a==still()
    l("#frame [data-pause]").click()
    p.wait_for_timeout(660)
    assert a!=still()
    p.mouse.wheel(0,-340)
    p.wait_for_timeout(400)
    assert int(camera.get_attribute("data-depth"))<96
    assert progress(p)==0
    p.close()


def gestures(b):
 p=launch(b,390,reduced=False)
 c=p.context.new_cdp_session(p)
 def touch(name,x,y):
  c.send('Input.dispatchTouchEvent',{'type':'touch'+name,'touchPoints':[] if name=='End' else [dict(x=x,y=y)]})
 def swipe(x,y,dx,dy):
  touch("Start",x,y)
  for i in range(1,11):
   touch("Move",x+dx*i/10,y+dy*i/10)
   p.wait_for_timeout(24)
  p.wait_for_timeout(180)
  touch("End",0,0)
  p.wait_for_timeout(610)
  vals=p.locator('#ocean').evaluate("e=>[scrollY,+e.dataset.depth,+e.getAttribute('aria-valuenow'),e.getBoundingClientRect().top,+e.dataset.level]")
  return vals
 x,y=p.locator("#ocean").evaluate("c=>[...c.dataset.handle.split(',').map(Number)]")
 cy=p.locator("#ocean").bounding_box()["y"]
 a=swipe(x,y+cy,5,122)
 assert a[0]<3 and a[4]>66,a
 horizontal=swipe(249,640,-113,-26)
 assert horizontal[0]<3 and abs(horizontal[2]-35)<3,horizontal
 dive=swipe(55,691,6,-438)
 assert dive[1]>55 and dive[2]==horizontal[2] and dive[4]==horizontal[4],dive
 assert abs(dive[3]-horizontal[3])<=2,dive
 back=swipe(85,230,0,421)
 assert back[1]<dive[1] and back[2]==horizontal[2],back
 p.locator('#frame [data-pause]').tap()
 p.locator('[data-select=depth][data-val="0"]').tap()
 p.wait_for_timeout(180)
 assert p.evaluate("scrollY")==0
 p.locator('#respond').tap()
 p.locator('[name=voice][value=know]').tap()
 assert p.locator('#count').inner_text()=='1 / 25'
 p.locator('#advance').tap()
 p.locator('#q-promise [data-open]').tap()
 assert p.locator('#journey').is_visible()
 assert p.locator('#frame [data-q-meter]').get_attribute("aria-valuenow")!='0'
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
                complete(p)
                if w==390:shortest(p)
                p.close()
                print("Offline route",w,flush=True)
            if not args.quick:
                for gpu in (True,False):movement(b,gpu)
                if b.browser_type.name=="chromium":gestures(b)
            b.close()
    assert not errors,errors
    print("Offline navigation, gestures, motion, 41 specimens, notes and reply passed.")
