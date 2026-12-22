"""Measure ink clearance and check standalone renderers for DR-024."""
from pathlib import Path
import importlib.util, json, sys
from urllib.parse import unquote_to_bytes
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
folder=root/"assets/graphics"
module=importlib.util.spec_from_file_location("measures",root/"proposals/cis/structure-01/check_symbols.py")
measures=importlib.util.module_from_spec(module)
module.loader.exec_module(measures)
info=json.loads((folder/"manifest.json").read_bytes())
profile={k:info[k] for k in ("linecap","linejoin","sizes")}
symbols=ET.parse(folder/"symbols.svg").getroot()
assert len(symbols)==90
assert len(info["entries"])==30
assert sum(x["origin"]=="reference" for x in info["entries"])==7
def verify_atlas(page):
    """Walk the actual controls, checking all downloads against source files."""
    expected={path for item in info["entries"] for path in item["files"].values()}
    expected.update(item["file"] for item in info["illustrations"])
    page.set_viewport_size({"width":320,"height":860})
    page.goto((root/"specimens/graphics.html").as_uri())
    page.evaluate("document.fonts.ready.then(()=>true)")
    assert page.locator("#icon-rows [data-symbol]").count()==30
    actual=page.evaluate("""spec=>{
      const q=s=>document.querySelector(s);
      const choose=(name,value)=>q('[data-select="'+name+'"][data-val="'+value+'"]').click();
      const saved={};
      function readLink(id,path){
        const link=q(id);
        if(!link.getClientRects().length||link.download!==path.split("/").pop())throw Error(path);
        saved[path]=link.getAttribute("href");
      }
      for(const item of spec.entries){
        q("[data-symbol="+item.id+"]").click();
        q("#compare-title").click();
        const other=spec.entries.find(e=>e.id===item.compare);
        if(q("#symbol-info").textContent!==item.note||q("#name-next").textContent!==other.zh)throw Error(item.id);
        for(const [size,path] of Object.entries(item.files)){
          choose("scale",size);
          const a=q("#symbol-this svg").getBoundingClientRect(),b=q("#symbol-next svg").getBoundingClientRect();
          if(a.width!==+size||b.width!==+size||a.y!==b.y||a.x>=b.x)throw Error(path);
          readLink("#icon-download",path);
        }
        q("#return-grid").click();
      }
      choose("shelf","P2");
      for(const item of spec.illustrations){
        choose("subject",item.id);choose("frame",item.frame);
        if(q("#art-dark").checked!==(item.ground==="abyss"))q("#art-dark").click();
        readLink("#plate-download",item.file);
      }
      return saved;
    }""",info)
    assert set(actual)==expected
    for name,link in actual.items():
        assert link.startswith("data:image/svg+xml")
        assert unquote_to_bytes(link.partition(",")[2])==(folder/name).read_bytes(),name


for e in info["entries"]:
    for n,f in e["files"].items():
        svg=ET.parse(folder/f).getroot()
        member=symbols.find("{*}symbol[@id='ww-"+e["id"]+"-"+n+"']")
        assert member.get("viewBox")==svg.get("viewBox")
        assert svg.get("aria-label")==e["en"]
        assert all(svg.get(a)==member[0].get(a) for a in ["stroke","fill","stroke-linejoin","stroke-width","stroke-linecap"])
        assert [ET.tostring(a) for a in member[0]]==[ET.tostring(a) for a in svg]
for item in info["illustrations"]:
    art=ET.parse(folder/item["file"]).getroot()
    assert art.get("viewBox")=="0 0 960 600" and len(art)>2
    assert all(not x.get("class") and not x.get("href") for x in art.iter())
    assert "currentColor" not in (folder/item["file"]).read_text(encoding="utf8")
with sync_playwright() as pw:
    for engine in sys.argv[1:] or ["chrome","webkit"]:
        b=pw.webkit.launch() if engine=="webkit" else pw.chromium.launch(channel="chrome")
        page=b.new_page()
        page.route("http**://**",lambda r:r.abort())
        failures=[]
        for e in info["entries"]:
            for p in e["files"].values():
                try:
                    measures.check(page,folder/p,profile)
                except Exception as exc:
                    failures.append((p,str(exc)))
        assert not failures,failures
        for item in info["illustrations"]:
            page.goto((folder/item["file"]).as_uri())
            assert page.evaluate("!document.querySelector('parsererror')&&document.querySelectorAll('path').length>5"),item
        verify_atlas(page)
        print(engine,"90 glyphs, 18 plates and 108 offline downloads passed",flush=True)
        b.close()
