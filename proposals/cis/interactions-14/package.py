"""Single-file zip deliveries. Rebuild HTML first."""
from pathlib import Path
import io, sys, zipfile
folder=Path(__file__).resolve().parent.parent
for mode,label in [('hant','Web'),('review','Review')]:
    base=folder/f'ww-cis-{mode}-14'
    html=base.with_suffix('.html').read_bytes()
    assert b'<!doctype html>' in html[:25] and b'charset="utf-8"' in html[:200]
    dest=base.with_suffix('.zip')
    member=f'Walking-Whale-14-{label}.html'
    if '--check' not in sys.argv:
        archive=io.BytesIO()
        with zipfile.ZipFile(archive,'w') as z:
            info=zipfile.ZipInfo(member,(2026,12,24,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            z.writestr(info,html,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
        dest.write_bytes(archive.getvalue())
    with zipfile.ZipFile(dest) as z:
        assert z.namelist()==[member] and not z.testzip()
        assert z.read(member)==html
    print(dest.name, dest.stat().st_size, 'bytes, one self-contained page')
