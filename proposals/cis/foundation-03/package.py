"""Pack the verified standalone questionnaire for mobile downloads."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

source=Path(__file__).resolve().parents[1]/"ww-cis-foundations-03.html"
archive=source.with_suffix(".zip")
item=ZipInfo("Walking-Whale-Foundations-03.html",(2026,12,22,0,0,0))
item.create_system=3
item.external_attr=0o100644 << 16
with ZipFile(archive,"w") as target:
    target.writestr(item,source.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(archive) as target:
    assert target.testzip() is None
    assert target.read(item.filename)==source.read_bytes()
print(archive.name,archive.stat().st_size)
