#!/usr/bin/env python3
"""Apply canonical social graph to an intact index.html (must be >90KB).

Usage (from repo root, with intact main index.html):
  python3 scripts/apply_social_to_index.py

Idempotent. Preserves all documentary sections.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
html_path = ROOT / "index.html"
html = html_path.read_text(encoding="utf-8")
assert "PLACEHOLDER" not in html, "placeholder content detected"
assert len(html.encode()) > 90000, f"too small: {len(html.encode())} — restore from main first"

if "canonical-social-20261209.css" not in html:
    needle = '<link rel="stylesheet" href="/styles/magicpath-editorial-20261207.css?v=2">'
    if needle in html:
        html = html.replace(
            needle,
            needle + '\n  <link rel="stylesheet" href="/styles/canonical-social-20261209.css?v=1" data-canonical-social="20261209">',
            1,
        )
    else:
        html = html.replace(
            "</head>",
            '  <link rel="stylesheet" href="/styles/canonical-social-20261209.css?v=1" data-canonical-social="20261209">\n</head>',
            1,
        )

old_same = (
    '"sameAs":["https://www.instagram.com/igor.vepretski/",'
    '"https://www.tiktok.com/@igor.vepretski","https://www.youtube.com/@IgorVepretski",'
    '"https://www.facebook.com/vepretski7","https://www.linkedin.com/in/vepretski/",'
    '"https://www.threads.net/@igor.vepretski","https://x.com/igorvepretski",'
    '"https://t.me/vepretski","https://igorvepretski.academia.edu/"]'
)
new_same = (
    '"sameAs":["https://www.instagram.com/igor.vepretski/",'
    '"https://www.instagram.com/vepretski.igor/","https://www.tiktok.com/@igor.vepretski",'
    '"https://www.youtube.com/@IgorVepretski","https://www.facebook.com/vepretski7",'
    '"https://www.linkedin.com/in/vepretski/","https://www.threads.net/@igor.vepretski",'
    '"https://x.com/igorvepretski","https://t.me/vepretski","https://github.com/vepretski",'
    '"https://igorvepretski.academia.edu/"]'
)
if old_same in html:
    html = html.replace(old_same, new_same, 1)

head, _, _ = html.partition("ENTITY_META:END")
if 'href="https://github.com/vepretski"' not in head:
    html = html.replace(
        '<link rel="me" href="https://t.me/vepretski">',
        '<link rel="me" href="https://t.me/vepretski">\n  <link rel="me" href="https://github.com/vepretski">',
        1,
    )
if 'href="https://www.instagram.com/vepretski.igor/"' not in head:
    html = html.replace(
        '<link rel="me" href="https://www.instagram.com/igor.vepretski/">',
        '<link rel="me" href="https://www.instagram.com/igor.vepretski/">\n  <link rel="me" href="https://www.instagram.com/vepretski.igor/">',
        1,
    )

LINKS = "\n".join([
    '  <a href="https://www.instagram.com/igor.vepretski/" target="_blank" rel="me noopener noreferrer">Instagram</a>',
    '  <a href="https://www.instagram.com/vepretski.igor/" target="_blank" rel="me noopener noreferrer">Instagram · archive</a>',
    '  <a href="https://www.tiktok.com/@igor.vepretski" target="_blank" rel="me noopener noreferrer">TikTok</a>',
    '  <a href="https://www.youtube.com/@IgorVepretski" target="_blank" rel="me noopener noreferrer">YouTube</a>',
    '  <a href="https://www.facebook.com/vepretski7" target="_blank" rel="me noopener noreferrer">Facebook</a>',
    '  <a href="https://www.linkedin.com/in/vepretski/" target="_blank" rel="me noopener noreferrer">LinkedIn</a>',
    '  <a href="https://www.threads.net/@igor.vepretski" target="_blank" rel="me noopener noreferrer">Threads</a>',
    '  <a href="https://x.com/igorvepretski" target="_blank" rel="me noopener noreferrer">X</a>',
    '  <a href="https://t.me/vepretski" target="_blank" rel="me noopener noreferrer">Telegram</a>',
    '  <a href="https://github.com/vepretski" target="_blank" rel="me noopener noreferrer">GitHub</a>',
])

if 'class="hero-social"' not in html:
    m = re.search(r'(<p class="source-note">[\s\S]*?</p>)\s*</div>\s*<figure class="portrait">', html)
    if not m:
        raise SystemExit('hero insertion point not found')
    new = (
        m.group(1) + '\n'
        '<nav class="hero-social" aria-label="רשתות חברתיות של איגור" data-canonical-social="20261209">\n'
        '  <span class="hero-social-label">האדם ברשת</span>\n'
        + LINKS + '\n'
        '</nav>\n'
        '</div><figure class="portrait">'
    )
    html = html[: m.start()] + new + html[m.end() :]

if 'class="footer-social"' not in html:
    fm = re.search(r'<footer class="footer">[\s\S]*?</footer>', html)
    if not fm:
        raise SystemExit('footer not found')
    foot = fm.group(0)
    foot_links = LINKS.replace('Instagram · archive', 'IG · archive')
    new_foot = foot.replace(
        '</footer>',
        '\n<nav class="footer-social" aria-label="כל הרשתות" data-canonical-social="20261209">\n'
        + foot_links
        + '\n</nav>\n</footer>',
        1,
    )
    html = html.replace(foot, new_foot, 1)

html_path.write_text(html, encoding='utf-8')
print(f'wrote {html_path} ({len(html.encode())} bytes)')
assert 'hero-social' in html and 'life-album-index' in html
print('OK: hero-social + life-album-index preserved')
