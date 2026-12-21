"""Outline short English type specimens for HTML previews without scripting.
Requires Python fontTools, brotli and uharfbuzz. The actual form uses live fonts.
"""
from pathlib import Path
from io import BytesIO
from json import dumps
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

here=Path(__file__).resolve().parent
stock=here.parent/"digital-01/fonts"
fonts={
  "a":stock/"cormorant-500.woff2",
  "i":stock/"cormorant-500i.woff2",
  "b":here/"fonts/Libre.ttf","c":here/"fonts/Marcellus.ttf",
  "s":stock/"source-400.woff2","u":stock/"inter-400.woff2",
  "m":stock/"plex-400.woff2",
}
cache={}
outlines={}
for key,f in fonts.items():
    tt=TTFont(f)
    out=BytesIO()
    tt.flavor=None
    tt.save(out)
    face=hb.Face(out.getvalue())
    shaped=hb.Font(face)
    glyphs=tt.getGlyphSet()
    pen=BoundsPen(glyphs)
    glyphs[tt.getBestCmap()[72]].draw(pen)
    cap=(pen.bounds[3]-pen.bounds[1])/tt["head"].unitsPerEm
    cache[key]=(shaped,glyphs,tt,cap)


def shape(key,string):
    font,glyphs,tt,_=cache[key]
    buf=hb.Buffer()
    buf.add_str(string)
    buf.guess_segment_properties()
    hb.shape(font,buf,{"kern":True,"liga":True})
    x=0
    refs=[]
    for glyph,pos in zip(buf.glyph_infos,buf.glyph_positions):
        name=tt.getGlyphName(glyph.codepoint)
        ident=key+str(glyph.codepoint)
        if ident not in outlines:
            pen=SVGPathPen(glyphs)
            glyphs[name].draw(pen)
            outlines[ident]=pen.getCommands()
        if outlines[ident]:
            refs.append([ident,x+pos.x_offset,-pos.y_offset])
        x+=pos.x_advance
    return {"advance":x, "units":font.face.upem, "cap":cache[key][3], "refs":refs}


samples={}
def proof(key,role,text):
    samples[key+"-"+role]=dict(shape(key,text),text=text)

for key in ("a","b","c"):
    proof(key,"title","Working together")
for key in ("a","i"):
    proof(key,"phrase","We work with ")
    proof(key,"word","people")
    proof(key,"second","before we work on systems")
for key in ("s","b","u"):
    proof(key,"body1","We came to the table with two")
    proof(key,"body2","different ideas. Together we")
    proof(key,"body3","made something neither of us")
    proof(key,"body4","had imagined.")
for key in ("u","m"):
    proof(key,"meta","Fig. 01 / 12 May 2026")
    proof(key,"notes","Notes from a first meeting")
(here/"letters.json").write_text(dumps({"samples":samples,"outlines":outlines},separators=(",",":"))+"\n",encoding="utf8",newline="\n")
