"""Package the offline DR-025 edition. Run after exporting the signed art."""
from argparse import ArgumentParser
from base64 import b64decode
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ASSETS = ROOT / "assets"
NAME = "Walking-Whale-Icon-v1"
ZIP = ASSETS / "downloads" / (NAME + ".zip")
SHEET = ASSETS / "downloads" / (NAME + ".png")
PAGE = ROOT / "specimens/brand-icon.html"


class Downloads(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag != "a" or "download" not in a:
            return
        file = a["download"]
        assert Path(file).name == file and file not in self.files
        header, body = a["href"].split(",", 1)
        assert header.startswith("data:image/") and header.endswith(";base64")
        data = b64decode(body, validate=True)
        assert data == (ASSETS / "icon" / file).read_bytes(), file
        self.files[file] = data


def collect():
    run([sys.executable, ROOT / "tools/logo/approval_icon.py"], check=True)
    run([sys.executable, ROOT / "tools/logo/build_logo.py", "--png", "--check"], check=True)
    run(["node", HERE / "build.mjs", "--check"], check=True)
    page = PAGE.read_bytes()
    links = Downloads()
    links.feed(page.decode())
    links.close()
    # The Bone variant remains available at its old path for decorative use.
    expected = {p.name for p in (ASSETS / "icon").iterdir() if p.is_file()}
    assert set(links.files) == expected - {"walking-whale-icon-bone.svg"}
    assert len(links.files) == 18
    files = {"assets/icon/" + k: v for k, v in links.files.items()}
    files["index.html"] = page
    files["README.md"] = (HERE / "USAGE.md").read_bytes()
    for name in ("LICENSE", "TRADEMARKS.md"):
        files[name] = (ROOT / name).read_bytes()
    for f in (ASSETS / "fonts/reading").glob("*-OFL.txt"):
        files["licenses/" + f.name] = f.read_bytes()
    spec = json.loads((ASSETS / "manifest.json").read_bytes())["spec"]["icon"]
    assert sha256(files["assets/icon/walking-whale-icon-abyss.svg"]).hexdigest() == spec["sha256"]
    record = {"mark": spec["proof"], "decision": spec["decision"], "version": spec["version"],
              "sha256": {name: sha256(buf).hexdigest() for name, buf in sorted(files.items())}}
    files["manifest.json"] = (json.dumps(record, ensure_ascii=False, indent=2) + "\n").encode()
    return files


def package(check):
    files = {NAME + "/" + name: data for name, data in collect().items()}
    if not check:
        with ZipFile(ZIP, "w") as archive:
            for name, data in sorted(files.items()):
                entry = ZipInfo(name, (2026, 12, 22, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(ZIP) as archive:
        assert archive.testzip() is None
        assert archive.namelist() == sorted(files)
        for name, data in files.items():
            assert archive.read(name) == data, name
    print(ZIP.name, len(files), "files,", ZIP.stat().st_size, "bytes")


def preview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        path = Path(tmp) / "plate.html"
        run(["node", HERE / "build.mjs", "--plate", path], check=True)
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1280, "height": 1400}, device_scale_factor=2)
        page.context.set_offline(True)
        page.goto(path.as_uri())
        page.evaluate("document.fonts.ready.then(()=>true)")
        page.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        page.locator("#plate").screenshot(path=SHEET)
        browser.close()


if __name__ == "__main__":
    args = ArgumentParser()
    args.add_argument("--check", action="store_true")
    args.add_argument("--preview", action="store_true")
    opt = args.parse_args()
    package(opt.check)
    if opt.preview:
        preview()
