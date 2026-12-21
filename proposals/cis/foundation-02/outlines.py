"""Typeset proof B and extract the four chosen specimen faces for offline use.
Requires fontTools + brotli + uharfbuzz. Run from any working directory.
"""
from pathlib import Path
from io import BytesIO
from json import dumps
from xml.etree import ElementTree as ET
import re
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
import uharfbuzz as hb

HERE = Path(__file__).resolve().parent
FONTS = HERE.parent / "foundation-01/fonts"
STOCK = HERE.parent / "digital-01/fonts"
MASTER = HERE.parents[2] / "assets/wordmark/walking-whale-wordmark-stacked.svg"
output = HERE / "outlines.json"


def num(n):
    return str(round(n, 4)).removesuffix(".0")


def box(d):
    p = BoundsPen(None)
    parse_path(d, p)
    return p.bounds


def cut_letters(paths):
    # Each of the two A's has a separate counter. The source uses absolute coordinates.
    pieces = re.findall(r"M[^M]+", paths)
    assert len(pieces) == 14
    return [pieces[0], "".join(pieces[1:3]), *pieces[3:10], "".join(pieces[10:12]), *pieces[12:]]


def trial():
    original = cut_letters(ET.parse(MASTER).findall(".//{*}path")[1].attrib["d"])
    left, right = box(original[0])[0], box(original[-1])[2]
    h = box(original[8])
    width = right - left
    cap = h[3] - h[1]
    assert abs(cap-102.47) < .00001 and abs(width-1520.52) < .00001
    face = TTFont(FONTS / "Marcellus.ttf")
    glyphs = face.getGlyphSet()
    letters = "WALKINGWHALE"
    shapes = [glyphs[face.getBestCmap()[ord(c)]] for c in letters]
    boxes = []
    for glyph in shapes:
        pen = BoundsPen(glyphs)
        glyph.draw(pen)
        boxes.append(pen.bounds)
    ratio = cap / (boxes[8][3] - boxes[8][1])
    ink = [(x2-x1)*ratio for x1, _, x2, _ in boxes]
    # Optical ink-to-ink spaces, in the source drawing's coordinate system.
    # The diagonal WA can sit much closer than the two upright IN stems.
    gaps = [5, 36, 43, 42, 50, 39, 98, 38, 36, 36, 45]
    factor = (width - sum(ink)) / sum(gaps)
    x = left
    trial = []
    for i, (bounds, glyph) in enumerate(zip(boxes, shapes)):
        pen = SVGPathPen(glyphs, ntos=num)
        glyph.draw(TransformPen(pen, (ratio, 0, 0, -ratio, x - bounds[0]*ratio, h[3])))
        trial.append(pen.getCommands())
        x += ink[i] + (gaps[i]*factor if i < len(gaps) else 0)
    assert abs(box(trial[0])[0] - left) < .0002 and abs(box(trial[-1])[2] - right) < .0002
    assert all(abs(b - a) < .0002 for b, a in zip(box(trial[8])[1::2], h[1::2]))
    return {
        "trial": "".join(trial),
        "detail": {c: [[part[i], [round(v, 4) for v in box(part[i])]]
                       for part in (original, trial)] for c, i in (("W", 0), ("A", 1), ("E", 11))}
    }


def typeset():
    outlines, samples = {}, {}
    for key, path, texts in (
        ("display", FONTS / "Marcellus.ttf", [
            "We work with ", "people", "before we work", "on systems",
            "before we work on systems",
        ]),
        ("body", FONTS / "Libre.ttf", [
            "We came to the table with two different ideas. Together we made something neither of us had imagined."
        ]),
        ("mono", STOCK / "plex-400.woff2", [
            "A   /   Original", "B   /   Marcellus", "Fig. 01   /   12 May 2026", "No. 01",
        ]),
        ("caption", STOCK / "inter-400.woff2", ["Notes from a first meeting"]),
    ):
        tt = TTFont(path)
        data = BytesIO()
        tt.flavor = None
        tt.save(data)
        font = hb.Font(hb.Face(data.getvalue()))
        glyphs = tt.getGlyphSet()
        samples[key] = {}
        for text in texts:
            buf = hb.Buffer()
            buf.add_str(text)
            buf.guess_segment_properties()
            hb.shape(font, buf, {"kern": True, "liga": True})
            x, refs = 0, []
            for info, position in zip(buf.glyph_infos, buf.glyph_positions):
                assert info.codepoint
                gid = f"type-{key[0]}{info.codepoint}"
                if gid not in outlines:
                    pen = SVGPathPen(glyphs)
                    glyphs[tt.getGlyphName(info.codepoint)].draw(pen)
                    outlines[gid] = pen.getCommands()
                refs.append([gid, x+position.x_offset, position.y_offset, info.cluster, position.x_advance])
                x += position.x_advance
            samples[key][text] = {"em": font.face.upem, "advance": x, "glyphs": refs}
    return {"outlines": {k: v for k, v in outlines.items() if v}, "samples": samples}


if __name__ == "__main__":
    output.write_text(dumps({**trial(), **typeset()}, separators=(",", ":"))+"\n", encoding="utf8", newline="\n")
