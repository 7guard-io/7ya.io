#!/usr/bin/env python3
"""Build the 7YA media wall from ledger.json.

Single source of truth: ledger.json. This script emits the public pages.
Publication gate is enforced HERE, not in the data: only assets whose
publication_status == "APPROVED" reach index*.html. Everything else goes to
review.html, which is noindex, not linked from the public pages, and carries
a visible "not approved" banner.

Quarantine records are never read by this script. They live outside the
public tree by design.
"""
import json, pathlib, html, datetime

HERE = pathlib.Path(__file__).parent
# The master ledger (including REVIEW / HOLD records) must never enter the repo:
# every file in this repository is publicly fetchable once deployed.
# It lives in private operator storage; CI builds from the filtered public ledger only.
_MASTER_PATH = HERE / "ledger.master.json"
MASTER = json.loads((_MASTER_PATH if _MASTER_PATH.exists() else HERE / "ledger.json").read_text(encoding="utf-8"))
LEDGER = dict(MASTER)
LEDGER["items"] = [i for i in MASTER["items"] if i.get("publication_status") == "APPROVED"]
LEDGER["withheld_count"] = (len(MASTER["items"]) - len(LEDGER["items"]) if _MASTER_PATH.exists() else MASTER.get("withheld_count", 0) + len(MASTER["items"]) - len(LEDGER["items"]))
LEDGER.pop("approval", None)
OUT = HERE

I18N = {
    "he": {"dir": "rtl", "title": "ארכיון המדיה מהערוץ · איגור ופרצקי",
           "h1": "ארכיון המדיה מהערוץ",
           "sub": "ארכיון מתועד של מדיה מהערוץ הציבורי. כל פריט עם התמונה שלו, מקורו, תאריך הפרסום שלו והסיווג שלו. זה ארכיון, לא שידור חי.",
           "approved": "נכסים מאושרים לפרסום", "review": "נכסים בביקורת",
           "empty": "אין עדיין נכסים מאושרים לפרסום. שישה נכסים ממתינים לבדיקת מקור, זכויות ופרטיות.",
           "views": "צפיות", "measured": "נמדד", "source": "מקור", "published": "פורסם",
           "origin": "סוג מקור", "overlay": "שכבת טקסט", "status": "סטטוס אימות",
           "review_h1": "נכסים בביקורת — טרם אושרו לפרסום",
           "review_sub": "העמוד הזה הוא כלי ביקורת פנימי. הוא מסומן noindex ואינו מקושר מהעמוד הציבורי.",
           "langs": "שפות"},
    "en": {"dir": "ltr", "title": "Media archive · Igor Vepretski",
           "h1": "Media archive",
           "sub": "A documented archive of media from the public channel. Every item carries its own image, source, publication date and classification. This is an archive, not a live stream.",
           "approved": "Assets approved for publication", "review": "Assets under review",
           "empty": "No assets approved for publication yet. Six assets are pending source, rights and privacy review.",
           "views": "views", "measured": "measured", "source": "source", "published": "published",
           "origin": "origin type", "overlay": "text layer", "status": "verification",
           "review_h1": "Assets under review — not approved for publication",
           "review_sub": "This page is an internal review tool. It is marked noindex and is not linked from the public page.",
           "langs": "Languages"},
    "ru": {"dir": "ltr", "title": "Медиаархив · Игорь Вепрецкий",
           "h1": "Медиаархив",
           "sub": "Документированный архив медиа публичного канала. У каждого элемента есть собственное изображение, источник, дата публикации и классификация. Это архив, а не прямая трансляция.",
           "approved": "Материалы, одобренные к публикации", "review": "Материалы на проверке",
           "empty": "Пока нет одобренных материалов. Шесть материалов ожидают проверки источника, прав и приватности.",
           "views": "просмотров", "measured": "измерено", "source": "источник", "published": "опубликовано",
           "origin": "тип источника", "overlay": "текстовый слой", "status": "проверка",
           "review_h1": "Материалы на проверке — не одобрены к публикации",
           "review_sub": "Эта страница — внутренний инструмент проверки. Она помечена noindex и не связана с публичной страницей.",
           "langs": "Языки"},
    "ar": {"dir": "rtl", "title": "أرشيف الوسائط · إيغور فيبريتسكي",
           "h1": "أرشيف الوسائط",
           "sub": "أرشيف موثّق لوسائط القناة العامة. كل عنصر يحمل صورته ومصدره وتاريخ نشره وتصنيفه. هذا أرشيف وليس بثاً مباشراً.",
           "approved": "عناصر معتمدة للنشر", "review": "عناصر قيد المراجعة",
           "empty": "لا توجد عناصر معتمدة للنشر بعد. ستة عناصر بانتظار مراجعة المصدر والحقوق والخصوصية.",
           "views": "مشاهدة", "measured": "قياس", "source": "المصدر", "published": "نُشر",
           "origin": "نوع المصدر", "overlay": "طبقة النص", "status": "التحقق",
           "review_h1": "عناصر قيد المراجعة — غير معتمدة للنشر",
           "review_sub": "هذه الصفحة أداة مراجعة داخلية. موسومة noindex وغير مرتبطة بالصفحة العامة.",
           "langs": "اللغات"},
}

STATUS_LABEL = {
    "he": {"CHANNEL_ASSET_UNAUDITED": "נכס ערוץ, לא נבדק", "VERIFY_BEFORE_PUBLISHING": "לאימות לפני פרסום"},
    "en": {"CHANNEL_ASSET_UNAUDITED": "channel asset, unaudited", "VERIFY_BEFORE_PUBLISHING": "verify before publishing"},
    "ru": {"CHANNEL_ASSET_UNAUDITED": "актив канала, не проверен", "VERIFY_BEFORE_PUBLISHING": "проверить перед публикацией"},
    "ar": {"CHANNEL_ASSET_UNAUDITED": "أصل القناة، غير مدقق", "VERIFY_BEFORE_PUBLISHING": "يجب التحقق قبل النشر"},
}

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;background:#0e1210;color:#eef2ee;padding:2.2rem 1.25rem 3.5rem;line-height:1.6}
.wrap{max-width:1240px;margin:0 auto}
.kick{font-size:.76rem;letter-spacing:.2em;color:#7ef0a8;font-weight:700;margin-bottom:.6rem}
h1{font-size:2rem;letter-spacing:-.4px;margin-bottom:.5rem}
.sub{color:#9aa79e;max-width:780px;margin-bottom:1.4rem}
.langs{display:flex;gap:.4rem;margin-bottom:1.6rem;flex-wrap:wrap}
.langs a{font-size:.8rem;color:#cfe6d6;text-decoration:none;border:1px solid #33473a;border-radius:1rem;padding:.2rem .7rem}
.langs a[aria-current]{background:#18251c;border-color:#2f5138;color:#8ee0a8;font-weight:700}
.stats{display:flex;gap:1.8rem;flex-wrap:wrap;padding:.9rem 0;margin-bottom:1.6rem;border-block:1px solid #232d26}
.stats b{display:block;font-size:1.5rem}
.stats span{font-size:.8rem;color:#8a978e}
.empty{background:#151b17;border:1px dashed #33473a;border-radius:.9rem;padding:1.4rem;color:#b9c6bd;font-size:.95rem}
.skip-to-content{position:absolute;inset-inline-start:1rem;top:-8rem;padding:.6rem;background:#fff;color:#111;z-index:10}.skip-to-content:focus{top:1rem}a:focus-visible{outline:2px solid #7ef0a8;outline-offset:3px}.body dd{overflow-wrap:anywhere}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.1rem}
.card{background:#151b17;border:1px solid #232d26;border-radius:.9rem;overflow:hidden}
.thumb{aspect-ratio:16/9;background:#000}
.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.thumb.contain img{object-fit:contain}
.body{padding:.8rem .9rem 1rem}
.body h2{font-size:.95rem;font-weight:600;line-height:1.45;margin-bottom:.5rem;min-height:2.6em}
dl{display:grid;grid-template-columns:auto 1fr;gap:.15rem .6rem;font-size:.74rem}
dt{color:#7f8c83} dd{color:#c3cec7}
a{color:#a8e6c0}
.ribbon{background:#3a1f12;border:1px solid #6b3a1c;color:#f0c39a;border-radius:.6rem;padding:.6rem .9rem;font-size:.85rem;margin-bottom:1.4rem}
@media (max-width:1000px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.grid{grid-template-columns:1fr}h1{font-size:1.55rem}}
"""


def card(it, L, review=False):
    title = html.escape(it["title"])
    thumb_cls = "thumb contain" if it.get("fit") == "contain" else "thumb"
    src = html.escape(it["thumbnail_local"])
    st = STATUS_LABEL[L].get(it["verification_status"], it["verification_status"])
    views = it.get("views")
    measured = it.get("views_measured_at") or "—"
    views_txt = f"{views:,} {I18N[L]['views']}" if isinstance(views, int) else "—"
    return f"""<article class="card" data-video="{it['video_id']}" data-origin="{it['origin_type']}" data-status="{it['verification_status']}" data-publication="{it['publication_status']}">
<div class="{thumb_cls}"><img src="{src}" alt="{title}" loading="lazy" decoding="async" width="1280" height="720"></div>
<div class="body"><h2>{title}</h2>
<dl>
<dt>{I18N[L]['published']}</dt><dd>{it.get('published_at','')[:10] or '—'}</dd>
<dt>{I18N[L]['views']}</dt><dd>{views_txt} · {I18N[L]['measured']} {measured}</dd>
<dt>{I18N[L]['origin']}</dt><dd>{it['origin_type']}</dd>
<dt>{I18N[L]['overlay']}</dt><dd>{it['overlay_density']}</dd>
<dt>{I18N[L]['status']}</dt><dd>{html.escape(st)}</dd>
<dt>{I18N[L]['source']}</dt><dd><a href="{html.escape(it['source_url'])}">{html.escape(it['video_id'])}</a></dd>
</dl></div></article>"""


def langbar(current, prefix=""):
    out = []
    for code, name in [("he", "עברית"), ("en", "English"), ("ru", "Русский"), ("ar", "العربية")]:
        href = f"{prefix}index.html" if code == "he" else f"{prefix}{code}.html"
        cur = ' aria-current="page"' if code == current else ""
        out.append(f'<a href="{href}" hreflang="{code}" lang="{code}"{cur}>{name}</a>')
    return '<nav class="langs" aria-label="' + I18N[current]["langs"] + '">' + "".join(out) + "</nav>"


def page(lang, body_html, noindex=False, prefix=""):
    L = I18N[lang]
    meta = '<meta name="robots" content="noindex,nofollow">' if noindex else ""
    alts = "".join(
        f'<link rel="alternate" hreflang="{c}" href="{prefix}{"index.html" if c=="he" else c+".html"}">'
        for c in ["he", "en", "ru", "ar"]
    )
    return f"""<!doctype html>
<html lang="{lang}" dir="{L['dir']}">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{L['title']}</title>
<meta name="description" content="{L['sub'][:150]}">
{meta}{alts}
<style>{CSS}</style>
</head><body>
<a class="skip-to-content" href="#main">{ {"he":"דילוג לתוכן","en":"Skip to content","ru":"Перейти к содержанию","ar":"انتقل إلى المحتوى"}[lang] }</a>
<main id="main" class="wrap">{body_html}</main>
</body></html>"""


def build():
    items = MASTER["items"]
    approved = [i for i in items if i["publication_status"] == "APPROVED"]
    review = [i for i in items if i["publication_status"] != "APPROVED"]
    written = []
    for lang in I18N:
        L = I18N[lang]
        body = langbar(lang, "") + f"""<div class="kick">7YA · MEDIA ARCHIVE</div>
<h1>{L['h1']}</h1><p class="sub">{L['sub']}</p>
<div class="stats"><div><b>{len(approved)}</b><span>{L['approved']}</span></div><div><b>{LEDGER['withheld_count']}</b><span>{L['review']}</span></div></div>"""
        body += ('<div class="grid">' + "".join(card(i, lang) for i in approved) + '</div>' if approved
                 else f'<p class="empty">{L["empty"]}</p>')
        name = "index.html" if lang == "he" else f"{lang}.html"
        (OUT / name).write_text(page(lang, body), encoding="utf-8")
        written.append(name)
    # public ledger artifact: APPROVED records only, never the review queue
    (OUT / "ledger.json").write_text(json.dumps(LEDGER, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # review gallery: noindex, not linked from public pages
    for lang in I18N:
        L = I18N[lang]
        body = langbar(lang, "") + f"""<div class="kick">7YA · REVIEW</div>
<h1>{L['review_h1']}</h1><p class="sub">{L['review_sub']}</p>
<div class="ribbon">publication_status = REVIEW · {len(review)} items</div>
<div class="grid">{"".join(card(i, lang, True) for i in review)}</div>"""
        name = "review.html" if lang == "he" else f"review-{lang}.html"
        (OUT / name).write_text(page(lang, body, noindex=True), encoding="utf-8")
        written.append(name)
    print("approved:", len(approved), "| review:", len(review))
    print("wrote:", ", ".join(written))


if __name__ == "__main__":
    build()
