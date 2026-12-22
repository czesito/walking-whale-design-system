"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import argparse
import math
import re
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-key-visual-02.html"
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
    assert p.locator("noscript img.ww-engraving").count()==5
    assert p.locator("noscript img.ww-engraving").evaluate_all("nodes=>nodes.every(n=>n.naturalWidth===1100)")
    assert '客服' in p.locator("main").inner_text()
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


def complete(p):
    l=p.locator
    assert progress(p)==0 and l("#count").inner_text()=="0 / 6"
    assert p.evaluate("document.fonts.check('400 64px Marcellus')")
    assert p.evaluate("()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return ids.length===new Set(ids).size}")
    width(p)
    key(p,"track","A")
    key(p,"depth","1")
    expect(l("#ocean")).to_have_attribute("data-depth","100")
    key(p,"track","AD")
    assert progress(p)==0
    expect(l("#ocean")).to_have_attribute("aria-valuetext",re.compile("英文主張"))
    if p.viewport_size["width"]<640:
        r=l("#ocean").bounding_box()
        p.touchscreen.tap(r["x"]+r["width"]*.3,r["y"]+r["height"]*.48)
    else:
        l("#ocean").click(position={"x":p.viewport_size["width"]*.3,"y":110})
    expect(l("#ocean")).to_have_attribute("aria-valuenow","30")
    l("#ocean").press("ArrowRight")
    expect(l("#ocean")).to_have_attribute("aria-valuenow","34")
    key(p,"depth",".46")
    expect(l("#ocean")).to_have_attribute("data-depth","46")
    expect(l("#ocean")).to_have_attribute("aria-valuenow","34")
    key(p,"depth","0")
    expect(l("#ocean")).to_have_attribute("data-depth","0")
    key(p,"depth","1")
    l("#respond").click()
    assert l("#journey").is_hidden()
    assert progress(p)==0
    l("#prints summary").click()
    expect(l("#quiet")).to_have_js_property("width",1458)
    l("#prints summary").click()
    key(p,"route","A")
    key(p,"route","AD")
    assert progress(p)==0
    answer(p,"route","AD")
    assert progress(p)==round(100*math.log1p(24/6)/math.log(25))
    advance(p,"under")
    for k in ("shoal","vault","veil"):
        key(p,"under",k)
        assert not l('input[name=under]:checked').count()
    answer(p,"under","veil")
    l("#memo-panel-under summary").click()
    l("#memo-under").fill("Light at the surface.")
    key(p,"step-under",".46")
    l("#q-under [data-open]").click()
    expect(l("#ocean")).to_have_attribute("data-depth","46")
    assert l('#frame [data-q-percent]').inner_text()==l('#bar [data-q-percent]').inner_text()
    p.keyboard.press("Escape")
    assert l("#journey").is_hidden()
    advance(p,"hint")
    for k in ("type","pull","hand"):
        key(p,"hint",k)
    answer(p,"hint","hand")
    advance(p,"life")
    for k in ("drift","surge","tide"):
        key(p,"life",k)
    answer(p,"life","tide")
    advance(p,"friction")
    answer(p,"friction","glare")
    answer(p,"friction","dive")
    l("#memo-panel-friction summary").click()
    l("#memo-friction").fill("glare-note")
    advance(p,"presence")
    assert l("#reopen").is_hidden()
    for i in [0,1,2]:
        key(p,"presence",str(i))
        assert l("#small-label").inner_text()==["Waiting for a message","Message received","Preparing a reply"][i]
    key(p,"colour","ink")
    answer(p,"presence","later")
    assert progress(p)==100
    advance(p,"result")
    s=l("#reply").input_value()
    assert all(k in s for k in ("已答 6 題，共 6 題","A＋D","D1","H1","M1","glare-note","Light at the surface.","先保留 C"))
    l("#copy").click()
    assert "全選" in l("#copied").inner_text()
    assert l("#reply").get_attribute("readonly") is not None
    assert l("#reply").evaluate("n=>n.selectionStart===0 && n.selectionEnd===n.value.length")
    go(p,"route")
    answer(p,"route","A")
    assert l("#count").inner_text()=="4 / 5"
    assert "省下 1 題" in l("#bar [data-q-savings]").inner_text()
    assert "少看 2 個選項" in l("#bar [data-q-savings]").inner_text()
    assert progress(p)<100
    assert "glare-note" not in l("#reply").input_value()
    assert "Light at the surface." not in l("#reply").input_value()
    answer(p,"route","AD")
    assert "恢復 1 題" in l("#notice").inner_text()
    assert "glare-note" not in l("#reply").input_value()
    assert "Light at the surface." in l("#reply").input_value()
    l("#view-result").click()
    go(p,"friction")
    assert l("#memo-friction").get_attribute("readonly") is not None
    l("#q-friction [data-use]").click()
    assert "glare-note" in l("#reply").input_value()
    l("#view-result").click()
    l("#result details summary").click()
    l("#cancel").click()
    assert "glare-note" in l("#reply").input_value()
    l("#result details summary").click()
    l("#reset").click()
    assert l("#journey").is_visible()
    assert progress(p)==0 and not l("#copy").is_enabled()


def direct(p):
    l=p.locator
    l('#respond').click()
    for q,k,nxt in [('route','A','hint'),('hint','type','life'),('life','drift','friction'),
                    ('friction','clear','presence'),('presence','unsure','result')]:
        answer(p,q,k)
        advance(p,nxt)
    assert progress(p)==100
    text=l("#reply").input_value()
    assert "已答 5 題，共 5 題" in text and "水下的光" not in text and "glare-note" not in text
    p.reload()
    assert progress(p)==0 and "glare-note" not in l("#reply").input_value()
    l("#respond").click()
    for q in ["under","hint","life","friction","presence","result"]:
        advance(p,q)
    assert progress(p)==0 and not l("#copy").is_enabled()
    l("#unanswered").click()
    assert l("#q-route").is_visible()
    l("#q-route [data-plate] summary").click()
    img=l("#q-route [data-still]")
    expect(img).to_be_visible()
    assert img.evaluate("n=>n.naturalWidth>900")
    with TemporaryDirectory() as tmp,p.expect_download() as download:
        l('#q-route [data-save]').click()
        dest=Path(tmp)/"view.png"
        download.value.save_as(dest)
        assert dest.read_bytes()[:8]==b"\x89PNG\r\n\x1a\n"
    l('#q-route [data-attach]').click()
    l('#q-route [data-attach]').click()
    assert progress(p)==0 and l("#copy").is_enabled()
    assert l("#reply").input_value().count("試看")==1


def still(p):
    return p.locator("#ocean").evaluate("n=>n.toDataURL('image/jpeg',.65).slice(-3200)")


def movement(b,gl=True):
    p=launch(b,1180,gpu=gl,reduced=False)
    l=p.locator
    p.wait_for_timeout(320)
    a=still(p)
    p.wait_for_timeout(850)
    assert still(p)!=a
    l("#frame [data-pause]").click()
    p.wait_for_timeout(300)
    a=still(p)
    p.wait_for_timeout(430)
    assert still(p)==a
    p.mouse.move(125,310)
    p.mouse.wheel(0,580)
    p.wait_for_timeout(560)
    assert 8<int(l('#ocean').get_attribute('data-depth'))<85
    key(p,"depth","1")
    expect(l("#ocean")).to_have_attribute("data-depth","100")
    if not gl:
        expect(l("#ocean")).to_have_attribute("data-optics","canvas")
    l("#frame [data-pause]").click()
    p.wait_for_timeout(300)
    a=still(p)
    p.wait_for_timeout(720)
    assert still(p)!=a
    p.mouse.wheel(0,-640)
    p.wait_for_timeout(620)
    assert int(l('#ocean').get_attribute("data-depth"))<95
    assert progress(p)==0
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
                if w==390:direct(p)
                p.close()
                print("Offline route",w,flush=True)
            if not args.quick:
                movement(b)
                movement(b,False)
            b.close()
    assert not errors,errors
    print("Offline questionnaire, input, resampling, branches, copy and playback passed.")
