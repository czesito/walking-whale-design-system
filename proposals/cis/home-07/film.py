"""Capture the live offline study at 30 fps. No network or site required."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import argparse,subprocess

HERE=Path(__file__).resolve().parent
DOC=HERE.parent/"ww-cis-home-07.html"
W,H=432,864
DURATION=36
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
            return p.screenshot(type="jpeg",quality=95,timeout=14000)
        if out:
            out.mkdir(exist_ok=True)
            for t in (.5,1.64,1.93,2.8,4.46,5.75,6.62,7.32,8,10.15,11.35,12.82,13.55,15,16.4,18.7,20.21,21.6,22.6,23.5,25.6,26.6,27.4,28.5,30.36,32.15,33.3,34.03,35.8):
                (out/f"frame-{t}.jpg").write_bytes(record(t))
        else:
            command=["ffmpeg","-v","error","-y","-f","image2pipe","-vcodec","mjpeg","-framerate",str(FPS),
              "-i","-","-an","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
              "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
              "-c:v","libx264","-threads","4","-preset","medium","-crf","19","-movflags","+faststart",
              "-metadata","title=Walking Whale | Five ways to find a chapter",str(HERE/"tour.mp4")]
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
