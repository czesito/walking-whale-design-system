"""Pack one verified HTML document, with no folder or browser installation needed."""
import sys,zipfile,io
from pathlib import Path
base=Path(__file__).resolve().parent.parent/'ww-cis-review-16'
html=base.with_suffix('.html').read_bytes()
dest=base.with_suffix('.zip')
member='Walking-Whale-16.html'
assert b'<!doctype html>' in html[:25] and b'charset="utf-8"' in html[:200]
if '--check' not in sys.argv:
    output=io.BytesIO()
    with zipfile.ZipFile(output,'w') as archive:
        info=zipfile.ZipInfo(member,(2026,12,24,0,0,0))
        info.create_system=3
        info.external_attr=0o100644<<16
        archive.writestr(info,html,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    dest.write_bytes(output.getvalue())
with zipfile.ZipFile(dest) as z:
    assert z.namelist()==[member] and z.testzip() is None
    assert z.read(member)==html
print(dest.name, dest.stat().st_size,'bytes · one HTML document verified')
