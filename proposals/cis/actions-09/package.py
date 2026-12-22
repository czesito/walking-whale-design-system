"""Rebuild the offline review and the approved copper and portrait SVGs."""
from xml.etree import ElementTree as ET
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DOWNLOAD = ROOT / "assets" / "downloads" / "Walking-Whale-Illustrations-09.zip"
REVIEW = HERE.parent / "ww-cis-actions-09.zip"
DOCS = {"Review": "review", "Homepage": "home", "Tape": "tape"}


def checked_zip(path, files, check):
    assert all(not k.startswith("/") and ".." not in k.split("/") for k in files)
    if not check:
        with ZipFile(path, "w") as z:
            for name, content in files.items():
                item = ZipInfo(name, (2026, 12, 23, 0, 0, 0))
                item.create_system = 3
                item.external_attr = 0o100644 << 16
                z.writestr(item, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as z:
        assert z.namelist() == list(files) and z.testzip() is None, path
        for name, content in files.items():
            assert z.read(name) == content, name
    print(path.name, len(files), "files,", path.stat().st_size, "bytes")


def svg_files():
    from playwright.sync_api import sync_playwright
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen

    ns="{http://www.w3.org/2000/svg}"
    ET.register_namespace("",ns[1:-1])
    mono=ROOT/"assets/fonts/reading/plex-400.woff2"
    font=TTFont(mono)
    glyphs=font.getGlyphSet()
    cmap=font.getBestCmap()
    out={}
    items=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome")
        p=b.new_page(viewport=dict(width=1250,height=860),reduced_motion="reduce")
        p.context.set_offline(True)
        p.goto((HERE.parent/"ww-cis-illustrations-08.html").as_uri())
        p.wait_for_selector("body[data-ready=true]",state="attached")
        plates=p.evaluate((HERE/"separate.js").read_text("utf8"))
        b.close()
    assert len(plates)==27,len(plates)
    for name,row in sorted(plates.items()):
        root=ET.fromstring(row.pop("xml"))
        for node in root.iter(ns+"text"):
            size=float(node.get("font-size"))
            ratio=size/font["head"].unitsPerEm
            names=[cmap[ord(ch)] for ch in node.text]
            width=sum(glyphs[g].width for g in names)*ratio
            anchor={"middle":.5,"start":0,"end":1}[node.get("text-anchor","start")]
            x=float(node.get("x"))-anchor*width
            y=float(node.get("y"))
            offset=node.attrib.pop("dy","0")
            y+=float(offset[:-2])*size if offset.endswith("em") else float(offset)
            pen=SVGPathPen(glyphs,ntos=lambda value:format(round(value,3),"g"))
            for g in names:
                glyphs[g].draw(TransformPen(pen,(ratio,0,0,-ratio,x,y)))
                x+=glyphs[g].width*ratio
            node.tag=ns+"path"
            for attr in ["text-anchor","x","y","font-size"]:
                node.attrib.pop(attr,None)
            node.set("d",pen.getCommands())
            node.set("aria-label",node.text)
            node.text=None
        result=ET.tostring(root,encoding="utf-8")
        assert not any(item in result for item in [b"currentColor",b"var(",b"NaN",b"undefined",b"<script",b"href=",b"<image",b"<text",b"<style",b"data-cut="]),name
        if name.startswith("P0/"):
            assert b"#B4552F" not in result and b"#A8352A" not in result
        out[name+".svg"]=result
        items.append(dict(file=name+".svg",**row))
    assert b'#B4552F' in out['P2/projects/floor-2.svg']
    for part in ['floor','pool','entry','access','notes','lineage','parts']:
        assert out[f'P2/projects/{part}-1.svg']!=out[f'P2/projects/{part}-2.svg']
    out['manifest.json']=(json.dumps(items,ensure_ascii=False,indent=2)+"\n").encode()
    out['README.md']=(HERE/"art.md").read_bytes()
    for f in [ROOT/"LICENSE",ROOT/"TRADEMARKS.md",mono.parent/"Mono-OFL.txt"]:
        out["notices/"+f.name]=f.read_bytes()
    return out


def review():
    data = {}
    for title, key in DOCS.items():
        source = HERE.parent / f"ww-cis-{key}-09.html"
        data[f"Walking-Whale-09-{title}.html"] = source.read_bytes()
    return data


def overview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        board = Path(tmp)/"controls.html"
        subprocess.run(["node",str(HERE/"overview.mjs"),str(board)],check=True)
        b = pw.chromium.launch(channel="chrome")
        p = b.new_page(viewport=dict(width=1600,height=1024),device_scale_factor=1.35)
        p.context.set_offline(True)
        p.goto(board.as_uri())
        p.evaluate("document.fonts.ready.then(()=>true)")
        assert p.evaluate("Array.from(document.images).every(n=>n.naturalWidth>0)")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.screenshot(path=str(HERE/"controls.png"),full_page=True)
        b.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--overview", action="store_true")
    args = ap.parse_args()
    subprocess.run(["node",str(HERE/"build.mjs"),"--check"],check=True)
    checked_zip(REVIEW, review(), args.check)
    checked_zip(DOWNLOAD, svg_files(), args.check)
    if args.overview:
        overview()
