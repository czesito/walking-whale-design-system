"""Write the review-only and portable digital kits from checked-in artifacts."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
import re

HERE=Path(__file__).resolve().parent
REPO=HERE.parents[2]
BASE=HERE.parent
REVIEW=BASE/"ww-cis-digital-review-v1.html"
GUIDE=BASE/"ww-cis-digital-guide-v1.html"
SITE=BASE/"ww-cis-digital-v1.html"


def pack(path, files):
    with ZipFile(path, "w") as archive:
        for name, data in sorted(files.items()):
            entry=ZipInfo(name,(2026,12,22,0,0,0))
            entry.create_system=3
            entry.external_attr=0o100644<<16
            archive.writestr(entry,data,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(path) as archive:
        assert not archive.testzip()
        assert set(archive.namelist())==set(files)
    print(path.name, path.stat().st_size, sha256(path.read_bytes()).hexdigest()[:16])


def kit():
    entries=[
        REPO/"LICENSE", REPO/"TRADEMARKS.md",
        REPO/"dist/ww.css",REPO/"dist/ww.js",
        REPO/"css/fonts.css", REPO/"content/glossary.csv",
        REPO/"scripts/contracts.mjs",REPO/"scripts/copy-lint.mjs",
        REPO/"scripts/validate-output.mjs",REVIEW,SITE,GUIDE
    ]
    for color in ("pearl","abyss"):
        entries.append(REPO/("assets/wordmark/walking-whale-wordmark-stacked-"+color+".svg"))
    for tree in (HERE, REPO/"patterns/waterline", REPO/"patterns/folio"):
        for f in tree.rglob("*"):
            if f.is_file() and not any(p.startswith(".") for p in f.relative_to(tree).parts) and f.suffix in {
                ".html",".css",".js",".mjs",".json",".woff2",".txt",".md",".webp",".jpg",".png",".mp4",".py"
            }:
                entries.append(f)
    files={f.relative_to(REPO).as_posix():f.read_bytes() for f in entries}
    # Preserve the paths used by source files and templates. Add a single
    # click-through guide at the root for readers who just unzipped the kit.
    start=re.sub(r'((?:src|href|poster)=")(?=ww-cis-digital-|digital-01/)',
                 r'\1proposals/cis/',GUIDE.read_text(encoding="utf-8"))
    files["START.html"]=start.encode("utf-8")
    for ref in re.findall(r'(?:src|href|poster)="(proposals/[^"]+)"',start):
        assert ref in files, ref
    return {"Walking-Whale-Digital-01/"+name:payload for name,payload in files.items()}


if __name__=="__main__":
    pack(BASE/"ww-cis-digital-review-v1.zip",{"Walking-Whale-Review-01.html":REVIEW.read_bytes()})
    pack(BASE/"ww-cis-digital-v1.zip",kit())
