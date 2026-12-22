"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import math

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-language-01.html"
errors = []
FORBID = """for(const name of ['localStorage','sessionStorage'])
  Object.defineProperty(window,name,{get(){throw Error('No storage')}});
  Object.defineProperty(navigator,"clipboard",{value:{writeText(){throw Error('denied')}}});"""


def launch(b, width, js=True):
    mobile = width < 640
    p = b.new_page(viewport=dict(width=width, height=856), device_scale_factor=2 if width==390 else 1,
                   is_mobile=mobile, has_touch=mobile, java_script_enabled=js, reduced_motion="reduce")
    p.set_default_timeout(5200)
    p.add_init_script(FORBID)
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


def test_minimum(b,width):
    p=launch(b,width);L=p.locator
    def activate(selector):
        element=L(selector)
        if width<640:element.tap()
        else:element.click()
    assert L("[data-q-percent]").inner_text()=="0%"
    assert L("#count").inner_text()=="0 / 9"
    assert L("#bar").is_visible()
    assert L("[data-q-fill]").get_attribute("width")=="0%"
    assert L("[data-q-fill]").evaluate("n=>n.parentElement.getBoundingClientRect().height>=10&&n.parentElement.getBoundingClientRect().width>innerWidth*.65")
    assert L('#copy').is_disabled()
    assert L("#q-route svg[data-view=cover] use").evaluate("s=>s.getBBox().width>700")
    assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert p.evaluate("new Set([...document.querySelectorAll('[id]')].map(n=>n.id)).size===document.querySelectorAll('[id]').length")
    assert p.evaluate("document.fonts.size===5&&[...document.fonts].every(f=>['unloaded','loaded'].includes(f.status))")
    activate("#q-route [data-option=accept]")
    percent=round(100*math.log1p(24/3)/math.log(25))
    assert L("#count").inner_text()=="1 / 3"
    assert L("[data-q-meter]").get_attribute("aria-valuenow")==str(percent)
    assert L("[data-q-fill]").get_attribute("width")==str(percent)+"%"
    assert L("[data-q-savings]").inner_text()=="省下 6 題"
    assert L("#bar").bounding_box()["y"]==0
    activate("#advance")
    assert L("#q-prior").is_visible()
    activate("#q-prior [data-option=good]")
    assert L("#count").inner_text()=="2 / 2"
    assert L("[data-q-meter]").get_attribute("aria-valuenow")=="100"
    assert L("[data-q-savings]").inner_text()=="省下 7 題"
    activate("#q-prior [data-next]")
    assert L("[data-jump]").count()==2
    preview=L("#reply").input_value()
    assert preview.startswith("Walking Whale　共用視覺語言 01\n已答 2 題，共 2 題")
    assert "P2 留隙 × F2 水線 × M2 接面 × U1 連線" in preview
    activate("#copy")
    assert L("#reply").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    assert "已全選" in L("#copied").inner_text()
    p.evaluate("navigator.clipboard.writeText=async text=>{window.copied=text}")
    activate("#copy")
    assert p.evaluate("window.copied")==preview
    assert "已複製" in L("#copied").inner_text()
    activate("#select")
    assert L("#reply").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    activate("#result details summary")
    activate("#cancel")
    assert L("#reply").input_value()==preview
    activate("#result details summary")
    activate("#reset")
    assert L("#count").inner_text()=="0 / 9"
    assert not L("#q-route input:checked").count()
    L("[name=route][value=frame]").focus()
    p.keyboard.press("Space")
    assert L("#count").inner_text()=="1 / 5"
    L("#advance").focus();p.keyboard.press("Enter")
    assert L("#q-frame").is_visible()
    p.reload()
    assert L("#q-route").is_visible() and L("#count").inner_text()=="0 / 9"
    assert not L("[data-option] input:checked").count()
    assert not errors,errors
    p.close()


def test_full(b,width):
    p=launch(b,width);L=p.locator
    def hit(s):
        L(s).click()
    def jump(q):
        if not L("#result").is_visible():hit("#view-result")
        hit('[data-jump="'+q+'"]')
    def choose(q,value):
        hit('#q-'+q+' [data-option="'+value+'"]')
    def memo(q,message):
        details=L("#memo-panel-"+q)
        if not details.evaluate("el=>el.open"):details.locator("summary").click()
        L("#memo-"+q).fill(message)
    def no_scroll():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    def reply():
        return L("#reply").input_value()
    # Reading and preview actions never count as a choice.
    hit("#view-report")
    hit("#all-plates summary")
    assert L("#all-plates svg:visible").count()==9
    hit("#report [data-key=topic][data-value=pen]")
    hit("#report [data-toggle=dark]")
    assert L("#report [data-view=combined] use").get_attribute("href")=="#view-pen-b-b"
    assert L("#report [data-view=combined]").evaluate("n=>getComputedStyle(n).color==='rgb(251, 250, 246)'")
    p.keyboard.press("Escape")
    assert L("#count").inner_text()=="0 / 9"
    hit("#advance")
    assert L("#q-plate").is_visible()
    hit("#view-result");hit("#unanswered")
    choose("route","all")
    hit("#advance")
    for topic in ("pen","camera","pear"):
        hit('#q-plate [data-key=topic][data-value='+topic+']')
        for v in "abc":
            hit('#q-plate [data-key=plate][data-value='+v+']')
            assert L('[data-view=plate] use').get_attribute("href")==f"#view-{topic}-{v}-a"
    hit("#q-plate [data-toggle=detail]")
    assert L("[data-view=plate] use").get_attribute("href")=="#view-pear-c-c"
    assert L("#count").inner_text()=="1 / 9"
    hit("#q-plate [data-take]")
    assert L("[name=plate][value=c]").is_checked()
    choose("plate","other");memo("plate","REVISE-PLATE")
    hit("#advance")
    choose("frame","a")
    hit("#advance")
    for n in (16,32,24):
        hit(f"#q-category [data-value='{n}']")
        assert L("#q-category [data-icon]").evaluate_all("(ns,n)=>ns.length===9&&ns.every(x=>x.getBoundingClientRect().width===n)",n)
    hit("#q-category [data-toggle=big]")
    assert L("#q-category [data-icon]").first.bounding_box()["width"]>32
    choose("category","b")
    assert int(L("[data-q-meter]").get_attribute("aria-valuenow"))>65
    hit("#advance")
    for v in 'cba':
        hit("#q-tool [data-value="+v+"]")
        assert L("#tray [data-act] svg use").evaluate_all("(els,v)=>els.length===4&&els.every(n=>n.getAttribute('href').endsWith('-'+v))",v)
    hit('#q-tool [data-toggle=labels]');no_scroll()
    hit('[data-act=find]')
    L("#query").fill("筆")
    assert L("#rows button").count()==1
    assert "pen" in L("#selection").inner_text().lower()
    hit('[data-act=filter]');hit('[data-act=switch]');no_scroll()
    hit('[data-act=check]')
    assert L("#fraction").inner_text().startswith("2 / 3")
    assert "No matching" in L("#selection").inner_text()
    hit('[data-act=filter]');hit('[data-act=check]')
    assert L("#fraction").inner_text().startswith("1 / 3")
    hit("#restore-demo")
    assert L("#rows button").count()==3 and L("#query").is_hidden()
    choose("tool","b");hit("#advance")
    choose("clarity","switch");choose("clarity","filter");memo("clarity","READ-WRONG")
    choose("clarity","clear")
    assert L("[name=clarity]:checked").count()==1
    choose("clarity","switch")
    assert not L("[name=clarity][value=clear]").is_checked()
    hit("#advance")
    choose("direction","plate.heavy");memo("direction","MORE-PAPER")
    hit("#advance")
    hit("#q-prior [data-toggle=reverse]")
    assert L('#q-prior [data-shade=pearl]').is_visible()
    hit("#q-prior [data-key=memory][data-value=objects]")
    hit("#q-prior [data-toggle=annotated]")
    for obj in ["book","circuit","bowl"]:
        hit("#q-prior [data-key=old][data-value="+obj+"]")
        assert L("#q-prior [data-old="+obj+"]").is_visible()
        assert L("#q-prior [data-old="+obj+"] .ww-illustration__drawing").is_visible()
        assert L("#q-prior [data-old="+obj+"] .ww-annot__legend").is_visible()==(width<640)
    hit("#q-prior [data-key=memory][data-value=card]")
    hit("#q-prior [data-review]")
    assert L("#q-prior [data-verdict]").inner_text().endswith("Reviewed")
    hit("#q-prior [data-key=memory][data-value=space]")
    hit("#q-prior [data-toggle=grid]")
    assert L("#q-prior [data-ww-grid]").get_attribute("data-ww-grid")=="off"
    choose("prior","logo");choose("prior","type");hit("#advance")
    assert L("#q-issues [data-option]:visible").count()==6
    choose("issues","logo.small");choose("issues","type.flow");memo("issues","LOGO-MEMO")
    assert L("#count").inner_text()=="9 / 9"
    assert L("[data-q-percent]").inner_text()=="100%"
    hit("#advance")
    assert "LOGO-MEMO" in reply() and "MORE-PAPER" in reply()
    jump("prior");choose("prior","logo")
    assert "LOGO-MEMO" not in reply() and "小尺寸或反白時" not in reply()
    assert "閱讀時的換行" in reply()
    hit("#advance")
    assert L("#q-issues [data-held]").is_visible()
    assert L("#memo-issues").evaluate("n=>n.readOnly")
    jump("prior");choose("prior","logo")
    assert "恢復" in L("#notice").inner_text()
    hit("#advance")
    assert "LOGO-MEMO" not in reply()
    hit("#q-issues [data-keep]");assert "LOGO-MEMO" in reply()
    jump("plate");choose("plate","a")
    assert "MORE-PAPER" not in reply() and "重畫方向" not in reply()
    jump("tool");choose("tool","text")
    assert "READ-WRONG" not in reply()
    hit("#view-report")
    assert L("#report [data-view=combined] use").get_attribute("href")=="#view-pear-a-a"
    assert not L("#report [data-variant=report-tool]:visible").count()
    hit('#report [data-key=basis][data-value=design]')
    assert L("#report [data-variant=report-tool]:visible").count()==4
    jump("route");choose("route","accept")
    assert "REVISE-PLATE" not in reply() and "MORE-PAPER" not in reply()
    hit("#view-result")
    assert not L("[data-jump=plate]").count()
    jump("route");choose("route","all")
    assert "REVISE-PLATE" not in reply()
    assert "恢復" in L("#notice").inner_text()
    jump("plate");choose("plate","other")
    assert L("#q-plate [data-held]").is_visible()
    hit("#q-plate [data-keep]")
    assert "REVISE-PLATE" in reply()
    assert "MORE-PAPER" in reply()
    jump("route");choose("route","new")
    assert "REVISE-PLATE" not in reply()
    hit("#advance");assert L("#q-direction").is_visible()
    p.reload();assert "LOGO-MEMO" not in reply()
    jump("prior");memo("prior","只留一段話 <sample> & 字")
    hit("#view-result");assert "只留備註" in reply() and "0 題" in reply()
    assert not L("#copy").is_disabled()
    assert not errors,errors
    p.close()


def static(b):
    p=launch(b,390,False)
    assert p.locator("#bar").is_hidden()
    assert p.locator("#flow").is_hidden()
    assert p.locator("main .ww-illustration:visible").count()==3
    assert p.locator("main .ww-engraving:visible").count()==15
    assert p.locator("main .ww-illustration use").first.evaluate("e=>e.getBBox().width>700")
    assert not errors,errors
    p.close()


if __name__=="__main__":
    opts=argparse.ArgumentParser()
    opts.add_argument("file",type=Path,nargs="?",default=DEFAULT)
    opts.add_argument("--engine",choices=["chrome","webkit","both"],default="both")
    args=opts.parse_args();doc=args.file.resolve()
    with sync_playwright() as pw:
        for engine in ("chrome","webkit"):
            if args.engine not in ("both",engine):continue
            b=pw.chromium.launch(channel="chrome") if engine=="chrome" else pw.webkit.launch()
            for w in (320,390,768,1280):
                test_minimum(b,w)
                print(engine,w,"short path, keyboard, copy, reset and reload passed",flush=True)
            for w in (390,1280):
                test_full(b,w)
                print(engine,w,"all answers, trials, note isolation and reversals passed",flush=True)
            static(b)
            print(engine,"script-free reading passed",flush=True)
            b.close()
    assert not errors,errors
