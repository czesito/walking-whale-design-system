"""Build an inspection sheet and a two-document, self-contained handoff."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import subprocess

HERE = Path(__file__).resolve().parent
DOCUMENTS = [
    (HERE.parent/"ww-cis-home-07.html", "Walking-Whale-07-Homepage.html"),
    (HERE.parent/"ww-cis-home-review-07.html", "Walking-Whale-07-Review.html"),
]
ARCHIVE = DOCUMENTS[0][0].with_suffix(".zip")


def overview(menus=False):
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        board=Path(tmp)/"overview.html"
        subprocess.run(["node",str(HERE/"overview.mjs"),str(board)]+(["--menus"] if menus else []),check=True)
        b=pw.chromium.launch(channel="chrome")
        p=b.new_page(viewport=dict(width=1770 if menus else 1600,height=1050),device_scale_factor=1.25)
        p.context.set_offline(True)
        p.goto(board.as_uri())
        p.evaluate("document.fonts.ready.then(()=>true)")
        assert p.evaluate("Array.from(document.images).every(n=>n.naturalWidth>0)")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.screenshot(path=str(HERE/("menus.png" if menus else "overview.png")),full_page=True)
        b.close()


def check(check_only):
    subprocess.run(["node",str(HERE/"build.mjs"),"--check"],check=True)
    if not check_only:
        with ZipFile(ARCHIVE,"w") as z:
            for source,name in DOCUMENTS:
                item=ZipInfo(name,(2026,12,23,0,0,0))
                item.create_system=3
                item.external_attr=0o100644<<16
                z.writestr(item,source.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(ARCHIVE) as z:
        assert z.namelist()==[name for _,name in DOCUMENTS] and z.testzip() is None
        for source,name in DOCUMENTS:
            assert z.read(name)==source.read_bytes()
    print("Two standalone documents. ZIP verified",ARCHIVE.stat().st_size)


if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--check",action="store_true")
    ap.add_argument("--overview",action="store_true")
    args=ap.parse_args()
    if args.overview:
        overview()
        overview(True)
    check(args.check)
