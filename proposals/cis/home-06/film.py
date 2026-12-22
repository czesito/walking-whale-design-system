"""Capture the live offline study at 30 fps. No network or site required."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import argparse,subprocess

HERE=Path(__file__).resolve().parent
DOC=HERE.parent/"ww-cis-home-06.html"
W,H=450,800
DURATION=45
FPS=30


def run(out=None):
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        source=DOC.read_text("utf-8")
        end="\n})();\n</script>"
        before,after=source.rsplit(end,1)
        preview=Path(tmp)/"play.html"
        preview.write_text(before+"\n"+(HERE/"reel.js").read_text("utf-8")+end+after,encoding="utf-8")
        b=pw.chromium.launch(channel="chrome")
        p=b.new_page(viewport=dict(width=W,height=H),device_scale_factor=2,has_touch=True,is_mobile=True)
        p.add_init_script("window.requestAnimationFrame=()=>1;window.cancelAnimationFrame=()=>{};Math.random=()=>.01;delete window.IntersectionObserver;")
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.context.set_offline(True)
        p.goto(preview.as_uri())
        assert not errors,errors
        p.locator('body[data-ready=true]').wait_for(state='attached',timeout=7500)
        def record(t):
            p.evaluate("(s)=>window.movie(s)",t)
            return p.screenshot(type="jpeg",quality=97)
        if out:
            out.mkdir(exist_ok=True)
            for t in (0,2,3.75,4.27,5.7,7.95,9.38,11.36,13.32,14.7,16.7,18.7,20.4,22.6,24.8,26,27.85,29.8,31,33.6,35.5,37.3,38.46,40.62,42.11,43.8):
                (out/f"frame-{t}.jpg").write_bytes(record(t))
        else:
            command=["ffmpeg","-v","error","-y","-f","image2pipe","-vcodec","mjpeg","-framerate",str(FPS),
              "-i","-","-an","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
              "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
              "-c:v","libx264","-threads","4","-preset","slow","-crf","19","-movflags","+faststart",
              "-metadata","title=Walking Whale | From the first ripple to a first conversation",str(HERE/"tour.mp4")]
            proc=subprocess.Popen(command,stdin=subprocess.PIPE)
            try:
                for i in range(FPS*DURATION):
                    proc.stdin.write(record(i/FPS))
                    if (i+1)%150==0:print("Frames",i+1,flush=True)
            finally:
                proc.stdin.close()
                code=proc.wait()
                if code:raise subprocess.CalledProcessError(code,command)
        b.close()
        assert not errors,errors
        print("Film frames verified.")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--samples",type=Path)
    run(parser.parse_args().samples)
