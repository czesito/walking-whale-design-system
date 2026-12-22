"""Export the actual sample at 2x resolution, with the review form out of frame."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
proof=(here.parent/"ww-en-typography-02.html").as_uri()
checks=(here/"checks.js").read_text(encoding="utf-8")
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome")
    for w, name in [(1280,"preview"),(390,"mobile"),(390,"reverse")]:
        p=browser.new_page(viewport=dict(width=w,height=2500),device_scale_factor=2,
                           reduced_motion="reduce",is_mobile=w<768,has_touch=w<768)
        p.context.set_offline(True)
        p.goto(proof)
        p.evaluate("document.fonts.ready")
        if name=="reverse":
            p.locator("#reverse").check()
        p.evaluate("document.querySelector('.ww-logo').decode()")
        p.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        p.wait_for_timeout(150)
        print(name,p.evaluate(checks))
        sample=p.locator("#reading")
        box=sample.bounding_box()
        assert box["y"]>p.locator("#bar").bounding_box()["height"] and box["y"]+box["height"]<2500
        sample.screenshot(path=here/(name+".png"))
        p.close()
    browser.close()
