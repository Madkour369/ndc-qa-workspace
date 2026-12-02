# Availability module (closed 2026-11-29; lives at `availability/` in the workspace root)

Everything from the Availability audit (Galileo, Amadeus, SabreNDC, SabreAtpco), moved here from the
workspace root on 2026-11-29. Files were **moved, not edited**: all 2,522 files were SHA-256 verified
byte-identical after the move (`MANIFEST.sha256.csv` maps every original path → archived path + hash).

## Layout

| Folder | Contents |
|---|---|
| `reports/` | 13 QA reports + 13 `*_TimeBreakdown.html` pages, the 12 `evidence*/` folders they link to, and the 4 `*_bugs_for_azure.md/.json` bug-report sources. Open any `reports/*.html` directly in a browser; all 1,867 local links resolve. |
| `test-cases/` | 14 test-case CSVs (master, retest round 1, retest round 2, Galileo deep, NDC Galileo E2E). |
| `ado-maps/` | 12 Azure DevOps maps (bug IDs created, retest round 1 and round 2 verdicts per supplier). |
| `scripts/` | `create_azure_bugs*.js` (ADO bug creation) and `report-tools/` (the report generator `build.js` and its verification scripts). |
| `postman/` | `Galileo - V2 - Availability.postman_collection.json`. |
| `backups/` | `_backup_pre_ui_fix_2026-11-25/` and `_backup_pre_template_2026-11-25/`: the reports before the JS fix and before the template conversion. |

## Notes

- `scripts/create_azure_bugs*.js` resolve their data files with `__dirname` and expect the **old flat layout**
  (bugs JSON, `ado_bug_map*.json` and `evidence*/` next to the script), so they will not run from here
  unchanged. They read the PAT from `ADO_PAT` (no secrets are stored in this archive). They are retired:
  new bugs are only filed after explicit approval.
- `scripts/report-tools/build.js` reads the templates from `C:\Users\Sheen\Downloads\report-template.html`
  and `time-breakdown-template (10).html`.
- Reports inside `backups/` link to `evidence*/` by relative path; those links only resolve if a backup
  file is copied back next to `reports/`.
- Three screenshots referenced by `sabre_ndc_retest_round2_report.html` were never created
  (`evidence_sabre_ndc_retest_round2/67501|67491|67503/*.png`); the report shows a "not found" note for them.

## Open follow-ups recorded in the reports (Cleanup sections)

- **Amadeus**: PNRs `7PI9Z2`, `83SXXX`, `8JTFO4` still OnHold on staging (CancelAfterHold unsupported) — need manual cancel.
- **SabreAtpco**: PNRs `RZRCYG`, `TAJFVI`, `OJTEFB` still OnHold on staging (CancelAfterHold unsupported).
- Galileo and SabreNDC: 0 live PNRs left.
