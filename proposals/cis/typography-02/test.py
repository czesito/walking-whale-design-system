"""Check the standalone proof (or an extracted download) with Python Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

HERE = Path(__file__).resolve().parent
HTML = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE.parent / "ww-en-typography-02.html"
ROLES = (HERE / "checks.js").read_text(encoding="utf-8")
BLOCK = """
for (const x of ['localStorage','sessionStorage']) Object.defineProperty(window,x,{get(){throw Error(x)}});
Object.defineProperty(navigator,'clipboard',{value:{writeText(){throw Error('denied')}}});
document.execCommand=()=>false;
"""
errors = []


def open_page(browser,w,js=True):
    p=browser.new_page(viewport=dict(width=w,height=844),has_touch=w<768,is_mobile=w<768,
                       java_script_enabled=js,reduced_motion="reduce",device_scale_factor=2 if w==390 else 1)
    p.on("request",lambda req:errors.append(req.url[:100]) if req.url.startswith("http") else None)
    p.on("pageerror",lambda exc:errors.append(str(exc)))
    p.route("http**://**",lambda r:r.abort())
    if browser.browser_type.name=="chromium":
        p.context.set_offline(True)
    p.set_default_timeout(4500)
    p.add_init_script(BLOCK)
    p.goto(HTML.as_uri())
    if js:
        p.evaluate("document.fonts.ready")
        assert p.evaluate("document.fonts.size===5 && [...document.fonts].every(f=>f.status==='loaded')")
        assert p.evaluate("""async()=>{
          for(let i=0;i<60;i++){
          await new Promise(resolve=>requestAnimationFrame(resolve));
          const w=document.querySelector('.ww-prose').getBoundingClientRect().width;
          if(document.querySelector('#measures').textContent.includes(Math.round(w)+' px')&&
                 (innerWidth<900||w>630))return true;
          }
          return false;
        }""")
    return p


def check_state(p,percent,count):
    assert p.locator("[data-q-meter]").get_attribute("aria-valuenow")==str(percent)
    assert p.locator("[data-q-fill]").get_attribute("width")==str(percent)+"%"
    assert p.locator("[data-q-percent]").inner_text()==str(percent)+"%"
    assert p.locator("#count").inner_text()==count
    meter=p.locator("[data-q-meter]").bounding_box()
    assert meter["height"]>=10 and meter["y"]<130 and meter["width"]>=p.viewport_size["width"]*.5
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")


def questions(p):
    loc=p.locator
    def choose(value):
        node=loc('input[value="'+value+'"]')
        if p.viewport_size["width"]<768:
            node.tap()
        else:
            node.focus()
            p.keyboard.press("Space")
    def output():
        return loc("#response").input_value()
    check_state(p,0,"0 / 2")
    assert loc("#copy").is_disabled()
    loc("header [data-to=reply]").click()
    assert p.evaluate("document.activeElement.id")=="reply-heading"
    choose("edit")
    check_state(p,80,"1 / 2")
    choose("heads")
    choose("prose")
    check_state(p,100,"2 / 2")
    assert "標題層級與換行、正文、欄寬與段落" in output()
    choose("unsure")
    assert not loc("input[value=heads]").is_checked()
    choose("widths")
    assert not loc("input[value=unsure]").is_checked()
    loc("#areas-text").fill("only for widths <&>")
    assert "only for widths" in output()
    choose("adopt")
    check_state(p,100,"1 / 1")
    assert "省下 1 題" in loc("[data-q-savings]").inner_text()
    assert loc("#areas").is_hidden() and not loc("[data-jump=areas]").count()
    assert "only for widths" not in output() and "銜接" not in output()
    assert "已答 1 題，共 1 題" in output()
    choose("open")
    assert "已恢復" in loc("#notice").inner_text()
    assert "only for widths" in output() and "還沒決定" in output()
    choose("widths")
    assert "文字回覆" in output()
    loc("#areas-text").fill("")
    check_state(p,80,"1 / 2")
    loc("[data-jump=areas]").click()
    assert p.evaluate("document.activeElement.name")=="areas"
    assert loc("#response").evaluate("n=>n.readOnly")
    loc("#copy").click()
    assert "全選" in loc("#status").inner_text()
    assert loc("#response").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    loc("#manual").click()
    assert loc("#response").evaluate("n=>n.selectionEnd===n.value.length")
    p.evaluate("navigator.clipboard.writeText=async s=>{window.pasted=s}")
    loc("#copy").click()
    assert p.evaluate("window.pasted")==output()
    p.reload()
    check_state(p,0,"0 / 2")
    assert "only for widths" not in output()
    choose("opening")
    check_state(p,20,"1 / 2")
    choose("adopt")
    check_state(p,100,"1 / 1")


def trial(p):
    assert p.locator("#warning").is_hidden()
    assert p.locator("#specs [data-group] strong").count()==25
    p.evaluate(ROLES)
    p.locator("header [data-to=specs]").click()
    assert p.locator("#specs").evaluate("d=>d.open")
    assert p.locator(".ww-table-wrap").evaluate("n=>n.scrollWidth<=n.clientWidth+1")
    p.locator("header [data-to=main]").click()
    for mode in ["narrow","middle","wide","auto"]:
        p.locator("#size").select_option(mode)
        p.evaluate(ROLES)
    p.locator("#reverse").check()
    p.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
    p.evaluate(ROLES)
    assert p.locator(".ww-logo").evaluate("img=>img.src.startsWith('data:image/svg+xml;')&&img.naturalWidth>0")
    p.locator("#reverse").uncheck()
    check_state(p,0,"0 / 2")


with sync_playwright() as pw:
    for engine in ("chrome","webkit"):
        b=pw.chromium.launch(channel="chrome") if engine=="chrome" else pw.webkit.launch()
        for w in [320,390,768,1280]:
            page=open_page(b,w)
            trial(page)
            if w!=768:
                questions(page)
            assert not errors,errors
            print(engine,w,"layout, type, branches OK",flush=True)
            page.close()
        page=open_page(b,390,False)
        assert page.locator("#bar").is_hidden() and page.locator("#reply").is_hidden()
        assert page.locator("#first").is_visible()
        assert page.locator("#reading img").bounding_box()["width"]>=160
        assert "靜態預覽" in page.locator("noscript").inner_text()
        page.close()
        b.close()
assert not errors,errors
