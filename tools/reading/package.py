"""Release DR-022 in two forms, standalone HTML and editable source files."""
from base64 import b64encode
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import json
import re

ROOT = Path(__file__).resolve().parents[2]
NAME = "Walking-Whale-English-Reading"
FONTS = "assets/fonts/reading"
PRIMARY = "assets/" + json.loads((ROOT / "assets/manifest.json").read_text(encoding="utf-8"))["primary"]
OUT = ROOT / "assets/downloads"


def text(name):
    return (ROOT / name).read_text(encoding="utf-8")


def uri(mime, data):
    return "data:" + mime + ";base64," + b64encode(data).decode("ascii")


def release():
    source = {p: (ROOT / p).read_bytes() for p in (
        "LICENSE", "TRADEMARKS.md", "css/reading-fonts.css", "dist/ww.css", "tokens/tokens.json",
        PRIMARY + "-abyss.svg", PRIMARY + "-pearl.svg"
    )}
    source["README.md"] = (ROOT / "tools/reading/USAGE.md").read_bytes()
    for path in (ROOT / FONTS).iterdir():
        if path.suffix in {".txt", ".woff2", ".ttf"}:
            source[path.relative_to(ROOT).as_posix()] = path.read_bytes()

    def inline_font(match):
        file = match[1].removeprefix("../")
        fmt = file.rsplit(".", 1)[-1]
        return 'url("' + uri("font/" + fmt, source[file]) + '")'

    css, count = re.subn(r'url\("([^"]+)"\)', inline_font, text("css/reading-fonts.css"))
    assert count == 5 and "../assets" not in css
    notices = ["LICENSE", "TRADEMARKS.md"] + sorted(p for p in source if p.endswith("-OFL.txt"))
    licenses = "\n\n".join(text(p).strip() for p in notices)
    assert "</script" not in licenses
    fonts = '<link rel="stylesheet" href="' + uri("text/css", css.encode()) + '">\n'
    fonts += '<script type="text/plain" id="asset-notices">\n' + licenses + '\n</script>'
    style = "<style data-ww-system>\n" + text("dist/ww.css").strip() + "\n</style>"

    offline = {}
    for mode, ink in [("", "abyss"), ("-reverse", "pearl")]:
        page = "specimens/reading-en" + mode + ".html"
        html = text(page).split("<!doctype html>", 1)[1]
        html = "<!doctype html>" + html
        source[page] = html.encode()
        logo = PRIMARY + "-" + ink + ".svg"
        html = html.replace('<link rel="stylesheet" href="../css/reading-fonts.css">', fonts)
        html = html.replace('<link rel="stylesheet" href="../dist/ww.css">', style)
        html = html.replace('src="../' + logo + '"', 'src="' + uri("image/svg+xml", source[logo]) + '"')
        assert not re.search(r'\b(?:src|href)="(?!data:|#)', html)
        assert html.count("data:image/svg+xml;base64,") == 1 and fonts in html and style in html
        offline[NAME + mode + ".html"] = html.encode()
    return {NAME + "-v1.zip": offline, NAME + "-source-v1.zip": source}


def write_or_check(directory, check=False):
    for filename, members in release().items():
        path = directory / filename
        if not check:
            directory.mkdir(parents=True, exist_ok=True)
            with ZipFile(path, "w") as archive:
                for name, data in sorted(members.items()):
                    item = ZipInfo(name, (2026, 12, 22, 0, 0, 0))
                    item.create_system = 3
                    item.external_attr = 0o100644 << 16
                    archive.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(path) as archive:
            assert archive.testzip() is None
            assert sorted(archive.namelist()) == sorted(members)
            for name, data in members.items():
                assert archive.read(name) == data, f"Stale {name} in {path}"
        print(filename, len(members), "files verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--directory", type=Path, default=OUT)
    args = parser.parse_args()
    write_or_check(args.directory, args.check)
