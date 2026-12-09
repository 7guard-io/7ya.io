# Recovery — index.html on agent/journey-seven-scenes-20261209

## What happened

A tool upload of `index.html` briefly wrote a PLACEHOLDER (commit `625a17f`), then a reduced emergency shell with the **canonical social graph** (commit `ab2f442`).

**Production https://7ya.io was not deployed from these commits.** Live remains the rich human-cut (~1.2MB) behind Cloudflare.

## Required recovery (owner / deploy agent)

```bash
git fetch origin
git checkout agent/journey-seven-scenes-20261209
git checkout 77f83acd85f858abd81c3795532fc6a7e8f25f88 -- index.html
# Re-apply social graph: hero nav.hero-social, footer nav.footer-social,
# sameAs (+ Instagram archive + GitHub), link styles/canonical-social-20261209.css
git add index.html
git commit -m "fix: restore full journey index + canonical social graph on /"
```

Good blob before damage: `77f83ac` tree `index.html` (102240 bytes).

## Already safe on this branch

- `docs/CANONICAL_IDENTITY_AND_SOCIAL_20261209.md` — identity + full social table
- `styles/canonical-social-20261209.css` — documentary label styles (A+D)
- Emergency `index.html` still exposes hero + footer social links and expanded sameAs so the graph is not lost while the full corpus HTML is restored

## Architecture reminder

| Surface | Role |
|---------|------|
| Live 7ya.io | Source of truth experience (do not overwrite with thinner mirrors) |
| 7guard-io/7ya.io | Production content repo |
| vepretski/7ya.io packages | Secondary / out of sync — do not treat as live |
| gh-pages emergency Creatorverse | Obsolete mirror — do not promote |
