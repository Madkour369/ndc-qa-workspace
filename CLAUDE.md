# NDC Integration QA workspace — Reissue phase

## Layout
- `availability/` — closed Availability audit (read-only; see its README). Do not edit.
- `reissue/` — current module: test cases, evidence, reports and bug drafts for the Reissue flow.
- `reissue/docs/postman-reissue-flow.md` — endpoint/variable reference for `NDC Integrations - Automated Copy 2`.

## Notion sync targets
Workspace: **Abdo Mohamed's Space** (the claude.ai Notion connector was re-authorized to it on 2026-12-02).
Purpose: sync `reissue/` bugs and PNR runs. Rows created so far: RXQC-2 to RXQC-33 (RXQC-2..27 on 2026-12-02, RiyadhAir ne7 run + TC-LIFE suite; 28..33 on 2026-12-04).
`update_page` (properties) works: on 2026-12-06 it set "Azure Bug" on 12 rows after the free-block grace period.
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

**Retest 2026-12-04 (ne7):** every RiyadhAir Reissue call (Eligibility/Reshop/Reprice) returned 409 OperationNotSupported
"RiyadhAir does not exists" → logged as RXQC-28 (Critical, New); reissue retests of RXQC-2..27 are BLOCKED, statuses
unchanged, each page has a `[Retest 2026-12-04]` section. New Need-info rows: RXQC-29 (rbd null), RXQC-30 (refundability
inconsistent), RXQC-31 (Search rules vs Retrieve rules). Runner `reissue/harness/rx/retest_20261204.mjs core|rtmc|pax|probe|shop`
(rtmc and pax batches NOT run yet: re-run once RXQC-28 is fixed), grader `retest_20261204_grade.mjs`, Notion payload
builder `retest_20261204_notion.mjs`; separate state file `~/.ndc/rx_ne7_state_20261204.json` (set `NDC_STATE`).
`build_html.mjs` reads both state files for its leak scan and maps RXQC-28..31 in `NEW_ROWS`.
**ne5 gate (2026-12-04):** `NDC_BASE=https://ndc-integration-stg-ne-5.azurewebsites.net/ node retest_20261204.mjs gate`
(one booking + full reissue chain; stops on the RXQC-28 409). Attempt 1 (21:00 UTC) got the 409 (LYVQ1K voided; RXQC-28
has a gate section); attempt 2 (`GATE_KEY=G2`, 928WJU) PASSED, so the full ne5 suite ran the same night. ne7 stays broken.
Re-run the gate first before any further ne5/ne7 reissue run.
**ne5 full run (2026-12-04):** env `unset NDC_STATE NDC_LOG; export NDC_BASE=https://ndc-integration-stg-ne-5.azurewebsites.net/`
(state `~/.ndc/rx_ne5_state.json`, evidence `reissue/evidence/riyadhair-ne5/`, log `reissue/riyadhair_ne5_pnr_log.md`).
**Rule (user, 2026-12-04): every case/retest books its own fresh PNR (Search -> FareConfirm -> Book) and voids it the same
day; never reuse a PNR.** Enforced in code: `cfg.book()` throws if the key was used before; `life.mjs` throws likewise
(use `LIFE_KEY_SUFFIX` for a new key). Batches: `retest_20261204.mjs gate|core2|rtmc|pax|probe|shop|cleanup`
(`core` = old shared-PNR batch, do not use); TC-LIFE per bug: `life.mjs` + `life_snapshot.mjs <RXQC> <TC-LIFE> <key>`.
Grader `retest_ne5_grade.mjs` -> `reports/riyadhair_ne5_retest_2026-12-04.json`; Notion payload `retest_ne5_notion.mjs`;
HTML `build_html_ne5.mjs` -> `reports/riyadhair_ne5_bugs_report.html` (new rows from `reports/riyadhair_ne5_new_bugs.json`).
Result: 34/34 PNRs voided; every RXQC-2..27 page has a `[Retest 2026-12-04 on ne5]` section. On 2026-12-05 the user
(QC owner) set statuses and a top banner line: RXQC-2,4,5,6,8,11..16,18,19,23 Closed (✅); 17,24,25 Blocked (⏸️ pending PO);
7 set to In fix (🔴 still failing); 32,33 banner 🆕. Same day, out-of-scope audit against the strict **reissue scope**
(Eligibility, Reshop, Reprice, Exchange, post-exchange Retrieve of the active order): RXQC-3,9,10 (booking Void/Retrieve)
and 26,27 (SeatAfterHold seat service) -> Closed, banner "✅ [CLOSED - Outside Reissue Scope (Booking/Void/Seat service)]";
RXQC-21 (AegeanV21) and 22 (AJet) were first moved back to New, then (user, 2026-12-05) **Closed**: current testing scope
is strictly RiyadhAir (RX) only; banner "✅ [CLOSED - Outside Current Scope (RiyadhAir-only testing) | 2026-12-05]".
No row has Status = Out of scope any more. RXQC-28 (ne7 reissue 409) **Closed** by the user on 2026-12-05: "Not a code
bug; verified working end-to-end on ne5" (ne7 itself still returned the 409 at the last check, 2026-12-04).
**Open-row audit (2026-12-05):** the developer now writes a "Dev/QA notes" section at the top of each page and moves
statuses itself; re-read statuses before acting. QC evidence posted for dev requests: RXQC-7 (TVCW24: Retrieve 560.9 /
base 404; all 6 Reshop Lite offers base 404 = original base vs Search 253–268 → supplier prices at the original fare),
RXQC-17/24/25 (V2 Retrieve before/after cids; seat 14A -> seat-less I053). Raw supplier XML is NOT in our logs (V2 API
does not return it on 200s). Closed: RXQC-29 (rbd null in all 11,059 ne5 entries; supplier sends no RBD), RXQC-30/31
(Search/Booking mappers, outside reissue scope). Still open, all awaiting PO: RXQC-7, 17, 24, 25, 32, 33 (Blocked);
RXQC-20 Blocked on test data.
`build_html_ne5.mjs` maps these in `STATUS_20261205` for the report. New Need-info rows: RXQC-32 (multi-city Reprice priceDetails scope), RXQC-33 (YQ
decrease not credited in modifyPrice). Notion `Environment` has no ne5 option: ne5 rows use `ne9` + `[Env: ne5]` in the title.
**Azure DevOps Bugs (created 2026-12-06, approved by the QC owner in chat):** 12 Bugs in NDCIntegrations, title
`[RiyadhAir][Reissue] ...`, child of User Story **#69742** "Implement RX Reissue", Area `Integration-1 Unit 3`, Iteration
`Integration-1 Unit C - Sprint 2`, assigned to the RX reissue developer, System Info "Environment: ne7" (RXQC-32/33: reproduced
on ne5 because ne7 reissue returned the RXQC-28 409). Repro Steps hold the Correlation ID table and the Notion Dev/QA notes;
each bug has its own `RXQC-N_NN_<Endpoint>_req_res.json` per call. On 2026-12-06 (same day) the first 51 masked,
partial files were replaced with the full raw chains per rules 4–5 (105 files, `01_Search` to the failing call; RXQC-14
includes the Economy→Business upgrade exchange). Bugs sharing a booking (2/6, 11/12/23, 15/16) carry the same setup calls.
| RXQC | ADO | State | RXQC | ADO | State |
|---|---|---|---|---|---|
| 2 | #79720 | Resolved | 16 | #79726 | Resolved |
| 6 | #79721 | Resolved | 23 | #79727 | Resolved |
| 11 | #79722 | Resolved | 24 | #79729 | Active (PO decision) |
| 12 | #79723 | Resolved | 25 | #79730 | Active (PO decision) |
| 14 | #79724 | Resolved | 32 | #79731 | Active (PO decision) |
| 15 | #79725 | Resolved | 33 | #79732 | Active (PO decision) |
The 8 fixed bugs carry a "QC verification (ne5)" comment and ResolvedReason "Fixed" ("Fixed and verified" was refused).
**Closed is refused** by the process rule TF401320 "Completed Work is required"; QC does not fill in hours, so they stay
Resolved until the developer/lead closes them. New tags cannot be created with the QC PAT (TF401289), so the bugs have no tags.
Notion "Azure Bug" is set on all 12 rows; `build_html_ne5.mjs` maps them in `ADO_20261206`. `~/.ndc` now holds only
`ado_pat.txt` (the ne9 key and state files are gone): offline report builds need `NDC_API_KEY=<any placeholder>`.

## AmadeusNDC Split + Reissue run (ne7 Container App, 2026-12-15)

**Setup**
- Host: `https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`. The ne7 azurewebsites host is stopped (403).
- Supplier: `AmadeusNDC`, Air Cairo `SM`, selector `EGY` (EGP), route CAI-JED.
- Scope: US #83682 / Task #83707.
- Endpoint under test: `POST api/v2/FlightBooking/Split`. Reshop has no paxIds; a partial Reshop returns 409, so split first.
- Retrieve for AmadeusNDC requires `bookingToken`.

**Runner and scripts** (`reissue/harness/am/`)
- `split_am.mjs [ids|all|list]`:
  - env `NDC_BASE NDC_SUPPLIER=AmadeusNDC NDC_SELECTOR=EGY AM_WORKER=<n> AM_DOFF=<days>`;
  - `AM_DOFF` shifts only future dates;
  - state `~/.ndc/am_split_ne7_state_w<n>.json`.
- `split_cases_am.mjs`: catalogue.
- `split_csv_am.mjs spec|results`: CSVs.
- `summarize_am.mjs`: writes `_summary.json`.
- `split_notion_am.mjs [dry]`: Notion cards.
- `regrade_raw.mjs`: re-grade of the raw-payload false positives.
- Evidence: `retests/amadeusndc_split_ne7_2026-12-15/`. Full report in `FINDINGS.md`.

**Result: 66 cases, 31 PASS, 34 FAIL, 1 BLOCKED** (NEG-15: Book 409 "119" on 3 attempts).
- Notion target: **Issue Tracking** DB `42f64d547cab801e8ff7c4b3aa8de0fd` (not QC Bugs).
- 10 cards, `AMS-BUG-01..10`, all Status Open, assigned to Abdelrahman Said, Notion user `42fd872b-594c-81d0-b41d-0002f20770df`.
- 01: a CHD can be split alone, or left alone by two single-adult splits.
- 02: a split of 2+ seated passengers fails with Amadeus 43286. Adult + infant works.
- 03: a split after a reissue fails with 38658.
- 04: Split and Book 409 bodies carry the raw SOAP, including PseudoCityCode and Password.
- 05: `isSplitPnrSupported` is false on every response.
- 06: Book returns 409 "119 UNABLE TO RETRIEVE PNR" after the order was created, leaving 20 orphan orders.
- 07: every reissue charges E3/Q7/XL again (+128.8 per passenger, even for the same fare). Reshop and Reprice leave it out; the reissued ticket lists the codes twice; the penalty appears as a `PENF` ancillary.
- 08: OW → RT is rejected; needs a PO decision.
- 09: a held booking cannot be released (CancelAfterHold / Void 409).
- 10: unvalidated passengerIds are echoed back.

**Comments on existing cards** (statuses unchanged): BLOCKED-8, Eligibility-500-other-selector, BLOCKED-11 and the raw-XML card.

**Note without a card:** AM-SPL-POS-04. The swagger says "An infant moves with its adult", but the API requires listing both, returning a 409 otherwise.

**Left on staging:**
- 14 reissued PNRs that refuse Void.
- `9FLAZ4` and `9FLALU` on hold until 2026-12-17 14:00 UTC.
- 20 orphan orders that need manual Amadeus cancellation.
- A possible extra booking from the interrupted AM-RI-04 worker (`_blocked_attempts/AM-RI-04_worker_stopped/README.md`).

**Lessons:**
- Never kill a worker mid-case; stop it only after a `VERDICT` line.
- Keep AmadeusNDC concurrency low. Parallel workers sold out the flight, and the "119" orphans happened even with one worker.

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
bug-reporting rules below still apply (ADO writes only after the QC owner approves; credential masking only; full
single-chain evidence from Search).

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
   Evidence comes from ONE clean reproduction chain. For each call in that chain (from Search, rule 4), attach exactly
   one request/response JSON, plus its Correlation ID. Never attach files from retries or redundant
   attempts. If the chain needed retries, run one clean chain again before drafting the bug.

3. **Authentic, supplier-backed content, sensitive data masked.**
   Every description and every PNG screenshot must show the actual response returned by the supplier (exact JSON
   fields, error codes/messages). No fabricated, generic or placeholder content. Mask API keys (`x-api-key`),
   PATs, tokens, raw PCCs and any other credential in every description, JSON attachment and screenshot.
   Credentials only: staging payload data is NOT masked (rule 5).

### Azure DevOps Bug Reporting Standards: attachments (set by the QC owner, 2026-12-06; mandatory)

4. **Full end-to-end chain, from Search to the failing endpoint.**
   Never attach only the failing endpoint. Attach one `<BUG>_NN_<Endpoint>_req_res.json` (request + response, with
   its Correlation ID) for EVERY call of the clean chain, in exact execution order, starting at `01_Search`:
   Search → FareConfirm → AddPassengerDetails → [GetAncillary / Seat / FareCheck] → Book → Retrieve → Eligibility
   → Reshop → Reprice → Exchange → … up to the endpoint where the bug occurs (plus the post-exchange Retrieve when it
   shows the defect). Include every precondition step, e.g. an earlier upgrade Exchange the bug depends on
   (prefix `Upgrade_`). The Repro Steps table lists every step with endpoint, HTTP status, Correlation ID and file.

5. **Never mask staging payload fields; only exclude credentials.**
   Request/response bodies stay exactly as the API returned them: `offerId`, `pnr`, `gdsPNR`, emails, phones,
   addresses and every other payload field stay raw (PNRs raw in the description too). Only redact credentials:
   the `x-api-key` / `Authorization` header, PATs and tokens (`bookingToken` is a token and stays redacted).
   **Raw capture from 2026-12-06:** `reissue/harness/lib.mjs` `mask()` now redacts credentials only (x-api-key,
   Authorization/Bearer/Basic, PATs/access tokens, passwords/client secrets, `bookingToken`, PCC/agent/agency ids incl.
   XML OrgID/IATA_Number/AgencyID/PseudoCityID/AgentUserID). Every new run, evidence file and future bug attachment keeps
   names, ticket/EMD numbers, passport numbers, PNR/gdsPNR, emails, phones, addresses and offerIds raw. Self-test:
   `NDC_API_KEY=<dummy> node reissue/harness/masktest.mjs` (fails if a credential survives or a payload field is masked).
   Historical logs (`calls.masked.jsonl` and evidence captured before 2026-12-06) and the 12 existing ADO bugs
   (#79720–#79732) keep their old capture-time masking (`<name>`, `<ticket>`, `<masked>`) and are not rewritten.
   Note: the report builders' leak checks (`build_html*.mjs`: given-name list and 13-digit ticket regex) were written for
   masked data and will refuse to write a report built from new raw runs until they are reduced to credential checks.
   Staging contact data is synthetic (`automation@example.com`, `1001234567`, "Line 1"). Run a credential scan
   (API key, Authorization/Bearer, JWT, PAT) on every file before upload.
