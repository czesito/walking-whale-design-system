"""Rebuild the offline review and a separate source kit with relative links."""
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import posixpath
import re
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DOWNLOAD = ROOT / "assets" / "downloads" / "Walking-Whale-Components-08.zip"
REVIEW = HERE.parent / "ww-cis-system-08.zip"
DOCS = {"Illustrations": "illustrations", "Homepage": "home", "Components": "components"}
NAMES = ["chapter-nav", "story-switch", "project-meta"]


def checked_zip(path, files, check):
    assert all(not k.startswith("/") and ".." not in k.split("/") for k in files)
    if not check:
        with ZipFile(path, "w") as z:
            for name, content in files.items():
                item = ZipInfo(name, (2026, 12, 23, 0, 0, 0))
                item.create_system = 3
                item.external_attr = 0o100644 << 16
                z.writestr(item, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as z:
        assert z.namelist() == list(files) and z.testzip() is None, path
        for name, content in files.items():
            assert z.read(name) == content, name
    print(path.name, len(files), "files,", path.stat().st_size, "bytes")


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        self.links.extend(value for key, value in attrs if key in ("src", "href"))


def kit():
    result = {"index.html": subprocess.check_output(["node", str(HERE/"guide.mjs"), "--kit"]),
              "README.md": (HERE/"kit.md").read_bytes()}
    paths = ["dist/ww.css", "dist/ww.js", "css/reading-fonts.css", "LICENSE", "TRADEMARKS.md",
             "assets/icon/walking-whale-favicon-32.png", "decisions/DR-027-chapter-navigation.md",
             "foundations/logo.md"]
    for tone in ["abyss", "pearl"]:
        paths += [f"assets/mark/walking-whale-navigation-{tone}.svg",
                  f"assets/wordmark/walking-whale-wordmark-stacked-{tone}.svg"]
    for name in NAMES:
        for ext in [".html", ".prompt.md", ".css"] + ([".js"] if name != "project-meta" else []):
            paths.append(f"components/{name}/{name}{ext}")
    fonts = sorted(f.relative_to(ROOT).as_posix() for f in (ROOT/"assets/fonts/reading").iterdir()
                   if f.is_file() and f.suffix in (".woff2", ".ttf", ".txt"))
    assert len([f for f in fonts if f.endswith("-OFL.txt")]) == 4
    for name in sorted(paths + fonts):
        result[name] = (ROOT/name).read_bytes()
    assert b'data:image/' not in result["index.html"]
    assert result["index.html"].count(b'href="components/') == 3
    for name, data in result.items():
        if name.endswith((".html",".css")):
            if name.endswith(".html"):
                parser = References()
                parser.feed(data.decode())
                links = parser.links
            else:
                links = re.findall(r"""url\(['"]?([^)'"]+)""",data.decode())
            for href in links:
                if href.startswith(("#", "data:")):
                    continue
                target = posixpath.normpath(posixpath.join(posixpath.dirname(name),href))
                assert target in result,(name,href)
    return result


def review():
    data = {}
    for title, key in DOCS.items():
        source = HERE.parent / f"ww-cis-{key}-08.html"
        data[f"Walking-Whale-08-{title}.html"] = source.read_bytes()
    return data


def overview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        board = Path(tmp)/"inks.html"
        subprocess.run(["node",str(HERE/"overview.mjs"),str(board)],check=True)
        b = pw.chromium.launch(channel="chrome")
        p = b.new_page(viewport=dict(width=1600,height=1024),device_scale_factor=1.35)
        p.context.set_offline(True)
        p.goto(board.as_uri())
        p.evaluate("document.fonts.ready.then(()=>true)")
        assert p.evaluate("Array.from(document.images).every(n=>n.naturalWidth>0)")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.screenshot(path=str(HERE/"inks.png"),full_page=True)
        b.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--overview", action="store_true")
    args = ap.parse_args()
    subprocess.run(["node",str(HERE/"build.mjs"),"--check"],check=True)
    checked_zip(REVIEW, review(), args.check)
    checked_zip(DOWNLOAD, kit(), args.check)
    if args.overview:
        overview()
