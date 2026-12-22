"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import math
from urllib.parse import unquote_to_bytes

LIB=Path(__file__).resolve().parents[3]/"assets/graphics"

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-icons-01.html"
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


def check_static(b):
    p=launch(b,390,False)
    assert p.locator("#bar").is_hidden() and p.locator("#flow").is_hidden()
    assert p.locator("main .ww-engraving:visible").count()==9
    assert p.locator("main .ww-engraving use").first.evaluate("n=>n.getBBox().width>80")
    assert "K5" in p.locator("main").inner_text()
    p.close()


def check_round(p):
    # The guide circle must stay separate from every inked pixel, including
    # the raised tail and the points of the W. Measure at 4x drawing units.
    p.click("[data-select=lens][data-val=avatar]")
    result=p.locator("#q-seeds [data-round]:visible").evaluate_all("""async nodes=>{
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=400;
        const ctx=canvas.getContext("2d",{willReadFrequently:true}),failures=[];
        for (const n of nodes) {
            // A nested SVG's bounding box only covers its painted children.
            const m=n.getScreenCTM(),d={width:m.a*100,height:m.d*100},width=Number(n.getAttribute("width"));
            const g=n.querySelector("g").cloneNode(true),u=g.querySelector("use");
            const id=u.getAttribute("href");
            u.replaceWith(document.querySelector(id).cloneNode(true));
            const image=new Image();
            image.src="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">'+g.outerHTML+'</svg>');
            await image.decode();
            ctx.clearRect(0,0,400,400);ctx.drawImage(image,0,0);
            const data=ctx.getImageData(0,0,400,400).data;
            let radius=0;
            for(let y=0;y<400;y++)for(let x=0;x<400;x++){
                if(data[4*(y*400+x)+3]>127)radius=Math.max(radius,Math.hypot(x-199.5,y-199.5)/4);
            }
            if(Math.abs(d.width-width)>.01||Math.abs(d.height-width)>.01||radius<39||radius>45.25){
                failures.push([id,d.width,d.height,radius]);
            }
        }
        return [nodes.length,failures];
    }""")
    assert result==[12,[]],result
    assert p.locator("#count").inner_text()=="0 / 7"


def check_short(b,width):
    p=launch(b,width)
    find=p.locator

    def hit(selector):
        if width<640:
            find(selector).tap()
        else:
            find(selector).click()

    assert find("#count").inner_text()=="0 / 7"
    assert find("#copy").is_disabled()
    assert find("[data-q-fill]").get_attribute("width")=="0%"
    assert find("[data-q-fill]").evaluate(
        "n=>n.parentElement.getBoundingClientRect().height>=10&&n.parentElement.getBoundingClientRect().width>innerWidth*.65")
    assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert p.evaluate("new Set([...document.querySelectorAll('[id]')].map(n=>n.id)).size===document.querySelectorAll('[id]').length")
    assert p.evaluate("document.fonts.size===5&&[...document.fonts].every(f=>['unloaded','loaded'].includes(f.status))")
    hit("#view-result")
    assert find("#jumps button").count()==7 and find("#unanswered").is_visible()
    hit("#unanswered")
    assert find("#q-seeds").is_visible()
    find("#q-seeds [data-option=later] input").press("Space")
    assert find("#count").inner_text()=="1 / 4"
    percent=round(100*math.log1p(24/4)/math.log(25))
    assert find("[data-q-percent]").inner_text()==str(percent)+"%"
    assert find("[data-q-meter]").get_attribute("aria-valuenow")==str(percent)
    assert find("[data-q-fill]").get_attribute("width")==str(percent)+"%"
    assert find("[data-q-savings]").inner_text()=="省下 3 題"
    assert find("#bar").bounding_box()["y"]==0
    hit("#advance")
    assert find("#q-review").is_visible()
    hit("#q-review [data-option=ok]")
    assert find("#count").inner_text()=="2 / 2"
    assert find("[data-q-percent]").inner_text()=="100%"
    assert find("[data-q-savings]").inner_text()=="省下 5 題"
    hit("#advance")
    assert find("#jumps button").count()==2 and find("#unanswered").is_hidden()
    assert find("#reply").get_attribute("readonly") is not None
    text=find("#reply").input_value()
    assert "已答 2 題，共 2 題" in text and "K2" not in text
    hit("#copy")
    assert "全選" in find("#copied").inner_text()
    assert find("#reply").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    hit("#select")
    hit("#result details summary")
    hit("#cancel")
    assert text==find("#reply").input_value()
    hit("#result details summary")
    hit("#reset")
    assert find("#count").inner_text()=="0 / 7" and find("#copy").is_disabled()
    hit("#q-seeds [data-option=tabonly]")
    hit("#advance")
    assert find("#q-tab").is_visible()
    hit("#q-tab [data-option=k4]")
    p.reload()
    assert find("#count").inner_text()=="0 / 7" and "K4" not in find("#reply").input_value()
    p.close()


def download(a,file):
    assert a.get_attribute("download")==file.name
    data=a.get_attribute("href")
    assert data.startswith("data:image/svg+xml")
    assert unquote_to_bytes(data.partition(",")[2])==file.read_bytes()


def check_library(p):
    find=p.locator
    hit=p.click
    before=find("#reply").input_value()
    hit("#view-report")
    assert find("#collection").is_visible() and find("#flow").is_hidden()
    assert find("[data-symbol]:visible").count()==30
    find("#lookup").fill("分享")
    assert find("[data-symbol]:visible").count()==1
    hit("[data-symbol=share]")
    hit('[data-select=scale][data-val="16"]')
    hit("#lib-dark")
    download(find("#icon-download"),LIB/"actions/share-16.svg")
    hit("#compare-title")
    assert "延伸稿" in find("#symbol-origin").inner_text()
    assert find("#name-next").inner_text()=="開啟外部連結"
    assert find("#symbol-this svg").bounding_box()["y"]==find("#symbol-next svg").bounding_box()["y"]
    assert find("#symbol-next svg").bounding_box()["width"]==16
    hit("#copy-svg")
    assert "全選" in find("#svg-status").inner_text()
    assert find("#inline-source").evaluate("n=>n.selectionEnd===n.value.length")
    p.keyboard.press("Escape")
    assert find("#inspect").is_hidden() and find("#collection").is_visible()
    hit("[data-select=shelf][data-val=M2]")
    assert find("[data-symbol]:visible").count()==6
    hit("[data-symbol=bowl]")
    hit('[data-select=scale][data-val="32"]')
    download(find("#icon-download"),LIB/"categories/bowl-32.svg")
    hit("#return-grid")
    hit("[data-select=shelf][data-val=U2]")
    assert find("[data-symbol]:visible").count()==24
    find("#lookup").fill("xyzxyz")
    hit("#no-results")
    assert find("[data-symbol]:visible").count()==30
    hit("[data-select=shelf][data-val=P2]")
    hit("[data-select=subject][data-val=pen]")
    hit("[data-select=scene][data-val=detail]")
    hit("#art-dark")
    download(find("#plate-download"),LIB/"illustrations/pen-detail-abyss.svg")
    hit("[data-select=frame][data-val=waterline]")
    download(find("#plate-download"),LIB/"illustrations/pen-waterline-abyss.svg")
    assert find("[data-select=scene][data-val=detail]").get_attribute("aria-pressed")=="true"
    find("#artwork").evaluate("n=>n.decode()")
    p.keyboard.press("Escape")
    assert find("#flow").is_visible() and find("#reply").input_value()==before


def check_full(b,width):
    p=launch(b,width)
    find=p.locator
    hit=p.click

    def option(q,value):
        hit(f"#q-{q} [data-option={value}]")

    def reply():
        return find("#reply").input_value()

    def jump(q):
        if not find("#result").is_visible():
            hit("#view-result")
        hit(f"[data-jump={q}]")

    def memo(q,text):
        if not find(f"#memo-{q}").is_visible():
            hit(f"#memo-panel-{q} summary")
        find(f"#memo-{q}").fill(text)

    for n in (16,32,64):
        hit(f'#q-seeds [data-select=lens][data-val="{n}"]')
        assert find("#q-seeds [data-badge] use").evaluate_all("""(nodes,size)=>nodes.length===6&&nodes.every(node=>{
          const b=node.getBBox();
          return node.getAttribute("href").endsWith("-"+size)&&b.width>73&&b.height>60&&
            b.x>=1.9&&b.x+b.width<=98.1&&b.y>=1.9&&b.y+b.height<=98.1
        })""",n)
    check_round(p)
    hit("#q-seeds [data-night]")
    assert find("#q-seeds [data-ground].ww-on-dark").count()==6 and find("#copy").is_disabled()
    option("seeds","k2")
    assert find("#count").inner_text()=="1 / 6"
    option("seeds","k3")
    hit("#advance")
    assert find("#q-first [data-compare]:visible").count()==2
    assert find("#q-first [data-option=k0] input").is_disabled()
    assert find("#q-first [data-compare=k2] svg:visible").evaluate_all(
        "nodes=>nodes.map(n=>n.getBoundingClientRect().width).join(',')==='32,64'")
    hit("[data-select=crop][data-val=round]")
    assert find("#q-first [data-round]:visible").count()==4
    assert find("#count").inner_text()=="1 / 7"
    option("first","k3")
    memo("first","FOCUS-MEMO")
    hit("#q-first [data-next]")
    assert find("#q-tab [data-old-png]").is_hidden()
    hit("#q-tab [data-night]")
    assert find("#q-tab [data-old-png]").is_visible()
    assert find("#q-tab svg[width='16']:visible").count()==5
    assert find("#q-tab svg[width='48']:visible").count()==6
    option("tab","k3")
    hit("#advance")
    assert "K3" in find("#feature-name").inner_text()
    hit("[data-select=feature][data-val=k5]")
    hit('[data-select=draftScale][data-val="16"]')
    assert find("[data-badge=focus] use").get_attribute("href")=="#badge-k5-16"
    assert "K5" not in reply()
    option("change","step")
    hit("#advance")
    option("review","symbols")
    option("review","framing")
    check_library(p)
    hit("#advance")
    assert find("#q-confusion").is_visible()
    assert not find("[data-answer-key]:visible").count()
    hit("#reveal")
    assert find("[data-answer-key]:visible").count()==12
    hit('[data-select=duo][data-val="16"]')
    assert find("[data-duo] svg[width='16']").count()==12
    option("confusion","set0")
    memo("confusion","PAIR-MEMO")
    assert "排序／清單檢視" in reply()
    pct=int(find("[data-q-meter]").get_attribute("aria-valuenow"))
    assert 6/7*100<pct<100
    hit("#advance")
    hit("[data-select=place][data-val=index]")
    assert find("[data-inline-art]:visible use[href^='#water-']").count()==3
    hit("#water")
    assert find("[data-inline-art]:visible use[href^='#art-']").count()==3
    assert "水線使用場合" not in reply()
    option("contexts","turn")
    hit("#advance")
    assert "已答 7 題，共 7 題" in reply()
    assert find("[data-q-meter]").get_attribute("aria-valuenow")=="100"
    assert find("#jumps button").count()==7
    jump("seeds")
    option("seeds","k3")
    assert "FOCUS-MEMO" not in reply()
    option("seeds","k1")
    assert "FOCUS-MEMO" not in reply()
    hit("#advance")
    assert find("#q-first [data-held]").is_visible()
    assert find("#memo-first").evaluate("n=>n.readOnly")
    option("first","k2")
    hit("#q-first [data-use]")
    assert "FOCUS-MEMO" in reply()
    jump("review")
    option("review","ok")
    assert "PAIR-MEMO" not in reply() and "排序" not in reply() and "水線使用場合" not in reply()
    hit("#view-result")
    assert not find("[data-jump=confusion]").count()
    jump("review")
    option("review","unsure")
    assert "PAIR-MEMO" in reply() and "恢復 2 題" in find("#notice").inner_text()
    jump("confusion")
    option("confusion","clear")
    hit("#q-confusion [data-drop]")
    assert "PAIR-MEMO" not in reply() and find("#memo-confusion").input_value()==""
    jump("seeds")
    option("seeds","later")
    assert "FOCUS-MEMO" not in reply() and "K3" not in reply()
    p.reload()
    memo("seeds","只留一段話 <sample> & 字")
    hit("#view-result")
    assert "只留備註" in reply() and "已答 0 題" in reply() and "<sample>" in reply()
    assert not find("#copy").is_disabled()
    p.evaluate("Object.defineProperty(navigator.clipboard, 'writeText', {value: text=>window.copiedText=text})")
    hit("#copy")
    assert p.evaluate("window.copiedText")==reply()
    p.close()


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("file",type=Path,nargs="?",default=DEFAULT)
    args.add_argument("--engine",choices=["chrome","webkit","both"],default="both")
    opts=args.parse_args()
    doc=opts.file.resolve()
    with sync_playwright() as pw:
        for engine in ("chrome","webkit"):
            if opts.engine not in ("both",engine):
                continue
            b=pw.chromium.launch(channel="chrome") if engine=="chrome" else pw.webkit.launch()
            for width in (320,390,768,1280):
                check_short(b,width)
                print(engine,width,"short path, reset, keyboard, fallback and reload passed",flush=True)
            for width in (390,1280):
                check_full(b,width)
                print(engine,width,"full path, sizes, library, downloads, notes and reversals passed",flush=True)
            check_static(b)
            print(engine,"script-free reading passed",flush=True)
            b.close()
            assert not errors,errors
