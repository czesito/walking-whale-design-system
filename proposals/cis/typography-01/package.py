"""Put only the offline questionnaire into a reproducible archive."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

source = Path(__file__).resolve().parents[1] / "ww-en-typography-01.html"
archive = source.with_suffix(".zip")
entry = ZipInfo("Walking-Whale-English-Type-01.html", (2026, 12, 22, 0, 0, 0))
entry.create_system = 3
entry.external_attr = 0o100644 << 16
with ZipFile(archive, "w") as out:
    out.writestr(entry, source.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(archive) as check:
    assert check.namelist() == [entry.filename]
    assert check.testzip() is None
    assert check.read(entry.filename) == source.read_bytes()
print(archive.name, archive.stat().st_size)
