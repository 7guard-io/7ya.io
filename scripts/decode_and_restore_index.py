#!/usr/bin/env python3
"""Decode index.html from docs/recovery/index.b64.* chunks."""
from pathlib import Path
import base64
root = Path(__file__).resolve().parents[1]
parts = sorted((root / "docs" / "recovery").glob("index.b64.*"), key=lambda p: int(p.name.split(".")[-1]))
assert parts, "no chunks"
data = "".join(p.read_text().strip() for p in parts)
html = base64.b64decode(data)
assert len(html) > 90000, len(html)
assert b"hero-social" in html
assert b"life-album-index" in html
assert b"PLACEHOLDER" not in html
target = root / "index.html"
target.write_bytes(html)
print(f"wrote {target} ({len(html)} bytes)")
