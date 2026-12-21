"""Offline smoke checks. Run with Playwright installed and Chrome or WebKit."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

file = Path(__file__).resolve().parents[1]/"ww-cis-foundations-03.html"
if len(sys.argv)>1:
    file=Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
    for kind, widths in [("chrome",[320,390,1280]),("webkit",[393,1280])]:
        b=pw.chromium.launch(channel="chrome") if kind=="chrome" else pw.webkit.launch()
        for w in widths:
            errors=[]
            p=b.new_page(viewport={"width":w,"height":844},is_mobile=w<768,has_touch=w<768,reduced_motion="reduce")
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
            p.route("http**://**",lambda r:r.abort())
            p.add_init_script("""for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw Error()}})""")
            p.set_default_timeout(3000)
            p.goto(file.as_uri())
            result=p.evaluate("""()=>{
              const one=s=>document.querySelector(s),click=s=>one(s).click();
              const test=(x,msg)=>{if(!x)throw Error(msg)};
              const progress=()=>+one("[data-q-meter]").getAttribute("aria-valuenow");
              const written=()=>one("#response").value;
              const width=()=>test(document.documentElement.scrollWidth<=innerWidth+1,'overflow');
              test(progress()===0,'start');width();
              for(const v of ['logo','close','words']){click('#q-track [data-view='+v+']');width()}
              for(let b=1;b<=5;b++){
                click('#track-B'+b);click('#next');
                for(let g=1;g<=4;g++){
                  click('#space-G'+g);
                  const id='B'+b+'G'+g;
                  test(one('#stage use:last-child').getAttribute('href')==='#row-'+id,'selection');
                  test(progress()===100,'completion');
                  click('#view-proof');
                  test(one('#combined [data-mark]').getAttribute('data-mark')===id,'combination');
                  width();click('#view-proof');
                }
                click('#prev');
              }
              click('#track-retry');test(progress()===100 && one('[data-q-savings]').textContent.includes('省下'),'skip');
              click('#next');test(!written().includes('G4')&&!written().includes('搭配　'),'stale');
              click('#view-reply');click('#track-B3');click('#next');test(one('#space-G4').checked,'restored');
              click('#clear');test(progress()===80,'weight');click('#space-G2');click('#next');
              for(const k of ['prior','rec','mine'])click('[data-version='+k+']');
              for(const t of ['night','black','day'])click('[data-tone='+t+']');
              click('#minimum');width();
              click('#finish');test(written().includes('B3 × G2'),'copy');
              Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error()}}});
              document.execCommand=()=>false;
              click('#copy');return written();
            }""")
            assert "B3 × G2" in result
            assert p.locator("#response").evaluate("x=>x.selectionEnd-x.selectionStart===x.value.length")
            p.reload()
            assert p.locator("[data-q-percent]").inner_text()=="0%"
            p.locator("#track-B2").focus()
            p.keyboard.press("Space")
            assert p.locator("#track-B2").is_checked() and not errors, errors
            p.close()
            print(kind,w,"passed",flush=True)
        p=b.new_page(java_script_enabled=False,viewport={"width":390,"height":800})
        p.goto(file.as_uri())
        assert p.locator("noscript svg").count()==11
        p.close()
        b.close()
