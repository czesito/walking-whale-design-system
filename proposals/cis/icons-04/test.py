"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import math

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-icons-04.html"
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
    assert p.locator("main .ww-engraving:visible").count()==24
    assert p.locator("main .ww-engraving use").first.evaluate("n=>n.getBBox().width>60")
    text=p.locator("main").inner_text()
    for key in ("B13","D10","K0B","B02","M0111","骨節"):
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
    assert L("#q-pose .ww-folio__preview:visible").count()==6 and L("#mast").is_visible()
    assert L("#count").inner_text()=="0 / 4"
    assert L("#copy").is_disabled() and L("#quick-copy").is_disabled()
    assert L("[data-q-fill]").get_attribute("width")=="0%"
    assert L("[data-q-fill]").evaluate(
        "n=>n.parentElement.getBoundingClientRect().height>=10&&n.parentElement.getBoundingClientRect().width>innerWidth*.65")
    hit("#view-result")
    assert L("#jumps button").count()==4 and L("#unanswered").is_visible()
    hit("#unanswered")
    assert L("#q-pose").is_visible()
    L("#q-pose [data-option=intact] input").press("Space")
    assert L("#count").inner_text()=="1 / 3"
    percent=round(100*math.log1p(24/3)/math.log(25))
    assert L("[data-q-percent]").inner_text()==str(percent)+"%"
    assert L("[data-q-meter]").get_attribute("aria-valuenow")==str(percent)
    assert L("[data-q-fill]").get_attribute("width")==str(percent)+"%"
    assert L("[data-q-savings]").inner_text()=="省下 1 題"
    assert L("#bar").bounding_box()["y"]==0
    hit("#advance")
    assert L("#q-proof").is_visible() and L("#signature").is_visible()
    assert "K0B 原稿" in L("#proof-ref").inner_text()
    assert L("#twins [data-signed]").evaluate_all(
        "ns=>ns.length===2&&ns.every(u=>u.getAttribute('href')==='#drawing-k0b-d13')")
    hit("#q-proof [data-option=approve]")
    assert L("#count").inner_text()=="2 / 2"
    assert L("[data-q-savings]").inner_text()=="省下 2 題"
    assert L("[data-q-percent]").inner_text()=="100%"
    hit("#advance")
    assert L("#jumps button").count()==2 and not L("#unanswered").is_visible()
    assert L("#reply").evaluate("n=>n.readOnly")
    text=L("#reply").input_value()
    assert "已答 2 題，共 2 題" in text and "K0B × D13（K0B 原稿）" in text and "可以，就用這一款定稿" in text
    assert "想再看的地方" not in text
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
    assert L("#count").inner_text()=="0 / 4" and L("#copy").is_disabled()
    hit("#q-pose [data-option=b02]")
    p.reload()
    assert L("#count").inner_text()=="0 / 4" and "B02" not in L("#reply").input_value()
    p.close()


def check_drawings(p):
    # Rasterize a wider area than the crop so that outlying ink can't hide.
    count,bad=p.evaluate("""async()=>{
      const nodes=[...document.querySelectorAll("g[id^=drawing-]")];
      const result=[],canvas=document.createElement("canvas");
      canvas.width=canvas.height=448;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      function expand(g){
        const n=g.cloneNode(true);
        n.removeAttribute("id");
        for(const u of n.querySelectorAll("use")){
          const ref=document.querySelector(u.getAttribute("href"));
          u.replaceWith(expand(ref));
        }
        return n;
      }
      for(const node of nodes){
        const im=new Image(),key=node.id.replace("drawing-","");
        const xml=new XMLSerializer().serializeToString(expand(node));
        im.src="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="448" height="448" viewBox="-6 -6 112 112">'+xml+'</svg>');
        await im.decode();
        ctx.clearRect(0,0,448,448);ctx.drawImage(im,0,0);
        const u=ctx.getImageData(0,0,448,448).data;
        let ink=0,r=0;
        for(let y=0;y<448;y++)for(let x=0;x<448;x++){
          if(u[4*(y*448+x)+3]<64)continue;
          ink++;
          r=Math.max(r,Math.hypot(x-223.5,y-223.5)/4);
        }
        if(ink<7000||r>47.8)result.push([key,ink,r]);
      }
      return [nodes.length,result];
    }""")
    assert count==24 and not bad,(count,bad)


def pair(p):
    L=p.locator
    hit=p.click
    before=L("#reply").input_value()
    hit("#view-report")
    assert L("#collection").is_visible() and L("#flow").is_hidden()
    assert L("#pick-left option").count()==24 and L("#pick-right option").count()==24
    p.select_option("#pick-right","b02-d08")
    hit("[data-select=compare][data-val=pixels]")
    p.wait_for_selector("#pixel-b02-d08[data-ready=true]",state="attached")
    assert L("#pixel-b02-d08 rect").count()>45
    assert L("#zoom-right").get_attribute("href")=="#pixel-b02-d08"
    hit("#switch-pair")
    assert L("#pick-left").input_value()=="b02-d08" and L("#pick-right").input_value()=="k0b-d13"
    p.select_option("#pick-right","b04-d09")
    hit("#origin-left")
    hit("[data-select=compare][data-val=overlay]")
    assert L("#zoom-left").evaluate("n=>n.parentNode.getAttribute('opacity')")==".26"
    assert L("#zoom-left").evaluate("n=>n.parentNode.getAttribute('transform')===document.getElementById('zoom-right').parentNode.getAttribute('transform')")
    hit("[data-select=layer][data-val=left]")
    assert L("#zoom-right").evaluate("n=>n.parentNode.getAttribute('opacity')")=="0"
    hit("[data-select=layer][data-val=right]")
    assert L("#zoom-left").evaluate("n=>n.parentNode.getAttribute('opacity')")=="0"
    hit("[data-select=compare][data-val=round]")
    assert L("#zoom-left").get_attribute("href")=="#round-k0b-d13"
    hit("#collection [data-night]")
    hit("#collection details:has([data-try]) summary")
    hit("[data-try=left]")
    p.wait_for_selector("#local-trial[href^='data:image/png']",state="attached")
    assert "K0B" in L("#tried").inner_text()
    hit("[data-try=clear]")
    assert not L("#local-trial").count()
    hit("#origin-left")
    assert L("#pick-left").input_value()=="k0b-d13"
    assert L("#reply").input_value()==before
    p.keyboard.press("Escape")
    assert L("#q-pose").is_visible()
    assert L("#q-pose [data-night]").is_checked()
    hit("#q-pose [data-night]")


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
    for size in ["native","cut","full"]:
        hit(f'#q-pose [data-select=poseView][data-val="{size}"]')
        if size=="native":
            assert L("#q-pose [data-actual]:visible").count()==6
            assert L("#q-pose [data-actual] svg").evaluate_all(
                "nodes=>nodes.every(n=>n.getBoundingClientRect().width===64)")
        else:
            prefix="#pose-" if size=="cut" else "#raw-"
            assert L("#q-pose [data-figure]").evaluate_all(
                "(ns,v)=>ns.every(u=>u.getAttribute('href')===v+u.dataset.figure+'-d13')",prefix)
    pair(p)
    hit("#advance");hit("#advance")
    assert L("#q-proof").is_visible() and L("#q-proof [value=approve]").is_disabled()
    assert L("#signature").is_hidden()
    hit("#need-key [data-go=pose]")
    hit("#q-pose [data-compare=b04-d09]")
    assert L("#pick-right").input_value()=="b04-d09"
    assert "M0111" in L("#label-right").inner_text()
    hit("#view-report");assert "0 題" in value()
    vote("pose","b13")
    hit("#advance")
    assert "B13" in L("#base-label").inner_text()
    hit("#q-detail [data-val=cut]")
    assert L("#q-detail [data-figure]").evaluate_all(
        "ns=>ns.length===4&&ns.every(n=>n.getAttribute('href')==='#detail-b13-'+n.dataset.figure)")
    vote("detail","d10")
    assert 50<int(L("[data-q-meter]").get_attribute("aria-valuenow"))<100
    hit("#inspect-detail")
    assert L("#pick-left").input_value()=="b13-d13" and L("#pick-right").input_value()=="b13-d10"
    assert "對照　" not in value()
    hit("#memo-pair");hit("#memo-pair")
    assert value().count("對照　B13 × D13 與 B13 × D10")==1
    hit("#view-report");assert L("#memo-detail").is_visible()
    hit("#advance")
    assert L("#proof-name").inner_text()=="B13 × D10"
    assert L("#twins [data-signed]").evaluate_all(
        "ns=>ns.length===2&&ns.every(u=>u.getAttribute('href')==='#drawing-b13-d10')")
    assert L("#signature [data-proof-size]").evaluate_all("ns=>ns.map(n=>n.getBoundingClientRect().width)")==[64,32,16]
    assert L("#signature [data-proof-size] use").evaluate_all(
        "ns=>ns.every(u=>u.getAttribute('href')==='#'+u.parentNode.dataset.proofSize+'-b13-d10')")
    hit("#proof-compare")
    assert L("#pick-left").input_value()=="k0b-d13" and L("#pick-right").input_value()=="b13-d10"
    assert L("[data-val=overlay]").get_attribute("aria-pressed")=="true"
    hit("#view-report")
    hit("#proof-zoom")
    p.wait_for_selector("#pixel-b13-d10[data-ready=true]",state="attached")
    assert L("#zoom-right").get_attribute("href")=="#pixel-b13-d10"
    hit("#view-report")
    vote("proof","refine");memo("proof","PROOF-MEMO")
    vote_approval="可以，就用這一款定稿"
    hit("#advance");vote("focus","tail");vote("focus","step");memo("focus","FOCUS-MEMO")
    hit("#advance")
    assert "已答 4 題，共 4 題" in value() and L("#unanswered").is_hidden()
    assert "FOCUS-MEMO" in value() and "PROOF-MEMO" in value()
    hit("#choices-overview summary");hit("#selected-results button")
    assert L("#add-pair").is_hidden()
    hit("#view-report");assert L("#result").is_visible()
    jump("proof");vote("proof","approve")
    assert vote_approval in value() and "FOCUS-MEMO" not in value() and "PROOF-MEMO" not in value()
    assert L("#count").inner_text()=="3 / 3"
    hit("#q-proof [data-drop]")
    jump("detail");vote("detail","d08")
    assert "B13 × D08" in value() and vote_approval not in value() and "FOCUS-MEMO" not in value()
    assert "對照　" not in value() and L("#memo-detail").evaluate("n=>n.readOnly")
    vote("detail","d10")
    assert vote_approval not in value() and "FOCUS-MEMO" in value()
    assert L("#q-detail [data-held]").is_visible()
    hit("#q-detail [data-use]")
    assert "對照　" in value()
    jump("pose");vote("pose","intact")
    assert "K0B 原稿" in value() and "對照　" not in value() and "FOCUS-MEMO" not in value()
    hit("#advance")
    assert L("#q-proof").is_visible()
    jump("pose");vote("pose","other")
    assert "M0111" not in value() and "B13" not in value()
    assert L("[data-q-savings]").inner_text()=="省下 2 題 · 少看 3 個選項"
    hit("#advance")
    assert L("#q-focus").is_visible() and L("#q-focus [value=bones]").is_disabled()
    vote("focus","unsure")
    jump("pose");vote("pose","b04");hit("#advance");vote("detail","d09");hit("#advance")
    assert L("#proof-ref").inner_text()=="M0111 原稿"
    assert "FOCUS-MEMO" not in value()
    vote("proof","approve");hit("#advance")
    assert vote_approval in value() and "B04 × D09（M0111 原稿）" in value()
    jump("pose");hit("#q-pose [data-clear]")
    assert L("#q-pose input:checked").count()==0 and vote_approval not in value()
    p.reload()
    memo("pose","只留意見 <example> & 字")
    hit("#view-result")
    assert "只留備註" in value() and "已答 0 題" in value() and "<example>" in value()
    p.evaluate("Object.defineProperty(navigator.clipboard,'writeText',{value:value=>window.saved=value})")
    hit("#copy");assert p.evaluate("window.saved")==value()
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
                print(engine,width,"registration, approval, holds, revisions and notes passed",flush=True)
            for width in (320,390,768,1280):
                short(b,width)
                print(engine,width,"short path, copy, storage, keyboard and reset passed",flush=True)
            b.close()
            assert not errors,errors
