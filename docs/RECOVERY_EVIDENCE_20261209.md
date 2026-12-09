# Human-first recovery evidence — 2026-12-09

## Production truth (verified against live)

| Fact | Value |
|------|--------|
| Live URL | https://7ya.io |
| Provider | Cloudflare Pages (`deploy-meta.json`) |
| source_commit | `a5f78d4abbf0fb2f2213fa69c063b4988d32a409` |
| source_branch | main |
| build_date_jerusalem | 2026-12-09 |
| Repo `index.html` size | 102240 bytes (documentary shell) |
| Live HTML size | ~1.2MB (expanded by `scripts/compact-personal-experience.mjs`) |
| Social mid-page | `.social-platforms` already lists IG, TikTok, YT, FB, LI, Threads, X, TG |
| First-fold hero social | **Missing on live** — this change adds it |

## What landed on this branch (safe)

1. `styles/canonical-social-20261209.css` — warm-paper documentary labels
2. `scripts/apply_social_to_index.py` — surgical, idempotent; requires intact index >90KB
3. This evidence doc

## What was verified locally (not yet on remote index.html)

Local clone + apply produced:
- `index.html` **104865 bytes**
- `hero-social` present (10 profiles, rel=me)
- `footer-social` present
- `life-album-index`, `personal-moments`, `first-person-video`, `audience-pulse` preserved (26 sections)
- sameAs includes Instagram archive + GitHub
- Local git commit `d354635` on working copy (push blocked: no git credentials in agent)

## How to finish (one command after checkout)

```bash
git checkout agent/social-identity-graph-20261209
# index.html is still main — intact
python3 scripts/apply_social_to_index.py
# asserts size, hero-social, life-album-index
git add index.html && git commit -m "feat(home): apply first-fold social identity graph"
```

## Profiles locked

Instagram (main + archive), TikTok, YouTube, Facebook, LinkedIn, Threads, X, Telegram, GitHub.

## Blockers (evidence)

1. **Agent cannot `git push` large blobs** without interactive credentials; MCP file write truncated 100KB HTML when abbreviated in-tool.
2. **No new media assets** integrated this turn — requires authorized Drive/Dropbox curation before publish.
3. **Production deploy** remains approval-gated; live not modified.

## Next product work (beyond social row)

- Curate original military/ceremony/StartOn/music moments with source links
- Wire Igor AI training to verified public expressions only
- 7YA Create tools as continuation of the same documentary surface
