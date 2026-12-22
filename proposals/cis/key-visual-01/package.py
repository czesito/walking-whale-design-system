"""Build the single offline handoff. Preview images belong outside its ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from base64 import b64decode
import argparse
import subprocess

ROOT=Path(__file__).resolve().parent
DOC=ROOT.parent/"ww-cis-key-visual-01.html"
ARCHIVE=DOC.with_suffix(".zip")
NAME="Walking-Whale-Key-Visual-01.html"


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


def reel(page):
    cmd=["ffmpeg","-v","error","-y","-f","image2pipe","-vcodec","mjpeg","-framerate","30",
         "-i","-","-an","-vf","scale=960:960:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p",
         "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
         "-c:v","libx264","-threads","4","-preset","slow","-crf","20","-movflags","+faststart",
         "-metadata","title=Walking Whale | Key visuals, study 01",str(ROOT/"motion.mp4")]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    try:
        for i in range(720):
            frame=page.evaluate("n=>movie(n/30)",i)
            proc.stdin.write(b64decode(frame))
            if (i+1)%150==0:
                print("Frames",i+1,flush=True)
    finally:
        proc.stdin.close()
        code=proc.wait()
    if code:
        raise subprocess.CalledProcessError(code,cmd)
    print("Rendered",720,"frames",flush=True)


def preview(video):
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        run_node("boards.mjs",tmp)
        b=pw.chromium.launch(channel="chrome")
        errors=[]
        for name in ("proof","print"):
            p=b.new_page(viewport=dict(width=1280,height=1160),device_scale_factor=2,reduced_motion="reduce")
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.context.set_offline(True)
            p.goto((Path(tmp)/(name+".html")).resolve().as_uri())
            p.evaluate("painted.then(()=>true)")
            p.evaluate("document.querySelector('.ww-logo').decode()")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && !!waterEngine")
            assert p.locator("#sheet .ww-engraving").count()==4
            p.locator("#sheet").screenshot(path=ROOT/(name+".png"))
            if name=="proof":
                for family in "ABCD":
                    blob=p.evaluate("k=>inkProof(k)",family)
                    (ROOT/("still-"+family+".webp")).write_bytes(b64decode(blob))
                if video:
                    reel(p)
            p.close()
        b.close()
        assert not errors,errors
    run_node("build.mjs")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    task=parser.add_mutually_exclusive_group()
    task.add_argument("--check",action="store_true")
    task.add_argument("--preview",action="store_true")
    task.add_argument("--film",action="store_true")
    opt=parser.parse_args()
    if opt.preview or opt.film:
        preview(opt.film)
    package(opt.check)
