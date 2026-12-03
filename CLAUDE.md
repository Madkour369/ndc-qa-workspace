# NDC Integration QA workspace — Reissue phase

## Layout
- `availability/` — closed Availability audit (read-only; see its README). Do not edit.
- `reissue/` — current module: test cases, evidence, reports and bug drafts for the Reissue flow.
- `reissue/docs/postman-reissue-flow.md` — endpoint/variable reference for `NDC Integrations - Automated Copy 2`.

## Notion sync targets
Workspace: **Abdo Mohamed's Space** (the claude.ai Notion connector was re-authorized to it on 2026-12-02).
Purpose: sync `reissue/` bugs and PNR runs. Rows created so far: RXQC-2 to RXQC-27 (2026-12-02, RiyadhAir ne7 run + TC-LIFE suite).
Project MCP config: `.mcp.json` registers `notion` (HTTP, `https://mcp.notion.com/mcp`). Approve it on first run.

| Target | ID | Status (checked 2026-12-02) |
|---|---|---|
| Page "Riyadh Air Reissue – QC Bugs (ne9)" | `42a02e1b8718814fa90efe37a8e7ae72` | **Readable** |
| Database "QC Bugs" (inline on that page) | `42a02e1b871881b8bb91d85cf56be6cf` | **Readable** |
| Data source of "QC Bugs" (use for queries and new rows) | `collection://42a02e1b-8718-81c4-847d-000b80fdcc63` | **Readable**; 1 row (the sample) |
| Page "RiyadhAir KSA Test Bookings - 109 PNRs" | `42a62e1b671881b6b6d3caf24beeb593` | **NOT accessible**: 404 `object_not_found`; title search finds nothing. Needs to be shared with this account, or the ID re-checked. |

**Permissions (QC Bugs):** read and create verified. On 2026-12-02 the RiyadhAir ne7 run created RXQC-2 and RXQC-3.
Notion then warned that the workspace is out of free blocks, with a grace period ending 2026-12-05; after that,
creating content needs a plan upgrade. `update_page` and `create_comment` have not been tested.
`get_comments` works. Editing, deleting or resolving comments needs a Notion Business plan. `query_data_sources` is
limited on this plan: use `mode: "rows"` (≤100 rows) instead of SQL.

### QC Bugs schema (one row per bug found by QC on ne9)
| Property | Type | Values / notes |
|---|---|---|
| Title | title | Format: `[Step] what is wrong` |
| Bug ID | auto_increment_id | Read-only, prefix `RXQC-` (sample = RXQC-1). Never set it. |
| Status | status | New (default), Need info / In fix, Ready for retest / Closed, Rejected, Not a bug |
| Severity | select | Critical, High, Medium, Low |
| Type | select | Functional, Pricing / Money, Validation / Error, Response field, Performance, Security |
| Step | select | Book flow, Eligibility, Reshop, Reprice, Exchange, Retrieve after reissue, Second reissue |
| Environment | select | ne9, Local, UAT |
| PNR | text | 6-char PNR only; never paste tokens |
| Found on | date | |
| Reported by | person | |
| Steps to reproduce | text | |
| Expected | text | |
| Actual | text | |
| Azure Bug | url | ADO link, only after the bug is approved and created |
| Evidence | file | Screenshots / Postman exports |

**Environment mapping (QC owner decision, 2026-12-02):** the `Environment` select has no `ne7` option. Bugs found on the
ne7 App Service (`https://ndc-integration-stg-ne-7.azurewebsites.net/`) are logged with `Environment = ne9`, and both
`Steps to reproduce` and `Actual` start with `[Env: ne7]`.

**Which bugs go to Notion (QC owner decision, 2026-12-02, updated the same day):** confirmed spec failures get
`Status = New`. INFERRED failures and BLOCKED cases are also logged, with `Status = Need info`, and both
`Steps to reproduce` and `Actual` start with `[Env: ne7] [INFERRED]` or `[Env: ne7] [BLOCKED]`. `Azure Bug` stays blank on
every row. Every page body carries the masked request/response JSON plus local evidence paths.
RiyadhAir ne7 run: RXQC-2..3 (spec, New), RXQC-4..23 (inferred/blocked, Need info), RXQC-24..27 (TC-LIFE:
24/25 inferred, 26/27 blocked); map in `reissue/reports/riyadhair_ne7_bug_items.json` and
`reissue/reports/riyadhair_ne7_notion_pages.json`. RXQC-17 (BIZ-10) was updated to an INFERRED FAIL and RXQC-18 (BIZ-11)
to RESOLVED (PASS); both were unblocked by TC-LIFE-05 and stay `Need info` until the QC owner closes or triages them.
HTML report: `reissue/reports/riyadhair_ne7_bugs_report.html` (generator `reissue/harness/rx/build_html.mjs`; new Notion
rows must be added to its `RXQC_BY_PAGE` map).

## TC-LIFE suite (supplier-agnostic lifecycle / seat / ancillary reissue cases)
- Cases: `reissue/TestCases/Integration/Lifecycle_Seat_Ancillary_Reissue.md` (TC-LIFE-01..07; picked up by `report.mjs`
  and `notion_items.mjs`).
- Runner: `reissue/harness/rx/life.mjs [ids]`; config via env (`NDC_BASE`, `NDC_SUPPLIER`/`NDC_SELECTOR`, `LIFE_ORIGIN`,
  `LIFE_DEST`, `LIFE_BOOK_DAYS`, `LIFE_RESHOP_DAYS`, `LIFE_CABIN`, `LIFE_FAMILY`, `LIFE_CARRIER`; RiyadhAir used
  `LIFE_CARRIER=RX`). An unsupported step is graded BLOCKED with HTTP status, ErrorCode and Correlation ID, never FAIL.
  Every PNR is logged and voided/cancelled by `cleanup()`.
- RiyadhAir facts (2026-12-02): `SeatMap/SeatAfterHold` returns 409 OperationNotSupported "RiyadhAir does not exists";
  GetAncillary needs a shopping responseId (no post-order ancillary path); a seat bought before Book survives a reissue
  only as a seat-less "Seat" ancillary (I053) with a 0% refund EMD.

Row rules from the database's sample row (RXQC-1, "[SAMPLE – example only]", keep it): one bug per row; request/response
JSON goes in the page body with the API key, `bookingToken`, ticket numbers and passenger names removed. The
bug-reporting rules below still apply (ADO writes only after the QC owner approves; masking; single-chain evidence).

## Bug-reporting rules for Reissue testing (set by the QC owner, 2026-11-29; mandatory)

1. **No Azure DevOps write without explicit approval.**
   Never create, update, comment on, attach to or change the state of any ADO work item (API, scripts such as
   `create_azure_bugs*.js`, or any other means) until the QC owner has approved that specific bug in chat.
   First present every candidate bug as:
   - a review table: draft ID, title, severity, endpoint, failing test case, proposed action (create / edit / drop);
   - a detailed draft per bug: Title, Severity, flow steps, Expected vs Actual (quoting the real supplier
     response: exact fields, error codes and messages), Correlation IDs, and the list of proposed attachments.
   Then wait. Push only the bugs approved, exactly as approved (including the owner's edits); drop the rest.

2. **Minimal single-chain evidence.**
   Evidence comes from ONE clean reproduction chain. For each distinct endpoint in that chain, attach exactly one
   request JSON and one response JSON, plus its Correlation ID. Never attach files from retries or redundant
   attempts. If the chain needed retries, run one clean chain again before drafting the bug.

3. **Authentic, supplier-backed content, sensitive data masked.**
   Every description and every PNG screenshot must show the actual response returned by the supplier (exact JSON
   fields, error codes/messages). No fabricated, generic or placeholder content. Mask API keys (`x-api-key`),
   PATs, tokens, raw PCCs and any other credential in every description, JSON attachment and screenshot.
