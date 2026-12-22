"""Capture the English examples from this checkout. No remote fonts or live data."""
from pathlib import Path
from base64 import b64encode
from playwright.sync_api import sync_playwright
import json

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
DEST=HERE/"existing"
FONTS=HERE.parent/"digital-01"/"fonts"
FACES=[("Cormorant Garamond","cormorant-500",500),("Cormorant Garamond","cormorant-600",600),
       ("Source Serif 4","source-400",400),("Inter","inter-400",400),("Inter","inter-600",600),
       ("IBM Plex Mono","plex-400",400)]
CSS="\n".join('@font-face{font-family:"%s";font-weight:%s;src:url(data:font/woff2;base64,%s) format("woff2")}' %
  (family,weight,b64encode((FONTS/(face+".woff2")).read_bytes()).decode()) for family,face,weight in FACES)
# Each selector picks the original example or an intact part of it.
PART={"layout":".ww-grid","type":".ww-reading","logo":".ww-cluster","rule-accent":".ww-stack",
 "motion":".ww-rise","layers":".ww-stack","button":".ww-cluster","card":".ww-card",
 "callout":".ww-callout","stat":".ww-stat","figure":".ww-figure","prose":".ww-prose",
 "toc":".ww-toc","article-list":".ww-article-item","toast":".ww-toast","topbar":".ww-topbar",
 "drawer":"#drawer-en","footer":".ww-footer","hero":".ww-masthead","section-opener":".ww-opener",
 "steps":".ww-steps","case-list":".ww-case","team":".ww-person","contact":"form"}
WIDTH={"topbar":990,"drawer":412,"footer":1030,"layout":840,"type":768,"layers":562,
       "button":405,"form":405,"card":405,"filter":638,"hero":720,"waterline":775,
       "table":736,"code":632,"services":740,"steps":770,"plate":820,"team":521,"contact":518}
def shoot(p,area,k):
    w=WIDTH.get(k,528)
    p.set_viewport_size({"width":w,"height":580 if k=="drawer" else 970})
    p.goto((ROOT/area/k/(k+".html")).as_uri())
    p.evaluate("document.fonts.ready.then(()=>true)")
    block=p.locator('section[lang="en"]').first
    if k=="plate":
        block=p.locator('article[lang="en"]').first
    if not block.count():
        raise ValueError(k)
    p.evaluate("""()=>{
      document.querySelectorAll('a[href^="mailto:"]').forEach(n=>n.textContent='hello@example.com');
      document.querySelectorAll('input[type=email][aria-invalid=true]').forEach(n=>n.value='studio@');
      document.querySelectorAll('.ww-lang-label').forEach(n=>n.hidden=true);
    }""")
    if k=="drawer":
        p.evaluate("document.querySelector('#drawer-en').showModal()")
    sub=PART.get(k)
    node=block.locator(sub).first if sub else block
    if not node.count():
        raise ValueError((k,sub))
    node.evaluate("n=>n.scrollIntoView({behavior:'instant',block:'start'})")
    p.evaluate("document.fonts.ready.then(()=>true)")
    p.wait_for_timeout(45)
    box=node.bounding_box()
    if not box or box["height"]<4:
        raise ValueError((k,box))
    if k in ("form","type","prose","services","plate","contact"):
        # Crop at an element boundary, never halfway through an example.
        selector={"form":".ww-field","type":".ww-hero","prose":"p","contact":".ww-field",
                  "services":".ww-card","plate":"figure"}[k]
        lines=node.locator(selector)
        if lines.count():
            last=lines.nth(min(1 if k in ("form","contact","prose") else 0,lines.count()-1)).bounding_box()
            if last:
                box["height"]=min(box["height"],last["y"]+last["height"]-box["y"]+4)
    if k=="drawer":
        node.screenshot(path=DEST/(k+".jpg"),type="jpeg",quality=92)
    else:
        p.screenshot(path=DEST/(k+".jpg"),type="jpeg",quality=92,clip=box)
    print(k,round(box['width']),round(box['height']),flush=True)

def main():
    DEST.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome")
        p=b.new_page(device_scale_factor=1.5,reduced_motion="reduce")
        p.set_default_timeout(6000)
        p.route("https://**",lambda r:r.fulfill(status=200,content_type="text/css",body=CSS)
                if "fonts.googleapis.com" in r.request.url else r.abort())
        for area in ("components","patterns"):
            for it in json.loads((ROOT/area/"index.json").read_text(encoding="utf8"))["items"]:
                shoot(p,area,it["name"])
        b.close()
if __name__=="__main__":main()
