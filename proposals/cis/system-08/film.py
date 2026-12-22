"""Offline portrait recording of the three documents, using their actual UI."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import subprocess

HERE = Path(__file__).resolve().parent
PARTS = [("home", 16), ("components", 4), ("illustrations", 20)]
FPS = 30
W,H = 432,864


def run(stills):
    if stills:
        stills.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome")
        errors=[]
        output=["ffmpeg","-v","error","-y","-f","image2pipe","-vcodec","mjpeg","-framerate",str(FPS),
             "-i","-","-an","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
             "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
             "-c:v","libx264","-threads","4","-preset","medium","-crf","18","-movflags","+faststart",
             "-metadata","title=Walking Whale | Shared components and illustration proofs",str(HERE/"tour.mp4")]
        proc=None if stills else subprocess.Popen(output,stdin=subprocess.PIPE)
        try:
            frame=0
            for name,duration in PARTS:
                p=b.new_page(viewport=dict(width=W,height=H),device_scale_factor=1 if stills else 2,
                             has_touch=True,is_mobile=True,reduced_motion="no-preference")
                p.add_init_script(path=HERE/"reel.js")
                p.on("pageerror",lambda e:errors.append(str(e)))
                p.context.set_offline(True)
                p.goto((HERE.parent/f"ww-cis-{name}-08.html").as_uri())
                p.evaluate("document.fonts.ready.then(()=>true)")
                p.wait_for_function("document.body.dataset.ready==='true'",polling=60,timeout=9000)
                for i in range(FPS*duration):
                    p.evaluate("args=>window.expose(args)",dict(t=i/FPS,name=name,duration=duration))
                    if proc:
                        proc.stdin.write(p.screenshot(type="jpeg",quality=95,timeout=14000))
                    elif i%15==9:
                        p.screenshot(path=str(stills/f"{frame:03}.jpg"),type="jpeg",quality=90)
                        frame+=1
                    assert not errors,errors
                    if proc and (i+1)%120==0:
                        print(name,i+1,flush=True)
                p.close()
        finally:
            if proc:
                proc.stdin.close()
                code=proc.wait()
                if code:
                    raise subprocess.CalledProcessError(code,output)
            b.close()
        print("Film frames verified.")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--samples",type=Path)
    run(parser.parse_args().samples)
