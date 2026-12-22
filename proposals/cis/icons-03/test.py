"""Run the actual offline questionnaire in Chrome and WebKit, with no server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import math

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "ww-cis-icons-03.html"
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
    assert p.locator("main .ww-engraving:visible").count()==30
    assert p.locator("main .ww-engraving use").first.evaluate("n=>n.getBBox().width>60")
    text=p.locator("main").inner_text()
    for key in ("B01","P11","K0B","K4A","SL4","腳印"):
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
    assert L("#q-stance .ww-folio__preview:visible").count()==6 and L("#mast").is_visible()
    assert L("#count").inner_text()=="0 / 8"
    assert L("#copy").is_disabled() and L("#quick-copy").is_disabled()
    assert L("[data-q-fill]").get_attribute("width")=="0%"
    assert L("[data-q-fill]").evaluate(
        "n=>n.parentElement.getBoundingClientRect().height>=10&&n.parentElement.getBoundingClientRect().width>innerWidth*.65")
    hit("#view-result")
    assert L("#jumps button").count()==8 and L("#unanswered").is_visible()
    hit("#unanswered")
    assert L("#q-stance").is_visible()
    L("#q-stance [data-option=pass] input").press("Space")
    assert L("#count").inner_text()=="1 / 8"
    percent=round(100*math.log1p(24/8)/math.log(25))
    assert L("[data-q-percent]").inner_text()==str(percent)+"%"
    assert L("[data-q-meter]").get_attribute("aria-valuenow")==str(percent)
    assert L("[data-q-fill]").get_attribute("width")==str(percent)+"%"
    assert L("[data-q-savings]").inner_text()=="少看 6 個選項"
    assert L("#bar").bounding_box()["y"]==0
    for key in ["weight","mix","letter","trace"]:
        hit("#advance")
        hit(f"#q-{key} [data-option=pass]")
    hit("#advance")
    assert L("#q-choice").is_visible()
    assert L("#q-choice .ww-folio__preview:visible").count()==1
    assert L("#q-choice [data-option=k0b]").is_visible()
    hit("#past summary")
    assert L("#q-choice .ww-folio__preview:visible").count()==6
    hit("#q-choice [data-option=sl4]")
    assert "SL4" in L("#reply").input_value()
    hit("#q-choice [data-option=none]")
    assert L("#count").inner_text()=="6 / 6"
    assert L("[data-q-savings]").inner_text()=="省下 2 題 · 少看 24 個選項"
    assert L("[data-q-percent]").inner_text()=="100%"
    hit("#advance")
    assert L("#jumps button").count()==6 and not L("#unanswered").is_visible()
    assert L("#reply").evaluate("n=>n.readOnly")
    text=L("#reply").input_value()
    assert "已答 6 題，共 6 題" in text and "SL4" not in text and "縮小時的取捨" not in text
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
    hit("#q-stance [data-option=b02]")
    p.reload()
    assert L("#count").inner_text()=="0 / 8" and "B02" not in L("#reply").input_value()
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
    assert count==102 and not bad,(count,bad)


def pair(p):
    L=p.locator
    hit=p.click
    before=L("#reply").input_value()
    hit("#view-report")
    assert L("#collection").is_visible() and L("#flow").is_hidden()
    assert L("#pick-left option").count()==30 and L("#pick-right option").count()==30
    p.select_option("#pick-right","sl1")
    hit("[data-select=compare][data-val=pixels]")
    p.wait_for_selector("#pixel-sl1[data-ready=true]",state="attached")
    assert L("#pixel-sl1 rect").count()>45
    assert L("#zoom-right").get_attribute("href")=="#pixel-sl1"
    hit("#switch-pair")
    assert L("#pick-left").input_value()=="sl1" and L("#pick-right").input_value()=="k0b"
    p.select_option("#pick-right","b04")
    hit("#origin-left")
    hit("[data-select=compare][data-val=overlay]")
    assert L("#zoom-left").evaluate("n=>n.parentNode.getAttribute('opacity')")==".26"
    assert L("#zoom-left").evaluate("n=>n.parentNode.getAttribute('transform')===document.getElementById('zoom-right').parentNode.getAttribute('transform')")
    hit("[data-select=layer][data-val=left]")
    assert L("#zoom-right").evaluate("n=>n.parentNode.getAttribute('opacity')")=="0"
    hit("[data-select=layer][data-val=right]")
    assert L("#zoom-left").evaluate("n=>n.parentNode.getAttribute('opacity')")=="0"
    hit("[data-select=compare][data-val=round]")
    assert L("#zoom-left").get_attribute("href")=="#round-k0b"
    hit("#collection [data-night]")
    hit("#collection details:has([data-try]) summary")
    hit("[data-try=left]")
    p.wait_for_selector("#local-trial[href^='data:image/png']",state="attached")
    assert "K0B" in L("#tried").inner_text()
    hit("[data-try=clear]")
    assert not L("#local-trial").count()
    hit("#origin-left")
    assert L("#pick-left").input_value()=="k0b"
    assert L("#reply").input_value()==before
    p.keyboard.press("Escape")
    assert L("#q-stance").is_visible()
    assert L("#q-stance [data-night]").is_checked()
    hit("#q-stance [data-night]")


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
    for size in ["round","tab","large"]:
        hit(f'#q-stance [data-select=lens][data-val="{size}"]')
        assert L(f"#q-stance [data-size={size}]:visible").count()==6
        if size=="tab":
            assert L("#q-stance [data-size=tab] svg").evaluate_all("nodes=>nodes.every(n=>n.getBoundingClientRect().width===16)")
    pair(p)
    hit("#open-lab")
    assert L("#q-mix").is_visible()
    hit("#view-result")
    assert "已答 0 題" in value()
    hit("#unanswered")
    vote("stance","b04");vote("stance","b06");hit("#advance")
    vote("weight","b08");hit("#advance")
    p.select_option("#start","b04")
    assert L("#from").get_attribute("href")=="#drawing-b04"
    assert L("#live").get_attribute("href")=="#drawing-m0110"
    hit("#keep-mix")
    assert "M0110（同 B04）" in value()
    hit('[data-select=axis3][data-val="1"]')
    assert "M0111" not in value()
    hit("#look-mix")
    assert L("#pick-left").input_value()=="b04" and L("#pick-right").input_value()=="m0111"
    hit("[data-select=compare][data-val=pixels]")
    p.wait_for_selector("#pixel-m0111[data-ready=true]",state="attached")
    hit("#view-report")
    assert "M0111" not in value()
    hit("#keep-mix");hit('[data-select=axis0][data-val="1"]');hit("#keep-mix")
    assert "M0111" in value() and "M1111" in value()
    assert L("#saved-mixes strong").count()==3
    hit("#from-reset")
    assert L("#live-id").inner_text()=="M0110"
    L("#saved-mixes button[aria-label^='用這款試拼 M1111']").click()
    assert L("#live-id").inner_text()=="M1111"
    hit("#advance");vote("letter","p05")
    hit("#advance");vote("trace","p11")
    hit("#advance");vote("role","own");memo("role","FOOT-MEMO")
    assert "P05" in L("#role-links").inner_text() and "P11" in L("#role-links").inner_text()
    hit("#advance")
    assert L("#favourites label:visible").count()==8
    assert L("#favourites [data-option=b04]").count()==1
    assert L("#favourites [data-option=m0110]").count()==0
    for key in ("m1111","b08","p11"):
        assert L(f"#favourites [data-option={key}] svg").evaluate_all(
            "ns=>ns.map(n=>n.getBoundingClientRect().width)")==[16,32,64]
    hit("[data-select=crop][data-val=square]")
    assert L("#q-choice [data-option=m1111] use").evaluate_all(
        "ns=>ns.every(n=>n.getAttribute('href')==='#drawing-m1111')")
    hit("[data-select=crop][data-val=circle]")
    vote("choice","m1111");memo("choice","MIX-MEMO")
    assert 87.5<int(L("[data-q-meter]").get_attribute("aria-valuenow"))<100
    hit("#advance")
    assert "M1111" in L("#your-head").inner_text()
    assert L("#head-sample use").get_attribute("href")=="#round-m1111"
    assert L("#tab-sample use").get_attribute("href")=="#drawing-m1111"
    assert L("#final-pixel").get_attribute("href")=="#pixel-m1111"
    p.wait_for_selector("#pixel-m1111[data-ready=true]",state="attached")
    hit("#see-pair")
    assert L("#pick-right").input_value()=="m1111"
    hit("#view-report")
    vote("finish","space");memo("finish","SIZE-MEMO")
    hit("#advance")
    assert "已答 8 題，共 8 題" in value() and L("#unanswered").is_hidden()
    assert L("#selected-results button").count()==7
    hit("#choices-overview summary")
    L("#selected-results button").first.click()
    hit("#collection [data-close-compare]:visible >> nth=0")
    assert L("#result").is_visible()
    jump("mix");hit("#keep-mix")
    assert "M1111" not in value() and "SIZE-MEMO" not in value() and "MIX-MEMO" not in value()
    hit("#keep-mix")
    assert "SIZE-MEMO" in value() and "MIX-MEMO" not in value()
    jump("choice")
    assert L("#q-choice [data-held]").is_visible()
    assert L("#memo-choice").evaluate("n=>n.readOnly")
    hit("#q-choice [data-use]")
    assert "MIX-MEMO" in value()
    vote("choice","p11")
    hit("#q-choice [data-drop]")
    assert "MIX-MEMO" not in value() and "SIZE-MEMO" not in value()
    jump("finish");vote("finish","merge");memo("finish","P11-MEMO")
    jump("role");vote("role","borrow")
    assert "P11-MEMO" not in value() and "FOOT-MEMO" not in value()
    assert L("#q-choice [data-option=p11] input").is_disabled()
    vote("role","own");hit("#q-role [data-use]")
    assert "P11-MEMO" in value() and "FOOT-MEMO" in value()
    jump("letter");vote("letter","pass");jump("trace");vote("trace","pass")
    assert "FOOT-MEMO" not in value() and "P11-MEMO" not in value()
    hit("#view-result")
    assert L("[data-jump=role]").count()==0
    jump("trace");vote("trace","p11")
    assert "FOOT-MEMO" in value() and "P11-MEMO" in value()
    jump("stance");hit("#q-stance [data-clear]")
    assert L("#q-stance input[name=stance]:checked").count()==0
    p.reload()
    assert "FOOT-MEMO" not in value()
    memo("stance","只留意見 <example> & 字")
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
                print(engine,width,"marks, overlays, shared drawing, revisions and notes passed",flush=True)
            for width in (320,390,768,1280):
                short(b,width)
                print(engine,width,"short path, copy, storage, keyboard and reset passed",flush=True)
            b.close()
            assert not errors,errors
