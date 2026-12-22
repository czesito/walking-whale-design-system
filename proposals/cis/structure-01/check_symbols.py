"""Check a folder of category SVGs against spec.json. No image files leave this browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, json, argparse, xml.etree.ElementTree as ET

# Measure the painted silhouette, including stroke joins and caps, at 32x the
# original resolution. A padded viewBox also exposes overshooting paths.
MEASURE = """async ({uri,n})=>{
  const img=new Image();
  img.src=uri;await img.decode();
  const canvas=document.createElement('canvas'),s=32;
  const span=(n+8)*s;
  canvas.width=canvas.height=span;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(img,0,0,span,span);
  const pixels=ctx.getImageData(0,0,span,span).data;
  let l=span,r=0,t=span,b=0;
  for(let j=3;j<pixels.length;j+=4){
    if(pixels[j]<128)continue;
    const i=(j-3)/4,x=i%span,y=Math.floor(i/span);
    l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);
  }
  if(l>=r||t>=b)throw Error("Empty artwork");
  return [l,t,span-r,span-b].map(z=>z/s-4);
}"""


def check(p,path,spec):
    root=ET.fromstring(path.read_bytes())
    allowed={"svg","g","title","desc","path","circle","ellipse","line","polyline","polygon","rect"}
    n=int(root.attrib["width"])
    if root.get("viewBox")!=f"0 0 {n} {n}" or root.get("height")!=str(n):
        raise ValueError("expected a square native viewBox")
    entry=spec["sizes"][str(n)]
    for item in root.iter():
        tag=item.tag.split('}')[-1]
        if tag not in allowed or item.get("style") is not None or item.get("transform") is not None:
            raise ValueError("export plain paths at the intended size")
        if any(k.startswith("on") or "href" in k for k in item.attrib):
            raise ValueError("remove event handlers and resource references")
        if tag in ("title","desc"):
            continue
        for attr in ("stroke","fill"):
            if item.get(attr) not in (None,"none","currentColor"):
                raise ValueError(attr+" should be currentColor or none")
        if "stroke-width" in item.attrib and float(item.get("stroke-width"))!=entry["line"]:
            raise ValueError("unexpected stroke width")
        for attr in ("linejoin","linecap"):
            if item.get("stroke-"+attr,spec[attr])!=spec[attr]:
                raise ValueError("unexpected "+attr)
    if root.get("stroke")!="currentColor" or root.get("fill")!="none" or \
       float(root.get("stroke-width","0"))!=entry["line"] or root.get("stroke-linejoin")!=spec["linejoin"]:
        raise ValueError("apply the line profile to the root element")
    root.set('viewBox',f"-4 -4 {n+8} {n+8}")
    root.set("width",str((n+8)*32));root.set("height",str((n+8)*32))
    uri="data:image/svg+xml;base64,"+base64.b64encode(ET.tostring(root)).decode()
    edges=p.evaluate(MEASURE,dict(n=n,uri=uri))
    if min(edges)+1/32 < entry["inset"]:
        raise ValueError("insufficient clearance "+str(edges))
    return edges


def scan(folder,spec_path,engine):
    spec=json.loads(spec_path.read_text(encoding="utf-8"))["studies"]["glyphs"]
    files=sorted(folder.glob("*.svg"))
    if not files:
        raise ValueError("No SVG files in "+str(folder))
    passed=0
    with sync_playwright() as pw:
        b=pw.webkit.launch() if engine=="webkit" else pw.chromium.launch(channel=engine or None)
        p=b.new_page()
        p.route("http**://**",lambda route:route.abort())
        for file in files:
            try:
                edges=check(p,file,spec)
                print(file.name,"L T R B",*edges)
                passed+=1
            except Exception as error:
                print("FAIL",file.name,str(error)[:180])
        b.close()
    if passed!=len(files):
        raise SystemExit(f"{len(files)-passed} of {len(files)} SVGs failed")


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("folder",type=Path)
    args.add_argument("--spec",type=Path)
    args.add_argument("--engine",choices=["chrome","webkit","chromium"],default="chrome")
    opt=args.parse_args()
    scan(opt.folder,opt.spec or opt.folder.parent/"spec.json",None if opt.engine=="chromium" else opt.engine)
