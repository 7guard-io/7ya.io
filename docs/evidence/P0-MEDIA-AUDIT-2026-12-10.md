# P0 media reconciliation — 2026-12-10

This is an audit receipt, not a second registry. Production publication is not authorized by this receipt.

Inputs (read-only copies in owner library):
- 7YA-HYBRID.html SHA-256 784542509139097e943f88221a8329ca8da5caf8ae081a25ae7a387dec826664: 21 rendered image occurrences, 13 distinct source URLs. Eleven logical visual identities (eight video IDs, three portraits), allowing for different URLs for the same video.
- 7YA-research-cinematic-preview.html SHA-256 792ac66fae69498bc525b368d8cd853acad2bba0eec8f33bf4aba368582adcfc: 15 embedded WebP images, all decoded, all byte-distinct.
- Google Drive Legacy Archive Scorecard, Archive Items: bounded read A1:AB120 returned 15 populated rows plus header. No exact matches for the reviewed video IDs/research titles. Two relevant link-only candidates (SRC-011, SRC-013); neither grants republication rights. No write to this sheet.

Reconciliation:
- Existing main PR #645 includes nine archived research artworks with source SHA-256. Preview positions 3–11 correspond visually to the nine existing assets: 8/9 dHashes identical, 1/9 differs by one bit. This is visual correspondence, not byte equality or rights clearance. The original publication provenance JSON remains authoritative.
- Preview positions 1, 2, 12, 13, 14, 15 are not reconciled with those nine canonical originals. HOLD for source/rights/privacy; no new assets imported into the public repo.
- HYBRID seven video IDs have existing local previews and three portraits have existing files; the remaining video EsaD-lVsKHc has no identified local file. Existing external source/thumbnail is not copied or newly approved. Link-only Facebook and Hidabroot items are outside image-count denominator, remain link-only.
- Existing public use is not an independent license finding. Do not expand existing publication scope until item-level rights, privacy, source date and tier are recorded.
- Generated assets/media-manifest.json is a derived build projection, with hashes and HE/EN/RU/AR labels, not a new source authority. It intentionally includes only existing public assets; quarantined originals are not included.

Validation still required: live source-link reachability and media quality at actual breakpoints; WCAG manual checks; mobile LCP/CLS lab and field measurement; independent rights crosswalk for every candidate. No claim that P0 as a whole is closed.
