"""Ship the DR-024 library without any of the small brand candidates."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import json

ROOT=Path(__file__).resolve().parents[2]
BASE=ROOT/"assets/graphics"
RELEASE=ROOT/"assets/downloads/Walking-Whale-Graphics-v1.zip"


def write_zip(path, files, check):
    if not check:
        path.parent.mkdir(exist_ok=True,parents=True)
        with ZipFile(path,"w") as z:
            for name,source in sorted(files.items()):
                meta=ZipInfo(name,(2026,12,22,0,0,0))
                meta.create_system=3
                meta.external_attr=0o100644<<16
                z.writestr(meta,source,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(path) as z:
        assert z.testzip() is None
        assert sorted(z.namelist())==sorted(files)
        for name,source in files.items():
            assert z.read(name)==source,"Stale "+name
    print(path.name,len(files),"files",path.stat().st_size,"bytes")


def release(check):
    m=json.loads((BASE/"manifest.json").read_bytes())
    icons=[file for e in m["entries"] for file in e["files"].values()]
    plates=[e["file"] for e in m["illustrations"]]
    assert len(icons)==len(set(icons))==90 and len(plates)==len(set(plates))==18
    files={f:(BASE/f).read_bytes() for f in icons+plates+["manifest.json","symbols.svg"]}
    files["index.html"]=(ROOT/"specimens/graphics.html").read_bytes()
    files["README.md"]=(ROOT/"tools/graphics/USAGE.md").read_bytes()
    for f in ("LICENSE","TRADEMARKS.md"):
        files[f]=(ROOT/f).read_bytes()
    for f in (ROOT/"assets/fonts/reading").glob("*-OFL.txt"):
        files["licenses/"+f.name]=f.read_bytes()
    write_zip(RELEASE,files,check)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    release(parser.parse_args().check)
