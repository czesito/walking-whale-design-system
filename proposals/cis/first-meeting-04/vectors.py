"""Pack the proposal prints as scalable, self-contained outlined SVGs."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from xml.etree import ElementTree as ET
import argparse,json,subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
OUT=HERE/"Illustration-studies-04.zip"
FONTS=ROOT/"assets"/"fonts"/"reading"
NS="{http://www.w3.org/2000/svg}"
ET.register_namespace("",NS[1:-1])
FACES={tag:TTFont(FONTS/file) for tag,file in [("number","plex-400.woff2"),("initial","Marcellus.ttf")]}
COLORS=json.loads((ROOT/"tokens"/"tokens.json").read_text("utf-8"))["color"]
PLATES=json.loads(subprocess.check_output(["node",str(HERE/"portfolio.mjs")],cwd=ROOT))
assert len(PLATES)==17


def outlines(node,font):
    glyphs=font.getGlyphSet()
    names=[font.getBestCmap()[ord(c)] for c in node.text]
    ratio=float(node.get("font-size"))/font["head"].unitsPerEm
    width=sum(glyphs[g].width for g in names)*ratio
    x=float(node.get("x"))-(width/2 if node.get("text-anchor")=="middle" else 0)
    y=float(node.get("y"))
    pen=SVGPathPen(glyphs,ntos=lambda v:format(round(v,3),"g"))
    for g in names:
        glyphs[g].draw(TransformPen(pen,(ratio,0,0,-ratio,x,y)))
        x+=glyphs[g].width*ratio
    node.tag=NS+"path"
    for k in ["text-anchor","x","y","font-size"]:node.attrib.pop(k)
    node.set("d",pen.getCommands())
    node.set("aria-label",node.text)
    node.text=None


def printable(xml,ink):
    keys=dict(ink="abyss",paper="pearl",mid="tidal",air="surface")
    if ink=="pearl":
        keys.update(ink="pearl",paper="abyss",mid="surface",air="tidal")
    tree=ET.fromstring(xml)
    for node in tree.iter():
        classes=[c.split("__")[-1] for c in node.attrib.pop("class","").split()]
        if node.tag==NS+"text":
            outlines(node,FACES[classes[-1]])
        for attr in ("fill","stroke"):
            if node.get(attr)=="currentColor":
                node.set(attr,COLORS[keys[classes[0]]]["$value"])
    out=ET.tostring(tree,encoding="utf-8")
    assert b"currentColor" not in out and b"<text" not in out
    assert b"NaN" not in out and b"<image" not in out and b"<script" not in out
    return out


def contents():
    files={}
    for name,source in PLATES.items():
        for ink in ("abyss","pearl"):
            files[ink+"/"+name+".svg"]=printable(source,ink)
    files["README.txt"]=("""Walking Whale  /  CIS 04  /  Illustration studies

17 original studies, each in two palettes. Use abyss on a pearl background.
Use pearl on a deep blue background. Preserve the paper cuts and line work.
All letters and numerals have been converted to paths.
The pool narrative and profiles are fictional. Case plates are illustrative.
These are proposal illustrations. Use the approved identity for signatures.
Editable source generators live in proposals/cis/first-meeting-04.
""").encode()
    for file in [ROOT/"LICENSE",ROOT/"TRADEMARKS.md",FONTS/"Mono-OFL.txt",FONTS/"Marcellus-OFL.txt"]:
        files["notices/"+file.name]=file.read_bytes().replace(b"\r\n",b"\n")
    return files


def package(check):
    expected=contents()
    if not check:
        with ZipFile(OUT,"w") as out:
            for key,value in expected.items():
                info=ZipInfo(key,(2026,12,23,0,0,0))
                info.external_attr=0o100644<<16
                info.create_system=3
                out.writestr(info,value,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(OUT) as archive:
        assert archive.testzip() is None
        assert set(archive.namelist())==set(expected)
        for k,v in expected.items():assert archive.read(k)==v,k
    print("Verified",len(PLATES),"plates in two palettes.",OUT.stat().st_size,"bytes.")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    package(parser.parse_args().check)
