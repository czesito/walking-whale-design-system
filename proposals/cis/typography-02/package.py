"""Package just the interactive proof. Font bytes, notices and both inks are inline."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

src = Path(__file__).resolve().parents[1] / "ww-en-typography-02.html"
zip_path = src.with_suffix(".zip")
item = ZipInfo("Walking-Whale-English-Type-02.html", (2026, 12, 22, 0, 0, 0))
item.create_system = 3
item.external_attr = 0o100644 << 16
with ZipFile(zip_path, "w") as out:
    out.writestr(item, src.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(zip_path) as check:
    assert check.namelist() == [item.filename]
    assert check.testzip() is None and check.read(item) == src.read_bytes()
print(zip_path.name, zip_path.stat().st_size)
