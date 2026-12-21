"""DR-010 horizontal wordmarks and curled icon. Only imported for the original font-based CLI."""

import re

from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

# ------------------------------------------------------------------ geometry helpers
class Shape:
    """A single-path source vector using absolute M / C / Z commands."""

    def __init__(self, svg_path):
        d = re.search(r'\sd="([^"]+)"', open(svg_path, encoding="utf-8").read()).group(1)
        self.tokens = re.findall(r"[MCZ]|-?\d*\.?\d+", d)
        self.bbox = self._bbox()
        self.w = self.bbox[2] - self.bbox[0]
        self.h = self.bbox[3] - self.bbox[1]

    def _segments(self):
        i, cur, start, t = 0, (0.0, 0.0), (0.0, 0.0), self.tokens
        while i < len(t):
            if t[i] == "M":
                cur = start = (float(t[i+1]), float(t[i+2])); yield ("M", [cur]); i += 3
            elif t[i] == "C":
                pts = [(float(t[i+1+2*k]), float(t[i+2+2*k])) for k in range(3)]
                yield ("C", [cur] + pts); cur = pts[2]; i += 7
            elif t[i] == "Z":
                cur = start; yield ("Z", []); i += 1
            else:
                raise ValueError(f"unexpected token {t[i]!r}")

    def _bbox(self):
        xs, ys = [], []
        for cmd, p in self._segments():
            if cmd == "M":
                xs.append(p[0][0]); ys.append(p[0][1])
            elif cmd == "C":
                for s in range(1, 49):
                    u = s / 48; a, b, c, e = (1-u)**3, 3*(1-u)**2*u, 3*(1-u)*u**2, u**3
                    xs.append(a*p[0][0]+b*p[1][0]+c*p[2][0]+e*p[3][0])
                    ys.append(a*p[0][1]+b*p[1][1]+c*p[2][1]+e*p[3][1])
        return min(xs), min(ys), max(xs), max(ys)

    def path(self, k, ox, oy):
        """Outline scaled by k with its bbox origin moved to (ox, oy)."""
        f = lambda x, y: f"{(x - self.bbox[0]) * k + ox:.2f} {(y - self.bbox[1]) * k + oy:.2f}"
        out = []
        for cmd, p in self._segments():
            if cmd == "M": out.append("M " + f(*p[0]))
            elif cmd == "C": out.append("C " + " ".join(f(*q) for q in p[1:]))
            else: out.append("Z")
        return " ".join(out)


class LatinText:
    def __init__(self, font_path):
        self.path = font_path
        self.tt = TTFont(font_path); self.gs = self.tt.getGlyphSet(); self.order = self.tt.getGlyphOrder()
        face = hb.Face(hb.Blob.from_file_path(font_path)); self.font = hb.Font(face); self.upem = face.upem
        bp = BoundsPen(self.gs); self.gs[self.tt.getBestCmap()[ord("H")]].draw(bp); self.cap = bp.bounds[3]

    def _shape(self, text):
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
        hb.shape(self.font, buf, {"kern": True, "liga": False})
        return [(self.order[i.codepoint], p.x_advance) for i, p in zip(buf.glyph_infos, buf.glyph_positions)]

    def outline(self, text, scale, tracking_em, x0, baseline):
        """(svg path d, ink bbox) with the ink's left edge placed at x0."""
        track = tracking_em * self.upem
        glyphs = self._shape(text)
        # first pass: ink bbox at origin
        pen_x, boxes = 0.0, []
        for name, adv in glyphs:
            bp = BoundsPen(self.gs); self.gs[name].draw(bp)
            if bp.bounds:
                b = bp.bounds; boxes.append((pen_x + b[0], b[1], pen_x + b[2], b[3]))
            pen_x += adv + track
        ink_left = min(b[0] for b in boxes) * scale
        shift = x0 - ink_left
        ds, pen_x = [], 0.0
        for name, adv in glyphs:
            sp = SVGPathPen(self.gs, ntos=lambda v: f"{v:.2f}")
            self.gs[name].draw(TransformPen(sp, (scale, 0, 0, -scale, shift + pen_x * scale, baseline)))
            d = sp.getCommands()
            if d: ds.append(d)
            pen_x += adv + track
        bb = (x0, baseline - max(b[3] for b in boxes) * scale,
              shift + max(b[2] for b in boxes) * scale, baseline - min(b[1] for b in boxes) * scale)
        return " ".join(ds), bb

    def ink_width(self, text, scale, tracking_em):
        _, bb = self.outline(text, scale, tracking_em, 0, 0); return bb[2] - bb[0]


class CJKText:
    def __init__(self, font_paths):
        self.fonts = [TTFont(p) for p in font_paths]

    def _find(self, ch):
        for tt in self.fonts:
            g = tt.getBestCmap().get(ord(ch))
            if g: return tt, g
        raise SystemExit(f"No CJK font provided covers {ch!r}")

    def outline(self, text, em, tracking_em, x0, em_top):
        ds, xs1, ys0, ys1, x = [], [], [], [], x0
        for ch in text:
            tt, g = self._find(ch); gs = tt.getGlyphSet(); upem = tt["head"].unitsPerEm; s = em / upem
            asc, desc = tt["hhea"].ascent, -tt["hhea"].descent
            base = em_top + em * asc / (asc + desc)
            sp = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}"); gs[g].draw(TransformPen(sp, (s, 0, 0, -s, x, base)))
            ds.append(sp.getCommands())
            bp = BoundsPen(gs); gs[g].draw(bp); b = bp.bounds
            xs1.append(x + b[2] * s); ys0.append(base - b[3] * s); ys1.append(base - b[1] * s)
            x += tt["hmtx"][g][0] * s + tracking_em * em
        return " ".join(ds), (x0, min(ys0), max(xs1), max(ys1))

def horizontal_en(mark, latin, spec):
    p = spec["horizontal_en"]
    cap = p["cap_height_to_mark_height"] * mark.h
    s = cap / latin.cap
    gap = p["gap_to_cap_height"] * cap
    base = mark.h / 2 + cap / 2
    text_d, tb = latin.outline(spec["wordmark_text"], s, spec["tracking_em"], mark.w + gap, base)
    top = min(0.0, tb[1]); h = max(mark.h, tb[3]) - top
    if top < 0:  # keep everything inside a 0-origin box
        return horizontal_shifted(mark, latin, -top, spec)
    return [mark.path(1.0, 0, 0), text_d], (tb[2], h), {}

def horizontal_shifted(mark, latin, dy, spec):
    p = spec["horizontal_en"]; cap = p["cap_height_to_mark_height"] * mark.h; s = cap / latin.cap
    text_d, tb = latin.outline(spec["wordmark_text"], s, spec["tracking_em"], mark.w + p["gap_to_cap_height"] * cap, mark.h / 2 + cap / 2 + dy)
    return [mark.path(1.0, 0, dy), text_d], (tb[2], max(mark.h + dy, tb[3])), {}

def horizontal_zh(mark, cjk, spec):
    p = spec["horizontal_zh"]
    em = p["em_to_mark_height"] * mark.h
    text_d, tb = cjk.outline(spec["wordmark_zh_text"], em, p["tracking_em"], mark.w + p["gap_to_em"] * em, mark.h / 2 - em / 2)
    dy = max(0.0, -tb[1])
    if dy:
        text_d, tb = cjk.outline(spec["wordmark_zh_text"], em, p["tracking_em"], mark.w + p["gap_to_em"] * em, mark.h / 2 - em / 2 + dy)
    return [mark.path(1.0, 0, dy), text_d], (tb[2], max(mark.h + dy, tb[3])), {}

def alone(shape):
    return [shape.path(1.0, 0, 0)], (shape.w, shape.h), {}

# ------------------------------------------------------------------ output
def svg(paths, size, title, fill):
    w, h = size
    body = "".join(f'<path d="{d}"/>' for d in paths)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" role="img" aria-label="{title}">'
            f'<title>{title}</title><g fill="{fill}" fill-rule="evenodd">{body}</g></svg>\n')

def variants(source, latin_font, cjk_fonts, spec):
    mark = Shape(source / "walking_whale_icon.svg")
    icon = Shape(source / "walking_whale_icon_curled.svg")
    en = horizontal_en(mark, LatinText(latin_font), spec)
    zh = horizontal_zh(mark, CJKText(cjk_fonts), spec)
    for name, data, title in (
        ("icon/walking-whale-icon", alone(icon), "Walking Whale"),
        ("wordmark/walking-whale-wordmark-horizontal-en", en, "Walking Whale"),
        ("wordmark/walking-whale-wordmark-horizontal-zh", zh, "走路鯨魚"),
    ):
        paths, (w, h), _ = data
        yield name, svg(paths, (w, h), title, "currentColor"), [0, 0, round(w, 2), round(h, 2)]
