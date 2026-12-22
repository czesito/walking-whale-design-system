"""Run against the working file or an extracted offline delivery (Python Playwright)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
FILE = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE.parent / "ww-en-typography-01.html"
CHECKS = (HERE / "review-tests.js").read_text(encoding="utf-8")
BLOCK = """for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw Error()}});
Object.defineProperty(navigator,'clipboard',{value:{writeText(){throw Error()}}}); document.execCommand=()=>false;"""
errors = []


def make(browser, width, before="", js=True, dpr=1):
    p=browser.new_page(viewport={"width":width,"height":844}, reduced_motion="reduce",
                       is_mobile=width<768, has_touch=width<768, java_script_enabled=js,
                       device_scale_factor=dpr)
    # WebKit blocks even file:// navigation in offline emulation. Fail any HTTP
    # request in both engines and additionally emulate offline mode in Chrome.
    if browser.browser_type.name=="chromium":
        p.context.set_offline(True)
    p.route("http**://**",lambda route:route.abort())
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda r:errors.append(r.url[:100]) if r.url.startswith("http") else None)
    if before:
        p.add_init_script(before)
    p.set_default_timeout(3500)
    p.goto(FILE.as_uri())
    if js:
        p.evaluate("window.typeFaces")
        p.evaluate("document.fonts.ready")
    return p


def short_path_and_failure(p):
    report=p.evaluate(CHECKS)
    assert "已答 20 題" in report
    p.locator("#copy").click()
    assert "全選" in p.locator("#copied").inner_text()
    assert p.locator("#response").evaluate("e=>e.selectionStart===0 && e.selectionEnd===e.value.length")
    p.locator("#resume-box summary").click()
    p.locator("#save").click()
    assert "無法" in p.locator("#storage-info").inner_text()
    p.reload()
    assert p.locator("#count").inner_text()=="0 / 25"


def full_path(p):
    # This run uses the controls in display order and verifies progress independently.
    answer=p.evaluate("""()=>{
      const one=s=>document.querySelector(s),click=s=>one(s).click();
      const ids=[];
      for(let i=0;i<25;i++){
        const id=one('[data-question]:not([hidden])').dataset.question;
        const n=one('#q-'+id);
        ids.push(id);
        if(n.querySelectorAll('[data-sample] svg').length!==3)throw Error(id+' missing options');
        if(document.documentElement.scrollWidth>innerWidth+1)throw Error(id+' overflow');
        for(const mode of ['wide','narrow']){
          const btn=one('[data-width='+mode+']');
          if(!btn.disabled)btn.click();
          for(const svg of n.querySelectorAll('[data-sample] svg')){
            const w=Number(svg.dataset.sheet);
            for(const text of svg.querySelectorAll('text')){
              const box=text.getBBox();
              if(box.x+box.width>w+1)throw Error(id+' clipped '+text.textContent);
            }
          }
        }
        click('#accept-one');
        const expected=i===24?100:Math.min(99,Math.round(100*Math.log1p(24*(i+1)/25)/Math.log1p(24)));
        if(+one('[data-q-meter]').getAttribute('aria-valuenow')!==expected)throw Error(id+' progress');
        click('#next');
      }
      if(new Set(ids).size!==25||one('#proof').hidden)throw Error('navigation');
      if(!one('#provisional').textContent.includes('全部'))throw Error('unresolved choices');
      click('#finish');return one('#response').value;
    }""")
    assert "已答 25 題，共 25 題" in answer and answer.count("〔")==6
    assert "27.54 px" in answer and "52 ch" in answer and "Marcellus" not in answer.split("正文強調")[1].splitlines()[0]
    assert "\n25　圖說編排" in answer
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedText=text}}})")
    p.locator("#copy").click()
    assert p.evaluate("window.copiedText")==answer
    p.reload()
    assert p.locator("#count").inner_text()=="0 / 25"


def keyboard_and_storage(p):
    p.locator("#scale-compact").focus()
    p.keyboard.press("Space")
    p.keyboard.press("ArrowRight")
    assert p.locator("#scale-measured").is_checked()
    p.locator("#advance").focus()
    p.keyboard.press("Enter")
    assert p.evaluate("document.activeElement.id")=="qtitle"
    p.locator("#display-same").focus()
    p.keyboard.press("Space")
    assert p.locator("#count").inner_text()=="2 / 23"
    p.locator("#note-display summary").click()
    p.locator("#memo-display").fill("saved note")
    p.locator("#resume-box summary").click()
    p.locator("#save").click()
    assert "已暫存" in p.locator("#storage-info").inner_text()
    p.reload()
    assert p.locator("#count").inner_text()=="0 / 25"
    p.locator("#resume-box").evaluate("n=>n.open=true")
    p.locator("#load").click()
    assert p.locator("#count").inner_text()=="2 / 23"
    assert p.locator("#memo-display").input_value()=="saved note"
    p.once("dialog",lambda d:d.dismiss())
    p.locator("#erase").click()
    p.once("dialog",lambda d:d.accept())
    p.locator("#erase").click()
    assert "已刪除" in p.locator("#storage-info").inner_text()
    assert p.locator("#count").inner_text()=="2 / 23"


def fallback(browser):
    p=make(browser,390,"Object.defineProperty(window,'FontFace',{value:undefined});",dpr=2)
    assert "向量外框" in p.locator("#font-info").inner_text()
    assert p.locator("#q-scale [data-sample] use").count()>50
    p.locator("#q-scale [data-item=measured] svg").tap()
    assert p.locator("#scale-measured").is_checked()
    p.locator("#view-proof").tap()
    assert p.locator("#combined [data-identity]").count()==1
    p.close()
    p=make(browser,390,js=False)
    assert p.locator("noscript details").count()==25
    assert p.locator("noscript svg[role=img]").count()==76
    assert p.locator("noscript svg[role=img]").first.bounding_box()["height"]>500
    assert p.locator("#bar").is_hidden()
    p.close()


with sync_playwright() as pw:
    for kind,widths in [("chrome",[320,390,1280]),("webkit",[393,1280])]:
        browser=pw.chromium.launch(channel="chrome") if kind=="chrome" else pw.webkit.launch()
        for width in widths:
            p=make(browser,width,BLOCK)
            short_path_and_failure(p)
            p.close()
            p=make(browser,width)
            full_path(p)
            if width==1280:
                keyboard_and_storage(p)
            p.close()
            assert not errors,errors
            print(kind,width,"short and full paths OK",flush=True)
        fallback(browser)
        assert not errors,errors
        browser.close()
        print(kind,"fallback OK",flush=True)
