"""Package the editable, fixed-ink SVG illustrations and their notices."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from xml.etree import ElementTree
import argparse, json

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "assets/illustrations"
TARGET = ROOT / "assets/downloads/Walking-Whale-Illustrations-09.zip"


def package(check):
    inventory = json.loads((SRC / 'manifest.json').read_bytes())
    paths = {item["file"] for item in inventory}
    assert len(inventory) == len(paths) == 27
    assert paths == {f.relative_to(SRC).as_posix() for f in SRC.rglob("*.svg")}
    members = {name: (SRC/name).read_bytes() for name in paths | {"manifest.json", "README.md"}}
    for item in inventory:
        svg = ElementTree.fromstring(members[item["file"]])
        # The trim includes a deliberate margin outside the origin.
        box = list(map(float, svg.attrib["viewBox"].split()))
        assert box[2:] == [item["width"], item["height"]]
        assert box[2:] == [float(svg.get(k)) for k in ("width", "height")]
        paper = svg[0]
        assert paper.tag.endswith("}rect") and paper.get("fill").lower() == item["background"].lower()
        assert box == [float(paper.get(k)) for k in ("x","y","width","height")]
        for el in svg.iter():
            assert el.tag.split('}')[-1] not in {"script", "foreignObject", "image", "text"}
            assert all(not k.endswith("href") or v.startswith("#") for k,v in el.attrib.items())
    for path in ["LICENSE", "TRADEMARKS.md", "assets/fonts/reading/Mono-OFL.txt"]:
        members["notices/" + Path(path).name] = (ROOT / path).read_bytes()
    if not check:
        with ZipFile(TARGET, "w") as z:
            for name, data in sorted(members.items()):
                info = ZipInfo(name)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                z.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(TARGET) as z:
        assert z.namelist() == sorted(members)
        for name, data in members.items():
            assert z.read(name) == data, name
    print("Verified 27 illustrations, their manifest and notices.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    package(parser.parse_args().check)
