"""Build and verify the standalone reading copy and the editable drawing kit."""
from argparse import ArgumentParser
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from xml.etree import ElementTree
import json
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MAIN = HERE.parent / "ww-cis-structure-01.html"
ENTRY = "Walking-Whale-Visual-Guide-01.html"
SOURCE = "ww-cis-structure-source-01.zip"


def collect(folder):
    work = folder / "materials"
    sheet = folder / "Comparison.html"
    run(["node", HERE / "build.mjs", "--check", "--sheet", sheet], check=True)
    run(["node", HERE / "export.mjs", work], check=True)
    html = MAIN.read_bytes()
    offline = {ENTRY: html}
    kit = {"START.html": html, "Comparison.html": sheet.read_bytes(),
           "README.md": (HERE / "USAGE.md").read_bytes()}
    # Keep the written specification readable away from the repository.
    spec = ROOT / "foundations/visual-language.md"
    if spec.exists():
        text = spec.read_text(encoding="utf-8")
        text = re.sub(r"^\[互動手冊與下載\].*\n\n", "", text, flags=re.MULTILINE)
        kit["SPECIFICATION.md"] = re.sub(r"\[([^]]+)\]\([^)]+\)",r"\1",text).encode("utf-8")
    else:
        kit["SPECIFICATION.md"] = (ROOT / "SPECIFICATION.md").read_bytes()
    # Mirror the paths used by the portable generators and their validators.
    logo = json.loads((ROOT / "assets/manifest.json").read_bytes())["primary"]
    for name in ["LICENSE", "TRADEMARKS.md", "assets/manifest.json", "assets/"+logo+"-abyss.svg",
                 "assets/"+logo+"-pearl.svg", "dist/ww.css", "dist/ww-deck.css", "tokens/tokens.json",
                 "css/reading-fonts.css", "components/layout/layout.css", "components/figure/figure.css",
                 "patterns/plate/plate.css", "patterns/plate/plate.html", "content/glossary.csv",
                 "scripts/lib.mjs", "scripts/contracts.mjs", "scripts/validate-output.mjs", "scripts/copy-lint.mjs"]:
        kit[name] = (ROOT / name).read_bytes()
    for path in (ROOT / "assets/fonts/reading").iterdir():
        if path.suffix in (".ttf", ".woff2", ".txt"):
            kit[path.relative_to(ROOT).as_posix()] = path.read_bytes()
    for path in HERE.iterdir():
        if path.suffix in (".mjs", ".js", ".html", ".txt", ".py") or path.name == "USAGE.md":
            kit[path.relative_to(ROOT).as_posix()] = path.read_bytes()
    for path in work.rglob("*"):
        if path.suffix in (".svg", ".json"):
            kit[path.relative_to(folder).as_posix()] = path.read_bytes()
    for category, total in (("studies", 6), ("symbols", 9), ("guides", 3)):
        files = list((work / category).glob("*.svg"))
        assert len(files) == total
        for path in files:
            doc = ElementTree.parse(path).getroot()
            assert doc.tag == "{http://www.w3.org/2000/svg}svg"
            assert not any("href" in attr for node in doc.iter() for attr in node.attrib)
            if category == "studies":
                assert "class=" not in path.read_text(encoding="utf-8")
                assert {"structure", "shade"} <= {e.get("data-pass") for e in doc.iter()}
    return {MAIN.with_suffix(".zip").name: offline, SOURCE: kit}


def ship(destination, check):
    with TemporaryDirectory() as temp:
        archives = collect(Path(temp))
    for name, members in archives.items():
        path = destination / name
        if not check:
            destination.mkdir(parents=True, exist_ok=True)
            with ZipFile(path, "w") as archive:
                for key, data in sorted(members.items()):
                    info = ZipInfo(key, (2026, 12, 22, 0, 0, 0))
                    info.create_system = 3
                    info.external_attr = 0o100644 << 16
                    archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(path) as archive:
            assert archive.testzip() is None
            assert sorted(archive.namelist()) == sorted(members)
            for key, data in members.items():
                assert archive.read(key) == data, "stale " + key
        print(name, len(members), "files verified", path.stat().st_size, "bytes")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--directory", type=Path, default=MAIN.parent)
    args = parser.parse_args()
    ship(args.directory, args.check)
