#!/usr/bin/env python3
"""Export the signed-off Walking Whale outlines. See DR-021 and README.md."""

import argparse
import hashlib
import json
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "assets"
PRIMARY = "wordmark/walking-whale-wordmark-stacked"
MARK = "mark/walking-whale-mark"
MASTER = "source/walking-whale-logo.svg"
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
    # Kept for older documents using DR-010. Neither determines the primary logo.
    "horizontal_en": {"cap_height_to_mark_height": 0.36, "gap_to_cap_height": 1.07},
    "horizontal_zh": {"em_to_mark_height": 0.58, "tracking_em": 0.10, "gap_to_em": 0.64},
}
# These assets are retained as-is during the default, font-free build.
EXISTING = {
    "icon/walking-whale-icon": {"viewBox": [0, 0, 653.22, 472.47], "aspect": 1.3826},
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


def metadata(box):
    return {"viewBox": box, "aspect": round(box[2] / box[3], 4)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="check generated files without writing")
    parser.add_argument("--png", action="store_true", help="include transparent PNGs (resvg-py)")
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
        colors = {**palette, "-black": "#000000"} if name == PRIMARY else palette
        for suffix, color in colors.items():
            svg = template.replace('fill="currentColor"', f'fill="{color}"', 1)
            outputs[name + suffix + ".svg"] = svg.encode()
            if args.png and name.startswith("wordmark/") and suffix in ("-abyss", "-pearl", "-black"):
                import resvg_py
                width = 1600 if name == PRIMARY else 2400
                outputs[f"{name}{suffix}@{width}w.png"] = bytes(resvg_py.svg_to_bytes(svg_string=svg, width=width))
    manifest = {"primary": PRIMARY, "spec": SPEC, "files": files}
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
    print(f"{'Checked' if args.check else 'Built'} {len(outputs)} files from {MASTER}")


if __name__ == "__main__":
    main()
