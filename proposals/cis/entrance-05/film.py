"""Capture the live offline study at 30 fps. No network or site required."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import argparse,subprocess

HERE=Path(__file__).resolve().parent
DOC=HERE.parent/"ww-cis-entrance-05.html"
W,H=468,832
DURATION=30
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
        p.add_init_script("window.requestAnimationFrame=()=>1;window.cancelAnimationFrame=()=>{}")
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
            for t in (0,1.8,2.69,3.1,4.4,6.5,7.5,9,10,12,14.5,16.5,17.2,19.36,22,23.7,25.3,26.5,28.8):
                (out/f"frame-{t}.jpg").write_bytes(record(t))
        else:
            command=["ffmpeg","-v","error","-y","-f","image2pipe","-vcodec","mjpeg","-framerate",str(FPS),
              "-i","-","-an","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
              "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
              "-c:v","libx264","-threads","4","-preset","slow","-crf","19","-movflags","+faststart",
              "-metadata","title=Walking Whale | Three ways to start a chat",str(HERE/"tour.mp4")]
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
