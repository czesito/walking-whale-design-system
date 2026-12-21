"""Verify the production SVG against the B5 × G3 approval without loading a font."""

from decimal import Decimal
from hashlib import sha256
from pathlib import Path
import re
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
PROOF = ROOT / "proposals/cis/ww-cis-foundations-04.html"
PROOF_SHA256 = "a5c24342f555825ee6f3906907f714c7b25692827c9f5d165461b24899a068b3"
MASTER = ROOT / "assets/source/walking-whale-logo.svg"


def place(path, dx, transform):
    """Expand the proof's <use> translation and absolute M/L/Q/H/V coordinates."""
    tx, ty, scale, x0, y0 = transform
    if not re.fullmatch(r"[MLQHVZ0-9 .\-]+", path):
        raise ValueError("Expected absolute lettering paths")
    parts = []
    for op, raw in re.findall(r"([MLQHVZ])([^MLQHVZ]*)", path):
        coords = raw.split()
        if op not in ("H", "V") and len(coords) % 2:
            raise ValueError("Missing coordinate")
        moved = []
        for i, value in enumerate(coords):
            x = op == "H" or (op != "V" and i % 2 == 0)
            n = Decimal(value)
            n = tx + (n + x0 + dx) * scale if x else ty + (n + y0) * scale
            moved.append(format(n.normalize(), "f"))
        parts.append(op + " ".join(moved))
    return "".join(parts)


def signed_artwork():
    page = PROOF.read_text(encoding="utf-8").strip()
    if sha256(page.encode()).hexdigest() != PROOF_SHA256:
        raise ValueError("Inspect the archived approval at c763496 before proceeding")
    defs = ET.fromstring(re.search(r"<defs>.*?</defs>", page, re.S)[0])
    body = defs.find("./g[@id='whale']/g")
    row = defs.find("./g[@id='row-B5G3']")
    transform = [Decimal(v) for v in re.findall(r"-?[\d.]+", row.get("transform"))]
    if len(row) != 12 or transform[2] != Decimal("1.08"):
        raise ValueError("Check B5 × G3 lettering")
    letters = []
    for use in row:
        ident = use.get("href")[1:]
        path = defs.find(f"./path[@id='{ident}']").get("d")
        letters.append(place(path, Decimal(use.get("x")), transform))
    # Retain the approved skeletal path byte for byte. Two drawing units of
    # transparent bleed on each edge protect antialiasing in raster exports.
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="-92.48 47.38 1740.36 585.32" '
        'width="1740.36" height="585.32" aria-label="Walking Whale"><title>Walking Whale</title>'
        f'<g fill="#0D1F3C"><g transform="{body.get("transform")}">'
        f'<path fill-rule="evenodd" d="{body.find("path").get("d")}"/></g>'
        f'<path fill-rule="evenodd" d="{"".join(letters)}"/></g></svg>'
    ).encode()


if __name__ == "__main__":
    if signed_artwork() != MASTER.read_bytes():
        raise SystemExit("Master differs from the B5 × G3 approval")
    print("Master matches the approved skeleton, individual letter outlines and placements.")
