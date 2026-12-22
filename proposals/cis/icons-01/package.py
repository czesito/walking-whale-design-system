"""Build the single offline handoff. Preview images belong outside its ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import subprocess

ROOT=Path(__file__).resolve().parent
DOC=ROOT.parent/"ww-cis-icons-01.html"
ARCHIVE=DOC.with_suffix(".zip")
NAME="Walking-Whale-Icons-01.html"


def run_node(filename,*args):
    subprocess.run(["node",str(ROOT/filename),*map(str,args)],check=True)


def package(check):
    run_node("build.mjs","--check")
    html=DOC.read_bytes()
    if not check:
        with ZipFile(ARCHIVE,"w") as z:
            item=ZipInfo(NAME,(2026,12,22,0,0,0))
            item.create_system=3
            item.external_attr=0o100644<<16
            z.writestr(item,html,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(ARCHIVE) as z:
        assert z.testzip() is None
        assert z.namelist()==[NAME] and z.read(NAME)==html
    print(NAME,len(html),"bytes. ZIP verified",ARCHIVE.stat().st_size,"bytes.")


def preview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        run_node("boards.mjs",tmp)
        b=pw.chromium.launch(channel="chrome")
        for name in ("brand","library","framing","mobile"):
            phone=name=="mobile"
            path=DOC if phone else Path(tmp)/(name+".html")
            p=b.new_page(viewport=dict(width=390 if phone else 1280,height=895 if phone else 1620),
                         device_scale_factor=2,has_touch=phone,is_mobile=phone,reduced_motion="reduce")
            p.set_default_timeout(7000)
            p.context.set_offline(True)
            p.goto(path.resolve().as_uri())
            p.evaluate("document.fonts.ready.then(()=>true)")
            p.evaluate("document.querySelector('.ww-logo').decode()")
            p.wait_for_timeout(150)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if phone:
                assert p.locator("#q-seeds").is_visible()
                p.screenshot(path=ROOT/"mobile.png")
            else:
                assert p.locator("#sheet").is_visible()
                if name=="brand":
                    assert p.locator(".ww-engraving:visible").count()==6
                    assert p.locator("#sheet .ww-on-dark svg").evaluate_all(
                        "nodes=>nodes.length===6&&nodes.every(n=>n.getBoundingClientRect().width===16)")
                elif name=="framing":
                    assert p.locator(".ww-engraving:visible").count()==9
                else:
                    assert p.locator(".ww-plates__specimen svg").count()==30
                p.locator("#sheet").screenshot(path=ROOT/(name+".png"))
            p.close()
        b.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    parser.add_argument("--preview",action="store_true")
    opt=parser.parse_args()
    package(opt.check)
    if opt.preview:
        preview()
