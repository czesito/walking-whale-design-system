"""Capture real desktop and mobile samples from the offline recommendation."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
file = (here.parent / "ww-en-typography-01.html").as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    for w, name in [(1280, "preview"), (390, "mobile")]:
        page = browser.new_page(viewport={"width": w, "height": 2600},
                                device_scale_factor=2, is_mobile=w < 768, has_touch=w < 768)
        page.context.set_offline(True)
        page.goto(file)
        assert not any(page.evaluate("window.typeFaces"))
        page.evaluate("document.fonts.ready")
        page.locator("#view-proof").click()
        if w > 900:
            page.locator("[data-proofwidth=wide]").click()
        sample = page.locator("#combined svg")
        box = sample.bounding_box()
        assert box["y"] > page.locator("#bar").bounding_box()["height"]
        assert box["y"] + box["height"] < 2600
        assert sample.get_attribute("data-scale") == "1"
        sample.screenshot(path=here / (name + ".png"))
        print(name, box)
        page.close()
    browser.close()
