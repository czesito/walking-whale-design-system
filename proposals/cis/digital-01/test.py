"""Smoke and interaction checks against the two delivered files, fully offline.

Run with Python Playwright, --channel chrome or an installed WebKit via --webkit.
"""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright, expect

HERE = Path(__file__).resolve().parent
SITE = (HERE.parent / "ww-cis-digital-v1.html").as_uri()
REVIEW = (HERE.parent / "ww-cis-digital-review-v1.html").as_uri()
SIGN = (HERE / "motion" / "Walking-Whale-Signature.html").as_uri()
errors = []
requests = []


def open_local(browser, url, width=390, animate=False, script=True):
    page = browser.new_page(
        viewport={"width": width, "height": 844},
        is_mobile=width < 768, has_touch=width < 768,
        reduced_motion="no-preference" if animate else "reduce",
        java_script_enabled=script
    )
    page.set_default_timeout(4000)
    # WebKit's protocol-level offline switch also rejects file URLs.
    # Deny HTTP explicitly and fail even if an attempted request is blocked.
    page.route("http**://**", lambda route:route.abort())
    if browser.browser_type.name == "chromium":
        page.context.set_offline(True)
    page.on("request", lambda r: requests.append(r.url) if r.url.startswith(("https:", "http:")) else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""
      for (const key of ['localStorage','sessionStorage']) {
        Object.defineProperty(window,key,{get(){throw new Error('Storage unavailable')}});
      }
    """)
    page.goto(url)
    if script:
        page.evaluate("document.fonts.ready")
    return page


def check_layout(page, widths):
    for w in widths:
        page.set_viewport_size(dict(width=w, height=844))
        page.wait_for_timeout(30)
        facts = page.evaluate("""() => {
          const bar=document.querySelector('.ww-topbar');
          const logo=bar?.querySelector('.ww-logo')?.getBoundingClientRect();
          const w=document.documentElement.clientWidth;
          const problem=[...document.querySelectorAll('button,a,summary,textarea,legend,figcaption')].filter(el=>{
            const box=el.getBoundingClientRect();
            return box.width && box.height && (box.left < -2 || box.right>w+2)
              && !el.closest('[aria-hidden=true],.ww-visually-hidden') && !el.matches('.ww-skip-link')
          }).map(el=>el.innerText.slice(0,38));
          return {width:w,scroll:document.documentElement.scrollWidth,logo:logo&&[logo.width,logo.top],problem}
        }""")
        assert facts["scroll"] <= w+1 and not facts["problem"], (w, facts)
        if facts.get("logo"):
            assert facts["logo"][0]>=160 and facts["logo"][1]>=21.9, facts


def site(browser, width):
    p=open_local(browser, SITE, width)
    el=p.locator
    assert p.evaluate("document.fonts.size===7 && [...document.fonts].every(f=>f.status==='loaded')")
    assert p.evaluate("[...document.images].every(im => im.naturalWidth>0)")
    assert p.evaluate("""[...document.querySelectorAll('a[href^="#"]')]
        .every(a=>document.getElementById(a.hash.slice(1)))""")
    expect(el('[data-ww-tide]')).to_have_attribute("data-ww-tide","still")
    expect(el('[data-play-tide]')).to_be_hidden()
    check_layout(p, [320,360,375,390,414,430,640,768,769,820,859,860,861,920,1024,1280,1440,1920,width])
    if width<861:
        el('[data-ww-open]').click()
        expect(el('#menu')).to_be_visible()
        p.keyboard.press("Escape")
        expect(el('#menu')).to_be_hidden()
        el('[data-ww-open]').click()
        el('#menu a[href="#work"]').click()
        expect(el("#menu")).to_be_hidden()
    else:
        el('.ww-topbar a[href="#work"]').click()
    expect(el("#work")).to_be_in_viewport()
    for i,slug in enumerate(["ee-source","tisdc","wucheng-tang"]):
        el("[data-picker] button").nth(i).click()
        current=el('[data-project][aria-hidden="false"]')
        expect(current).to_have_attribute("data-project",slug)
        expect(current.locator(".ww-annot__line")).to_be_visible()
        expect(el('.ww-index__count')).to_have_text("0%d / 03" % (i+1))
        current.locator("a").click()
        expect(el("#"+slug)).to_be_visible()
        expect(el("#"+slug+" [data-portrait] img")).to_be_visible()
        expect(el("[data-index]")).to_be_hidden()
        el("#"+slug+" .ww-folio__storytop a").click()
        expect(el("#work")).to_be_visible()
        expect(current).to_have_attribute("data-project",slug)
    el('[data-dir="1"]').click()
    expect(el('.ww-index__count')).to_have_text("01 / 03")
    el('[data-dir="-1"]').click()
    expect(el('.ww-index__count')).to_have_text("03 / 03")
    el('[data-picker] button').last.press("ArrowRight")
    expect(el('[data-picker] button').first).to_be_focused()
    for summary in el('#services summary').all():
        summary.click()
        summary.click()
    el('#notes .ww-folio__link').click()
    expect(el('#handoff')).to_be_visible()
    el('.ww-folio__toc a[href="#room"]').click()
    expect(el('#room')).to_be_in_viewport()
    for mode in ("room","seats"):
        el('[data-view="%s"]'%mode).click()
        expect(el('[data-example] .ww-table')).to_have_attribute("data-state",mode)
    el('#contact .ww-folio__back').click()
    expect(el('#note-title')).to_be_in_viewport()
    el('.ww-topbar__brand').click()
    expect(el('#introduction')).to_be_in_viewport()
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})")
    el('[data-copy]').click()
    assert p.evaluate("window.copied")=="agiblida@gmail.com"
    p.close()


def survey(browser,width):
    p=open_local(browser, REVIEW, width)
    el=p.locator
    check_layout(p,[320,360,390,430,768,1024,1440,width])
    def tick(q, v):
        el('input[name="%s"][value="%s"]'%(q,v)).check()
    def progress():
        return int(el("[data-q-meter]").get_attribute("aria-valuenow"))
    def choose(q):
        if not el("#review").is_visible():
            el("#jump-review").click()
        el('[data-jump="%s"]'%q).click()
    def text():
        if not el("#review").is_visible():
            el("#jump-review").click()
        return el('#response').input_value()
    def memo(q,note):
        el("#details-"+q+" summary").click()
        el("#memo-"+q).fill(note)

    assert progress()==0 and "已答 0 題，共 8 題" in text()
    expect(el("#copy")).to_be_disabled()
    choose("impression")
    el('input[value="partner"]').press("Space")
    assert 14 < progress() < 100
    el("#next").click()
    tick("ending","new")
    assert el('[data-q-savings]').inner_text()=="省下 2 題"
    el("#next").click()
    expect(el("#q-plates")).to_be_visible()
    tick("plates","chip")
    tick("plates","paper")
    tick("plates","unknown")
    assert el('[name="plates"]:checked').count()==1
    tick("plates","paper")
    tick("plates","book")
    assert not el('[name="plates"][value="unknown"]').is_checked()
    for q,value in [("share","light"),("signature","time"),("next","refine")]:
        el('#next').click()
        tick(q,value)
    assert progress()==100 and "已答 6 題，共 6 題" in text()
    choose("impression")
    tick("impression","sea")
    choose("ending")
    tick("ending","wave")
    el("#next").click()
    tick("tempo","longer")
    memo("tempo","TEMPO_PRIVATE")
    el("#next").click()
    tick("adjust","software")
    memo("adjust","ADJUST_PRIVATE")
    assert progress()==100 and "已答 8 題，共 8 題" in text()
    choose("ending")
    tick("ending","whale")
    choose("tempo")
    expect(el('[name="tempo"][value="longer"]')).to_be_hidden()
    expect(el('#restore-tempo')).to_be_visible()
    assert "TEMPO_PRIVATE" not in text()
    choose("tempo")
    el('[data-restore="tempo"]').click()
    el('[data-use="tempo"]').click()
    assert "TEMPO_PRIVATE" in text()
    choose("impression")
    tick("impression","partner")
    choose("ending")
    tick("ending","new")
    outcome=text()
    assert "TEMPO_PRIVATE" not in outcome and "ADJUST_PRIVATE" not in outcome
    assert progress()==100
    choose("impression")
    tick("impression","sea")
    assert "ADJUST_PRIVATE" in text()
    choose("ending")
    tick("ending","wave")
    assert "TEMPO_PRIVATE" in text()
    p.evaluate("""() => {
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{throw new Error()}}});
      document.execCommand=()=>false;
    }""")
    el("#copy").click()
    expect(el("#copied")).to_contain_text("全選")
    assert el("#response").evaluate("t=>t.selectionEnd-t.selectionStart===t.value.length")
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async content=>window.copied=content}})")
    el("#copy").click()
    assert p.evaluate("window.copied")==text()
    p.reload()
    assert progress()==0
    el('#next').click()
    el('button[data-launch="tide"]').first.click()
    nested=p.frame_locator("#frame")
    expect(nested.locator('[data-ww-tide]')).to_have_attribute("data-tide-ending","current")
    expect(nested.locator('[data-play-tide]')).to_be_hidden()
    el('#close-frame').click()
    expect(el("#q-ending")).to_be_visible()
    choose("share")
    el('[data-toggle]').first.click()
    expect(el('[data-tile]').first.locator('img').last).to_be_visible()
    p.close()


def animation(browser):
    p=open_local(browser,SITE,1280,True)
    el=p.locator
    el('[data-play-tide]').click()
    expect(el('[data-ww-tide]')).to_have_attribute("data-ww-tide","paused")
    path=el('[data-tide]').nth(8)
    shape=path.get_attribute("d")
    p.wait_for_timeout(100)
    assert shape==path.get_attribute("d")
    el('[data-play-tide]').click()
    expect(el('[data-ww-tide]')).to_have_attribute("data-ww-tide","playing")
    p.emulate_media(reduced_motion='reduce')
    expect(el('[data-play-tide]')).to_be_hidden()
    expect(el('[data-ww-tide]')).to_have_attribute("data-ww-tide","still")
    p.close()
    p=open_local(browser,SIGN,width=420)
    expect(p.locator(".ww-waterline__film")).to_be_disabled()
    p.close()
    p=open_local(browser,SITE,script=False)
    expect(p.locator("#introduction")).to_be_visible()
    expect(p.locator("#services summary").first).to_be_visible()
    assert p.locator("[data-project]:visible").count()==3
    p.close()


if __name__ == "__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--channel")
    args.add_argument("--webkit",action="store_true")
    opts=args.parse_args()
    with sync_playwright() as pw:
        b=pw.webkit.launch() if opts.webkit else pw.chromium.launch(channel=opts.channel)
        for size in [390,1280]:
            site(b,size)
            survey(b,size)
            print("Passed with width",size,flush=True)
        animation(b)
        b.close()
    assert not errors, errors
    assert not requests, requests[:5]
    print("No external HTTP requests or script errors.")
