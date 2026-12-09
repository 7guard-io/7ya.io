# Apply full index recovery

Previous partial write truncated index.html. Full 104865-byte documentary homepage with social graph is stored as base64 chunks under docs/recovery/.

```bash
python3 scripts/decode_and_restore_index.py
# verifies size > 90KB, hero-social, life-album-index, no PLACEHOLDER
# writes index.html
```

Then verify and open/update PR.
