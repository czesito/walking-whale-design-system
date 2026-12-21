"""Verify the delivered local file, including storage- and script-free paths."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

SOURCE = Path(__file__).resolve().parents[1] / "ww-cis-foundations-02.html"


def check(browser, width, source):
    errors = []
    def create(scripts):
        page = browser.new_page(viewport={"width":width, "height":844}, is_mobile=width<768,
                                has_touch=width<768, java_script_enabled=scripts, reduced_motion="reduce")
        page.set_default_timeout(3500)
        page.on("pageerror", lambda e:errors.append(str(e)))
        page.on("request", lambda r:errors.append(r.url) if r.url.startswith(("http:", "https:")) else None)
        page.route("http**://**", lambda r:r.abort())
        if browser.browser_type.name == "chromium":
            page.context.set_offline(True)
        page.add_init_script("""for (const k of ["localStorage", "sessionStorage"]) {
            Object.defineProperty(window,k,{get(){throw Error("Disabled storage")}});
        }""")
        page.goto(source.as_uri())
        return page
    p = create(True)
    el = p.locator
    def hit(key):
        el(key).click()
    def percent():
        bar = el("[data-q-meter]")
        value = int(bar.get_attribute("aria-valuenow"))
        assert el("[data-q-fill]").get_attribute("width") == el("[data-q-percent]").inner_text() == f"{value}%"
        assert bar.bounding_box()["width"] >= min(800, width*.75)
        return value
    def record():
        if not el("#reply").is_visible():
            hit("#view-reply")
        return el("#response").input_value()
    def jump(key):
        record()
        hit(f'#reply-list [data-jump="{key}"]')
        expect(el(f"#q-{key}")).to_be_visible()
    def note(key, value):
        if not el("#memo-"+key).is_visible():
            hit("#note-"+key+" summary")
        el("#memo-"+key).fill(value)
    def bounds():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        flaws = p.evaluate("""() => [...document.querySelectorAll('#combined svg, #compare svg')].flatMap(svg=>{
          if(!svg.getClientRects().length)return [];
          const b=svg.viewBox.baseVal;
          return [...svg.children].filter(c=>c.matches("use,g,path")).map(c=>{
            const r=c.getBoundingClientRect(),a=svg.getBoundingClientRect();
            return r.left<a.left-1||r.right>a.right+1||r.top<a.top-1||r.bottom>a.bottom+1?c.outerHTML.slice(0,96):null;
          }).filter(Boolean);
        })""")
        assert not flaws, flaws[:3]
    assert percent() == 0
    bounds()
    assert el("#compare [data-mark]").count()==2
    assert el("#mark-A path").first.get_attribute("d")==el("#mark-B path").first.get_attribute("d")
    assert el("#mark-A path").last.get_attribute("d")!=el("#mark-B path").last.get_attribute("d")
    for view in ("detail","small","pair"):
        item = el(f'button[data-view="{view}"]')
        item.click()
        expect(item).to_have_attribute("aria-pressed","true")
        expect(item.locator("span")).to_have_css("color","rgb(251, 250, 246)")
        if view=="small":
            assert el("#compare [data-mark]").evaluate_all("xs=>xs.map(x=>x.getAttribute('width'))")==["160","160"]
        bounds()
    hit("#view-proof")
    assert el("#proof tbody tr").count()==9
    sizing = el("#combined svg").get_attribute("viewBox")
    for key in ("B","A"):
        hit(f'[data-version="{key}"]')
        mark = el("#combined [data-mark]")
        assert mark.get_attribute("href")=="#mark-"+key
        assert el("#combined svg").get_attribute("viewBox")==sizing
        for tone, color in (("night","rgb(251, 250, 246)"),("black","rgb(0, 0, 0)"),("day","rgb(13, 31, 60)")):
            hit(f'button[data-tone="{tone}"]')
            assert mark.evaluate("x=>getComputedStyle(x).color")==color
            bounds()
    hit("#minimum")
    assert el("#combined [data-mark]").get_attribute("width")=="160"
    assert "22 px" in el("#caption").inner_text()
    assert "已答 0 題，共 2 題" in record()
    expect(el("#copy")).to_be_disabled()
    jump("direction")
    el("#direction-keep").focus()
    p.keyboard.press("Space")
    assert percent()==100 and "省下 1 題" in el("[data-q-savings]").inner_text()
    hit("#next")
    assert "A　保留定稿字標" in record() and "再校一處" not in record()
    jump("direction")
    hit("#direction-trial")
    assert 50 < percent() < 100 and "少看 2 個選項" in el("[data-q-savings]").inner_text()
    expect(el("#notice")).to_contain_text("已恢復")
    hit("#next")
    expect(el("#focus-size")).to_be_hidden()
    hit("#focus-cross")
    note("focus", "OLD-MEMO")
    assert percent()==100 and "OLD-MEMO" in record()
    jump("direction")
    hit("#direction-keep")
    assert "OLD-MEMO" not in record()
    jump("direction")
    hit("#direction-setting")
    assert "OLD-MEMO" not in record() and "兩個 W" not in record() and 50<percent()<100
    jump("focus")
    expect(el("#focus-cross")).to_be_hidden()
    hit("#focus-size")
    assert "OLD-MEMO" not in record()
    jump("focus")
    hit('[data-restore="focus"]')
    assert "OLD-MEMO" in record()
    jump("direction")
    hit("#direction-unknown")
    assert "已恢復 2 個選項" in el("#notice").inner_text()
    hit("#next")
    hit("#clear")
    assert "OLD-MEMO" not in record()
    jump("focus")
    note("focus","NEW MEMO")
    hit("#view-proof")
    hit("#proof details summary")
    el("#overall").fill("PROOF NOTE")
    hit("#finish")
    assert all(t in record() for t in ("NEW MEMO","PROOF NOTE","文字回覆","還沒決定"))
    p.evaluate("""() => {
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{throw Error()}}});
        document.execCommand=()=>false;
    }""")
    hit("#copy")
    expect(el("#copied")).to_contain_text("全選")
    assert el("#response").evaluate("el=>el.selectionEnd-el.selectionStart===el.value.length")
    p.evaluate("""Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.received=t}})""")
    hit("#copy")
    assert p.evaluate("window.received")==record()
    p.reload()
    assert percent()==0 and "NEW MEMO" not in record()
    jump("direction")
    hit("#next")
    hit("#focus-spacing")
    assert 0 < percent() < 50
    hit("#prev")
    assert "已答 1 題，共 2 題" in record()
    p.close()
    preview = create(False)
    assert preview.locator("noscript [data-mark]").count()==3
    assert preview.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
    assert preview.locator("noscript svg").first.bounding_box()["height"]>100
    preview.close()
    assert not errors, errors
    print("PASS", browser.browser_type.name, width, flush=True)


if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--channel")
    parser.add_argument("--webkit", action="store_true")
    parser.add_argument("--file", type=Path, default=SOURCE)
    parser.add_argument("--widths", nargs="+", type=int, default=[390,1280])
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if args.webkit else pw.chromium.launch(channel=args.channel)
        for w in args.widths:
            check(browser, w, args.file.resolve())
        browser.close()
