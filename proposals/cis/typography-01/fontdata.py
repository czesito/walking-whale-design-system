"""Freeze English specimen metrics and outlines for script-free file previews.
Live specimens also load the original fonts. Requires fontTools, brotli, uharfbuzz.
"""
from pathlib import Path
from io import BytesIO
import json
import string
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

HERE = Path(__file__).resolve().parent
BOOK = HERE.parent / "foundation-01/fonts"
SANS = HERE.parent / "digital-01/fonts"
faces = {
    "display": (BOOK / "Marcellus.ttf", None),
    "body": (BOOK / "Libre.ttf", 400),
    "italic": (BOOK / "LibreItalic.ttf", 400),
    "strong": (BOOK / "Libre.ttf", 600),
    "ui": (SANS / "inter-400.woff2", None),
    "mono": (SANS / "plex-400.woff2", None),
}
alphabet = string.ascii_letters + string.digits + " .,‘’“”?!&'-/()+%–—"
output = {}
for key, (source, weight) in faces.items():
    tt = TTFont(source, recalcTimestamp=False)
    tt.flavor = None
    if weight is not None:
        tt=instantiateVariableFont(tt, {"wght":weight}, inplace=False)
    stream=BytesIO()
    tt.save(stream)
    hb_font=hb.Font(hb.Face(stream.getvalue()))
    glyphs=tt.getGlyphSet()
    advance, pairs, paths, bounds = {}, {}, {}, {}

    def width(text):
        buf=hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(hb_font, buf, {"liga":False, "clig":False, "kern":True})
        return sum(g.x_advance for g in buf.glyph_positions)

    for char in alphabet:
        name=tt.getBestCmap()[ord(char)]
        pen=SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        paths[char]=pen.getCommands()
        bbox=BoundsPen(glyphs)
        glyphs[name].draw(bbox)
        bounds[char]=bbox.bounds or (0,0,0,0)
        advance[char]=width(char)
    for x in alphabet:
        for y in alphabet:
            diff=width(x+y)-advance[x]-advance[y]
            if diff:
                pairs[x+y]=diff
    output[key]=dict(advance=advance,pairs=pairs,paths=paths,bounds=bounds,
                     units=tt["head"].unitsPerEm, ascent=tt["hhea"].ascent,
                     descent=tt["hhea"].descent)
    print(key, len(pairs), "pairs")
(HERE/"metrics.json").write_text(json.dumps(output,ensure_ascii=False,separators=(",",":"))+"\n",
                                 encoding="utf-8",newline="\n")
