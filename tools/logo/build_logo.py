#!/usr/bin/env python3
"""Export the signed Walking Whale outlines. See DR-021, DR-025 and README.md."""

import argparse
import hashlib
import json
import struct
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "assets"
PRIMARY = "wordmark/walking-whale-wordmark-stacked"
MARK = "mark/walking-whale-mark"
MASTER = "source/walking-whale-logo.svg"
ICON = "icon/walking-whale-icon"
ICON_MASTER = "source/walking-whale-footfall.svg"
ICON_SHA = "ecbeb3d8b33a036f89b511fc1a9984e66da5686d05a9d34d2759bc313171e56e"
ICON_SIZES = (64, 128, 192, 256, 512, 1024)
TAB_SIZES = (16, 32, 48)
# The proof uses 12 SVG references. approval_v2.py verifies their expanded paths.
APPROVED = "1f49fbab43a9852e71014b436ad351e53dee259b9be48007b564c704f3578483"
SPEC = {
    "wordmark_text": "WALKING WHALE",
    "wordmark_zh_text": "走路鯨魚",
    "tracking_em": 0.0902,  # Compatibility field for the DR-010 horizontal layout only.
    "stacked": {
        "source": MASTER,
        "sha256": APPROVED,
        "decision": "DR-021",
        "version": 2,
        "lettering": "Marcellus",
        "spacing": "B5 × G3",
        "lettering_width_to_skeleton_width": 1.24,
        "clear_space_in_skeleton_heights": 0.5,
        "skeleton_height": 371.349668,
        "ink_width": 1736.358849,
        "print_sample_width_mm": 76,
    },
    "icon": {
        "source": ICON_MASTER,
        "sha256": ICON_SHA,
        "decision": "DR-025",
        "version": 1,
        "proof": "B13 × D10",
        "spine_joints": 10,
        "ribs": 6,
        "png_sizes": ICON_SIZES,
        "favicon_sizes": TAB_SIZES,
        "avatars": {bg: f"icon/walking-whale-avatar-on-{bg}-1024.png" for bg in ("pearl", "abyss")},
        "touch": "icon/walking-whale-apple-touch-icon.png",
        "ico": "icon/walking-whale-favicon.ico",
    },
    # Kept for older documents using DR-010. Neither determines the primary logo.
    "horizontal_en": {"cap_height_to_mark_height": 0.36, "gap_to_cap_height": 1.07},
    "horizontal_zh": {"em_to_mark_height": 0.58, "tracking_em": 0.10, "gap_to_em": 0.64},
}
# These assets are retained as-is during the default, font-free build.
EXISTING = {
    "wordmark/walking-whale-wordmark-horizontal-en": {"viewBox": [0, 0, 3387.19, 401.78], "aspect": 8.4304},
    "wordmark/walking-whale-wordmark-horizontal-zh": {"viewBox": [0, 0, 2227.91, 401.78], "aspect": 5.5451},
}


def approved():
    data = (ASSETS / MASTER).read_bytes()
    if hashlib.sha256(data).hexdigest() != APPROVED:
        raise SystemExit(f"{MASTER} does not match the approved artwork (DR-021)")
    root = ElementTree.fromstring(data)
    ink = root.find("{*}g")
    box = [float(n) for n in root.attrib["viewBox"].split()]
    template = data.decode().replace(f'fill="{ink.attrib["fill"]}"', 'fill="currentColor"', 1)
    yield PRIMARY, template, box

    # Reuse the first path verbatim for existing skeletal illustrations. Its native
    # bounds are (-275.886, -12.587) to (1389.376, 429.032). Only the crop changes.
    skeleton = ink.find("{*}g/{*}path").attrib["d"]
    mark = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1670 446" role="img" '
        'aria-label="Walking Whale"><title>Walking Whale</title><g fill="currentColor" '
        f'transform="translate(278 14.75)"><path fill-rule="evenodd" d="{skeleton}"/></g></svg>\n'
    )
    yield MARK, mark, [0, 0, 1670, 446]

    # The proof already places the ink within a square. Never re-fit its bounds.
    small = (ASSETS / ICON_MASTER).read_bytes()
    if hashlib.sha256(small).hexdigest() != ICON_SHA:
        raise SystemExit(f"{ICON_MASTER} does not match the approved B13 × D10 artwork (DR-025)")
    yield ICON, small.decode().replace('fill="#0D1F3C"', 'fill="currentColor"', 1), [0, 0, 100, 100]


def icon_rasters(outputs, palette):
    import resvg_py

    def render(size, ink="abyss", ground=None):
        svg = outputs[f"{ICON}-{ink}.svg"].decode()
        return bytes(resvg_py.svg_to_bytes(svg_string=svg, width=size, height=size,
                                           background=palette["-" + ground] if ground else None))

    for size in ICON_SIZES:
        outputs[f"{ICON}-{size}.png"] = render(size)
    outputs[f"{ICON}-pearl-1024.png"] = render(1024, "pearl")
    for ground, ink in (("pearl", "abyss"), ("abyss", "pearl")):
        outputs[SPEC["icon"]["avatars"][ground]] = render(1024, ink, ground)
    outputs[SPEC["icon"]["touch"]] = render(180, ground="pearl")

    # Embed the same PNG files unmodified in the multi-resolution ICO.
    table = bytearray(struct.pack("<HHH", 0, 1, len(TAB_SIZES)))
    payload = bytearray()
    for size in TAB_SIZES:
        png = render(size)
        outputs[f"icon/walking-whale-favicon-{size}.png"] = png
        offset = 6 + 16 * len(TAB_SIZES) + len(payload)
        table.extend(struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(png), offset))
        payload.extend(png)
    outputs[SPEC["icon"]["ico"]] = bytes(table + payload)


def metadata(box):
    return {"viewBox": box, "aspect": round(box[2] / box[3], 4)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="check generated files without writing")
    parser.add_argument("--png", action="store_true", help="include PNGs, avatars and ICO (resvg-py)")
    parser.add_argument("--latin-font", help="legacy export only, with --cjk-font")
    parser.add_argument("--cjk-font", action="append", help="legacy export only, repeat for subsets")
    args = parser.parse_args()
    if bool(args.latin_font) != bool(args.cjk_font):
        parser.error("the legacy export requires both --latin-font and --cjk-font")

    builds = list(approved())
    if args.latin_font:
        from legacy import variants
        builds.extend(variants(ASSETS / "source", args.latin_font, args.cjk_font, SPEC))
    tokens = json.loads((ROOT / "tokens/tokens.json").read_text(encoding="utf-8"))["color"]
    palette = {"": "currentColor", **{"-" + k: tokens[k]["$value"] for k in ("abyss", "pearl", "bone")}}
    files = dict(EXISTING)
    outputs = {}
    for name, template, box in builds:
        if name not in EXISTING or files[name]["viewBox"] != box:
            files[name] = metadata(box)
        colors = {**palette, "-black": "#000000"} if name in (PRIMARY, ICON) else palette
        for suffix, color in colors.items():
            svg = template.replace('fill="currentColor"', f'fill="{color}"', 1)
            outputs[name + suffix + ".svg"] = svg.encode()
            if args.png and name.startswith("wordmark/") and suffix in ("-abyss", "-pearl", "-black"):
                import resvg_py
                width = 1600 if name == PRIMARY else 2400
                outputs[f"{name}{suffix}@{width}w.png"] = bytes(resvg_py.svg_to_bytes(svg_string=svg, width=width))
    if args.png:
        icon_rasters(outputs, palette)
    manifest = {"primary": PRIMARY, "icon": ICON, "spec": SPEC, "files": files}
    outputs["manifest.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()

    stale = []
    for rel, expected in outputs.items():
        path = ASSETS / rel
        if path.exists() and path.read_bytes() == expected:
            continue
        if args.check:
            stale.append(rel)
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(expected)
    if stale:
        raise SystemExit("Stale logo outputs: " + ", ".join(stale))
    print(f"{'Checked' if args.check else 'Built'} {len(outputs)} files from {MASTER} and {ICON_MASTER}")


if __name__ == "__main__":
    main()
