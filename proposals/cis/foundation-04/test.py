from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

path = Path(__file__).resolve().parents[1] / "ww-cis-foundations-04.html"
if len(sys.argv)>1:
    path=Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
    for kind,widths in [("chrome",[320,390,1280]),("webkit",[393,1280])]:
        b=pw.chromium.launch(channel="chrome") if kind=="chrome" else pw.webkit.launch()
        for w in widths:
            errors=[]
            p=b.new_page(viewport={"width":w,"height":844},is_mobile=w<768,has_touch=w<768,reduced_motion="reduce")
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
            p.route("http**://**",lambda r:r.abort())
            p.add_init_script("""for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw Error()}})""")
            p.set_default_timeout(2400)
            p.goto(path.as_uri())
            def snap(name):
                if "--shots" in sys.argv:
                    p.wait_for_timeout(160)
                    p.screenshot(full_page=True,path=f"final4-{kind}-{w}-{name}.png")
            el=p.locator
            snap("main")
            assert el("[data-q-percent]").inner_text()=="0%"
            el("#view-reply").click()
            assert el("#copy").is_disabled()
            el("#return").click()
            p.evaluate("""()=>{
              const one=s=>document.querySelector(s),click=s=>one(s).click();
              for(const v of ['small','types','full'])for(const t of ['day','night','black']){
                click('[data-size='+v+']');click('[data-tone='+t+']');
                if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Overflow');
                if(v==='small'&&Math.abs(one('#plate use[href="#row-B5G3"]').getBoundingClientRect().width-160)>.08)throw Error('Small size');
              }
              click('[data-tone=night]');click('#rail');
            }""")
            snap("night")
            el("[data-size=types]").click()
            snap("types")
            el("#answer-refine").check()
            el("#memo").fill("NOTE")
            el("#review").click()
            assert "NOTE" in el("#response").input_value()
            el("#return").click()
            el("#clear").click()
            assert el("[data-q-meter]").get_attribute("aria-valuenow")=="0"
            el("#answer-adopt").focus()
            p.keyboard.press("Space")
            assert el("[data-q-fill]").get_attribute("width")=="100%"
            el("#review").click()
            text=el("#response").input_value()
            assert "NOTE" not in text and "就用 B5 × G3 定稿" in text
            snap("reply")
            p.evaluate("""()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error()}}});document.execCommand=()=>false}""")
            el("#copy").click()
            assert el("#response").evaluate("x=>x.selectionEnd-x.selectionStart===x.value.length")
            p.reload()
            assert el("[data-q-percent]").inner_text()=="0%" and not errors,errors
            p.close()
            print(kind,w,"passed",flush=True)
        p=b.new_page(java_script_enabled=False,viewport={"width":390,"height":844})
        p.goto(path.as_uri())
        assert p.locator("noscript svg").count()==2
        p.close()
        b.close()
