"""Rebuild and compare every byte in the three-file portable edition."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
REVIEW = HERE.parent / "ww-cis-reading-11.zip"
DOCS = {"Review": "review", "Fieldbook": "fieldbook", "Homepage": "home"}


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


def review():
    data = {}
    for title, key in DOCS.items():
        source = HERE.parent / f"ww-cis-{key}-11.html"
        data[f"Walking-Whale-11-{title}.html"] = source.read_bytes()
    return data


def overview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        board = Path(tmp)/"reading.html"
        subprocess.run(["node",str(HERE/"overview.mjs"),str(board)],check=True)
        b = pw.chromium.launch(channel="chrome")
        p = b.new_page(viewport=dict(width=1600,height=1024),device_scale_factor=1.2,reduced_motion="reduce")
        p.context.set_offline(True)
        p.goto(board.as_uri())
        p.evaluate("document.fonts.ready.then(()=>true)")
        p.wait_for_selector("body[data-ready=true]",state="attached")
        assert p.evaluate("Array.from(document.images).every(n=>n.naturalWidth>0)")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.screenshot(path=str(HERE/"reading.png"),full_page=True)
        b.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--overview", action="store_true")
    args = ap.parse_args()
    subprocess.run(["node",str(HERE/"build.mjs"),"--check"],check=True)
    checked_zip(REVIEW, review(), args.check)
    if args.overview:
        overview()
