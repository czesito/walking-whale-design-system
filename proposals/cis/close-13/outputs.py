"""Read-only checks on generated site, handoff and current sources."""
from pathlib import Path
import json,re,subprocess,sys
from urllib.parse import unquote
from zipfile import ZipFile
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
def check(dst):
    assert not dst.exists() and not dst.is_relative_to(ROOT), 'Use a fresh external directory'
    dst.mkdir()
    subprocess.run([sys.executable,'tools/claude-artifact/build.py',str(dst)],cwd=ROOT,check=True)
    project=dst/'project'
    sha=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    tk=json.loads((project/'tokens.json').read_text(encoding='utf8'))
    assert tk['meta']['ref']==sha
    assert "Marcellus" in tk['type']['families']['reading-display']
    assert "Libre Baskerville" in tk['type']['families']['reading-body']
    components=project/'components'
    assert (components/'bundle.css').read_text(encoding='utf8')==(ROOT/'dist/ww.css').read_text(encoding='utf8')
    names=[x['name'] for k in ['components','patterns'] for x in json.loads((ROOT/k/'index.json').read_text(encoding='utf8'))['items']]
    assert len(names)==len(set(names))==44
    previews=list(components.glob('*/preview.html'))
    assert len(previews)==45
    for item in previews:
        page=item.read_text(encoding='utf8')
        assert len(page)>310 and '../../assets/' not in page,item
        if item.parent.name=='Cover':continue
        doc=(item.parent/'README.md').read_text(encoding='utf8')
        assert f'/blob/main/' not in doc
        assert '<main ' in page
        if item.parent.name=='ChapterNav':
            assert 'data-ww-chapters' in page and 'data:image/svg+xml;base64,' in page
    refs=0
    for p in project.rglob('*.md'):
        for u in re.findall(r'\]\(([^) ]+)\)',p.read_text(encoding='utf8')):
            if '/blob/' in u:
                assert '/blob/'+sha+'/' in u,u
                path=unquote(u.split('/blob/'+sha+'/')[-1].split('#')[0])
                assert (ROOT/path).exists(),(p,path)
                refs+=1
            elif not u.startswith(('#','http:','https:','mailto:')):
                assert (p.parent/u.split('#')[0]).exists(),(p,u)
    site=ROOT/'_site'
    for p in (ROOT/'specimens').glob('*.html'):
        assert (site/'specimens'/p.name).read_bytes()==p.read_bytes()
    for p in (ROOT/'assets/graphics').rglob('*'):
        if p.is_file():assert (site/p.relative_to(ROOT)).read_bytes()==p.read_bytes()
    for p in (ROOT/'assets/downloads').glob('*.zip'):
        with ZipFile(p) as z:assert z.testzip() is None
    print('Export: 44 components and patterns, one cover,',refs,'source links. Six specimen pages, graphics and archive integrity checked.')
if __name__=='__main__':check(Path(sys.argv[1]).resolve())
