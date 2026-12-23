"""Build or verify the two portable downloads. Use --proofs for a new print run."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from hashlib import sha256
import argparse
import fitz
BASE=Path(__file__).resolve().parent.parent
NAME='Walking-Whale-13-'
def pdfs(raw):
    heads=['Bespoke AI systems','One place left','Who can offer','Follow a promise','At the next shift','Scope and estimate','Project record','Signatures']
    text=[]
    with fitz.open(stream=raw,filetype="pdf") as doc:
        assert len(doc)==len(heads)
        for i,p in enumerate(doc):
            s=' '.join(p.get_text().split())
            text.append(s)
            assert heads[i] in s and f"0{i+1} / 08" in s,(i,s[:130])
            assert abs(p.mediabox.width-595)<2 and abs(p.mediabox.height-842)<2
            if i==5:assert '24 units' in s and '3 units per cycle' in s
            if i==7:assert 'Do not sign' in s
            for x,y,r,b,*_ in p.get_text("words"):
                assert x>22 and r<575 and y>20 and b<823,(i,x,y,r,b)
            rgb=p.get_pixmap(colorspace=fitz.csRGB).samples
            assert rgb[0::3]==rgb[1::3]==rgb[2::3],("Unexpected colour",i+1)
    return text
def write(path,members):
    with ZipFile(path,'w') as z:
        for name,data in members.items():
            item=ZipInfo(name,(2026,12,24,0,0,0))
            item.create_system=3
            item.external_attr=0o100644<<16
            z.writestr(item,data,compress_type=ZIP_DEFLATED,compresslevel=9)
def check(path,html,extra=()):
    with ZipFile(path) as z:
        assert z.testzip() is None and z.namelist()==[next(iter(html)),*extra]
        for name,data in html.items():assert z.read(name)==data
        if extra:
            a,b=[pdfs(z.read(name)) for name in extra]
            assert [i for i,(x,y) in enumerate(zip(a,b)) if x!=y]==[2]
            assert "Places" in b[2] and "Places" not in a[2]
    print(path.name,len(html)+len(extra),'items',path.stat().st_size,'bytes',sha256(path.read_bytes()).hexdigest()[:14])
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--proofs',type=Path)
    args=cli.parse_args()
    for key,label in [('review','Review'),('edition','Edition')]:
        path=BASE/('ww-cis-'+key+'-13.zip')
        html={NAME+label+'.html':path.with_suffix('.html').read_bytes()}
        extra=[NAME+'Papers-Object.pdf',NAME+'Papers-Figures.pdf'] if key=='edition' else []
        if args.proofs:
            files={name:(args.proofs/f'v{i+1}.pdf').read_bytes() for i,name in enumerate(extra)}
            for data in files.values():pdfs(data)
            write(path,{**html,**files})
        check(path,html,extra)
