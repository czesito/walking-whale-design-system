"""Run the offline proof end to end with Python Playwright."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright, expect

FILE = Path(__file__).resolve().parents[1] / "ww-cis-foundations-01.html"
ERRORS = []


def open_file(browser, width):
    page = browser.new_page(viewport=dict(width=width, height=844), is_mobile=width<768, has_touch=width<768)
    page.on("pageerror", lambda e: ERRORS.append(str(e)))
    page.on("request", lambda r: ERRORS.append(r.url) if r.url.startswith(("http:","https:")) else None)
    page.route("http**://**", lambda r:r.abort())
    if browser.browser_type.name == "chromium":
        page.context.set_offline(True)
    page.add_init_script("""
    for (const key of ['localStorage','sessionStorage']) {
      Object.defineProperty(window,key,{get:()=>{throw Error('Storage disabled')}});
    }""")
    page.set_default_timeout(4000)
    page.goto(FILE.as_uri())
    assert not any(page.evaluate("window.sampleFonts"))
    page.evaluate("document.fonts.ready")
    return page


def check(browser,width):
    p=open_file(browser,width)
    locate=p.locator
    def choose(q,v):
        expect(locate("#q-"+q)).to_be_visible()
        locate('input[name="%s"][value="%s"]'%(q,v)).check()
    def step():
        locate("#next").click()
    def go(q):
        if not locate('#reply').is_visible():
            locate("#view-reply").click()
        locate('#reply-list [data-jump="'+q+'"]').click()
    def reply():
        if not locate('#reply').is_visible():
            locate("#view-reply").click()
        return locate("#response").input_value()
    def memo(q,t):
        locate("#note-"+q+" summary").click()
        locate("#memo-"+q).fill(t)
    def percent():
        return int(locate("[data-q-meter]").get_attribute("aria-valuenow"))
    def validate_type():
        errors=p.evaluate("""() => {
          const nodes = document.querySelectorAll('[data-study] svg text,#combined svg text,#mark-test text');
          return [...nodes].filter(n=>n.getBoundingClientRect().width).flatMap(t=>{
            const v=t.ownerSVGElement.viewBox.baseVal, b=t.getBBox(), f=t.getAttribute('font-family').replaceAll('"','');
            const actual=getComputedStyle(t).fontFamily.replaceAll('"','');
            if(actual!==f || b.x < -2 || b.y < -2 || b.x+b.width>v.width+2 || b.y+b.height>v.height+2)
              return [[t.textContent,f,actual,b.x,b.y,b.width,v.width,b.height,v.height]];
            return [];
          });
        }""")
        assert not errors,errors
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        if width<=768:
            assert locate("[data-q-meter]").bounding_box()["width"]>=width*.75

    assert percent()==0
    assert "已答 0 題，共 9 題" in reply()
    expect(locate("#copy")).to_be_disabled()
    go("clear")
    for name,colour in [("day","rgb(13, 31, 60)"),("night","rgb(251, 250, 246)"),("black","rgb(0, 0, 0)")]:
        locate('#flow button[data-tone="'+name+'"]').click()
        assert locate("#mark-test use").evaluate("e=>getComputedStyle(e).color")==colour
        assert float(locate("#mark-test use").get_attribute("width"))==160
    for key,spacing in [("half",22),("one",43),("three",32)]:
        choose("clear",key)
        expect(locate("#measure")).to_contain_text(str(spacing))
        validate_type()
    assert 12<percent()<100
    step()
    choose("palette","pair")
    step()
    choose("display","marcellus")
    assert "省下 2 題" in locate("[data-q-savings]").inner_text()
    step()
    choose("body","other")
    step()
    choose("notes","index")
    step()
    choose("axis","left")
    assert percent()==100
    step()
    expect(locate("#proof")).to_be_visible()
    validate_type()
    assert "已答 6 題，共 6 題" in reply() and "綠色用途" not in reply()
    go("palette")
    choose("palette","sand")
    assert percent()<100
    step()
    choose("green","accent")
    memo("green","OLD-GREEN")
    step()
    choose("display","libre")
    step()
    choose("stress","word")
    memo("stress","OLD-WORD")
    step()
    choose("body","source")
    step()
    choose("leading","open")
    memo("leading","OLD-LINE")
    assert "已答 9 題，共 9 題" in reply() and percent()==100
    go("display")
    choose("display","marcellus")
    assert 0<percent()<100
    step()
    expect(locate("#stress-word")).to_be_hidden()
    expect(locate("#stress-line")).to_be_hidden()
    expect(locate("[data-restore=stress]")).to_be_visible()
    assert "OLD-WORD" not in reply()
    go("stress")
    locate("[data-restore=stress]").click()
    assert "OLD-WORD" in reply()
    go("palette")
    choose("palette","pair")
    go("body")
    choose("body","other")
    value=reply()
    assert percent()==100 and "OLD-" not in value
    go("palette")
    choose("palette","sea")
    assert "OLD-GREEN" in reply()
    go("body")
    choose("body","libre")
    assert "OLD-LINE" in reply()
    go("display")
    choose("display","cormorant")
    assert "OLD-WORD" in reply()
    go("notes")
    locate("#clear").click()
    assert percent()<100
    locate("#notes-mono").press("Space")
    assert percent()==100
    locate("#view-proof").click()
    for key in ["day","night","black"]:
        locate('[data-group="combo"][data-tone="'+key+'"]').click()
        validate_type()
    specs=locate("#proof details").first
    specs.locator("summary").click()
    expect(specs.locator("#specs tr")).to_have_count(9)
    assert specs.locator("table").evaluate("""t=>{
      const s=getComputedStyle(t);
      return s.display==='table' && s.color!==s.backgroundColor && t.scrollWidth<=t.parentElement.clientWidth+1;
    }""")
    specs.locator("summary").click()
    locate("#additional summary").click()
    locate("#overall").fill("REVIEW-SAMPLE")
    locate("#finish").click()
    assert "REVIEW-SAMPLE" in reply()
    p.evaluate("""() => {
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{throw Error()}}});
        document.execCommand=()=>false;
    }""")
    locate("#copy").click()
    expect(locate("#copied")).to_contain_text("全選")
    assert locate("#response").evaluate("el=>el.selectionEnd-el.selectionStart===el.value.length")
    p.evaluate("""Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.received=t}})""")
    locate("#copy").click()
    assert p.evaluate("window.received") == reply()
    p.reload()
    assert percent()==0 and "REVIEW-SAMPLE" not in reply()
    go("clear")
    # No answer may be treated as an implicit vote for a suggested option.
    last=0
    for i,(q,v) in enumerate([("clear","one"),("palette","line"),("green","signal"),("display","libre"),
                              ("stress","line"),("body","libre"),("leading","book"),("notes","index"),("axis","centre")]):
        choose(q,v)
        validate_type()
        assert last<percent()<=100
        if i==3:
            assert percent()>(i+1)*100/9
        last=percent()
        step()
    validate_type()
    assert "已答 9 題，共 9 題" in reply()
    go("clear")
    locate("#advance").click()
    expect(locate("#q-palette")).to_be_visible()
    p.close()
    print("Passed",browser.browser_type.name,width,flush=True)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--webkit",action="store_true")
    parser.add_argument("--channel")
    parser.add_argument("--widths",nargs="+",type=int,default=[390,1280])
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.webkit.launch() if args.webkit else pw.chromium.launch(channel=args.channel)
        for w in args.widths:
            check(browser,w)
        browser.close()
    assert not ERRORS,ERRORS[:5]
    print("Offline, no runtime errors.")
