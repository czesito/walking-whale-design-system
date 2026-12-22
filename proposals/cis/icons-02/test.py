"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import math

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-icons-02.html"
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


def static(b):
    p=launch(b,390,False)
    assert p.locator("#bar").is_hidden() and p.locator("#flow").is_hidden()
    assert p.locator("main .ww-engraving:visible").count()==25
    assert p.locator("main .ww-engraving use").first.evaluate("n=>n.getBBox().width>80")
    text=p.locator("main").inner_text()
    for key in ("SL9","WW8","K4B","K0C","讀法"):
        assert key in text
    assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
    p.close()


def short(b,w):
    p=launch(b,w)
    L=p.locator

    def hit(selector):
        if w<640:
            L(selector).tap()
        else:
            L(selector).click()

    assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert p.evaluate("new Set([...document.querySelectorAll('[id]')].map(n=>n.id)).size===document.querySelectorAll('[id]').length")
    assert p.evaluate("document.fonts.size===5&&[...document.fonts].every(f=>['unloaded','loaded'].includes(f.status))")
    assert L("#q-slash .ww-folio__preview:visible").count()==9 and L("#mast").is_visible()
    assert L("#count").inner_text()=="0 / 8"
    assert L("#copy").is_disabled() and L("#quick-copy").is_disabled()
    assert L("[data-q-fill]").get_attribute("width")=="0%"
    assert L("[data-q-fill]").evaluate(
        "n=>n.parentElement.getBoundingClientRect().height>=10&&n.parentElement.getBoundingClientRect().width>innerWidth*.65")
    hit("#view-result")
    assert L("#jumps button").count()==8 and L("#unanswered").is_visible()
    hit("#unanswered")
    assert L("#q-slash").is_visible()
    L("#q-slash [data-option=pass] input").press("Space")
    assert L("#count").inner_text()=="1 / 8"
    percent=round(100*math.log1p(24/8)/math.log(25))
    assert L("[data-q-percent]").inner_text()==str(percent)+"%"
    assert L("[data-q-meter]").get_attribute("aria-valuenow")==str(percent)
    assert L("[data-q-fill]").get_attribute("width")==str(percent)+"%"
    assert L("[data-q-savings]").inner_text()=="少看 9 個選項"
    assert L("#bar").bounding_box()["y"]==0
    for key in ["roman","sea","curl"]:
        hit("#advance")
        hit(f"#q-{key} [data-option=pass]")
    hit("#advance")
    assert L("#q-tab").is_visible()
    assert L("#q-tab .ww-folio__preview:visible").count()==25
    hit("#q-tab [data-option=new]")
    assert L("#count").inner_text()=="5 / 5"
    assert L("[data-q-savings]").inner_text()=="省下 3 題"
    assert L("[data-q-percent]").inner_text()=="100%"
    hit("#advance")
    assert L("#jumps button").count()==5 and not L("#unanswered").is_visible()
    assert L("#reply").evaluate("n=>n.readOnly")
    text=L("#reply").input_value()
    assert "已答 5 題，共 5 題" in text and "SL1" not in text and "頭像首選" not in text
    assert L("#quick-copy").is_visible()
    hit("#quick-copy")
    assert "全選" in L("#copied").inner_text()
    assert L("#reply").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    hit("#select")
    hit("#result .ww-columns__second details summary")
    hit("#cancel")
    assert L("#reply").input_value()==text
    hit("#result .ww-columns__second details summary")
    hit("#reset")
    assert L("#count").inner_text()=="0 / 8" and L("#copy").is_disabled()
    hit("#q-slash [data-option=sl2]")
    p.reload()
    assert L("#count").inner_text()=="0 / 8" and "SL2" not in L("#reply").input_value()
    p.close()


def check_drawings(p):
    # Measure each native path inside the artwork's coordinate system.
    # Assess the ink, not the corners of the SVG viewport or the guide circle.
    count,bad=p.evaluate("""async()=>{
      const nodes=[...document.querySelectorAll("g[id^=drawing-]")];
      const result=[],canvas=document.createElement("canvas");
      canvas.width=canvas.height=400;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      for(const node of nodes){
        const im=new Image(),key=node.id.replace("drawing-","");
        im.src="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">'+node.innerHTML+'</svg>');
        await im.decode();
        ctx.clearRect(0,0,400,400);ctx.drawImage(im,0,0);
        const u=ctx.getImageData(0,0,400,400).data;
        const g=document.querySelector("#round-"+key+" > g");
        const m=g?.transform.baseVal.consolidate().matrix;
        let ink=0,margin=400,r=0;
        for(let y=0;y<400;y++)for(let x=0;x<400;x++){
          if(u[4*(y*400+x)+3]<128)continue;
          ink++;
          margin=Math.min(margin,x,y,399-x,399-y);
          if(m)r=Math.max(r,Math.hypot(m.a*(x+.5)/4+m.e-50,m.d*(y+.5)/4+m.f-50));
        }
        if(ink<15000||ink>80000||margin<2||(!key.endsWith("-16")&&(!m||r<37||r>45.9)))result.push([key,ink,margin,r]);
      }
      return [nodes.length,result];
    }""")
    assert count==75 and not bad,(count,bad)


def pair(p):
    L=p.locator
    hit=p.click
    before=L("#reply").input_value()
    hit("#view-report")
    assert L("#collection").is_visible() and L("#flow").is_hidden()
    assert L("#pick-left option").count()==25 and L("#pick-right option").count()==25
    p.select_option("#pick-right","sl1")
    hit("[data-select=compare][data-val=pixels]")
    p.wait_for_selector("#pixel-sl1[data-ready=true]",state="attached")
    assert L("#pixel-sl1 rect").count()>45
    assert L("#zoom-right").get_attribute("href")=="#pixel-sl1"
    hit("#switch-pair")
    assert L("#pick-left").input_value()=="sl1" and L("#pick-right").input_value()=="k4"
    p.select_option("#pick-right","k0")
    assert L("#collection [data-native-png]:visible").count()==1
    hit("#collection [data-night]")
    assert L("#collection [data-native-png]:visible").count()==0
    hit("#collection details:has([data-try]) summary")
    hit("[data-try=left]")
    p.wait_for_selector("#local-trial[href^='data:image/png']",state="attached")
    assert "SL1" in L("#tried").inner_text()
    hit("[data-try=clear]")
    assert not L("#local-trial").count()
    hit("#origin-left")
    assert L("#pick-left").input_value()=="k4"
    assert L("#reply").input_value()==before
    p.keyboard.press("Escape")
    assert L("#q-slash").is_visible()
    assert L("#q-slash [data-night]").is_checked()
    hit("#q-slash [data-night]")


def full(b,w):
    p=launch(b,w)
    L=p.locator
    hit=p.click

    def vote(q,v):
        hit(f"#q-{q} [data-option={v}]")

    def value():
        return L("#reply").input_value()

    def jump(q):
        if not L("#result").is_visible():
            hit("#view-result")
        hit(f"[data-jump={q}]")

    def memo(q,text):
        if not L(f"#memo-{q}").is_visible():
            hit(f"#memo-panel-{q} summary")
        L(f"#memo-{q}").fill(text)

    if w==390:
        check_drawings(p)
    for size in (32,16,64):
        hit(f'#q-slash [data-select=lens][data-val="{size}"]')
        assert L("#q-slash [data-lens]").evaluate_all(
            "([a,...rest],s)=>rest.length===8&&[a,...rest].every(n=>n.getAttribute('href').endsWith('-'+s)&&n.getBBox().width>72)",size)
    hit("#q-slash [data-val=round]")
    assert L("#q-slash [data-circles]:visible").count()==9
    assert L("#copy").is_disabled()
    vote("slash","sl1")
    vote("slash","sl7")
    pair(p)
    for key,v in (("roman","ww3"),("sea","k4b"),("curl","k0a")):
        hit("#advance")
        vote(key,v)
    hit("#advance")
    assert L("#q-avatar .ww-folio__preview:visible").count()==5
    assert L("#q-avatar [data-option=sl2] input").is_disabled()
    assert L("#q-avatar [data-option=sl7] [data-crop]").evaluate_all(
        "nodes=>nodes.map(n=>Math.round(n.getScreenCTM().a*100)).join(',')==='32,64'")
    hit("[data-select=crop][data-val=square]")
    assert L("#q-avatar [data-option=sl7] use").first.get_attribute("href")=="#drawing-sl7-32"
    hit("[data-select=crop][data-val=circle]")
    vote("avatar","sl7");memo("avatar","HEAD-MEMO")
    hit("#advance")
    assert L("#q-tab .ww-folio__preview:visible").count()==6
    assert L("#tab-favourites label").first.get_attribute("data-option")=="k4"
    assert L("#tab-favourites label").nth(1).get_attribute("data-option")=="sl7"
    hit("#tab-rest summary")
    assert L("#q-tab .ww-folio__preview:visible").count()==25
    assert L("#q-tab [data-option=ww3] svg").first.bounding_box()["width"]==16
    hit("[data-select=detail][data-val=pixels]")
    p.wait_for_function("document.querySelectorAll('[id^=pixel-][data-ready=true]').length===25")
    assert L("#font-warning").is_hidden()
    vote("tab","ww6")
    hit("#advance")
    vote("meaning","letter");vote("meaning","with")
    memo("meaning","SLASH-MEMO")
    assert 87.5<int(L("[data-q-meter]").get_attribute("aria-valuenow"))<100
    hit("#advance")
    assert "SL7" in L("#your-head").inner_text() and "WW6" in L("#your-tab").inner_text()
    assert L("#head-sample use").get_attribute("href")=="#round-sl7-64"
    hit("#see-pair")
    assert L("#pick-left").input_value()=="sl7" and L("#pick-right").input_value()=="ww6"
    hit("#view-report")
    vote("finish","together")
    memo("finish","PAIR-MEMO")
    hit("#advance")
    assert "已答 8 題，共 8 題" in value()
    assert L("#unanswered").is_hidden()
    assert L("#selected-results button").count()==6
    hit("#choices-overview summary")
    L("#selected-results button").first.click()
    hit("#collection [data-close-compare]:visible >> nth=0")
    assert L("#result").is_visible()
    jump("tab");vote("tab","sl7")
    assert "PAIR-MEMO" not in value()
    assert not L("#q-finish [data-option=together]").is_visible()
    jump("finish")
    assert L("#q-finish [data-option=together] input").is_disabled()
    vote("finish","fine")
    jump("tab")
    if L("#q-tab [data-option=ww6]").is_hidden():
        hit("#tab-rest summary")
    vote("tab","ww6")
    assert "PAIR-MEMO" in value()
    jump("slash");vote("slash","pass")
    assert "SLASH-MEMO" not in value() and "HEAD-MEMO" not in value() and "PAIR-MEMO" not in value()
    hit("#view-result")
    assert L("[data-jump=meaning]").count()==0
    jump("slash");vote("slash","sl1");vote("slash","sl7")
    assert "SLASH-MEMO" in value() and "HEAD-MEMO" not in value()
    jump("avatar")
    assert L("#q-avatar [data-held]").is_visible()
    assert L("#memo-avatar").evaluate("n=>n.readOnly")
    hit("#q-avatar [data-use]")
    assert "HEAD-MEMO" in value()
    vote("avatar","ww3")
    hit("#q-avatar [data-drop]")
    assert "HEAD-MEMO" not in value()
    jump("slash")
    hit("#q-slash [data-clear]")
    assert L("#q-slash input[name=slash]:checked").count()==0
    p.reload()
    assert "SLASH-MEMO" not in value()
    memo("slash","只留意見 <example> & 字")
    hit("#view-result")
    assert "只留備註" in value() and "已答 0 題" in value() and "<example>" in value()
    p.evaluate("Object.defineProperty(navigator.clipboard,'writeText',{value:value=>window.saved=value})")
    hit("#copy")
    assert p.evaluate("window.saved")==value()
    p.close()


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("file",type=Path,nargs="?",default=DEFAULT)
    args.add_argument("--engine",choices=["chrome","webkit","both"],default="both")
    options=args.parse_args()
    doc=options.file.resolve()
    with sync_playwright() as pw:
        for engine in ("chrome","webkit"):
            if options.engine not in ("both",engine):
                continue
            b=pw.webkit.launch() if engine=="webkit" else pw.chromium.launch(channel="chrome")
            static(b)
            print(engine,"script-free reading passed",flush=True)
            for width in (390,1280):
                full(b,width)
                print(engine,width,"glyphs, trials, independent pairing, revisions and notes passed",flush=True)
            for width in (320,390,768,1280):
                short(b,width)
                print(engine,width,"short path, copy, storage, keyboard and reset passed",flush=True)
            b.close()
            assert not errors,errors
