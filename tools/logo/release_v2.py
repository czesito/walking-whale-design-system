"""Package the approved B5 × G3 master. Run from the repo root, see README.md."""

import argparse
import base64
import re
from io import BytesIO
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

import resvg_py
from fontTools.misc.transform import Transform
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject

from approval_v2 import PROOF, signed_artwork
from build_logo import ASSETS, PRIMARY, ROOT, SPEC, approved
from print_sheet_v2 import sheet

HERE = Path(__file__).resolve().parent
COLORS = ("Abyss", "Pearl", "Black")
ARCHIVE = "Walking-Whale-Logo-v2"
PDF = "Walking-Whale-Black-K100.pdf"
INK_MM = SPEC["stacked"]["print_sample_width_mm"]


class BlackPlate(BasePen):
    """BasePen converts SVG quadratic segments to equivalent cubic PDF paths."""
    def __init__(self):
        super().__init__(None)
        self.ops = ["0 0 0 1 k"]

    def draw(self, op, *points):
        self.ops.append(" ".join(f"{v:.6f}" for p in points for v in p) + " " + op)

    def _moveTo(self, p):
        self.draw("m", p)

    def _lineTo(self, p):
        self.draw("l", p)

    def _curveToOne(self, a, b, c):
        self.draw("c", a, b, c)

    def _closePath(self):
        self.ops.append("h")

    def _endPath(self):
        raise ValueError("Expected closed outlines")


def black_pdf(svg):
    element = ET.fromstring(svg)
    x, y, w, h = map(float, element.get("viewBox").split())
    ink = element.find("{*}g")
    body = ink.find("{*}g")
    dx, dy, k = map(float, re.findall(r"[-\d.]+", body.get("transform")))
    paths = [(body.find("{*}path").get("d"), Transform().translate(dx, dy).scale(k)),
             (ink.find("{*}path").get("d"), Transform())]
    bounds = BoundsPen(None)
    for path, move in paths:
        parse_path(path, TransformPen(bounds, move))
    left, top, right, bottom = bounds.bounds
    assert x < left < right < x+w and y < top < bottom < y+h
    assert abs((right-left) - SPEC["stacked"]["ink_width"]) < .00001
    # Use the edges of the ink, excluding the SVG's antialiasing margin.
    scale = INK_MM * 72 / 25.4 / (right-left)
    paper = Transform(scale, 0, 0, -scale, -x*scale, (h+y)*scale)
    pen = BlackPlate()
    for path, move in paths:
        parse_path(path, TransformPen(pen, paper.transform(move)))
        pen.ops.append("f*")
    assert pen.ops.count("h") == 46  # 32 bones and 12 letters with two counters.
    writer = PdfWriter()
    page = writer.add_blank_page(width=w*scale, height=h*scale)
    stream = DecodedStreamObject()
    stream.set_data(("\n".join(pen.ops)+"\n").encode("ascii"))
    page[NameObject("/Contents")] = writer._add_object(stream.flate_encode())
    writer.add_metadata({"/Title": "Walking Whale | English logo | K100",
                         "/Author": "Walking Whale", "/Subject": f"Outline width {INK_MM} mm"})
    result = BytesIO()
    writer.write(result)
    test = PdfReader(BytesIO(result.getvalue())).pages[0]
    ops = {op for _, op in test.get_contents().operations}
    assert ops == {b"k", b"m", b"l", b"c", b"h", b"f*"} and not test.images
    return result.getvalue()


def surface(svg, fill):
    # 2,160 × 1,008, with at least half a skeleton height outside the ink.
    start = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-302.301327 -163.95786 2160 1008" '
             'width="2160" height="1008"><rect x="-302.301327" y="-163.95786" '
             f'width="2160" height="1008" fill="{fill}"/>')
    return (start + svg[svg.index("<g fill="):]).encode()


def pack(files, folder=ARCHIVE + "/"):
    data = BytesIO()
    with ZipFile(data, "w") as z:
        for name, content in files.items():
            entry = ZipInfo(f"{folder}{name}", (2026, 12, 22, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    return data.getvalue()


def offline(archive, files, plates):
    def url(mime, data):
        return f"data:{mime};base64," + base64.b64encode(data).decode()
    # generate() authenticates the independent DR-021 proof before this
    # step. Reuse its stylesheet, so later design-system changes do not
    # alter the archived primary-logo release.
    proof = PROOF.read_text(encoding="utf8")
    css = re.search(r'<style data-ww-system>\n(.*?)</style>', proof, re.S)[1]
    values = {"css": css, "zip": url("application/zip", archive)}
    for name in COLORS:
        values[name] = url("image/svg+xml", plates[name])
    types = {".svg": "image/svg+xml", ".png": "image/png", ".pdf": "application/pdf"}
    for filename, content in files.items():
        p = Path(filename)
        if p.suffix in types:
            values[p.name] = url(types[p.suffix], content)
    page = (HERE/"download_v2.html").read_text(encoding="utf8")
    return re.sub(r"@@([^@]+)@@", lambda m: values[m[1]], page).encode()


def generate():
    original = (ASSETS/SPEC["stacked"]["source"]).read_bytes()
    if original != signed_artwork():
        raise ValueError("The production master differs from the approved proof")
    _, template, _ = next(approved())
    files, plates = {}, {}
    for name, ink, paper in zip(COLORS, ("#0D1F3C", "#FBFAF6", "#000000"), ("#FBFAF6", "#0D1F3C", "#FFFFFF")):
        base = f"Walking-Whale-{name}"
        data = (ASSETS/f"{PRIMARY}-{name.lower()}.svg").read_bytes()
        if data != template.replace("currentColor", ink, 1).encode():
            raise ValueError("Rebuild the primary SVGs first")
        files[f"SVG/{base}.svg"] = data
        files[f"PNG/{base}-3200.png"] = bytes(resvg_py.svg_to_bytes(svg_string=data.decode(), width=3200))
        plates[name] = surface(data.decode(), paper)
    files["Print/"+PDF] = black_pdf(original)
    press = files["Print/Walking-Whale-Print-Check.pdf"] = sheet(files["Print/"+PDF])
    files["README.txt"] = (HERE/"usage_v2.txt").read_text(encoding="utf8").encode()
    archive = pack(files)
    download = offline(archive, files, plates)
    return {
        ASSETS/"downloads"/(ARCHIVE+".zip"): archive,
        ASSETS/"downloads"/"Walking-Whale-Black-K100-v2.pdf": files["Print/"+PDF],
        ASSETS/"downloads"/"Walking-Whale-Print-Check-v2.pdf": press,
        ROOT/"proposals/logo/ww-logo-final-v2.png": bytes(resvg_py.svg_to_bytes(
            svg_string=plates["Abyss"].decode(), width=1620)),
        ROOT/"proposals/logo/ww-logo-final-v2.html": download,
        ROOT/"proposals/logo/ww-logo-final-v2.zip": pack({"Walking-Whale-Logo-v2.html": download}, folder=""),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for path, data in generate().items():
        if args.check:
            if not path.exists() or path.read_bytes() != data:
                raise SystemExit(f"Stale release file: {path}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        print(path.relative_to(ROOT), len(data))
