#!/usr/bin/env python3
"""Read-only evidence coverage audit for the existing 7YA source lookup.

No network, downloads, public projection, or personal content in output.
Counts are observations; URL groups are exact normalized URLs, not unique people
or proven unique publications. A media URL is not proof of working playback.
Run from repo root: python scripts/public-archive-coverage.py
"""
import importlib.util
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("lookup", HERE / "public-record-lookup.py")
lookup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lookup)

def audit(rows):
    urls = Counter()
    by_platform = {}
    for r in rows:
        platform = str(r.get("platform") or "unknown")
        c = by_platform.setdefault(platform, Counter())
        c["observations"] += 1
        url = r.get("_canonical_url")
        if url:
            urls[url] += 1
            c["source_url_present"] += 1
        else:
            c["source_url_missing"] += 1
        if r.get("archive_only") is True:
            c["archive_only"] += 1
        if any(lookup.canonical(r.get(k)) for k in
               ("image", "media_url", "video_url", "audio_url", "asset_url")):
            c["media_reference_present"] += 1
        if r.get("metric_as_of") and r.get("metric_source") and any(
                isinstance(v, (int, float)) and not isinstance(v, bool) and v >= 0
                for v in (r.get("metrics") or {}).values()):
            c["dated_metric_observations"] += 1
        v = r.get("verification")
        if isinstance(v, dict) and v.get("checked_at") and v.get("method"):
            c["documented_source_check"] += 1
            if v.get("playback") == "verified":
                c["recorded_playback_claim"] += 1
        ownership = lookup.is_external(r)
        c["ownership_unknown" if ownership is None else
          "external" if ownership else "owned"] += 1
    return {
        "observations": len(rows),
        "exact_normalized_url_groups": len(urls),
        "url_groups_with_multiple_observations": sum(n > 1 for n in urls.values()),
        "by_platform": {k: dict(sorted(v.items())) for k, v in sorted(by_platform.items())},
        "limitations": [
            "No live source or playback check is performed by this audit.",
            "Media references do not establish authenticity, rights, or availability.",
            "No cross-platform or cross-dataset metric totals are calculated.",
            "Full caption and comment retrieval is not established by these indexes."
        ]
    }

if __name__ == "__main__":
    print(json.dumps(audit(lookup.load(HERE.parent / "knowledge")),
                     ensure_ascii=False, indent=2))
