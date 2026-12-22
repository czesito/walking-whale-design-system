"""Verify the DR-025 master against the exact signed B13 × D10 proof."""
from hashlib import sha256
from pathlib import Path
import re
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
PROOF = ROOT / "proposals/cis/ww-cis-icons-04.html"
PROOF_SHA = "cad4ee60ab231b11c8677282771c63aa68a8e8fa3c228b5e9dac2ac159fdab61"
MASTER = ROOT / "assets/source/walking-whale-footfall.svg"


def signed_artwork():
    html = PROOF.read_bytes().replace(b"\r\n", b"\n")
    if sha256(html).hexdigest() != PROOF_SHA:
        raise ValueError("Expected the original Footfall 04 approval sheet")
    # Resolve only the stand-alone, placed artwork, without the circle,
    # comparison layers, page styles or the 16 px simulation.
    defs = next(ET.fromstring(block) for block in re.findall(rb"<defs>.*?</defs>", html, re.S)
                if b'id="drawing-b13-d10"' in block)
    entries = {n.get("id"): n for n in defs if n.tag == "g"}
    if [u.get("href") for u in entries["raw-b13-d10"]] != [
        "#piece-head1", "#piece-body1", "#piece-step1", "#piece-tail1"
    ]:
        raise ValueError("Unexpected anatomy in B13 × D10")

    def expand(n):
        if n.tag == "use" and set(n.attrib) == {"href"}:
            return expand(entries[n.attrib["href"].removeprefix("#")])
        if n.tag == "path" and n.get("fill") == "currentColor" and n.get("fill-rule") == "evenodd":
            return f'<path fill-rule="evenodd" d="{n.attrib["d"]}"/>'
        if n.tag != "g" or n.attrib.keys() - {"transform", "id"}:
            raise ValueError(f"Unexpected drawing instruction {n.tag}")
        inside = "".join(expand(child) for child in n)
        return f'<g transform="{n.attrib["transform"]}">{inside}</g>' if "transform" in n.attrib else inside

    body = expand(entries["drawing-b13-d10"])
    if body.count("<path ") != 23 or not body.startswith('<g transform="translate(50 50) scale(0.926) translate(-49 -46)">'):
        raise ValueError("Unexpected path count or placement")
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" '
            'role="img" aria-label="Walking Whale"><title>Walking Whale</title>'
            f'<g fill="#0D1F3C">{body}</g></svg>\n').encode()


if __name__ == "__main__":
    if signed_artwork() != MASTER.read_bytes():
        raise SystemExit("Small mark differs from the signed B13 × D10 drawing")
    print("DR-025: all 23 paths and transforms match B13 × D10, including the square crop.")
