"""Compare the shipped HTML to approved review 02, then check script-free use."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import argparse
from playwright.sync_api import sync_playwright
from package import ROOT, OUT, NAME, write_or_check

MASTER = ROOT / "components/prose/reading-en.html"
# Positions are relative to the paper. This ignores the removed questionnaire.
METRICS = """() => {
  const article=document.querySelector('article.ww-reading');
  const rect=article.getBoundingClientRect();
  const rows=[];
  const offset=box=>[box.left-rect.left,box.top-rect.top,box.width,box.height];
  for(const node of article.querySelectorAll('img, p, h1, h2, h3, span, em, time, footer, .ww-prose')){
    const s=getComputedStyle(node);
    const lines=[];
    for(const child of node.childNodes){
      if(child.nodeType!==Node.TEXT_NODE || !child.textContent.trim())continue;
      const range=document.createRange();
      range.selectNodeContents(child);
      for(const box of range.getClientRects())lines.push(...offset(box));
    }
    const type=node.tagName==='IMG'?[]:[s.fontFamily,s.fontWeight,s.fontStyle,
      s.fontSize,s.lineHeight,s.letterSpacing,s.textTransform,s.color];
    rows.push([node.tagName,node.classList.item(0),node.textContent.trim(),type,
               [...offset(node.getBoundingClientRect()),...lines]]);
  }
  return rows;
}"""


def page(browser,w,js=True):
    p=browser.new_page(viewport=dict(width=w,height=910),is_mobile=w<640,has_touch=w<640,
                       java_script_enabled=js,reduced_motion="reduce")
    p.set_default_timeout(5000)
    if browser.browser_type.name=="chromium":
        p.context.set_offline(True)
    p.route("http**://**",lambda route:route.abort())
    p.on("request",lambda req:errors.append(req.url[:100]) if req.url.startswith("http") else None)
    p.on("pageerror",lambda exc:errors.append(str(exc)))
    return p


def load(p,path,reverse=False):
    p.goto(path.resolve().as_uri())
    if reverse:
        p.evaluate("""()=>{
          document.body.classList.add("ww-on-dark");
          document.querySelector("article.ww-reading").classList.add("ww-on-dark");
          const logo=document.querySelector(".ww-logo");
          logo.src=logo.src.replace("stacked-abyss.svg","stacked-pearl.svg");
        }""")
    p.evaluate("document.fonts.ready")
    p.evaluate("document.querySelector('.ww-logo').decode()")
    p.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
    assert p.evaluate("""async()=>{
      for(let i=0;i<60;i++){
        const col=document.querySelector('.ww-prose').getBoundingClientRect().width;
        if((innerWidth<1000||col>630) && document.fonts.size===5 &&
          [...document.fonts].every(f=>f.status==='loaded'))return true;
        await new Promise(done=>requestAnimationFrame(done));
      }
      return false;
    }"""),path
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    assert p.locator("input,select,textarea,form,button,script:not([type='text/plain'])").count()==0
    assert p.locator("html").get_attribute("lang")=="en"
    return p.evaluate(METRICS)


def compare(expected,got,label):
    assert len(expected)==len(got),label
    for a,b in zip(expected,got):
        assert a[:4]==b[:4],(label,a[:4],b[:4])
        assert len(a[4])==len(b[4]),(label,"line breaks",a[:2])
        delta=max(abs(x-y) for x,y in zip(a[4],b[4]))
        assert delta<0.1,(label,a[:2],delta)


def run(browser,work):
    for width in [320,390,768,1280]:
        p=page(browser,width)
        for suffix in ["","-reverse"]:
            expected=load(p,MASTER,bool(suffix))
            assert p.locator("h1").evaluate("e=>getComputedStyle(e).fontFamily").startswith("Marcellus")
            assert p.locator(".ww-prose").evaluate("""e=>{
              const s=getComputedStyle(e);
              return s.fontFamily.includes("Libre Baskerville") && s.fontSize==="17px"
                && Math.abs(parseFloat(s.lineHeight)-27.54)<0.02;
            }""")
            sample=f"specimens/reading-en{suffix}.html"
            copies=[ROOT/sample,work/sample,work/(NAME+suffix+".html")]
            for path in copies:
                compare(expected,load(p,path),str(path)+" @ "+str(width))
            assert not errors,errors
        print(browser.browser_type.name,width,"matches in both colorways",flush=True)
        p.close()
    p=page(browser,390,False)
    for suffix in ["","-reverse"]:
        p.goto((work/(NAME+suffix+".html")).as_uri())
        assert p.locator("#article-title").is_visible()
        assert p.locator(".ww-logo").bounding_box()["width"]==160
        assert p.locator(".ww-prose").bounding_box()["width"]>316
    p.close()
    assert not errors,errors


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--directory",type=Path,default=OUT)
    args=parser.parse_args()
    errors=[]
    write_or_check(args.directory,True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        root=Path(tmp)
        for suffix in ["","-source"]:
            with ZipFile(args.directory/(NAME+suffix+"-v1.zip")) as z:
                z.extractall(root)
        for engine in ["chromium","webkit"]:
            browser=pw.chromium.launch(channel="chrome") if engine=="chromium" else pw.webkit.launch()
            run(browser,root)
            browser.close()
