# Apply social graph to intact index.html

This branch (`agent/documentary-recover-social-20261209`) starts from **main** with the full documentary homepage (~102240 bytes).

```bash
git checkout agent/documentary-recover-social-20261209
python3 scripts/recover_index_social.py
wc -c index.html   # expect ~104887
grep -c hero-social index.html
git add index.html styles/canonical-social-20261209.css
git commit -m "feat(home): canonical social graph on documentary homepage"
```

Do **not** use branch `agent/journey-seven-scenes-20261209` index until recovered — it was damaged by a placeholder upload.

Production https://7ya.io remains the richer live cut (~1.2MB) and was not overwritten.
