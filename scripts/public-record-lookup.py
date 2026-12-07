#!/usr/bin/env python3
"""7YA public-record lookup. Read-only, metadata-only; no media downloads.

Run from a checkout: python scripts/public-record-lookup.py --platform Facebook
Use --query, --metric, --external, --queue, --id, --url, --dataset or --stats.
Rows are observations, not unique posts; do not sum cross-dataset metrics.
Verified means the dataset records a check, not that this script opened media.
This is a source locator, not proof of having read a full post.
"""
import argparse
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    ("master", "master-public-record-20260918.json", "records"),
    ("curated", "social-corpus-20260918.json", "moments"),
    ("verified", "verified-public-media-20261204.json", "records"),
]

def canonical(value):
    if not isinstance(value, str):
        return None
    try:
        p = urlsplit(value)
        if p.scheme not in ("http", "https") or not p.hostname:
            return None
        q = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True)
             if not (k.lower().startswith("utm_") or k.lower() in {"fbclid", "mibextid", "si"})]
        return urlunsplit((p.scheme, p.netloc.lower(), p.path.rstrip("/"), urlencode(q), ""))
    except ValueError:
        return None

def load(folder):
    rows = []
    for source, filename, key in FILES:
        with (folder / filename).open(encoding="utf-8") as f:
            data = json.load(f)
        for item in data[key]:
            rows.append(dict(item, _dataset=source, _canonical_url=canonical(item.get("url"))))
    return rows

def is_external(row):
    if isinstance(row.get("owned"), bool):
        return not row["owned"]
    relation = str(row.get("relationship", "")).strip().casefold()
    if re.match(r"owned\b|first.party\b|owner.published\b", relation):
        return False
    if re.match(r"external\b|third.party\b", relation):
        return True
    return None  # unknown, never silently convert to owned or external

def metric(row, key):
    value = (row.get("metrics") or {}).get(key)
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) else -1

def matches(row, query):
    fields = ("id", "title", "summary", "publisher", "platform", "relationship", "theme", "url", "audience_reactions")
    haystack = " ".join(str(row.get(k, "")) for k in fields).casefold()
    return all(word in haystack for word in query.casefold().split())

def compact(row):
    return {
        "id": row.get("id"), "dataset": row["_dataset"], "platform": row.get("platform"),
        "publisher": row.get("publisher"), "title": row.get("title"), "date": row.get("date"),
        "url": row.get("url"), "external": is_external(row), "metrics": row.get("metrics"),
        "metric_as_of": row.get("metric_as_of"), "metric_source": row.get("metric_source"),
        "verification": row.get("verification"), "source_class": row.get("source_class"),
        "archive_only": row.get("archive_only"), "relationship": row.get("relationship"),
        "archived_summary": row.get("summary"),
        "archived_comment_excerpt_count": len(row.get("audience_reactions") or []),
        "full_post_read": "not established by these indexes",
        "review_state": "open source and read" if row["_canonical_url"] else "recover source URL",
    }

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--folder", type=Path, default=ROOT / "knowledge")
    p.add_argument("--query", default="")
    p.add_argument("--platform")
    p.add_argument("--dataset", choices=["master", "curated", "verified"])
    p.add_argument("--url", help="Exact normalized source URL lookup")
    p.add_argument("--id")
    p.add_argument("--metric", choices=["views","reach","impressions","likes","reactions","likes_reactions","comments","shares","saves"])
    p.add_argument("--external", action="store_true")
    p.add_argument("--queue", choices=["missing-url", "needs-reading"])
    p.add_argument("--stats", action="store_true")
    p.add_argument("--details", action="store_true")
    p.add_argument("--limit", type=int, default=30, help="0 = no limit")
    args = p.parse_args()
    rows = load(args.folder)
    if args.stats:
        master = [r for r in rows if r["_dataset"] == "master"]
        print(json.dumps({"master_rows": len(master), "curated_rows": sum(r["_dataset"] == "curated" for r in rows),
            "verified_rows": sum(r["_dataset"] == "verified" for r in rows),
            "unique_source_urls": len({r["_canonical_url"] for r in rows if r["_canonical_url"]}),
            "master_by_platform": Counter(r.get("platform") or "unknown" for r in master),
            "master_missing_url": sum(not r["_canonical_url"] for r in master),
            "full_posts_read": "not measured by these indexes"}, ensure_ascii=False, indent=2))
        return
    rows = [r for r in rows if matches(r, args.query)
            and (not args.platform or str(r.get("platform", "")).casefold() == args.platform.casefold())
            and (not args.id or r.get("id") == args.id)
            and (not args.dataset or r["_dataset"] == args.dataset)
            and (not args.url or (canonical(args.url) is not None and r["_canonical_url"] == canonical(args.url)))
            and (not args.external or is_external(r))
            and (args.queue != "missing-url" or not r["_canonical_url"])
            and (args.queue != "needs-reading" or r["_canonical_url"])]
    if args.metric:
        rows = [r for r in rows if metric(r, args.metric) >= 0]
        rows.sort(key=lambda r: metric(r, args.metric), reverse=True)
    if args.limit > 0:
        rows = rows[:args.limit]
    print(json.dumps([r if args.details else compact(r) for r in rows], ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
