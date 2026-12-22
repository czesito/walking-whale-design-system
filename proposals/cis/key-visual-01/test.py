"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import argparse
import math
import re
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-key-visual-01.html"
errors = []
FORBID = """for(const name of ['localStorage','sessionStorage'])
  Object.defineProperty(window,name,{get(){throw Error('No storage')}});
  Object.defineProperty(navigator,"clipboard",{value:{writeText(){throw Error('denied')}}});"""


def launch(b, width, js=True, gpu=True, reduced=True):
    mobile = width < 640
    p = b.new_page(viewport=dict(width=width, height=856), device_scale_factor=2 if width==390 else 1,
                   is_mobile=mobile, has_touch=mobile, java_script_enabled=js, reduced_motion="reduce" if reduced else "no-preference")
    p.set_default_timeout(5200)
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
    assert p.locator("noscript img.ww-engraving").count()==4
    assert p.locator("noscript img.ww-engraving").evaluate_all("nodes=>nodes.every(n=>n.naturalWidth===1000)")
    assert '轉身' in p.locator("main").inner_text()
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
    l=p.locator
    n=int(l('[data-q-meter]').get_attribute("aria-valuenow"))
    assert l('[data-q-fill]').get_attribute("width")==f'{n}%'
    assert l('[data-q-percent]').inner_text()==f'{n}%'
    assert l('[data-q-meter] svg').bounding_box()['height']>=10
    return n


def advance(p,id):
    p.locator("#advance").click()
    assert p.locator("#q-"+id if id!="result" else "#result").is_visible(),id
    width(p)


def route(p):
    l=p.locator
    assert progress(p)==0 and l("#count").inner_text()=="0 / 6"
    width(p)
    assert p.evaluate("document.fonts.check('400 64px Marcellus') && document.fonts.check('13px \"IBM Plex Mono\"')")
    assert p.evaluate("""()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return ids.length===new Set(ids).size}""")
    answer(p,"play","C")
    assert progress(p)==round(100*math.log1p(24/5)/math.log(25))
    assert "省下 1 題" in l('[data-q-savings]').inner_text()
    answer(p,"play","D")
    assert "少看 2 個選項" in l('[data-q-savings]').inner_text()
    assert '恢復 1 題' in l('#notice').inner_text()
    advance(p,"print")
    for k in ("dark","mono","pearl"):
        key(p,"tone",k)
    for k in ("tall","square","wide"):
        key(p,"format",k)
        width(p)
    answer(p,"print","B")
    advance(p,"lead")
    assert l('#lead-grid [data-plate]:visible').count()==2
    assert l("#lead-A").is_hidden() and l("#lead-B").is_hidden()
    answer(p,"lead","C")
    l('#memo-panel-lead summary').click()
    l('#memo-lead').fill("angle-note")
    l('[data-retry=C]').click()
    assert l('#touch').is_visible()
    l('#return-lead').click()
    assert l('#lead-C').is_visible()
    advance(p,"crop")
    answer(p,"crop","close")
    l("#memo-panel-crop summary").click()
    l("#memo-crop").fill("ventral-note")
    advance(p,"trace")
    for k in ("page","plate","bare","keep"):
        key(p,"outcome",k)
        width(p)
        assert l('#letter-page').is_visible()==(k=="page")
    answer(p,"trace","keep")
    advance(p,"reading")
    answer(p,"reading","sea")
    answer(p,"reading","arts")
    answer(p,"reading","clear")
    assert not l('input[value=sea]').is_checked()
    assert progress(p)==100
    advance(p,"result")
    value=l("#reply").input_value()
    assert all(k in value for k in ("已答 6 題，共 6 題","C　轉身","D　潛入","B　顯影","angle-note","ventral-note","留","目前沒有"))
    assert l("#reply").get_attribute("readonly") is not None
    l("#copy").click()
    assert "全選" in l("#copied").inner_text()
    assert l("#reply").evaluate("n=>n.selectionStart===0 && n.selectionEnd===n.value.length")
    l('[data-jump=print]').click()
    answer(p,"print","D")
    assert "ventral-note" not in l("#reply").input_value()
    assert not l('input[name=crop][value=close]').is_checked()
    answer(p,"print","B")
    assert l("#reply").input_value()==value
    l('#view-result').click()
    l('[data-jump=play]').click()
    answer(p,"play","A")
    l('input[name=play][value=C]').uncheck()
    assert "angle-note" not in l('#reply').input_value()
    assert "舊備註" in l('#notice').inner_text()
    l('#view-result').click()
    l("[data-jump=lead]").click()
    assert l("#memo-lead").get_attribute("readonly") is not None
    assert l("#lead-A").is_visible() and l("#lead-C").is_hidden()
    l("#q-lead [data-use]").click()
    assert "angle-note" in l("#reply").input_value()
    l("#view-result").click()
    l("#result details summary").click()
    l("#cancel").click()
    assert l("#reply").input_value()
    l("#result details summary").click()
    l("#reset").click()
    assert progress(p)==0 and "angle-note" not in l("#reply").input_value()
    assert not l('#copy').is_enabled()


def short(b,w):
    p=launch(b,w)
    route(p)
    answer(p,"play","none")
    advance(p,"print")
    answer(p,"print","none")
    assert "省下 3 題" in p.locator('[data-q-savings]').inner_text()
    advance(p,"reading")
    answer(p,"reading","unsure")
    advance(p,"result")
    s=p.locator('#reply').input_value()
    assert "已答 3 題，共 3 題" in s and "角度" not in s and "圖與留白" not in s
    assert progress(p)==100
    p.reload()
    assert progress(p)==0
    advance(p,"print")
    advance(p,"lead")
    advance(p,"crop")
    advance(p,"trace")
    advance(p,"reading")
    advance(p,"result")
    assert progress(p)==0 and not p.locator("#copy").is_enabled()
    p.locator("#unanswered").click()
    assert p.locator('#q-play').is_visible()
    p.close()


def studio(b,w,gpu=True):
    p=launch(b,w,gpu=gpu)
    l=p.locator
    c=l("#touch")
    for k in "ABCD":
        key(p,"work",k)
        c.focus()
        p.keyboard.press("Home")
        expect(c).to_have_attribute('aria-valuenow','0')
        first=c.evaluate("c=>c.toDataURL().slice(-4096)")
        p.keyboard.press("End")
        expect(c).to_have_attribute('aria-valuenow','100')
        assert first!=c.evaluate("c=>c.toDataURL().slice(-4096)"),k
        assert l('#demo').inner_text()=="看下一格"
        l('#demo').click()
        assert c.get_attribute("aria-valuenow")=="0"
        if w<640:
            r=c.bounding_box()
            p.touchscreen.tap(r["x"]+.71*r["width"],r["y"]+.5*r["height"])
            expect(c).to_have_attribute('aria-valuenow',re.compile('^7[012]$'))
        key(p,"surface","type")
        key(p,"surface","bare")
    assert progress(p)==0 and l("#count").inner_text()=="0 / 6"
    l("#pin").click()
    assert "潛入" in l("#lab-tag").inner_text()
    for k in ("wide","tall","square"):
        key(p,"ratio",k)
        width(p)
    key(p,"proof","C")
    key(p,"crop","quiet")
    key(p,"stock","dark")
    key(p,"copy","case")
    l("#long-save summary").click()
    expect(l('#save-as')).to_have_js_property('naturalWidth',1600)
    with TemporaryDirectory() as tmp,p.expect_download() as dl:
        l("#export").click()
        d=dl.value
        assert d.suggested_filename.startswith("Walking-Whale-C-square-dark-quiet-case")
        dest=Path(tmp)/"proof.png"
        d.save_as(dest)
        assert dest.read_bytes()[:8]==b"\x89PNG\r\n\x1a\n"
    l("#memo-pair").click()
    l("#memo-pair").click()
    p.keyboard.press("Escape")
    assert l("#memo-play").input_value().count("試排")==1
    assert progress(p)==0 and l("#copy").is_enabled()
    assert "試排" in l("#reply").input_value()
    p.close()


def animated(b):
    p=launch(b,390,reduced=False)
    l=p.locator
    key(p,"work","C")
    l("#demo").click()
    assert l("#demo").inner_text()=="暫停"
    expect(l('#demo')).to_have_text('演示一次',timeout=7600)
    assert l("#touch").get_attribute("aria-valuenow")=="94"
    key(p,"surface","type")
    p.wait_for_timeout(1200)
    assert l('[data-select=surface][data-val=type]').get_attribute("aria-pressed")=="true"
    assert progress(p)==0
    l("#demo").click()
    advance(p,"print")
    l("#q-print [data-prev]").first.click()
    assert l("#demo").inner_text()=="演示一次"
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
                short(b,w)
                print("Routes passed",w,flush=True)
            studio(b,390)
            if not args.quick:
                studio(b,1280,False)
                animated(b)
            b.close()
    assert not errors,errors
    print("Offline, revisions, progress, copy, gestures and export passed.")
