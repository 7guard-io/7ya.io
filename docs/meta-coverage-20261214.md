# Meta coverage reconciliation — 2026-12-14

Read-only Metricool brand query, 2025-01-01 through 2026-12-14 18:41 Asia/Jerusalem. Compared with the 41 individually selected records in knowledge/meta-edition-20261214.json, not the full 7YA archive.

| Format | Returned | In edition | Outside edition |
|---|---:|---:|---:|
| Instagram feed | 20 | 3 | 17 |
| Instagram reels | 76 | 33 | 43 |
| Facebook feed | 2 | 2 | 0 |
| Facebook reels | 9 | 3 | 6 |
| Total | 107 | 41 | 66 |

All 107 rows passed exact canonical-link validation; no duplicate rows or changed existing metric values were observed. Separate September–December 2026 story queries returned zero rows for either network; this is unavailable coverage, not proof that no stories were published. Instagram results begin in October 2026; the connected Facebook page is StartOn, not a personal Facebook profile. The 66 outside-edition records may already occur in other archives; they are not automatically approved for public display. Do not claim lifetime coverage.

## Repeatable audit
Save authorized Metricool responses privately as a JSON array of objects with connector and rows, preserving the following exact requested field order. Do not commit raw responses or private IDs.

- IGPO: IGPO02, IGPO04, IGPO06, IGPO08, IGPO13, IGPO14, IGPO15, IGPO27, IGPO28.
- IGRE: IGRE02, IGRE04, IGRE06, IGRE07, IGRE10, IGRE11, IGRE12, IGRE21, IGRE23.
- FBPO: FBPO02, FBPO04, FBPO06, FBPO08, FBPO11, FBPO12, FBPO13, FBPO14.
- FBRE: FBRE02, FBRE03, FBRE06, FBRE08, FBRE10, FBRE11.

Run `node scripts/audit-meta-coverage.mjs knowledge/meta-edition-20261214.json PRIVATE_BATCHES.json`. It returns aggregate coverage and metric changes for approved matches only. Never treat unknown as zero; never publish unmatched rows without public source, publisher, and privacy checks. Keep publication and observation dates separate. Existing social archive remains unchanged.

Public media cards now expose all available source metrics instead of hiding likes, shares and saves. This is not a live API integration or proof of a full historical backfill.
