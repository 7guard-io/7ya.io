#!/usr/bin/env python3
"""Restore index.html from intact 77f83ac content already downloaded, apply social graph."""
from pathlib import Path

html = Path("index.html").read_text(encoding="utf-8")
assert "PLACEHOLDER" not in html, "placeholder content detected"
assert len(html.encode()) > 90000, f"too small: {len(html.encode())}"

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

head, _, tail = html.partition("ENTITY_META:END")
if 'href="https://github.com/vepretski"' not in head:
    html = html.replace(
        '<link rel="me" href="https://t.me/vepretski">',
        '<link rel="me" href="https://t.me/vepretski">\n  <link rel="me" href="https://github.com/vepretski">',
        1,
    )

SOURCE = "\u05e6\u05d9\u05dc\u05d5\u05dd \u05de\u05e7\u05d5\u05e8\u05d9 \u05de\u05d0\u05e8\u05db\u05d9\u05d5\u05df 7YA"
PERSON_NET = "\u05d4\u05d0\u05d3\u05dd \u05d1\u05e8\u05e9\u05ea"
ARIA_SOCIAL = "\u05e8\u05e9\u05ea\u05d5\u05ea \u05d7\u05d1\u05e8\u05ea\u05d9\u05d5\u05ea \u05e9\u05dc \u05d0\u05d9\u05d2\u05d5\u05e8"
ARIA_ALL = "\u05db\u05dc \u05d4\u05e8\u05e9\u05ea\u05d5\u05ea"
FOOT_A = "\u05d0\u05d3\u05dd \u00b7 \u05e2\u05e9\u05d9\u05d9\u05d4 \u00b7 \u05de\u05e7\u05d5\u05e8\u05d5\u05ea"
FOOT_B = "\u05e8\u05d0\u05d9\u05d5\u05ea"
FOOT_C = "\u05e1\u05e4\u05e8\u05d9\u05d9\u05d4"
FOOT_D = "\u05de\u05d7\u05e7\u05e8"
FOOT_E = "\u05d6\u05d4\u05d5\u05ea \u05e7\u05e0\u05d5\u05e0\u05d9\u05ea"
FOOT_F = "\u05d0\u05e8\u05db\u05d9\u05d5\u05df"
FOOT_G = "7YA \u05de\u05d0\u05e8\u05d2\u05e0\u05ea \u05d0\u05ea \u05d4\u05d6\u05d9\u05db\u05e8\u05d5\u05df. \u05d0\u05d9\u05d2\u05d5\u05e8 \u05e0\u05e9\u05d0\u05e8 \u05d4\u05d0\u05d3\u05dd."

if 'class="hero-social"' not in html:
    old_hero = f'</div><p class="source-note"><i></i> {SOURCE}</p></div><figure class="portrait">'
    links = "\n".join([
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
    new_hero = (
        f'</div><p class="source-note"><i></i> {SOURCE}</p>\n'
        f'<nav class="hero-social" aria-label="{ARIA_SOCIAL}" data-canonical-social="20261209">\n'
        f'  <span class="hero-social-label">{PERSON_NET}</span>\n'
        f'{links}\n'
        f'</nav>\n'
        f'</div><figure class="portrait">'
    )
    if old_hero not in html:
        raise SystemExit("hero pattern not found")
    html = html.replace(old_hero, new_hero, 1)

if 'class="footer-social"' not in html:
    old_footer = (
        f'<footer class="footer"><strong>IGOR VEPRETSKI</strong><span>{FOOT_A}</span>'
        f'<nav><a href="./evidence/">{FOOT_B}</a><a href="./library/">{FOOT_C}</a>'
        f'<a href="./research/">{FOOT_D}</a><a href="/entity/">{FOOT_E}</a>'
        f'<a href="./igor-vepretski/">{FOOT_F}</a></nav><small>{FOOT_G}</small></footer>'
    )
    flinks = "\n".join([
        '  <a href="https://www.instagram.com/igor.vepretski/" target="_blank" rel="me noopener noreferrer">Instagram</a>',
        '  <a href="https://www.instagram.com/vepretski.igor/" target="_blank" rel="me noopener noreferrer">IG · archive</a>',
        '  <a href="https://www.tiktok.com/@igor.vepretski" target="_blank" rel="me noopener noreferrer">TikTok</a>',
        '  <a href="https://www.youtube.com/@IgorVepretski" target="_blank" rel="me noopener noreferrer">YouTube</a>',
        '  <a href="https://www.facebook.com/vepretski7" target="_blank" rel="me noopener noreferrer">Facebook</a>',
        '  <a href="https://www.linkedin.com/in/vepretski/" target="_blank" rel="me noopener noreferrer">LinkedIn</a>',
        '  <a href="https://www.threads.net/@igor.vepretski" target="_blank" rel="me noopener noreferrer">Threads</a>',
        '  <a href="https://x.com/igorvepretski" target="_blank" rel="me noopener noreferrer">X</a>',
        '  <a href="https://t.me/vepretski" target="_blank" rel="me noopener noreferrer">Telegram</a>',
        '  <a href="https://github.com/vepretski" target="_blank" rel="me noopener noreferrer">GitHub</a>',
    ])
    new_footer = (
        f'<footer class="footer"><strong>IGOR VEPRETSKI</strong><span>{FOOT_A}</span>'
        f'<nav class="footer-routes"><a href="./evidence/">{FOOT_B}</a><a href="./library/">{FOOT_C}</a>'
        f'<a href="./research/">{FOOT_D}</a><a href="/entity/">{FOOT_E}</a>'
        f'<a href="./igor-vepretski/">{FOOT_F}</a></nav>\n'
        f'<nav class="footer-social" aria-label="{ARIA_ALL}" data-canonical-social="20261209">\n'
        f'{flinks}\n'
        f'</nav>\n'
        f'<small>{FOOT_G}</small></footer>'
    )
    if old_footer not in html:
        raise SystemExit("footer pattern not found")
    html = html.replace(old_footer, new_footer, 1)

Path("index.html").write_text(html, encoding="utf-8")
print("restored_bytes", len(html.encode()))
assert "personal-moments" in html and "hero-social" in html and "footer-social" in html
assert "PLACEHOLDER" not in html
