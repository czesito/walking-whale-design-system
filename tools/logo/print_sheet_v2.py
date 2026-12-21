"""A4 press check using two placements of the actual one-ink PDF."""
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from pypdf import PdfReader, PdfWriter, Transformation
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as ReportFont
from reportlab.pdfgen import canvas

CIS = Path(__file__).resolve().parents[2] / "proposals/cis"


def register(name, file):
    # Read only the repository's OFL type specimens. The logo stays in outlines.
    ttf = TTFont(CIS / file, recalcTimestamp=False)
    ttf.flavor = None
    out = BytesIO()
    ttf.save(out)
    out.seek(0)
    pdfmetrics.registerFont(ReportFont(name, out))


def sheet(black):
    register("Display", "foundation-01/fonts/Marcellus.ttf")
    register("Book", "foundation-01/fonts/Libre.ttf")
    register("Mono", "digital-01/fonts/plex-400.woff2")
    register("UI", "digital-01/fonts/inter-400.woff2")
    out = BytesIO()
    c = canvas.Canvas(out, pagesize=A4, initialFontName="UI", pageCompression=1, invariant=True)
    c.setTitle("Walking Whale | Print check")
    c.setAuthor("Walking Whale")
    c.setFillColorCMYK(0, 0, 0, 1)
    c.setStrokeColorCMYK(0, 0, 0, 1)

    def line(x, y, r, z, thickness=.16):
        c.setLineWidth(thickness*mm)
        c.line(x*mm, (297-y)*mm, r*mm, (297-z)*mm)

    def text(font, size, x, y, msg, right=False):
        c.setFont(font, size)
        (c.drawRightString if right else c.drawString)(x*mm, (297-y)*mm, msg)

    text("Mono", 8.8, 20, 19, "WALKING WHALE   /   PRINT CHECK")
    text("Mono", 8.8, 190, 19, "02    K100", True)
    line(20, 23, 190, 23, .36)
    text("Display", 27, 20, 40, "Checking the logo in print")
    text("Book", 11, 20, 51, "Print this sheet on A4 at 100%. Check the scale below before")
    text("Book", 11, 20, 57.3, "comparing the two sizes on your usual paper.")
    text("Mono", 9, 20, 72, "01    /    76 mm")
    text("UI", 9.5, 190, 72, "Reference width", True)
    line(20, 77, 190, 77)
    text("Mono", 9, 20, 150, "02    /    88 mm")
    text("UI", 9.5, 190, 150, "Larger setting", True)
    line(20, 155, 190, 155)
    line(20, 225, 190, 225)
    text("Display", 17, 20, 239, "Where to look")
    text("Book", 10.5, 20, 249, "Look for white space between the ribs and spine. Follow the small")
    text("Book", 10.5, 20, 255, "bones to the tail tip. Both words should read clearly at a glance.")
    text("Mono", 8.5, 20, 278, "SCALE    /    50 mm")
    line(68, 277, 118, 277, .23)
    for i in range(6):
        depth = 2.1 if i in (0, 5) else 1.15
        line(68+10*i, 277-depth, 68+10*i, 277+depth)
    text("Mono", 8.5, 190, 278, "A4    /    1:1", True)
    c.showPage()
    c.save()
    page = PdfReader(BytesIO(out.getvalue())).pages[0]
    original = PdfReader(BytesIO(black)).pages[0]
    for width, y in ((76, 108), (88, 188)):
        scale = width / 76
        x0 = 105*mm - scale*float(original.mediabox.width)/2
        y0 = (297-y)*mm - scale*float(original.mediabox.height)/2
        page.merge_transformed_page(original, Transformation().scale(scale).translate(x0, y0))
    writer = PdfWriter()
    writer.add_page(page)
    writer.pages[0].compress_content_streams()
    writer.add_metadata({"/Title": "Walking Whale | A4 print check", "/Author": "Walking Whale"})
    result = BytesIO()
    writer.write(result)
    return result.getvalue()
