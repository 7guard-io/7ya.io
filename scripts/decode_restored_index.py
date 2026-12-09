#!/usr/bin/env python3
import base64, zlib
from pathlib import Path
parts = sorted(Path('docs/recovery').glob('index.b64.*'))
b64 = ''.join(p.read_text(encoding='ascii').strip() for p in parts)
raw = zlib.decompress(base64.b64decode(b64))
Path('index.html').write_bytes(raw)
print('wrote', len(raw))
assert b'personal-moments' in raw and b'hero-social' in raw and b'PLACEHOLDER' not in raw
