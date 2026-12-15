# Gulf Air – Reissue / Exchange QA Report (ne6, 2026-12-14)

- **Environment:** ne6 Container App `https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/` · API v2 · supplier `GulfAir` (TPConnects) · credentialsSelector UAE (AED); KSA (SAR) and EGY also exercised
- **Coverage source:** ADO User Story #66441 — note: it is **"Implement Oman Air Reissue"** (Pending), not a Gulf Air story. Its 158 CSV test cases, 315 ADO test cases and 27 Oman Air child bugs were applied to Gulf Air.
- **Start Time:** 2026-12-14 08:58:05 UTC · **End Time:** 2026-12-14 14:09:20 UTC · **Total Execution Duration:** 5h 11m 15s (first to last test API call, three passes; active execution 2h 40m 27s)
- **Session Start:** 2026-12-14 08:38:34 UTC · **Session End:** 2026-12-14 14:10:03 UTC · **Session Duration:** 5h 31m 28s
- **Timing: two clocks are reported. Session duration (first logged event to last) 08:38:34-14:10:03 UTC = 5h 31m 28s, which includes ADO discovery, the capability probe, harness fixes, cleanup, Notion and reporting. Test-case execution windows (first to last API call of a case): first pass, 27 suites, 08:58:05-10:10:47 = 1h 12m 42s (first session ended 10:21:31, i.e. 1h 42m 56s from its start); second pass, standalone test cases, 11:16:28-12:22:37 = 1h 6m 9s. The second-pass window includes the re-runs of 79438, 79571, 79597 and 79621. Third pass, the 80 released PENDING cases, 13:25:47-14:09:20 = 0h 43m 33s (an ne6 outage at about 13:20 UTC returned 502/503 on Search; those 3 attempts created no PNR and were re-run). Total test execution 08:58:05-14:09:20 UTC = 5h 11m 15s wall clock, of which 2h 40m 27s had at least one case calling the API (these are the header Started/Ended). The runner timing events close the third pass at 14:10:03 (0h 44m 16s) because they also count the last case's cleanup calls (Void attempts and a final Retrieve, which are logged in _tc_calls but are not part of the case's evidence chain). Triage, the cleanup sweeps, the Notion cards and report generation between and after the passes were not timed.**
- **Result:** 221 cases PASS, 122 FAIL, 12 BLOCKED; checks 1018 PASS / 217 FAIL / 1 BLOCKED
- 27 suite cases (first pass) + 250 standalone test cases (second pass) + 80 released PENDING cases (third pass) + 16 not executed (with reason); 2 of the run cases are graded N/A (verified) and counted as NOT EXECUTED (79655_TC-SPLIT-POS-01, TC-RI-LOOKUP-POS-01); 1310 graded checks; 25 Gulf Air defects

## Execution timing summary

| Measure | Start (UTC) | End (UTC) | Duration | Active (cases calling the API) |
|---|---|---|---|---|
| Session (all logged activity: ADO discovery, probe, runs, cleanup; Notion and reports not timed) | 08:38:34 | 14:10:03 | 5h 31m 28s | – |
| **Test execution: Start Time (first API call of a test case) to End Time (last API call); Total Execution Duration** | **08:58:05** | **14:09:20** | **5h 11m 15s** | 2h 40m 27s |
| First pass: 27 suite cases (sequential) | 08:58:05 | 10:10:47 | 1h 12m 42s | 0h 55m 54s |
| Second pass: 250 standalone #66441 cases (8 parallel shards + 3 long-wait cases + 4 re-runs) | 11:16:28 | 12:22:37 | 1h 6m 9s | 1h 3m 7s |
| Third pass: 80 released PENDING #66441 cases (parallel shards, workers 41-51) | 13:25:47 | 14:09:20 | 0h 43m 33s | 0h 41m 26s |
| Sum of the three pass windows | – | – | 3h 2m 24s | – |
| Active execution time (union of the case windows: time when at least one test case was calling the API) | – | – | 2h 40m 27s | – |
| Idle between passes (coverage audit and harness work 10:10-11:16; triage, Notion, reports and waiting for the on-hold release 12:22-13:25) | – | – | 2h 8m 51s | – |

Pass windows use the same per-call timestamps as the HTML header. The phase rows below come from the runner timing events and include each case's setup and cleanup.

## Phase breakdown

| Phase | Start (UTC) | End (UTC) | Duration | What happened |
|---|---|---|---|---|
| 1_ado_discovery | 08:38:34 | 08:44:03 | 0h 5m 29s | ADO #66441: story, 357 child items, comments and 414 attachments downloaded and parsed |
| 2_capability_probe | 08:44:03 | 08:49:58 | 0h 5m 54s | Supplier value, selectors, routes, fare families; EGY/UAE/KSA booking probes; probe PNRs voided |
| 2_capability | 08:58:05 | 08:58:21 | 0h 0m 16s | Runner capability cases GF-CAP-01/02 |
| 3_positive | 08:58:21 | 10:11:30 | 0h 52m 38s | Positive exchange matrix GF-POS-01..17 (incl. the GF-POS-01 smoke run) |
| 4_negative_validation_security | 09:45:27 | 10:01:16 | 0h 15m 50s | Negative, validation, security and commit-concurrency cases |
| 5_business_rules | 10:01:16 | 10:04:43 | 0h 3m 27s | Eligibility / fare-family / held-booking rules |
| 6_cleanup_check | 10:11:46 | 10:14:47 | 0h 3m 1s | Final Retrieve/Void sweep of every PNR in the state file |
| 8_notion | 10:20:03 | 10:20:29 | 0h 0m 26s | Notion duplicate check and card creation |
| 7_reporting | 10:20:29 | 10:21:31 | 0h 1m 2s | Coverage map, HTML/MD reports, link/syntax checks, secret scan |
| 9_individual_tc_w13 | 11:16:28 | 11:47:56 | 0h 31m 28s | Second pass: standalone #66441 test cases, worker 13 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w1 | 11:16:28 | 12:16:23 | 0h 59m 55s | Second pass: standalone #66441 test cases, worker 1 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w2 | 11:16:48 | 12:10:32 | 0h 53m 44s | Second pass: standalone #66441 test cases, worker 2 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w11 | 11:16:55 | 11:49:17 | 0h 32m 22s | Second pass: standalone #66441 test cases, worker 11 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w12 | 11:16:55 | 11:48:27 | 0h 31m 32s | Second pass: standalone #66441 test cases, worker 12 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w3 | 11:17:08 | 12:13:29 | 0h 56m 21s | Second pass: standalone #66441 test cases, worker 3 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w4 | 11:17:28 | 12:14:02 | 0h 56m 34s | Second pass: standalone #66441 test cases, worker 4 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w5 | 11:17:48 | 12:10:19 | 0h 52m 31s | Second pass: standalone #66441 test cases, worker 5 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w6 | 11:18:08 | 12:09:25 | 0h 51m 17s | Second pass: standalone #66441 test cases, worker 6 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w7 | 11:18:28 | 12:18:25 | 0h 59m 57s | Second pass: standalone #66441 test cases, worker 7 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w8 | 11:18:48 | 12:09:44 | 0h 50m 56s | Second pass: standalone #66441 test cases, worker 8 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w21 | 12:20:22 | 12:21:53 | 0h 1m 31s | Second pass: standalone #66441 test cases, worker 21 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w22 | 12:20:22 | 12:22:45 | 0h 2m 23s | Second pass: standalone #66441 test cases, worker 22 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w23 | 12:20:37 | 12:22:02 | 0h 1m 25s | Second pass: standalone #66441 test cases, worker 23 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w24 | 12:20:37 | 12:22:55 | 0h 2m 18s | Second pass: standalone #66441 test cases, worker 24 (own fresh PNR per case, voided at the end) |
| 9_individual_tc_w31 | 13:25:47 | 13:28:44 | 0h 2m 57s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 31 |
| 9_individual_tc_w32 | 13:25:47 | 13:30:36 | 0h 4m 49s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 32 |
| 9_individual_tc_w41 | 13:31:08 | 13:53:50 | 0h 22m 42s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 41 |
| 9_individual_tc_w42 | 13:31:23 | 13:56:20 | 0h 24m 57s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 42 |
| 9_individual_tc_w43 | 13:31:38 | 13:55:34 | 0h 23m 56s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 43 |
| 9_individual_tc_w44 | 13:31:53 | 13:58:35 | 0h 26m 42s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 44 |
| 9_individual_tc_w45 | 13:32:08 | 14:03:31 | 0h 31m 23s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 45 |
| 9_individual_tc_w46 | 13:32:23 | 13:56:45 | 0h 24m 22s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 46 |
| 9_individual_tc_w47 | 13:32:38 | 14:00:21 | 0h 27m 43s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 47 |
| 9_individual_tc_w48 | 14:02:04 | 14:09:43 | 0h 7m 38s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 48 |
| 9_individual_tc_w49 | 14:02:04 | 14:09:36 | 0h 7m 32s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 49 |
| 9_individual_tc_w50 | 14:02:04 | 14:10:03 | 0h 7m 59s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 50 |
| 9_individual_tc_w51 | 14:02:43 | 14:07:18 | 0h 4m 35s | Third pass: the 80 released PENDING #66441 cases (split / paxIds, multi-passenger, repeat reissue), worker 51 |

## Endpoint latency

From `_run_calls.jsonl` + `_tc_calls_w*.jsonl` (4296 calls across all three passes, cleanup included; p95 nearest-rank).

| Endpoint | Calls | Errors | min ms | avg ms | p95 ms | max ms |
|---|---|---|---|---|---|---|
| api/v2/FlightBooking/Retrieve | 1384 | 268 | 129 | 9135 | 13076 | 21948 |
| api/v2/FlightBooking/Void | 468 | 219 | 356 | 4298 | 9005 | 14912 |
| api/v2/Reissue/Reshop | 413 | 113 | 118 | 9011 | 14780 | 21558 |
| api/v2/FlightSearch/Search | 382 | 2 | 122 | 1697 | 3420 | 4400 |
| api/v2/FlightSearch/FareConfirm | 366 | 1 | 3693 | 5223 | 5766 | 7462 |
| api/v2/Passenger/AddPassengerDetails | 365 | 3 | 149 | 194 | 255 | 422 |
| api/v2/FlightBooking/Book | 353 | 1 | 2483 | 42764 | 52122 | 70680 |
| api/v2/Reissue/Reprice | 200 | 32 | 118 | 7478 | 10687 | 13864 |
| api/v2/Reissue/Exchange | 170 | 48 | 116 | 26119 | 50087 | 68019 |
| api/v2/Reissue/Eligibility | 159 | 72 | 118 | 2596 | 5854 | 8284 |
| api/v2/FlightBooking/Hold | 9 | 0 | 12996 | 13484 | 14309 | 14309 |
| api/v2/FlightBooking/CancelAfterHold | 7 | 2 | 445 | 2274 | 3059 | 3059 |
| api/v2/FlightBooking/BookAfterHold | 4 | 0 | 19137 | 20773 | 22406 | 22406 |
| api/v2/SeatMap/Seat | 3 | 0 | 3054 | 3276 | 3436 | 3436 |
| api/v2/Ancillary/GetAncillary | 3 | 0 | 1763 | 2117 | 2717 | 2717 |
| api/v1/Reissue/Eligibility | 2 | 2 | 120 | 123 | 126 | 126 |
| api/v2/FlightBooking/PnrReprice | 1 | 1 | 142 | 142 | 142 | 142 |
| api/v1/Reissue/Reshop | 1 | 1 | 443 | 443 | 443 | 443 |
| api/v1/Reissue/Reprice | 1 | 1 | 130 | 130 | 130 | 130 |
| api/v1/Reissue/Exchange | 1 | 1 | 123 | 123 | 123 | 123 |
| api/v2/Reissue/Lookup | 1 | 1 | 126 | 126 | 126 | 126 |
| api/v2/Reissue/Lookup?pnr=ZQX9KP | 1 | 1 | 520 | 520 | 520 | 520 |
| api/v1/FlightSearch/Search | 1 | 1 | 116 | 116 | 116 | 116 |
| api/v1/FlightBooking/Retrieve | 1 | 1 | 121 | 121 | 121 | 121 |

## Pass / Fail / Blocked by endpoint and category (graded checks)

| Endpoint \ Category | Validation | Regression | Positive | Security | Boundary | Business Rule | Response field | Integration | Negative | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| Search+Eligibility | 5/0/0 |  |  |  |  |  |  |  |  | **5/0/0** |
| Search |  | 1/0/0 | 4/0/0 |  |  |  |  |  |  | **5/0/0** |
| V1 Reissue |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| Book |  |  | 2/1/0 | 0/1/0 |  |  |  |  |  | **2/2/0** |
| Eligibility | 13/2/0 | 1/1/0 | 22/0/0 | 33/6/0 | 3/0/0 | 4/0/1 |  | 4/0/0 | 10/4/0 | **90/13/1** |
| Reshop | 38/19/0 | 2/0/0 | 41/0/0 | 42/6/0 | 36/7/0 | 110/70/0 | 41/0/0 |  | 21/13/0 | **331/115/0** |
| Reprice | 7/0/0 | 1/0/0 | 19/0/0 | 17/1/0 | 5/0/0 | 38/2/0 | 16/0/0 | 1/0/0 | 5/3/0 | **109/6/0** |
| Exchange | 9/1/0 | 4/0/0 | 51/0/0 | 21/3/0 | 9/0/0 | 59/23/0 | 108/36/0 | 2/0/0 | 13/7/0 | **276/70/0** |
| Retrieve (post-exchange) |  |  |  |  |  | 16/0/0 | 32/0/0 | 36/0/0 |  | **84/0/0** |
| Void |  | 1/0/0 | 0/2/0 | 0/1/0 |  |  |  | 1/1/0 | 1/0/0 | **3/4/0** |
| CancelAfterHold |  |  | 1/0/0 |  |  |  |  |  | 1/0/0 | **2/0/0** |
| BookAfterHold |  |  | 1/0/0 |  |  |  |  |  |  | **1/0/0** |
| Retrieve | 6/0/0 | 1/0/0 | 6/0/0 | 3/1/0 |  | 8/4/0 |  | 66/0/0 | 6/0/0 | **96/5/0** |
| Reissue | 2/0/0 | 1/0/0 |  | 0/1/0 | 0/1/0 | 3/0/0 |  |  | 1/0/0 | **7/2/0** |
| Booking chain |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| Hold/BookAfterHold |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| V1 Eligibility |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| V1 Reshop |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| V1 Reprice |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| V1 Exchange |  | 1/0/0 |  |  |  |  |  |  |  | **1/0/0** |
| Lookup |  |  | 0/0/0 |  |  |  |  |  |  | **0/0/0** |
| **Total** | **80/22/0** | **19/1/0** | **147/3/0** | **116/20/0** | **53/8/0** | **238/99/1** | **197/36/0** | **110/1/0** | **58/27/0** | **1018/217/1** |

Cells are PASS/FAIL/BLOCKED counts; INFO checks are not graded.

## Cases

| Case | Category | Verdict | PNRs | Summary | Evidence |
|---|---|---|---|---|---|
| GF-CAP-01 | Positive | PASS | - | Capability: supplier value variants, V1 has no Reissue, Search carries no reissue data: capability | [GF-CAP-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-CAP-01/_chain.md) |
| GF-CAP-02 | Negative | FAIL | - | EGY credentialsSelector: Search/FareConfirm priced in EGP but Book fails at the supplier payment step: Book HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / ERR.SP.PROVIDER_ERROR: Unable to switch to EGP & PaymentInfo: 15129.00 EGP & ACCEPTED | [GF-CAP-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-CAP-02/_chain.md) |
| GF-POS-01 | Positive | FAIL | QOPXPO (active) | OW 1 ADT date change: full chain Search -> ... -> Exchange -> post-exchange Retrieve -> Void, plus Search price reference and void-after-reissue negatives: exchange ECONOMY SMART DXB-BAH D+30 -> D+37; Exchange HTTP 200 | [GF-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/_chain.md) |
| GF-POS-02 | Positive | FAIL | QNMMEU (active) | RT 1 ADT: change outbound only, inbound only, whole itinerary; Exchange the outbound-only offer: RT outbound-only exchange HTTP 200 | [GF-POS-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-02/_chain.md) |
| GF-POS-03 | Positive | FAIL | TLRUKO (active) | 1 ADT + 1 CHD OW date change exchange; per-passenger breakdown: ADT+CHD exchange HTTP 200 | [GF-POS-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-03/_chain.md) |
| GF-POS-04 | Positive | FAIL | TJIIBG (active) | 1 ADT + 1 INF OW date change exchange: ADT+INF exchange HTTP 200 | [GF-POS-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-04/_chain.md) |
| GF-POS-05 | Positive | FAIL | TMERMT (active) | 2 ADT + 1 CHD + 1 INF RT whole-itinerary date change exchange: family RT exchange HTTP 200 | [GF-POS-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-05/_chain.md) |
| GF-POS-06 | Positive | FAIL | QRFJIW (active) | Cabin upgrade Economy -> Business (Falcon Gold) exchange; positive fare difference: upgrade HTTP 200 | [GF-POS-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-06/_chain.md) |
| GF-POS-07 | Positive | BLOCKED | QQXBNN | Cabin downgrade Business -> Economy exchange; residual handling: no Reshop offer matches the wanted fare/cabin | [GF-POS-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-07/_chain.md) |
| GF-POS-08 | Positive | FAIL | QNMQSP (active) | Destination change BAH-DXB -> BAH-AUH exchange; taxes recalculated: destination change HTTP 200 | [GF-POS-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-08/_chain.md) |
| GF-POS-09 | Positive | FAIL | TBOXMO (active) | Origin change DXB-BAH -> AUH-BAH exchange: origin change HTTP 200 | [GF-POS-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-09/_chain.md) |
| GF-POS-10 | Positive | FAIL | QZSADO (active) | Connecting 2-segment DXB-BAH-CAI date change exchange: connecting exchange HTTP 200 | [GF-POS-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-10/_chain.md) |
| GF-POS-11 | Positive | FAIL | QPMPGH (active) | Fare family / RBD change in the same cabin (Economy Smart -> Economy Flex) exchange: family change HTTP 200 | [GF-POS-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-11/_chain.md) |
| GF-POS-12 | Positive | FAIL | TIQMUO (active) | Multiple exchanges: reissue the reissued booking twice (repeat reissue chain): 1st HTTP 200, 2nd HTTP 200, 3rd HTTP 200 | [GF-POS-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-12/_chain.md) |
| GF-POS-13 | Positive | BLOCKED | QQOBXU | Seat bought at booking, then date-change reissue: seat handling after Exchange: BLOCKED by design: Gulf Air (TPConnects) bookings holding a seat or paid ancillary cannot be exchanged; Eligibility isChangeable false and Reshop 409 BUSINESS_CONFLICT "TPConnects does not exchange orders with ancillarie | [GF-POS-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-13/_chain.md) |
| GF-POS-14 | Positive | BLOCKED | QWCTGH | Paid baggage/meal bought at booking, then date-change reissue: BLOCKED by design: Gulf Air (TPConnects) bookings holding a seat or paid ancillary cannot be exchanged; Eligibility isChangeable false and Reshop 409 BUSINESS_CONFLICT "TPConnects does not exchange orders with ancillarie | [GF-POS-14/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-14/_chain.md) |
| GF-POS-15 | Positive | FAIL | QUXDSG (active) | Hold -> Eligibility on the held booking -> BookAfterHold -> reissue exchange: BookAfterHold exchange HTTP 200 | [GF-POS-15/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-15/_chain.md) |
| GF-POS-16 | Positive | FAIL | TBZFLS (active) | KSA selector (SAR) RUH-BAH date change exchange: currency kept: KSA SAR exchange HTTP 200 | [GF-POS-16/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-16/_chain.md) |
| GF-POS-17 | Positive | FAIL | QRQSYC (active) | Lowest-payable (even) exchange; repeated Reprice of the same offer returns the same price: lowest-payable exchange (0) HTTP 200 | [GF-POS-17/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-POS-17/_chain.md) |
| GF-NEG-01 | Negative | FAIL | QOXPBH, QXZZKJ (active) | Invalid / mismatched / cross-booking identifiers on Eligibility, Reshop, Reprice and Exchange: identifier negatives | [GF-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/_chain.md) |
| GF-VAL-01 | Validation | FAIL | TFFPSJ | Reshop request validation: airports, dates, criteria, field types, JSON/Content-Type, injection: Reshop/Eligibility/Reprice/Exchange validation | [GF-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-01/_chain.md) |
| GF-VAL-02 | Validation | PASS | QQVGFI | RT Reshop: invalid date order, RT -> OW, open jaw: RT validation | [GF-VAL-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-02/_chain.md) |
| GF-SEC-01 | Security | PASS | QOFUOD | x-api-key / Client-Id checks on Eligibility, Reshop, Reprice and Exchange: auth checks | [GF-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-SEC-01/_chain.md) |
| GF-COM-01 | Negative | FAIL | QOKKBS (active) | Superseded Reprice, concurrent and duplicate Exchange with the same ids: concurrent 200/409, duplicate 200, superseded 200 | [GF-COM-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-COM-01/_chain.md) |
| GF-COM-02 | Negative | PASS | QNIGZX | Exchange after the original ticket was voided (after Reprice): Exchange after void HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 | [GF-COM-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-COM-02/_chain.md) |
| GF-BIZ-01 | Business Rule | FAIL | QOFMKN, QOHRIB | Eligibility and change penalty by fare family: Economy Light vs Economy Flex: LIGHT (ECONOMY LIGHT): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 25 offers; same-family penalty 0 // FLEX (ECONOMY FLEX): Eligibility HTTP 200 {"isChangeable":true}; Reshop HTTP 200 10 offers; same-fami | [GF-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-BIZ-01/_chain.md) |
| GF-BIZ-02 | Business Rule | PASS | QQHLHB | Held booking cancelled with CancelAfterHold: Eligibility and Reshop rejected: held+cancelled: Reshop HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead.,  | [GF-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/GF-BIZ-02/_chain.md) |
| 79404_TC-CAPCHECK-OMANAIRV17-POS-01 | Positive | PASS | - | TC-CAPCHECK-OMANAIRV17-POS-01 - Gulf Air (UAE and KSA selectors) returns offers on the run host before any Reissue case (CAPCHECK row of #66441 applied to Gulf Air): UAE 25, KSA 30 | [TC/79404_TC-CAPCHECK-OMANAIRV17-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79404_TC-CAPCHECK-OMANAIRV17-POS-01/_chain.md) |
| 79406_TC-ELIG-POS-01 | Positive | PASS | OWOHPV | TC-ELIG-POS-01 - Ticketed booked PNR: Eligibility HTTP 200 with isChangeable = true: HTTP 200 | [TC/79406_TC-ELIG-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79406_TC-ELIG-POS-01/_chain.md) |
| 79407_TC-ELIG-POS-02 | Positive | PASS | OYHWMV | TC-ELIG-POS-02 - Booking ticketed through Hold and BookAfterHold: isChangeable = true: HTTP 200 | [TC/79407_TC-ELIG-POS-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79407_TC-ELIG-POS-02/_chain.md) |
| 79408_TC-ELIG-POS-03 | Positive | PASS | SCQYCY | TC-ELIG-POS-03 - Ticketed ADT + CHD + INF booking: isChangeable = true: HTTP 200 | [TC/79408_TC-ELIG-POS-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79408_TC-ELIG-POS-03/_chain.md) |
| 79409_TC-RESHOP-POS-01 | Positive | PASS | SHLAQT | TC-RESHOP-POS-01 - Date change on the same route returns a responseId and at least one offer: HTTP 200 | [TC/79409_TC-RESHOP-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79409_TC-RESHOP-POS-01/_chain.md) |
| 79410_TC-RESHOP-POS-02 | Positive | PASS | SMPORX | TC-RESHOP-POS-02 - Destination change returns offers for the new destination: HTTP 200 | [TC/79410_TC-RESHOP-POS-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79410_TC-RESHOP-POS-02/_chain.md) |
| 79411_TC-RESHOP-POS-03 | Positive | PASS | SHRZMG | TC-RESHOP-POS-03 - Origin change returns offers from the new origin: HTTP 200 | [TC/79411_TC-RESHOP-POS-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79411_TC-RESHOP-POS-03/_chain.md) |
| 79412_TC-RESHOP-POS-04 | Positive | PASS | OPGSEJ | TC-RESHOP-POS-04 - Origin and destination change together returns offers for the new route: HTTP 200 | [TC/79412_TC-RESHOP-POS-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79412_TC-RESHOP-POS-04/_chain.md) |
| 79413_TC-RESHOP-POS-05 | Positive | PASS | SHUYJV | TC-RESHOP-POS-05 - Reshop offers include a higher cabin for an Economy booking (upgrade): HTTP 200 | [TC/79413_TC-RESHOP-POS-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79413_TC-RESHOP-POS-05/_chain.md) |
| 79414_TC-RESHOP-POS-06 | Positive | PASS | OYOUPB | TC-RESHOP-POS-06 - Booking with 1 ADT + 1 CHD is reshopped when passengers lists the same types and counts: HTTP 200 | [TC/79414_TC-RESHOP-POS-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79414_TC-RESHOP-POS-06/_chain.md) |
| 79415_TC-RESHOP-POS-07 | Positive | PASS | SIPVFL | TC-RESHOP-POS-07 - Booking with 1 ADT + 1 INF is reshopped when passengers lists the same types and counts: HTTP 200 | [TC/79415_TC-RESHOP-POS-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79415_TC-RESHOP-POS-07/_chain.md) |
| 79416_TC-RESHOP-POS-08 | Positive | PASS | OYBBKP | TC-RESHOP-POS-08 - Booking with 1 ADT + 1 CHD + 1 INF is reshopped when passengers lists the same types and counts: HTTP 200 | [TC/79416_TC-RESHOP-POS-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79416_TC-RESHOP-POS-08/_chain.md) |
| 79417_TC-RESHOP-POS-09 | Positive | PASS | OPZOSH | TC-RESHOP-POS-09 - Booking with 2 ADT is reshopped when passengers lists the same types and counts: HTTP 200 | [TC/79417_TC-RESHOP-POS-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79417_TC-RESHOP-POS-09/_chain.md) |
| 79418_TC-RESHOP-POS-10 | Positive | PASS | SGXRPZ | TC-RESHOP-POS-10 - Date change and destination change combined return offers: HTTP 200 | [TC/79418_TC-RESHOP-POS-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79418_TC-RESHOP-POS-10/_chain.md) |
| 79419_TC-REPRICE-POS-01 | Positive | PASS | SLIJTW | TC-REPRICE-POS-01 - Repricing the first Reshop offer returns a new responseId and the selected offer with priceDetails: HTTP 200 | [TC/79419_TC-REPRICE-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79419_TC-REPRICE-POS-01/_chain.md) |
| 79420_TC-REPRICE-POS-02 | Positive | PASS | SKIKQD | TC-REPRICE-POS-02 - Repricing a non-first Reshop offer returns that offer: HTTP 200 | [TC/79420_TC-REPRICE-POS-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79420_TC-REPRICE-POS-02/_chain.md) |
| 79421_TC-EXCHANGE-POS-01 | Positive | PASS | SAPLVV (active) | TC-EXCHANGE-POS-01 - Committing a repriced date-change offer returns the pnr, selectedOffer and new tickets: HTTP 200 | [TC/79421_TC-EXCHANGE-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79421_TC-EXCHANGE-POS-01/_chain.md) |
| 79422_TC-RETRIEVE-POS-01 | Positive | PASS | OYDWAU (active) | TC-RETRIEVE-POS-01 - Retrieve after Exchange shows the reissued itinerary and the tickets returned by Exchange: HTTP 200 | [TC/79422_TC-RETRIEVE-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79422_TC-RETRIEVE-POS-01/_chain.md) |
| 79423_TC-ELIG-NEG-01 | Negative | PASS | OYAUFB | TC-ELIG-NEG-01 - Held (not ticketed) booking is not reported changeable: HTTP 200 | [TC/79423_TC-ELIG-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79423_TC-ELIG-NEG-01/_chain.md) |
| 79424_TC-ELIG-NEG-02 | Negative | PASS | OPYURJ | TC-ELIG-NEG-02 - Voided booking is not reported changeable: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 | [TC/79424_TC-ELIG-NEG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79424_TC-ELIG-NEG-02/_chain.md) |
| 79425_TC-ELIG-NEG-03 | Negative | PASS | SBBCDA | TC-ELIG-NEG-03 - Cancelled hold is not reported changeable: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 | [TC/79425_TC-ELIG-NEG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79425_TC-ELIG-NEG-03/_chain.md) |
| 79426_TC-ELIG-NEG-04 | Negative | PASS | - | TC-ELIG-NEG-04 - An unknown pnr is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. | [TC/79426_TC-ELIG-NEG-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79426_TC-ELIG-NEG-04/_chain.md) |
| 79427_TC-RESHOP-NEG-01 | Negative | PASS | OYHFER | TC-RESHOP-NEG-01 - Reshop rejects a held booking that has no tickets: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has no issued ticket (it is held or not ticketed), so it cannot be exchanged. Cancel the hold or ticket it instead. | [TC/79427_TC-RESHOP-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79427_TC-RESHOP-NEG-01/_chain.md) |
| 79428_TC-RESHOP-NEG-02 | Negative | PASS | OYZNLM | TC-RESHOP-NEG-02 - Reshop rejects a voided booking: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 | [TC/79428_TC-RESHOP-NEG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79428_TC-RESHOP-NEG-02/_chain.md) |
| 79429_TC-RESHOP-NEG-03 | Negative | PASS | OYLTIG | TC-RESHOP-NEG-03 - Reshop rejects a cancelled hold: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 | [TC/79429_TC-RESHOP-NEG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79429_TC-RESHOP-NEG-03/_chain.md) |
| 79431_TC-RESHOP-NEG-06 | Negative | FAIL | SFEPOK | TC-RESHOP-NEG-06 - Passengers with an extra type not in the booking is rejected: HTTP 200 | [TC/79431_TC-RESHOP-NEG-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79431_TC-RESHOP-NEG-06/_chain.md) |
| 79432_TC-RESHOP-NEG-07 | Negative | FAIL | OYHKSN | TC-RESHOP-NEG-07 - A passenger type swapped (CHD sent as ADT) is rejected: HTTP 200 | [TC/79432_TC-RESHOP-NEG-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79432_TC-RESHOP-NEG-07/_chain.md) |
| 79433_TC-RESHOP-NEG-10 | Negative | PASS | OXTBWW | TC-RESHOP-NEG-10 - Trip-type change (one-way booking reshopped as a round trip) is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 2 journeys but the booking has only 1. | [TC/79433_TC-RESHOP-NEG-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79433_TC-RESHOP-NEG-10/_chain.md) |
| 79434_TC-RESHOP-NEG-11 | Negative | PASS | OXVSYQ | TC-RESHOP-NEG-11 - A Reshop identical to the booked itinerary (same route and date) is handled: HTTP 200 | [TC/79434_TC-RESHOP-NEG-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79434_TC-RESHOP-NEG-11/_chain.md) |
| 79435_TC-RESHOP-NEG-12 | Negative | PASS | SJUQHR | TC-RESHOP-NEG-12 - A past travel date is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. | [TC/79435_TC-RESHOP-NEG-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79435_TC-RESHOP-NEG-12/_chain.md) |
| 79436_TC-RESHOP-NEG-13 | Negative | PASS | SMEDJO | TC-RESHOP-NEG-13 - Origin equal to destination is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Origin and Destination must be different. | [TC/79436_TC-RESHOP-NEG-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79436_TC-RESHOP-NEG-13/_chain.md) |
| 79437_TC-RESHOP-NEG-14 | Negative | PASS | SHGRTE | TC-RESHOP-NEG-14 - An unknown airport code is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available | [TC/79437_TC-RESHOP-NEG-14/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79437_TC-RESHOP-NEG-14/_chain.md) |
| 79438_TC-RESHOP-NEG-15 | Negative | FAIL | OYJTQP | TC-RESHOP-NEG-15 - A route the supplier does not serve returns no offers without an error: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available | [TC/79438_TC-RESHOP-NEG-15/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79438_TC-RESHOP-NEG-15/_chain.md) |
| 79439_TC-RESHOP-NEG-16 | Negative | PASS | OPFQKX | TC-RESHOP-NEG-16 - An invalid supplier value is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.supplier: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.Supplier. Path | [TC/79439_TC-RESHOP-NEG-16/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79439_TC-RESHOP-NEG-16/_chain.md) |
| 79440_TC-RESHOP-NEG-17 | Negative | PASS | OYMARD, OYGVTY | TC-RESHOP-NEG-17 - A bookingToken that belongs to another booking is handled (rejected): HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID | [TC/79440_TC-RESHOP-NEG-17/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79440_TC-RESHOP-NEG-17/_chain.md) |
| 79441_TC-REPRICE-NEG-01 | Negative | FAIL | OXWERF | TC-REPRICE-NEG-01 - An unknown responseId is rejected: HTTP 200 | [TC/79441_TC-REPRICE-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79441_TC-REPRICE-NEG-01/_chain.md) |
| 79442_TC-REPRICE-NEG-02 | Negative | PASS | SLHZQE | TC-REPRICE-NEG-02 - An unknown selectedOfferId is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. | [TC/79442_TC-REPRICE-NEG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79442_TC-REPRICE-NEG-02/_chain.md) |
| 79443_TC-REPRICE-NEG-03 | Negative | PASS | OONMVM | TC-REPRICE-NEG-03 - A V2 FlightSearch offerId (not from Reshop) is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. | [TC/79443_TC-REPRICE-NEG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79443_TC-REPRICE-NEG-03/_chain.md) |
| 79444_TC-REPRICE-NEG-04 | Negative | FAIL | OPXQXJ | TC-REPRICE-NEG-04 - An offerId from one Reshop combined with the responseId of another Reshop is handled (rejected): HTTP 200 | [TC/79444_TC-REPRICE-NEG-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79444_TC-REPRICE-NEG-04/_chain.md) |
| 79445_TC-EXCHANGE-NEG-01 | Negative | PASS | SHBHYO | TC-EXCHANGE-NEG-01 - Exchange with Reshop ids (Reprice skipped) is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. | [TC/79445_TC-EXCHANGE-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79445_TC-EXCHANGE-NEG-01/_chain.md) |
| 79446_TC-EXCHANGE-NEG-02 | Negative | FAIL | OYKYOL (active) | TC-EXCHANGE-NEG-02 - A second Exchange with the same repriced offer is rejected and issues no second ticket set: HTTP 200 | [TC/79446_TC-EXCHANGE-NEG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79446_TC-EXCHANGE-NEG-02/_chain.md) |
| 79447_TC-EXCHANGE-NEG-03 | Negative | PASS | - | TC-EXCHANGE-NEG-03 - Unknown responseId and selectedOfferId are rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. | [TC/79447_TC-EXCHANGE-NEG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79447_TC-EXCHANGE-NEG-03/_chain.md) |
| 79448_TC-EXCHANGE-NEG-04 | Negative | PASS | OYYTVH | TC-EXCHANGE-NEG-04 - Exchange is rejected when the tickets were voided after Reprice: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 | [TC/79448_TC-EXCHANGE-NEG-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79448_TC-EXCHANGE-NEG-04/_chain.md) |
| 79449_TC-EXCHANGE-NEG-05 | Negative | PASS | OPEBEC (active) | TC-EXCHANGE-NEG-05 - Repriced ids from an earlier Reshop are handled after a newer Reshop on the same PNR: HTTP 200 | [TC/79449_TC-EXCHANGE-NEG-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79449_TC-EXCHANGE-NEG-05/_chain.md) |
| 79450_TC-REISSUE-NEG-01 | Negative | PASS | OWMIAH | TC-REISSUE-NEG-01 - Error body shape is the same across Eligibility, Reshop, Reprice and Exchange for a missing supplier: 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse / 400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse / 400:st | [TC/79450_TC-REISSUE-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79450_TC-REISSUE-NEG-01/_chain.md) |
| 79451_TC-RESHOP-BND-01 | Boundary | PASS | OXDPHK | TC-RESHOP-BND-01 - An empty searchCriteria array is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria: SearchCriteria must contain at least one journey. | [TC/79451_TC-RESHOP-BND-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79451_TC-RESHOP-BND-01/_chain.md) |
| 79452_TC-RESHOP-BND-02 | Boundary | PASS | SGJUBG | TC-RESHOP-BND-02 - Three searchCriteria entries (multi-city) are rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 3 journeys but the booking has only 1. | [TC/79452_TC-RESHOP-BND-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79452_TC-RESHOP-BND-02/_chain.md) |
| 79453_TC-RESHOP-BND-03 | Boundary | PASS | OYWDHI | TC-RESHOP-BND-03 - An empty passengers array is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count | [TC/79453_TC-RESHOP-BND-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79453_TC-RESHOP-BND-03/_chain.md) |
| 79454_TC-RESHOP-BND-04 | Boundary | PASS | SMVLYI | TC-RESHOP-BND-04 - An adult count of 0 is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers[0].Count: Passenger count must be between 1 and 9 | [TC/79454_TC-RESHOP-BND-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79454_TC-RESHOP-BND-04/_chain.md) |
| 79455_TC-RESHOP-BND-05 | Boundary | PASS | OYENKY | TC-RESHOP-BND-05 - A new date of today (same-day change) is handled: HTTP 200 | [TC/79455_TC-RESHOP-BND-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79455_TC-RESHOP-BND-05/_chain.md) |
| 79456_TC-RESHOP-BND-06 | Boundary | PASS | OZAFLN | TC-RESHOP-BND-06 - A new date of tomorrow is accepted: HTTP 200 | [TC/79456_TC-RESHOP-BND-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79456_TC-RESHOP-BND-06/_chain.md) |
| 79457_TC-RESHOP-BND-07 | Boundary | PASS | OWPAAK | TC-RESHOP-BND-07 - A new date beyond the supplier schedule (D+361) is handled: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available | [TC/79457_TC-RESHOP-BND-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79457_TC-RESHOP-BND-07/_chain.md) |
| 79458_TC-RESHOP-BND-08 | Boundary | PASS | SBRBVN | TC-RESHOP-BND-08 - A date without the time part (YYYY-MM-DD) is handled: HTTP 200 | [TC/79458_TC-RESHOP-BND-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79458_TC-RESHOP-BND-08/_chain.md) |
| 79459_TC-RESHOP-BND-09 | Boundary | PASS | OOTLNX | TC-RESHOP-BND-09 - An impossible calendar date (2027-02-30) is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.searchCriteria[0].date: The JSON value could not be converted to System.DateTime. Path: $.searchCriteri | [TC/79459_TC-RESHOP-BND-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79459_TC-RESHOP-BND-09/_chain.md) |
| 79460_TC-RESHOP-BND-10 | Boundary | PASS | OZDRQI (active) | TC-RESHOP-BND-10 - A 9-passenger booking (7 ADT + 1 CHD + 1 INF) is reshopped and exchanged for all 9 passengers: HTTP 200 | [TC/79460_TC-RESHOP-BND-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79460_TC-RESHOP-BND-10/_chain.md) |
| 79461_TC-ELIG-BND-01 | Boundary | PASS | OYBOLW | TC-ELIG-BND-01 - A lowercase pnr is handled (no server error): HTTP 200 | [TC/79461_TC-ELIG-BND-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79461_TC-ELIG-BND-01/_chain.md) |
| 79462_TC-ELIG-BND-02 | Boundary | PASS | OYGXVB | TC-ELIG-BND-02 - A pnr with leading and trailing spaces is handled (no server error): HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters | [TC/79462_TC-ELIG-BND-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79462_TC-ELIG-BND-02/_chain.md) |
| 79463_TC-ELIG-BND-03 | Boundary | PASS | SMLYCI | TC-ELIG-BND-03 - A 7-character pnr is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. | [TC/79463_TC-ELIG-BND-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79463_TC-ELIG-BND-03/_chain.md) |
| 79464_TC-REPRICE-BND-01 | Boundary | PASS | OYEOXF | TC-REPRICE-BND-01 - Repricing the same Reshop offer twice returns the same price: HTTP 200 | [TC/79464_TC-REPRICE-BND-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79464_TC-REPRICE-BND-01/_chain.md) |
| 79465_TC-EXCHANGE-BND-03 | Boundary | PASS | OYIDMB (active) | TC-EXCHANGE-BND-03 - Exchange after a 30-minute wait following Reprice is handled: HTTP 200 | [TC/79465_TC-EXCHANGE-BND-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79465_TC-EXCHANGE-BND-03/_chain.md) |
| 79466_TC-ELIG-VAL-01 | Validation | PASS | OYVVZK | TC-ELIG-VAL-01 - A missing "supplier" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier | [TC/79466_TC-ELIG-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79466_TC-ELIG-VAL-01/_chain.md) |
| 79467_TC-ELIG-VAL-02 | Validation | PASS | OXUEAX | TC-ELIG-VAL-02 - A missing "credentialsSelector" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector | [TC/79467_TC-ELIG-VAL-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79467_TC-ELIG-VAL-02/_chain.md) |
| 79468_TC-ELIG-VAL-03 | Validation | PASS | OZQXKT | TC-ELIG-VAL-03 - A missing "pnr" field is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. | [TC/79468_TC-ELIG-VAL-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79468_TC-ELIG-VAL-03/_chain.md) |
| 79469_TC-ELIG-VAL-04 | Validation | FAIL | OOJHYN | TC-ELIG-VAL-04 - A missing "gdsPNR" field is rejected: HTTP 200 | [TC/79469_TC-ELIG-VAL-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79469_TC-ELIG-VAL-04/_chain.md) |
| 79470_TC-ELIG-VAL-05 | Validation | PASS | OPVVYU | TC-ELIG-VAL-05 - A missing "bookingToken" field is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. | [TC/79470_TC-ELIG-VAL-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79470_TC-ELIG-VAL-05/_chain.md) |
| 79471_TC-ELIG-VAL-06 | Validation | FAIL | SBLPWV | TC-ELIG-VAL-06 - Empty-string pnr, gdsPNR and bookingToken are rejected: pnr 400, gdsPNR 200, bookingToken 400 | [TC/79471_TC-ELIG-VAL-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79471_TC-ELIG-VAL-06/_chain.md) |
| 79472_TC-ELIG-VAL-07 | Validation | PASS | OZTAMJ | TC-ELIG-VAL-07 - A numeric pnr (wrong type) is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.pnr: The JSON value could not be converted to System.String. Path: $.pnr / LineNumber: 0 / BytePosition | [TC/79472_TC-ELIG-VAL-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79472_TC-ELIG-VAL-07/_chain.md) |
| 79473_TC-ELIG-VAL-08 | Validation | PASS | OWNTZA | TC-ELIG-VAL-08 - An inactive or unknown credentialsSelector for the supplier is rejected: XXX 400, OMN 400 | [TC/79473_TC-ELIG-VAL-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79473_TC-ELIG-VAL-08/_chain.md) |
| 79474_TC-ELIG-VAL-09 | Validation | PASS | - | TC-ELIG-VAL-09 - A malformed JSON body is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.pnr: Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array th | [TC/79474_TC-ELIG-VAL-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79474_TC-ELIG-VAL-09/_chain.md) |
| 79475_TC-RESHOP-VAL-01 | Validation | PASS | SKTFKL | TC-RESHOP-VAL-01 - A missing "searchCriteria" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria: SearchCriteria must contain at least one journey. | [TC/79475_TC-RESHOP-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79475_TC-RESHOP-VAL-01/_chain.md) |
| 79476_TC-RESHOP-VAL-02 | Validation | PASS | SEGKTI | TC-RESHOP-VAL-02 - A missing "searchCriteria[0].origin" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: The Origin field is required. | [TC/79476_TC-RESHOP-VAL-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79476_TC-RESHOP-VAL-02/_chain.md) |
| 79477_TC-RESHOP-VAL-03 | Validation | PASS | OYFDVG | TC-RESHOP-VAL-03 - A missing "searchCriteria[0].destination" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Destination: The Destination field is required. | [TC/79477_TC-RESHOP-VAL-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79477_TC-RESHOP-VAL-03/_chain.md) |
| 79478_TC-RESHOP-VAL-04 | Validation | PASS | SATGGB | TC-RESHOP-VAL-04 - A missing "searchCriteria[0].date" field is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEqualValidator: Date is required. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. | [TC/79478_TC-RESHOP-VAL-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79478_TC-RESHOP-VAL-04/_chain.md) |
| 79479_TC-RESHOP-VAL-05 | Validation | PASS | OPGGDD | TC-RESHOP-VAL-05 - A missing "passengers" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count | [TC/79479_TC-RESHOP-VAL-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79479_TC-RESHOP-VAL-05/_chain.md) |
| 79480_TC-RESHOP-VAL-06 | Validation | PASS | OXDCUC | TC-RESHOP-VAL-06 - A missing "pnr" field is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. | [TC/79480_TC-RESHOP-VAL-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79480_TC-RESHOP-VAL-06/_chain.md) |
| 79481_TC-RESHOP-VAL-07 | Validation | FAIL | SAESJE | TC-RESHOP-VAL-07 - A missing "gdsPNR" field is rejected: HTTP 200 | [TC/79481_TC-RESHOP-VAL-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79481_TC-RESHOP-VAL-07/_chain.md) |
| 79482_TC-RESHOP-VAL-08 | Validation | PASS | OYKFOU | TC-RESHOP-VAL-08 - An invalid passengerTypeCode is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.passengers[0].passengerTypeCode: The JSON value could not be converted to NDC.Integrations.Application. | [TC/79482_TC-RESHOP-VAL-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79482_TC-RESHOP-VAL-08/_chain.md) |
| 79483_TC-RESHOP-VAL-09 | Validation | PASS | OYISQE | TC-RESHOP-VAL-09 - A negative passenger count is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers[0].Count: Passenger count must be between 1 and 9 | [TC/79483_TC-RESHOP-VAL-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79483_TC-RESHOP-VAL-09/_chain.md) |
| 79484_TC-RESHOP-VAL-10 | Validation | PASS | SGOCVP | TC-RESHOP-VAL-10 - A lowercase airport code is handled: HTTP 200 | [TC/79484_TC-RESHOP-VAL-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79484_TC-RESHOP-VAL-10/_chain.md) |
| 79485_TC-RESHOP-VAL-11 | Validation | PASS | OYLDJX | TC-RESHOP-VAL-11 - Every offer matches the requested origin, destination and date: HTTP 200 | [TC/79485_TC-RESHOP-VAL-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79485_TC-RESHOP-VAL-11/_chain.md) |
| 79486_TC-RESHOP-VAL-12 | Validation | PASS | OYNZCE | TC-RESHOP-VAL-12 - offerId values are unique within one Reshop response: HTTP 200 | [TC/79486_TC-RESHOP-VAL-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79486_TC-RESHOP-VAL-12/_chain.md) |
| 79487_TC-RESHOP-VAL-13 | Validation | PASS | SKTQSE | TC-RESHOP-VAL-13 - A passengers entry repeated for the same type (ADT 1 + ADT 1 for a 2 ADT booking) is handled: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Passenger Type Codes (PTC) must be unique. | [TC/79487_TC-RESHOP-VAL-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79487_TC-RESHOP-VAL-13/_chain.md) |
| 79488_TC-REPRICE-VAL-01 | Validation | PASS | OYGTWY | TC-REPRICE-VAL-01 - A missing "supplier" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier | [TC/79488_TC-REPRICE-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79488_TC-REPRICE-VAL-01/_chain.md) |
| 79489_TC-REPRICE-VAL-02 | Validation | PASS | SGKLRC | TC-REPRICE-VAL-02 - A missing "credentialsSelector" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector | [TC/79489_TC-REPRICE-VAL-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79489_TC-REPRICE-VAL-02/_chain.md) |
| 79490_TC-REPRICE-VAL-03 | Validation | PASS | OOIJSV | TC-REPRICE-VAL-03 - A missing "responseId" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. | [TC/79490_TC-REPRICE-VAL-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79490_TC-REPRICE-VAL-03/_chain.md) |
| 79491_TC-REPRICE-VAL-04 | Validation | PASS | OYHVCF | TC-REPRICE-VAL-04 - A missing "selectedOfferId" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / SelectedOfferId: The SelectedOfferId field is required. | [TC/79491_TC-REPRICE-VAL-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79491_TC-REPRICE-VAL-04/_chain.md) |
| 79492_TC-REPRICE-VAL-05 | Validation | PASS | OYHFDX | TC-REPRICE-VAL-05 - Empty-string responseId and selectedOfferId are rejected: responseId 400, selectedOfferId 400 | [TC/79492_TC-REPRICE-VAL-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79492_TC-REPRICE-VAL-05/_chain.md) |
| 79493_TC-EXCHANGE-VAL-01 | Validation | PASS | SAGLBE | TC-EXCHANGE-VAL-01 - A missing "supplier" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / Supplier: Select a valid Supplier | [TC/79493_TC-EXCHANGE-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79493_TC-EXCHANGE-VAL-01/_chain.md) |
| 79494_TC-EXCHANGE-VAL-02 | Validation | PASS | OZBIWM | TC-EXCHANGE-VAL-02 - A missing "credentialsSelector" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector | [TC/79494_TC-EXCHANGE-VAL-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79494_TC-EXCHANGE-VAL-02/_chain.md) |
| 79495_TC-EXCHANGE-VAL-03 | Validation | PASS | OYOLWD | TC-EXCHANGE-VAL-03 - A missing "responseId" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. | [TC/79495_TC-EXCHANGE-VAL-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79495_TC-EXCHANGE-VAL-03/_chain.md) |
| 79496_TC-EXCHANGE-VAL-04 | Validation | PASS | OYNATR | TC-EXCHANGE-VAL-04 - A missing "selectedOfferId" field is rejected: HTTP 400 1001 / Validation errors occurred. Please check your request. / SelectedOfferId: The SelectedOfferId field is required. | [TC/79496_TC-EXCHANGE-VAL-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79496_TC-EXCHANGE-VAL-04/_chain.md) |
| 79497_TC-EXCHANGE-VAL-05 | Validation | PASS | OYYMUP | TC-EXCHANGE-VAL-05 - Empty-string responseId and selectedOfferId are rejected: responseId 400, selectedOfferId 400 | [TC/79497_TC-EXCHANGE-VAL-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79497_TC-EXCHANGE-VAL-05/_chain.md) |
| 79498_TC-EXCHANGE-VAL-06 | Validation | PASS | OYNJKK | TC-EXCHANGE-VAL-06 - A credentialsSelector different from the one used in Reprice is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was issued for another supplier or credentials selector. Send the Supplier and CredentialsSelector used for reshop. | [TC/79498_TC-EXCHANGE-VAL-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79498_TC-EXCHANGE-VAL-06/_chain.md) |
| 79499_TC-EXCHANGE-VAL-07 | Validation | FAIL | OPFXSB (active) | TC-EXCHANGE-VAL-07 - The Exchange selectedOffer equals the Reprice selectedOffer: HTTP 200 | [TC/79499_TC-EXCHANGE-VAL-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79499_TC-EXCHANGE-VAL-07/_chain.md) |
| 79500_TC-EXCHANGE-VAL-08 | Validation | PASS | OYXXUS (active) | TC-EXCHANGE-VAL-08 - New ticket numbers are unique and differ from the original ticket numbers (1 ADT + 1 CHD): HTTP 200 | [TC/79500_TC-EXCHANGE-VAL-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79500_TC-EXCHANGE-VAL-08/_chain.md) |
| 79501_TC-RETRIEVE-VAL-01 | Validation | PASS | SFARWV (active) | TC-RETRIEVE-VAL-01 - The pnr returned by Exchange equals the pnr in Retrieve and in the original booking: HTTP 200 | [TC/79501_TC-RETRIEVE-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79501_TC-RETRIEVE-VAL-01/_chain.md) |
| 79502_TC-REISSUE-BIZ-01 | Business Rule | PASS | SBHOGU (active) | TC-REISSUE-BIZ-01 - A reissue without a split keeps the original PNR: HTTP 200 | [TC/79502_TC-REISSUE-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79502_TC-REISSUE-BIZ-01/_chain.md) |
| 79503_TC-RESHOP-BIZ-01 | Business Rule | PASS | OPEUPA | TC-RESHOP-BIZ-01 - Every Reshop offer has isRepriceRequired = true: HTTP 200 | [TC/79503_TC-RESHOP-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79503_TC-RESHOP-BIZ-01/_chain.md) |
| 79504_TC-REPRICE-BIZ-01 | Business Rule | PASS | OPCNJY | TC-REPRICE-BIZ-01 - Reprice total equals the Reshop offer total: HTTP 200 | [TC/79504_TC-REPRICE-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79504_TC-REPRICE-BIZ-01/_chain.md) |
| 79505_TC-REPRICE-BIZ-02 | Business Rule | PASS | SLSLBK | TC-REPRICE-BIZ-02 - Reprice priceDetails components add up to the total (1 ADT + 1 CHD): HTTP 200 | [TC/79505_TC-REPRICE-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79505_TC-REPRICE-BIZ-02/_chain.md) |
| 79506_TC-REISSUE-BIZ-03 | Business Rule | FAIL | SEECOF | TC-REISSUE-BIZ-03 - The supplier change fee or penalty is returned in the reissue pricing: HTTP 200 | [TC/79506_TC-REISSUE-BIZ-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79506_TC-REISSUE-BIZ-03/_chain.md) |
| 79507_TC-RESHOP-BIZ-02 | Business Rule | FAIL | OYXHAH | TC-RESHOP-BIZ-02 - Exchange penalty text uses the rulesAndPenalties format: HTTP 200 | [TC/79507_TC-RESHOP-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79507_TC-RESHOP-BIZ-02/_chain.md) |
| 79508_TC-REISSUE-BIZ-05 | Business Rule | PASS | OXDMWR (active) | TC-REISSUE-BIZ-05 - The currency is the same in Reshop, Reprice and Exchange: HTTP 200 | [TC/79508_TC-REISSUE-BIZ-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79508_TC-REISSUE-BIZ-05/_chain.md) |
| 79509_TC-REISSUE-BIZ-06 | Business Rule | PASS | SKKQLX (active) | TC-REISSUE-BIZ-06 - An Economy to Business upgrade is reflected in Retrieve: HTTP 200 | [TC/79509_TC-REISSUE-BIZ-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79509_TC-REISSUE-BIZ-06/_chain.md) |
| 79510_TC-RESHOP-BIZ-03 | Business Rule | FAIL | OYIYTH | TC-RESHOP-BIZ-03 - A Business booking can be reshopped to Economy (downgrade): HTTP 200 | [TC/79510_TC-RESHOP-BIZ-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79510_TC-RESHOP-BIZ-03/_chain.md) |
| 79511_TC-REISSUE-BIZ-07 | Business Rule | PASS | OYSUDN (active) | TC-REISSUE-BIZ-07 - A lower new fare is handled (residual value): HTTP 200 | [TC/79511_TC-REISSUE-BIZ-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79511_TC-REISSUE-BIZ-07/_chain.md) |
| 79512_TC-RESHOP-BIZ-04 | Business Rule | PASS | OYHBMP | TC-RESHOP-BIZ-04 - Reshop works without a prior Eligibility call: HTTP 200 | [TC/79512_TC-RESHOP-BIZ-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79512_TC-RESHOP-BIZ-04/_chain.md) |
| 79513_TC-RETRIEVE-BIZ-01 | Business Rule | PASS | SAENAX (active) | TC-RETRIEVE-BIZ-01 - ticketStatus of the new tickets after Exchange: HTTP 200 | [TC/79513_TC-RETRIEVE-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79513_TC-RETRIEVE-BIZ-01/_chain.md) |
| 79514_TC-RETRIEVE-BIZ-02 | Business Rule | PASS | SAJBES (active) | TC-RETRIEVE-BIZ-02 - bookingStatus and the state of the original tickets after Exchange: HTTP 200 | [TC/79514_TC-RETRIEVE-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79514_TC-RETRIEVE-BIZ-02/_chain.md) |
| 79515_TC-REISSUE-BIZ-10 | Business Rule | PASS | OXCCRT | TC-REISSUE-BIZ-10 - A reissue on a booking with ancillaries and a seat keeps or drops them consistently: HTTP 200 / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking holds ancillaries (paid bags, seats, ...). TPConnects does not exchange orders with ancillaries. | [TC/79515_TC-REISSUE-BIZ-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79515_TC-REISSUE-BIZ-10/_chain.md) |
| 79516_TC-ELIG-SEC-01 | Security | PASS | OYGYWY | TC-ELIG-SEC-01 - Eligibility without the x-api-key header returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79516_TC-ELIG-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79516_TC-ELIG-SEC-01/_chain.md) |
| 79517_TC-ELIG-SEC-02 | Security | PASS | OYFVFM | TC-ELIG-SEC-02 - Eligibility with an invalid x-api-key returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79517_TC-ELIG-SEC-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79517_TC-ELIG-SEC-02/_chain.md) |
| 79518_TC-ELIG-SEC-03 | Security | PASS | SGIIXQ | TC-ELIG-SEC-03 - Eligibility with a missing or invalid Client-Id returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError / Authentication err | [TC/79518_TC-ELIG-SEC-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79518_TC-ELIG-SEC-03/_chain.md) |
| 79519_TC-RESHOP-SEC-01 | Security | PASS | SGBFPR | TC-RESHOP-SEC-01 - Reshop without the x-api-key header returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79519_TC-RESHOP-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79519_TC-RESHOP-SEC-01/_chain.md) |
| 79520_TC-RESHOP-SEC-02 | Security | PASS | OXENVD | TC-RESHOP-SEC-02 - Reshop with an invalid x-api-key returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79520_TC-RESHOP-SEC-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79520_TC-RESHOP-SEC-02/_chain.md) |
| 79521_TC-RESHOP-SEC-03 | Security | PASS | SFBXKD | TC-RESHOP-SEC-03 - Reshop with a missing or invalid Client-Id returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError / Authentication err | [TC/79521_TC-RESHOP-SEC-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79521_TC-RESHOP-SEC-03/_chain.md) |
| 79522_TC-REPRICE-SEC-01 | Security | PASS | OYHWHK | TC-REPRICE-SEC-01 - Reprice without the x-api-key header returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79522_TC-REPRICE-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79522_TC-REPRICE-SEC-01/_chain.md) |
| 79523_TC-REPRICE-SEC-02 | Security | PASS | OYNKPC | TC-REPRICE-SEC-02 - Reprice with an invalid x-api-key returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79523_TC-REPRICE-SEC-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79523_TC-REPRICE-SEC-02/_chain.md) |
| 79524_TC-REPRICE-SEC-03 | Security | PASS | OZZUUI | TC-REPRICE-SEC-03 - Reprice with a missing or invalid Client-Id returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError / Authentication err | [TC/79524_TC-REPRICE-SEC-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79524_TC-REPRICE-SEC-03/_chain.md) |
| 79525_TC-EXCHANGE-SEC-01 | Security | PASS | SAUDMN | TC-EXCHANGE-SEC-01 - Exchange without the x-api-key header returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79525_TC-EXCHANGE-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79525_TC-EXCHANGE-SEC-01/_chain.md) |
| 79526_TC-EXCHANGE-SEC-02 | Security | PASS | OPDPEH | TC-EXCHANGE-SEC-02 - Exchange with an invalid x-api-key returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | [TC/79526_TC-EXCHANGE-SEC-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79526_TC-EXCHANGE-SEC-02/_chain.md) |
| 79527_TC-EXCHANGE-SEC-03 | Security | PASS | SJKNNF | TC-EXCHANGE-SEC-03 - Exchange with a missing or invalid Client-Id returns 401: HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header / HTTP 401 AuthenticationError / Authentication err | [TC/79527_TC-EXCHANGE-SEC-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79527_TC-EXCHANGE-SEC-03/_chain.md) |
| 79528_TC-ELIG-SEC-04 | Security | PASS | OYXJIP | TC-ELIG-SEC-04 - A pnr booked under another credentialsSelector returns no data: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. | [TC/79528_TC-ELIG-SEC-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79528_TC-ELIG-SEC-04/_chain.md) |
| 79529_TC-RESHOP-SEC-04 | Security | PASS | SMZTNJ, SLEOKS | TC-RESHOP-SEC-04 - A foreign gdsPNR and bookingToken with the tester's pnr do not expose another booking: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID | [TC/79529_TC-RESHOP-SEC-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79529_TC-RESHOP-SEC-04/_chain.md) |
| 79530_TC-EXCHANGE-SEC-04 | Security | PASS | OZSJVI | TC-EXCHANGE-SEC-04 - Repriced ids minted under one selector cannot be exchanged under another: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was issued for another supplier or credentials selector. Send the Supplier and CredentialsSelector used for reshop. | [TC/79530_TC-EXCHANGE-SEC-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79530_TC-EXCHANGE-SEC-04/_chain.md) |
| 79531_TC-RESHOP-SEC-05 | Security | PASS | SMFBQV | TC-RESHOP-SEC-05 - Injection payloads in origin, destination and pnr are rejected safely: origin 400, destination 400, pnr 400 | [TC/79531_TC-RESHOP-SEC-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79531_TC-RESHOP-SEC-05/_chain.md) |
| 79532_TC-REISSUE-SEC-01 | Security | FAIL | OZRFTQ | TC-REISSUE-SEC-01 - Error responses do not expose supplier credentials or raw supplier payloads: 409/409/400 | [TC/79532_TC-REISSUE-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79532_TC-REISSUE-SEC-01/_chain.md) |
| 79533_TC-RETRIEVE-SEC-01 | Security | PASS | OYRNLW (active) | TC-RETRIEVE-SEC-01 - Retrieve of a reissued PNR without x-api-key returns 401: HTTP 200 | [TC/79533_TC-RETRIEVE-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79533_TC-RETRIEVE-SEC-01/_chain.md) |
| 79534_TC-ELIG-INT-01 | Integration | PASS | OYIQXN | TC-ELIG-INT-01 - pnr, gdsPNR and bookingToken from Book are accepted by Eligibility unchanged: HTTP 200 | [TC/79534_TC-ELIG-INT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79534_TC-ELIG-INT-01/_chain.md) |
| 79535_TC-REPRICE-INT-01 | Integration | PASS | OYOZCT | TC-REPRICE-INT-01 - Reshop responseId and offerId are accepted by Reprice: HTTP 200 | [TC/79535_TC-REPRICE-INT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79535_TC-REPRICE-INT-01/_chain.md) |
| 79536_TC-EXCHANGE-INT-01 | Integration | PASS | OYDOJY (active) | TC-EXCHANGE-INT-01 - The new ids from Reprice are accepted by Exchange: HTTP 200 | [TC/79536_TC-EXCHANGE-INT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79536_TC-EXCHANGE-INT-01/_chain.md) |
| 79537_TC-RETRIEVE-INT-01 | Integration | PASS | OPWQFM (active) | TC-RETRIEVE-INT-01 - Retrieve with the Exchange pnr returns the reissued booking: HTTP 200 | [TC/79537_TC-RETRIEVE-INT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79537_TC-RETRIEVE-INT-01/_chain.md) |
| 79538_TC-EXCHANGE-INT-02 | Integration | FAIL | OYFKLB (active) | TC-EXCHANGE-INT-02 - A reissued ticket can be voided: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available | [TC/79538_TC-EXCHANGE-INT-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79538_TC-EXCHANGE-INT-02/_chain.md) |
| 79539_FLOW-V2-RI-01 | Positive | PASS | OXUXJW (active) | FLOW-V2-RI-01 - A date change completes from Book to Retrieve for 1 adult: HTTP 200 | [TC/79539_FLOW-V2-RI-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79539_FLOW-V2-RI-01/_chain.md) |
| 79540_FLOW-V2-RI-02 | Positive | PASS | OWCZTK (active) | FLOW-V2-RI-02 - A date change completes on a booking ticketed through Hold and BookAfterHold: HTTP 200 | [TC/79540_FLOW-V2-RI-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79540_FLOW-V2-RI-02/_chain.md) |
| 79541_FLOW-V2-RI-04 | Positive | PASS | OYHODX (active) | FLOW-V2-RI-04 - A destination change (BAH-DXB -> BAH-AUH) completes end to end: HTTP 200 | [TC/79541_FLOW-V2-RI-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79541_FLOW-V2-RI-04/_chain.md) |
| 79542_FLOW-V2-RI-05 | Positive | PASS | OYHAZL (active) | FLOW-V2-RI-05 - An Economy to Business change completes end to end: HTTP 200 | [TC/79542_FLOW-V2-RI-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79542_FLOW-V2-RI-05/_chain.md) |
| 79543_FLOW-V2-RI-07 | Positive | FAIL | OZVSGU (active) | FLOW-V2-RI-07 - A reissue followed by Void completes and leaves no active ticket: HTTP 200 | [TC/79543_FLOW-V2-RI-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79543_FLOW-V2-RI-07/_chain.md) |
| 79544_FLOW-V2-RI-08 | Positive | PASS | OPFEIN (active) | FLOW-V2-RI-08 - A combined date and destination change completes end to end: HTTP 200 | [TC/79544_FLOW-V2-RI-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79544_FLOW-V2-RI-08/_chain.md) |
| 79547_FLOW-V2-RI-01-NEGHOP7 | Negative | PASS | SIIONJ | FLOW-V2-RI-01-NEGHOP7 - The chain stops cleanly when Reshop gets an invalid id: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. | [TC/79547_FLOW-V2-RI-01-NEGHOP7/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79547_FLOW-V2-RI-01-NEGHOP7/_chain.md) |
| 79548_FLOW-V2-RI-01-NEGHOP8 | Negative | PASS | OZWQAA | FLOW-V2-RI-01-NEGHOP8 - The chain stops cleanly when Reprice gets an invalid id: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. | [TC/79548_FLOW-V2-RI-01-NEGHOP8/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79548_FLOW-V2-RI-01-NEGHOP8/_chain.md) |
| 79549_FLOW-V2-RI-01-NEGHOP9 | Negative | PASS | OZCOWN | FLOW-V2-RI-01-NEGHOP9 - The chain stops cleanly when Exchange gets an invalid id: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. | [TC/79549_FLOW-V2-RI-01-NEGHOP9/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79549_FLOW-V2-RI-01-NEGHOP9/_chain.md) |
| 79550_TC-REISSUE-REG-01 | Regression | PASS | SLDABL | TC-REISSUE-REG-01 - The V2 booking chain (Search, FareConfirm, AddPassengerDetails, Book, Retrieve) still works for Gulf Air: SLDABL | [TC/79550_TC-REISSUE-REG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79550_TC-REISSUE-REG-01/_chain.md) |
| 79551_TC-REISSUE-REG-02 | Regression | PASS | OYUPYK | TC-REISSUE-REG-02 - Hold and BookAfterHold for Gulf Air still work: OYUPYK | [TC/79551_TC-REISSUE-REG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79551_TC-REISSUE-REG-02/_chain.md) |
| 79552_TC-REISSUE-REG-03 | Regression | PASS | SKWUEV | TC-REISSUE-REG-03 - Void of a never-reissued ticket is unchanged: HTTP 200 | [TC/79552_TC-REISSUE-REG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79552_TC-REISSUE-REG-03/_chain.md) |
| 79553_TC-REISSUE-REG-04 | Regression | PASS | OYQAHO | TC-REISSUE-REG-04 - Retrieve of a never-reissued booking returns the documented fields: HTTP 200 | [TC/79553_TC-REISSUE-REG-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79553_TC-REISSUE-REG-04/_chain.md) |
| 79554_TC-REISSUE-REG-05 | Regression | PASS | - | TC-REISSUE-REG-05 - The Reissue endpoints do not exist in V1: Eligibility 404, Reshop 404, Reprice 404, Exchange 404 | [TC/79554_TC-REISSUE-REG-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79554_TC-REISSUE-REG-05/_chain.md) |
| 79555_TC-ELIG-REG-01 | Regression | PASS | OZSGVE | TC-ELIG-REG-01 - Eligibility response keeps the documented fields: HTTP 200 | [TC/79555_TC-ELIG-REG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79555_TC-ELIG-REG-01/_chain.md) |
| 79556_TC-RESHOP-REG-01 | Regression | PASS | OYJIOG | TC-RESHOP-REG-01 - Reshop response keeps the documented fields: HTTP 200 | [TC/79556_TC-RESHOP-REG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79556_TC-RESHOP-REG-01/_chain.md) |
| 79557_TC-REPRICE-REG-01 | Regression | PASS | OYFYDI | TC-REPRICE-REG-01 - Reprice response keeps the documented fields: HTTP 200 | [TC/79557_TC-REPRICE-REG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79557_TC-REPRICE-REG-01/_chain.md) |
| 79558_TC-EXCHANGE-REG-01 | Regression | PASS | SATGVQ (active) | TC-EXCHANGE-REG-01 - Exchange response keeps the documented fields: HTTP 200 | [TC/79558_TC-EXCHANGE-REG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79558_TC-EXCHANGE-REG-01/_chain.md) |
| 79559_TC-RESHOP-BIZ-05 | Business Rule | PASS | OYDISA | TC-RESHOP-BIZ-05 - modifyPrice totals reconcile: baseDifference + taxDifference + penalty = totalPayable: HTTP 200 | [TC/79559_TC-RESHOP-BIZ-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79559_TC-RESHOP-BIZ-05/_chain.md) |
| 79560_TC-RESHOP-BIZ-06 | Business Rule | FAIL | OVNWZN | TC-RESHOP-BIZ-06 - modifyPrice.taxesAndFees lists the original ticket taxes credited as negative amounts: HTTP 200 | [TC/79560_TC-RESHOP-BIZ-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79560_TC-RESHOP-BIZ-06/_chain.md) |
| 79561_TC-RESHOP-BIZ-07 | Business Rule | PASS | OYVECN | TC-RESHOP-BIZ-07 - modifyPrice per-passenger amounts x passengerQuantity add up to the offer totals (2 ADT + 1 CHD): HTTP 200 | [TC/79561_TC-RESHOP-BIZ-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79561_TC-RESHOP-BIZ-07/_chain.md) |
| 79562_TC-RESHOP-BIZ-08 | Business Rule | FAIL | SDHJWP | TC-RESHOP-BIZ-08 - baseDifference and taxDifference equal the new offer price minus the original booking price: HTTP 200 | [TC/79562_TC-RESHOP-BIZ-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79562_TC-RESHOP-BIZ-08/_chain.md) |
| 79563_TC-RESHOP-BIZ-09 | Business Rule | FAIL | OYERCX | TC-RESHOP-BIZ-09 - Reshop offer priceDetails equal the V2 Search price for the same flight and fare family: HTTP 200 | [TC/79563_TC-RESHOP-BIZ-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79563_TC-RESHOP-BIZ-09/_chain.md) |
| 79564_TC-RESHOP-BIZ-10 | Business Rule | BLOCKED | SLOHJT | TC-RESHOP-BIZ-10 - A date change to an equal fare charges only the change penalty: no equal-fare (920) ECONOMY SMART offer on D+37/D+31/D+44 | [TC/79564_TC-RESHOP-BIZ-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79564_TC-RESHOP-BIZ-10/_chain.md) |
| 79565_TC-RESHOP-BIZ-11 | Business Rule | PASS | OYIJDU | TC-RESHOP-BIZ-11 - No offer has a negative totalPayable or negative penalty (highest Economy family booked): D+37 10 offers, D+60 10 offers | [TC/79565_TC-RESHOP-BIZ-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79565_TC-RESHOP-BIZ-11/_chain.md) |
| 79566_TC-RESHOP-BIZ-12 | Business Rule | FAIL | OZBCXR | TC-RESHOP-BIZ-12 - Change penalty per passenger type for an ADT, CHD and INF booking: HTTP 200 | [TC/79566_TC-RESHOP-BIZ-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79566_TC-RESHOP-BIZ-12/_chain.md) |
| 79567_TC-RESHOP-BIZ-13 | Business Rule | PASS | OPFHVN | TC-RESHOP-BIZ-13 - An Economy to Business upgrade offer charges the fare and tax difference: HTTP 200 | [TC/79567_TC-RESHOP-BIZ-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79567_TC-RESHOP-BIZ-13/_chain.md) |
| 79568_TC-RESHOP-BIZ-14 | Business Rule | FAIL | OYZNQV | TC-RESHOP-BIZ-14 - Change penalty matches the exchange penalty in the booked fare rules: HTTP 200 | [TC/79568_TC-RESHOP-BIZ-14/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79568_TC-RESHOP-BIZ-14/_chain.md) |
| 79569_TC-RESHOP-BIZ-15 | Business Rule | FAIL | OPENLY, OPGAMS, OXCUFZ, OYIVUO, SBKZAQ | TC-RESHOP-BIZ-15 - Change penalty for each fare family the supplier sells: LIGHT fee 331, SMART fee 257, FLEX fee 0, FG_SMART fee 588, FG_FLEX fee 0 | [TC/79569_TC-RESHOP-BIZ-15/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79569_TC-RESHOP-BIZ-15/_chain.md) |
| 79570_TC-RESHOP-BND-11 | Boundary | PASS | OYXNNT | TC-RESHOP-BND-11 - Every reissue amount has at most 2 decimals and the totals have no rounding gap (2 ADT + 1 CHD): HTTP 200 | [TC/79570_TC-RESHOP-BND-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79570_TC-RESHOP-BND-11/_chain.md) |
| 79571_TC-RESHOP-BND-12 | Boundary | PASS | OZURZG | TC-RESHOP-BND-12 - Reissue amount for a 9-passenger booking (5 ADT + 2 CHD + 2 INF) adds up across all passengers: HTTP 200 | [TC/79571_TC-RESHOP-BND-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79571_TC-RESHOP-BND-12/_chain.md) |
| 79572_TC-RESHOP-VAL-14 | Validation | PASS | SLZPLI | TC-RESHOP-VAL-14 - Every modifyPrice amount is an object with a numeric amount and a currency code: HTTP 200 | [TC/79572_TC-RESHOP-VAL-14/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79572_TC-RESHOP-VAL-14/_chain.md) |
| 79573_TC-REPRICE-BIZ-03 | Business Rule | PASS | OPFMCV | TC-REPRICE-BIZ-03 - Reprice modifyPrice equals the modifyPrice of the chosen Reshop offer: HTTP 200 | [TC/79573_TC-REPRICE-BIZ-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79573_TC-REPRICE-BIZ-03/_chain.md) |
| 79574_TC-EXCHANGE-BIZ-02 | Business Rule | PASS | OWGRPF (active) | TC-EXCHANGE-BIZ-02 - The amount charged by Exchange equals the Reprice totalPayable: HTTP 200 | [TC/79574_TC-EXCHANGE-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79574_TC-EXCHANGE-BIZ-02/_chain.md) |
| 79575_TC-EXCHANGE-BIZ-03 | Business Rule | PASS | OYTBCI (active) | TC-EXCHANGE-BIZ-03 - Exchange priceDetails reconcile: totalBaseAmount + totalTaxAmount = totalAmount and taxesAndFees add up: HTTP 200 | [TC/79575_TC-EXCHANGE-BIZ-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79575_TC-EXCHANGE-BIZ-03/_chain.md) |
| 79576_TC-EXCHANGE-BIZ-04 | Business Rule | PASS | OYAKCQ (active) | TC-EXCHANGE-BIZ-04 - Exchange amount for a 2 ADT + 1 CHD booking equals the per-passenger amounts times the count: HTTP 200 | [TC/79576_TC-EXCHANGE-BIZ-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79576_TC-EXCHANGE-BIZ-04/_chain.md) |
| 79577_TC-RETRIEVE-BIZ-03 | Business Rule | FAIL | OZQFQD (active) | TC-RETRIEVE-BIZ-03 - Booking price after Exchange equals the new fare of the reissued offer: HTTP 200 | [TC/79577_TC-RETRIEVE-BIZ-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79577_TC-RETRIEVE-BIZ-03/_chain.md) |
| 79578_TC-RETRIEVE-BIZ-04 | Business Rule | PASS | SJNART (active) | TC-RETRIEVE-BIZ-04 - Retrieve price breakdown reconciles after a reissue (1 ADT + 1 CHD): HTTP 200 | [TC/79578_TC-RETRIEVE-BIZ-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79578_TC-RETRIEVE-BIZ-04/_chain.md) |
| 79579_TC-REISSUE-BIZ-11 | Business Rule | BLOCKED | SDNKMR | TC-REISSUE-BIZ-11 - How paid baggage and seat amounts are treated in the reissue price: by design: booking with paid seat/baggage cannot be reissued on Gulf Air (Eligibility {"isChangeable":false}, Reshop HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking holds ancillaries (paid | [TC/79579_TC-REISSUE-BIZ-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79579_TC-REISSUE-BIZ-11/_chain.md) |
| 79580_TC-RESHOP-REG-02 | Regression | PASS | OXMIVU | TC-RESHOP-REG-02 - modifyPrice field set is unchanged: HTTP 200 | [TC/79580_TC-RESHOP-REG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79580_TC-RESHOP-REG-02/_chain.md) |
| 79581_TC-RESHOP-BIZ-16 | Business Rule | PASS | OZUSII | TC-RESHOP-BIZ-16 - Round trip reshopped for the return leg only keeps the outbound leg unchanged: HTTP 200 | [TC/79581_TC-RESHOP-BIZ-16/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79581_TC-RESHOP-BIZ-16/_chain.md) |
| 79582_TC-RESHOP-NEG-18 | Negative | PASS | OYEMOH | TC-RESHOP-NEG-18 - Moving the outbound leg of a round trip to a date after the return date is rejected: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journey must depart on or after the previous one. | [TC/79582_TC-RESHOP-NEG-18/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79582_TC-RESHOP-NEG-18/_chain.md) |
| 79583_TC-RESHOP-POS-11 | Positive | PASS | SJBXSH (active), SIYRAE (active) | TC-RESHOP-POS-11 - A connecting booking can be reissued to a direct flight and a direct booking to a connection: connecting->direct HTTP 200; direct->connecting HTTP 200 | [TC/79583_TC-RESHOP-POS-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79583_TC-RESHOP-POS-11/_chain.md) |
| 79584_TC-RESHOP-POS-12 | Positive | PASS | OOJPSN (active) | TC-RESHOP-POS-12 - A change to another flight on the same route and the same day completes: HTTP 200 | [TC/79584_TC-RESHOP-POS-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79584_TC-RESHOP-POS-12/_chain.md) |
| 79585_TC-RESHOP-VAL-15 | Validation | PASS | SBARYA | TC-RESHOP-VAL-15 - A multi-airport city code as destination (LON) is handled: HTTP 200 | [TC/79585_TC-RESHOP-VAL-15/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79585_TC-RESHOP-VAL-15/_chain.md) |
| 79586_TC-RETRIEVE-BIZ-05 | Business Rule | PASS | SHRHVO (active) | TC-RETRIEVE-BIZ-05 - Passenger names, dates of birth, documents and contacts are unchanged after Exchange: HTTP 200 | [TC/79586_TC-RETRIEVE-BIZ-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79586_TC-RETRIEVE-BIZ-05/_chain.md) |
| 79587_TC-RETRIEVE-BIZ-06 | Business Rule | FAIL | OYNLEO (active) | TC-RETRIEVE-BIZ-06 - The infant stays linked to the same adult after Exchange: HTTP 200 | [TC/79587_TC-RETRIEVE-BIZ-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79587_TC-RETRIEVE-BIZ-06/_chain.md) |
| 79588_TC-RETRIEVE-INT-02 | Integration | PASS | OYHMZQ (active) | TC-RETRIEVE-INT-02 - Pre-reissue gdsPNR and bookingToken still work for Retrieve, Eligibility and Void after Exchange: HTTP 200 | [TC/79588_TC-RETRIEVE-INT-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79588_TC-RETRIEVE-INT-02/_chain.md) |
| 79589_TC-RETRIEVE-BIZ-07 | Business Rule | FAIL | OYUZAG (active) | TC-RETRIEVE-BIZ-07 - baggageDetails and the fare family after Exchange are those of the new offer: HTTP 200 | [TC/79589_TC-RETRIEVE-BIZ-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79589_TC-RETRIEVE-BIZ-07/_chain.md) |
| 79590_TC-RETRIEVE-BIZ-08 | Business Rule | PASS | OXLCFS (active) | TC-RETRIEVE-BIZ-08 - voidCapability after Exchange matches whether Void succeeds: HTTP 200 | [TC/79590_TC-RETRIEVE-BIZ-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79590_TC-RETRIEVE-BIZ-08/_chain.md) |
| 79591_TC-RESHOP-BND-13 | Boundary | PASS | SBKXUJ | TC-RESHOP-BND-13 - Reissue of a booking whose flight departs within 24 hours is handled: HTTP 200 | [TC/79591_TC-RESHOP-BND-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79591_TC-RESHOP-BND-13/_chain.md) |
| 79592_TC-REPRICE-BND-02 | Boundary | PASS | SLIBDL | TC-REPRICE-BND-02 - Reprice after a 30-minute wait following Reshop is handled: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer expired at 2026-12-14T11:38:02Z. Run the reissue reshop again and select an offer from the new response. | [TC/79592_TC-REPRICE-BND-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79592_TC-REPRICE-BND-02/_chain.md) |
| 79593_TC-REISSUE-BIZ-12 | Business Rule | PASS | SLWFCT | TC-REISSUE-BIZ-12 - Abandoning a whole-booking reissue after Reprice leaves the booking unchanged: HTTP 200 | [TC/79593_TC-REISSUE-BIZ-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79593_TC-REISSUE-BIZ-12/_chain.md) |
| 79594_TC-RESHOP-VAL-16 | Validation | FAIL | OYTLZC | TC-RESHOP-VAL-16 - A date with a time part or a time-zone offset searches the intended local day: time_2330 200, offset_plus4 200 | [TC/79594_TC-RESHOP-VAL-16/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79594_TC-RESHOP-VAL-16/_chain.md) |
| 79595_TC-REISSUE-BIZ-13 | Business Rule | FAIL | OYSNYC (active) | TC-REISSUE-BIZ-13 - A reissue back to the original flight charges only the change penalty: HTTP 200 | [TC/79595_TC-REISSUE-BIZ-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79595_TC-REISSUE-BIZ-13/_chain.md) |
| 79596_TC-EXCHANGE-NEG-06 | Negative | PASS | SIKHQJ (active) | TC-EXCHANGE-NEG-06 - A retry after a client-side timeout issues one set of tickets only: This operation was aborted then 409 | [TC/79596_TC-EXCHANGE-NEG-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79596_TC-EXCHANGE-NEG-06/_chain.md) |
| 79597_TC-EXCHANGE-NEG-07 | Negative | INCONCLUSIVE | OYMNYR | TC-EXCHANGE-NEG-07 - Two different repriced offers exchanged at the same time on one PNR give one reissue only: INCONCLUSIVE (graded FAIL by the runner): neither parallel Exchange succeeded (offer 1: 409 540 "fare has changed"; offer 2: 409 "Another exchange of this booking is in progress"). Offer 1 was repriced before offer 2, so | [TC/79597_TC-EXCHANGE-NEG-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79597_TC-EXCHANGE-NEG-07/_chain.md) |
| 79598_TC-EXCHANGE-NEG-08 | Negative | PASS | OYCNZA | TC-EXCHANGE-NEG-08 - Void and Exchange sent at the same time leave the booking in one consistent state: void 200 / exchange 409 | [TC/79598_TC-EXCHANGE-NEG-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79598_TC-EXCHANGE-NEG-08/_chain.md) |
| 79599_TC-REPRICE-BIZ-04 | Business Rule | PASS | SJFZTO (active) | TC-REPRICE-BIZ-04 - A price change between Reshop and Reprice is shown and Exchange charges the Reprice price: HTTP 200 | [TC/79599_TC-REPRICE-BIZ-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79599_TC-REPRICE-BIZ-04/_chain.md) |
| 79600_TC-REISSUE-INT-01 | Integration | BLOCKED | - | TC-REISSUE-INT-01 - A booking made through the V1 booking chain can be reissued with the V2 Reissue endpoints: V1 booking chain not usable for Gulf Air on this host: V1 Search HTTP 404  (V1 collection not available locally; row is BLOCKED env/data per its own note) | [TC/79600_TC-REISSUE-INT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79600_TC-REISSUE-INT-01/_chain.md) |
| 79601_TC-REISSUE-REG-06 | Regression | BLOCKED | OOGLAI | TC-REISSUE-REG-06 - V1 Retrieve of a booking reissued in V2 shows the new itinerary and tickets: V1 Retrieve not usable on this host for a V2 Gulf Air booking (HTTP 404 ); no reissue made | [TC/79601_TC-REISSUE-REG-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79601_TC-REISSUE-REG-06/_chain.md) |
| 79602_TC-RESHOP-VAL-17 | Validation | FAIL | OYZMYK | TC-RESHOP-VAL-17 - A numeric supplier value is rejected and never routes to another supplier: HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: SabreNdc does not exists | [TC/79602_TC-RESHOP-VAL-17/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79602_TC-RESHOP-VAL-17/_chain.md) |
| 79603_TC-RESHOP-VAL-18 | Validation | FAIL | OONKBX | TC-RESHOP-VAL-18 - Passenger count as a string, a decimal or an overflowing integer is rejected with 400: string 200, decimal 400, overflow 400 | [TC/79603_TC-RESHOP-VAL-18/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79603_TC-RESHOP-VAL-18/_chain.md) |
| 79604_TC-ELIG-VAL-10 | Validation | PASS | OOHJIV | TC-ELIG-VAL-10 - Field-name case and null versus missing fields give consistent results: 400/400/200 | [TC/79604_TC-ELIG-VAL-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79604_TC-ELIG-VAL-10/_chain.md) |
| 79605_FLOW-V2-RI-01-NEGHOP6 | Negative | PASS | OXYJLD | FLOW-V2-RI-01-NEGHOP6 - The chain stops cleanly when Eligibility gets an invalid id: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. | [TC/79605_FLOW-V2-RI-01-NEGHOP6/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79605_FLOW-V2-RI-01-NEGHOP6/_chain.md) |
| 79606_TC-REISSUE-REG-07 | Regression | PASS | SBMJFU (active) | TC-REISSUE-REG-07 - The response time of each Reissue step is recorded as a build baseline: Eligibility 4718 ms (200); Reshop 10335 ms (200); Reprice 9238 ms (200); Exchange 33186 ms (200) | [TC/79606_TC-REISSUE-REG-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79606_TC-REISSUE-REG-07/_chain.md) |
| 79607_TC-REISSUE-VAL-01 | Validation | PASS | OPGDAY | TC-REISSUE-VAL-01 - Every Reissue response, success or error, carries a unique correlation id (and errors a TransactionId): 5/5 | [TC/79607_TC-REISSUE-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79607_TC-REISSUE-VAL-01/_chain.md) |
| 79608_TC-RESHOP-BIZ-17 | Business Rule | PASS | OZQFAF | TC-RESHOP-BIZ-17 - Reshop returns the same flights as V2 Search for the same route, date and passengers: HTTP 200 | [TC/79608_TC-RESHOP-BIZ-17/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79608_TC-RESHOP-BIZ-17/_chain.md) |
| 79609_TC-RESHOP-SEC-06 | Security | PASS | OYIETP | TC-RESHOP-SEC-06 - Script, HTML-attribute and URL-scheme payloads in paxIds are not echoed in the error: script 200, attr 200, url 200 | [TC/79609_TC-RESHOP-SEC-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79609_TC-RESHOP-SEC-06/_chain.md) |
| 79610_TC-ELIG-SEC-05 | Security | PASS | SFLBMW | TC-ELIG-SEC-05 - Script payloads in pnr, gdsPNR and bookingToken are not echoed in the error: pnr 400, gdsPNR 200, bookingToken 400 | [TC/79610_TC-ELIG-SEC-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79610_TC-ELIG-SEC-05/_chain.md) |
| 79611_TC-RESHOP-SEC-07 | Security | PASS | SDZKIH | TC-RESHOP-SEC-07 - Script payloads in pnr, gdsPNR, bookingToken, supplier and credentialsSelector are not echoed in the error: pnr 400, gdsPNR 200, bookingToken 400, supplier 400, credentialsSelector 400 | [TC/79611_TC-RESHOP-SEC-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79611_TC-RESHOP-SEC-07/_chain.md) |
| 79612_TC-REPRICE-SEC-04 | Security | FAIL | SLBHUA | TC-REPRICE-SEC-04 - Script payloads in responseId and selectedOfferId are not echoed in the error: responseId 200, selectedOfferId 409 | [TC/79612_TC-REPRICE-SEC-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79612_TC-REPRICE-SEC-04/_chain.md) |
| 79613_TC-EXCHANGE-SEC-05 | Security | FAIL | SEQGYN (active) | TC-EXCHANGE-SEC-05 - Script payloads in responseId and selectedOfferId are not echoed in the error: responseId 200, selectedOfferId 409 | [TC/79613_TC-EXCHANGE-SEC-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79613_TC-EXCHANGE-SEC-05/_chain.md) |
| 79614_TC-RESHOP-SEC-08 | Security | PASS | OXUUGO | TC-RESHOP-SEC-08 - CR/LF header-injection payloads in string fields do not create response headers: pnr 400, credentialsSelector 400 | [TC/79614_TC-RESHOP-SEC-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79614_TC-RESHOP-SEC-08/_chain.md) |
| 79615_TC-ELIG-SEC-06 | Security | PASS | SBUOKK | TC-ELIG-SEC-06 - Control, bidirectional and oversized characters in identifiers are rejected without a server error: control 400, bidi 400, oversized 400 | [TC/79615_TC-ELIG-SEC-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79615_TC-ELIG-SEC-06/_chain.md) |
| 79616_TC-RESHOP-SEC-09 | Security | FAIL | OPZXJU | TC-RESHOP-SEC-09 - An oversized request body and oversized arrays are rejected without a server error or a hang: 200/409 | [TC/79616_TC-RESHOP-SEC-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79616_TC-RESHOP-SEC-09/_chain.md) |
| 79617_TC-RESHOP-SEC-10 | Security | PASS | OZXVEV | TC-RESHOP-SEC-10 - Deeply nested JSON is rejected without a server error: 400/400 | [TC/79617_TC-RESHOP-SEC-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79617_TC-RESHOP-SEC-10/_chain.md) |
| 79618_TC-ELIG-SEC-07 | Security | PASS | OYZBKW | TC-ELIG-SEC-07 - XML body, external-entity payload and other content types are rejected and nothing is expanded: xml_xxe 400, text_plain 400, form 400 | [TC/79618_TC-ELIG-SEC-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79618_TC-ELIG-SEC-07/_chain.md) |
| 79619_TC-EXCHANGE-SEC-06 | Security | PASS | OYFBEW | TC-EXCHANGE-SEC-06 - Other HTTP methods on the four Reissue routes return 405 and cause no side effect: all 404/405 | [TC/79619_TC-EXCHANGE-SEC-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79619_TC-EXCHANGE-SEC-06/_chain.md) |
| 79620_TC-RESHOP-SEC-11 | Security | PASS | OZEKIC, OYYSSA | TC-RESHOP-SEC-11 - Duplicate JSON keys (parameter pollution) never reach another booking: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID | [TC/79620_TC-RESHOP-SEC-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79620_TC-RESHOP-SEC-11/_chain.md) |
| 79621_TC-ELIG-SEC-10 | Security | PASS | SJQEUU | TC-ELIG-SEC-10 - API key accepted only in the x-api-key header and never echoed: 401/401/200 | [TC/79621_TC-ELIG-SEC-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79621_TC-ELIG-SEC-10/_chain.md) |
| 79622_TC-ELIG-SEC-11 | Security | PASS | OYUMCF | TC-ELIG-SEC-11 - The 401 for a wrong key gives no hint of how close the key is: 401/401/401 | [TC/79622_TC-ELIG-SEC-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79622_TC-ELIG-SEC-11/_chain.md) |
| 79623_TC-ELIG-SEC-12 | Security | FAIL | OXCFHA | TC-ELIG-SEC-12 - Repeated wrong gdsPNR or bookingToken are rejected consistently and do not lock the owner out: 200,400,200,400,200 then 200 | [TC/79623_TC-ELIG-SEC-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79623_TC-ELIG-SEC-12/_chain.md) |
| 79624_TC-RESHOP-SEC-14 | Security | PASS | SMVIWF | TC-RESHOP-SEC-14 - Hostile Client-Id values are rejected and not echoed: script 401, long 401, sqli 401 | [TC/79624_TC-RESHOP-SEC-14/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79624_TC-RESHOP-SEC-14/_chain.md) |
| 79625_TC-REISSUE-SEC-05 | Security | PASS | - | TC-REISSUE-SEC-05 - A cross-origin request gets no permissive CORS answer: 405 ACAO=-, 405 ACAO=- | [TC/79625_TC-REISSUE-SEC-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79625_TC-REISSUE-SEC-05/_chain.md) |
| 79626_TC-REISSUE-SEC-06 | Security | PASS | - | TC-REISSUE-SEC-06 - A plain-HTTP request is redirected or refused and returns no business data: 301 | [TC/79626_TC-REISSUE-SEC-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79626_TC-REISSUE-SEC-06/_chain.md) |
| 79627_TC-REPRICE-SEC-05 | Security | PASS | OYCRAN | TC-REPRICE-SEC-05 - Extra client-supplied fields on Reprice are ignored and cannot change the quote: HTTP 200 | [TC/79627_TC-REPRICE-SEC-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79627_TC-REPRICE-SEC-05/_chain.md) |
| 79628_TC-EXCHANGE-SEC-07 | Security | PASS | OPFMPG (active) | TC-EXCHANGE-SEC-07 - Client-supplied price, penalty or payment fields on Exchange cannot lower what is charged: HTTP 200 | [TC/79628_TC-EXCHANGE-SEC-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79628_TC-EXCHANGE-SEC-07/_chain.md) |
| 79629_TC-EXCHANGE-SEC-08 | Security | FAIL | SMBRJM (active) | TC-EXCHANGE-SEC-08 - Altered or swapped responseId and selectedOfferId are rejected and nothing is exchanged: swapped 409, altered_responseId 200, altered_offerId 200 | [TC/79629_TC-EXCHANGE-SEC-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79629_TC-EXCHANGE-SEC-08/_chain.md) |
| 79630_TC-EXCHANGE-SEC-09 | Security | PASS | OXGGJU (active) | TC-EXCHANGE-SEC-09 - Five simultaneous Exchange calls with the same ids issue one set of tickets only: 200,409,409,409,409 | [TC/79630_TC-EXCHANGE-SEC-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79630_TC-EXCHANGE-SEC-09/_chain.md) |
| 79631_TC-ELIG-SEC-08 | Security | FAIL | SBVPKJ | TC-ELIG-SEC-08 - Error for an unknown PNR equals the error for a real PNR with wrong credentials (no existence oracle): 409/400 | [TC/79631_TC-ELIG-SEC-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79631_TC-ELIG-SEC-08/_chain.md) |
| 79632_TC-RESHOP-SEC-12 | Security | FAIL | OYSEPG | TC-RESHOP-SEC-12 - Error for an unknown PNR equals the error for a real PNR with a wrong bookingToken: 409/400 | [TC/79632_TC-RESHOP-SEC-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79632_TC-RESHOP-SEC-12/_chain.md) |
| 79633_TC-RESHOP-SEC-13 | Security | PASS | OYHJBH | TC-RESHOP-SEC-13 - Odd credentialsSelector values never fall back to another selector: "uae" 200, " UAE" 200, "UAE,KSA" 409, "UAE\u0000" 400, "KSA" 409 | [TC/79633_TC-RESHOP-SEC-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79633_TC-RESHOP-SEC-13/_chain.md) |
| 79634_TC-ELIG-SEC-09 | Security | FAIL | OPGRAC | TC-ELIG-SEC-09 - Supplier names with changed case, padding or several suppliers are rejected: "gulfair" 200, "GULFAIR" 200, " GulfAir " 200, "GulfAir,AJet" 409, "GulfAir AJet" 400 | [TC/79634_TC-ELIG-SEC-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79634_TC-ELIG-SEC-09/_chain.md) |
| 79635_TC-REISSUE-SEC-02 | Security | FAIL | SLOGHC, OYOHCL | TC-REISSUE-SEC-02 - Void of one booking with the ticket numbers of another booking is rejected and the other tickets stay valid: HTTP 200 | [TC/79635_TC-REISSUE-SEC-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79635_TC-REISSUE-SEC-02/_chain.md) |
| 79636_TC-REISSUE-SEC-03 | Security | FAIL | OXIAKO | TC-REISSUE-SEC-03 - Error bodies of every Reissue endpoint carry no raw supplier request or response: 409+raw/409+raw/409/409 | [TC/79636_TC-REISSUE-SEC-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79636_TC-REISSUE-SEC-03/_chain.md) |
| 79637_TC-REISSUE-SEC-04 | Security | PASS | SFSBCX | TC-REISSUE-SEC-04 - Malformed bodies and wrong field types return a clean 400 with no stack trace or server detail: Eligibility 400/400, Reshop 400/400, Reprice 400/400, Exchange 400/400 | [TC/79637_TC-REISSUE-SEC-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79637_TC-REISSUE-SEC-04/_chain.md) |
| 79638_TC-SPLIT-SEC-03 | Security | FAIL | OYSZXS | TC-SPLIT-SEC-03 - The error for a wrong paxId does not reveal the booking's real passenger ids, names or types: HTTP 200 | [TC/79638_TC-SPLIT-SEC-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79638_TC-SPLIT-SEC-03/_chain.md) |
| 79639_TC-SPLIT-SEC-04 | Security | FAIL | SMIDDB | TC-SPLIT-SEC-04 - Sequential passenger ids give no way to find out which ids exist in other bookings: 200/200 | [TC/79639_TC-SPLIT-SEC-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79639_TC-SPLIT-SEC-04/_chain.md) |
| 79641_TC-REISSUE-BIZ-02 | Business Rule | PASS | OYHZZF (active) | TC-REISSUE-BIZ-02 - A reissue covers every passenger of the booking (no split): HTTP 200 | [TC/79641_TC-REISSUE-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79641_TC-REISSUE-BIZ-02/_chain.md) |
| 79642_TC-REISSUE-BIZ-08 | Business Rule | PASS | SMPPZO (active) | TC-REISSUE-BIZ-08 - The ticket count is the same before and after Exchange: HTTP 200 | [TC/79642_TC-REISSUE-BIZ-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79642_TC-REISSUE-BIZ-08/_chain.md) |
| 79643_TC-EXCHANGE-POS-02 | Positive | PASS | SAWKEK (active) | TC-EXCHANGE-POS-02 - Exchange on an ADT, CHD and INF booking returns a ticket for every passenger: HTTP 200 | [TC/79643_TC-EXCHANGE-POS-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79643_TC-EXCHANGE-POS-02/_chain.md) |
| 79644_TC-EXCHANGE-BIZ-01 | Business Rule | FAIL | SKABSR (active) | TC-EXCHANGE-BIZ-01 - The infant ticket is reissued together with the adult ticket: HTTP 200 | [TC/79644_TC-EXCHANGE-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79644_TC-EXCHANGE-BIZ-01/_chain.md) |
| 79645_TC-RESHOP-NEG-05 | Negative | FAIL | SDBPTG | TC-RESHOP-NEG-05 - Passengers with fewer adults than the booking is rejected: HTTP 200 | [TC/79645_TC-RESHOP-NEG-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79645_TC-RESHOP-NEG-05/_chain.md) |
| 79646_TC-RESHOP-NEG-08 | Negative | FAIL | OYFJOP | TC-RESHOP-NEG-08 - Leaving the infant out of an ADT and INF booking is rejected: HTTP 200 | [TC/79646_TC-RESHOP-NEG-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79646_TC-RESHOP-NEG-08/_chain.md) |
| 79647_TC-RESHOP-NEG-09 | Negative | PASS | OPGTRR | TC-RESHOP-NEG-09 - Reissuing only the infant of an ADT and INF booking is rejected: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: INF count must be less than or equal to ADT count. | [TC/79647_TC-RESHOP-NEG-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79647_TC-RESHOP-NEG-09/_chain.md) |
| 79648_TC-EXCHANGE-BND-01 | Boundary | PASS | OYQKQT (active) | TC-EXCHANGE-BND-01 - A second reissue on an already reissued PNR succeeds: HTTP 200 | [TC/79648_TC-EXCHANGE-BND-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79648_TC-EXCHANGE-BND-01/_chain.md) |
| 79649_TC-EXCHANGE-BND-02 | Boundary | FAIL | OXQZAR (active) | TC-EXCHANGE-BND-02 - The sixth exchange on one PNR is rejected after five auto-exchanges: HTTP 200 | [TC/79649_TC-EXCHANGE-BND-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79649_TC-EXCHANGE-BND-02/_chain.md) |
| 79650_FLOW-V2-RI-03 | Integration | PASS | OYTSIH (active) | FLOW-V2-RI-03 - A date change completes for an ADT, CHD and INF booking: HTTP 200 | [TC/79650_FLOW-V2-RI-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79650_FLOW-V2-RI-03/_chain.md) |
| 79651_FLOW-V2-RI-06 | Integration | PASS | SJYYBB (active) | FLOW-V2-RI-06 - Two reissues in a row on the same PNR complete end to end (D+30 -> D+37 -> D+44): HTTP 200 / HTTP 200 | [TC/79651_FLOW-V2-RI-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79651_FLOW-V2-RI-06/_chain.md) |
| 79652_TC-REISSUE-BIZ-09 | Business Rule | BLOCKED | OYXUTQ | TC-REISSUE-BIZ-09 - A passenger split creates a new PNR once the split flag exists: Waiting for the split feature on Gulf Air (case says: expect BLOCKED until the flag exists). Eligibility {"isChangeable":true}: no isSplitSupported flag. | [TC/79652_TC-REISSUE-BIZ-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79652_TC-REISSUE-BIZ-09/_chain.md) |
| 79653_TC-REISSUE-BIZ-04 | Business Rule | PASS | OYZKOT (active) | TC-REISSUE-BIZ-04 - No discount is applied to the reissue amount: HTTP 200 | [TC/79653_TC-REISSUE-BIZ-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79653_TC-REISSUE-BIZ-04/_chain.md) |
| 79654_TC-CAPCHECK-SPLIT-POS-01 | Positive | PASS | - | TC-CAPCHECK-SPLIT-POS-01 - Supplier under test returns offers on the run host before any split case: D+30 25, D+37 25 | [TC/79654_TC-CAPCHECK-SPLIT-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79654_TC-CAPCHECK-SPLIT-POS-01/_chain.md) |
| 79655_TC-SPLIT-POS-01 | Positive | N/A (verified) | OYPFRB | TC-SPLIT-POS-01 - A split-capable supplier returns isSplitSupported = true with isChangeable = true: Gulf Air is not a split-capable supplier: Eligibility {"isChangeable":true} (no isSplitSupported). The split-capable cases are graded against TC-SPLIT-NEG-10. | [TC/79655_TC-SPLIT-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79655_TC-SPLIT-POS-01/_chain.md) |
| 79656_TC-SPLIT-REG-01 | Regression | FAIL | OYTFNN | TC-SPLIT-REG-01 - A supplier without split support returns isSplitSupported = false: {"isChangeable":true} | [TC/79656_TC-SPLIT-REG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79656_TC-SPLIT-REG-01/_chain.md) |
| 79657_TC-SPLIT-POS-02 | Positive | FAIL | OXDUGR | TC-SPLIT-POS-02 - A split Reshop with paxIds for one of two adults returns offers for one adult: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79657_TC-SPLIT-POS-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79657_TC-SPLIT-POS-02/_chain.md) |
| 79658_TC-SPLIT-POS-03 | Positive | PASS | SDBWCV | TC-SPLIT-POS-03 - paxIds that cover every passenger are accepted as a whole-booking reissue: HTTP 200 | [TC/79658_TC-SPLIT-POS-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79658_TC-SPLIT-POS-03/_chain.md) |
| 79659_TC-SPLIT-REG-02 | Regression | PASS | OPEAZC (active) | TC-SPLIT-REG-02 - A Reshop without paxIds still reissues every passenger on the same PNR: HTTP 200 | [TC/79659_TC-SPLIT-REG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79659_TC-SPLIT-REG-02/_chain.md) |
| 79660_TC-SPLIT-NEG-01 | Negative | FAIL | SEVNKY | TC-SPLIT-NEG-01 - A Reshop without paxIds and with fewer passengers than the booking is rejected: HTTP 200 | [TC/79660_TC-SPLIT-NEG-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79660_TC-SPLIT-NEG-01/_chain.md) |
| 79661_TC-SPLIT-VAL-01 | Validation | FAIL | SAEMYS | TC-SPLIT-VAL-01 - count greater than the number of paxIds is rejected: HTTP 200 | [TC/79661_TC-SPLIT-VAL-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79661_TC-SPLIT-VAL-01/_chain.md) |
| 79662_TC-SPLIT-VAL-02 | Validation | FAIL | OZVAAU | TC-SPLIT-VAL-02 - count smaller than the number of paxIds is rejected: HTTP 200 | [TC/79662_TC-SPLIT-VAL-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79662_TC-SPLIT-VAL-02/_chain.md) |
| 79663_TC-SPLIT-VAL-03 | Validation | FAIL | SFUJKV | TC-SPLIT-VAL-03 - A paxId that is not a passenger of the order is rejected with 409: HTTP 200 | [TC/79663_TC-SPLIT-VAL-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79663_TC-SPLIT-VAL-03/_chain.md) |
| 79664_TC-SPLIT-VAL-04 | Validation | FAIL | OYFBJF | TC-SPLIT-VAL-04 - A paxId listed under the wrong passenger type is rejected with 409: HTTP 200 | [TC/79664_TC-SPLIT-VAL-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79664_TC-SPLIT-VAL-04/_chain.md) |
| 79665_TC-SPLIT-VAL-05 | Validation | FAIL | SMWEJU, SGEUNU | TC-SPLIT-VAL-05 - A paxId from another booking is rejected with 409: HTTP 200 | [TC/79665_TC-SPLIT-VAL-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79665_TC-SPLIT-VAL-05/_chain.md) |
| 79666_TC-SPLIT-VAL-06 | Validation | FAIL | OYZKKA | TC-SPLIT-VAL-06 - The same paxId listed twice is rejected: HTTP 200 | [TC/79666_TC-SPLIT-VAL-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79666_TC-SPLIT-VAL-06/_chain.md) |
| 79667_TC-SPLIT-VAL-07 | Validation | FAIL | OYHQNS | TC-SPLIT-VAL-07 - The same paxId listed under two passenger types is rejected: HTTP 200 | [TC/79667_TC-SPLIT-VAL-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79667_TC-SPLIT-VAL-07/_chain.md) |
| 79668_TC-SPLIT-VAL-08 | Validation | FAIL | OYHEEW | TC-SPLIT-VAL-08 - An empty paxIds array is handled consistently: 200/200 | [TC/79668_TC-SPLIT-VAL-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79668_TC-SPLIT-VAL-08/_chain.md) |
| 79669_TC-SPLIT-VAL-09 | Validation | PASS | SLVVWT | TC-SPLIT-VAL-09 - paxIds = null is treated as no ids: 200/200 | [TC/79669_TC-SPLIT-VAL-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79669_TC-SPLIT-VAL-09/_chain.md) |
| 79670_TC-SPLIT-VAL-10 | Validation | FAIL | OYUUKM | TC-SPLIT-VAL-10 - A paxIds value that is not an array is rejected with 400: HTTP 200 | [TC/79670_TC-SPLIT-VAL-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79670_TC-SPLIT-VAL-10/_chain.md) |
| 79671_TC-SPLIT-VAL-11 | Validation | FAIL | OYYAEF | TC-SPLIT-VAL-11 - An empty-string or blank paxId is rejected: 200/200 | [TC/79671_TC-SPLIT-VAL-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79671_TC-SPLIT-VAL-11/_chain.md) |
| 79672_TC-SPLIT-VAL-12 | Validation | FAIL | OYCZKX | TC-SPLIT-VAL-12 - A paxId with different letter case is handled consistently: 200/200 | [TC/79672_TC-SPLIT-VAL-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79672_TC-SPLIT-VAL-12/_chain.md) |
| 79673_TC-SPLIT-VAL-13 | Validation | PASS | OYFWRE | TC-SPLIT-VAL-13 - passengers is still required when paxIds would be used: 400/400 | [TC/79673_TC-SPLIT-VAL-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79673_TC-SPLIT-VAL-13/_chain.md) |
| 79674_TC-SPLIT-VAL-14 | Validation | FAIL | OYHLMJ | TC-SPLIT-VAL-14 - Ids on one passenger type but not on another in the same request: HTTP 200 | [TC/79674_TC-SPLIT-VAL-14/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79674_TC-SPLIT-VAL-14/_chain.md) |
| 79675_TC-SPLIT-BIZ-01 | Business Rule | FAIL | OYTCYT | TC-SPLIT-BIZ-01 - Selecting an infant without its adult is rejected with 409: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: INF count must be less than or equal to ADT count. | [TC/79675_TC-SPLIT-BIZ-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79675_TC-SPLIT-BIZ-01/_chain.md) |
| 79676_TC-SPLIT-BIZ-02 | Business Rule | FAIL | OYFKNU | TC-SPLIT-BIZ-02 - Selecting an adult without the infant who travels with them is rejected with 409: HTTP 200 | [TC/79676_TC-SPLIT-BIZ-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79676_TC-SPLIT-BIZ-02/_chain.md) |
| 79677_TC-SPLIT-BIZ-03 | Business Rule | FAIL | SAJTHN | TC-SPLIT-BIZ-03 - Selecting an infant with the wrong adult is rejected with 409: HTTP 200 | [TC/79677_TC-SPLIT-BIZ-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79677_TC-SPLIT-BIZ-03/_chain.md) |
| 79678_TC-SPLIT-BIZ-04 | Business Rule | FAIL | SIFIUR (active) | TC-SPLIT-BIZ-04 - An adult and the infant who travels with them split together to a new PNR: partial selection accepted: HTTP 200; 18 offers priced for ADTx2,INFx1 / HTTP 200; selected PAX1,PAX3; tickets before {"PAX1":"722137053311","PAX2":"722137053312","PAX3":"722137053313"} after {"PAX1":"722137053236 | [TC/79678_TC-SPLIT-BIZ-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79678_TC-SPLIT-BIZ-04/_chain.md) |
| 79679_TC-SPLIT-BIZ-05 | Business Rule | FAIL | OXCXZK | TC-SPLIT-BIZ-05 - Whether a child can be split from the adult: partial selection accepted: HTTP 200; 20 offers priced for ADTx1,CHDx1 | [TC/79679_TC-SPLIT-BIZ-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79679_TC-SPLIT-BIZ-05/_chain.md) |
| 79680_TC-SPLIT-BIZ-06 | Business Rule | FAIL | SDMQZN | TC-SPLIT-BIZ-06 - A child split together with one adult leaves the other adult on the parent PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx2,CHDx1 | [TC/79680_TC-SPLIT-BIZ-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79680_TC-SPLIT-BIZ-06/_chain.md) |
| 79681_TC-SPLIT-BIZ-07 | Business Rule | FAIL | OYUDKK | TC-SPLIT-BIZ-07 - A split Reshop changes nothing on the parent PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79681_TC-SPLIT-BIZ-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79681_TC-SPLIT-BIZ-07/_chain.md) |
| 79682_TC-SPLIT-BIZ-08 | Business Rule | FAIL | OXFIOW | TC-SPLIT-BIZ-08 - A split Reprice changes nothing on the parent PNR and returns no PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79682_TC-SPLIT-BIZ-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79682_TC-SPLIT-BIZ-08/_chain.md) |
| 79683_TC-SPLIT-BIZ-09 | Business Rule | FAIL | OPFSBW | TC-SPLIT-BIZ-09 - The split quote covers only the selected passenger: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79683_TC-SPLIT-BIZ-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79683_TC-SPLIT-BIZ-09/_chain.md) |
| 79684_TC-SPLIT-BIZ-10 | Business Rule | FAIL | SBOIHE | TC-SPLIT-BIZ-10 - The split quote on a three-passenger booking is the selected passenger's item only: partial selection accepted: HTTP 200; 20 offers priced for ADTx3 | [TC/79684_TC-SPLIT-BIZ-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79684_TC-SPLIT-BIZ-10/_chain.md) |
| 79685_TC-SPLIT-NEG-02 | Negative | FAIL | OZXMEQ | TC-SPLIT-NEG-02 - Abandoning a split after Reprice leaves the passengers on the parent PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79685_TC-SPLIT-NEG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79685_TC-SPLIT-NEG-02/_chain.md) |
| 79686_TC-SPLIT-POS-04 | Positive | FAIL | OXXUUP (active) | TC-SPLIT-POS-04 - A split Exchange returns the new PNR in pnr and the parent PNR in originalPnr: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137052646","PAX2":"722137052647"} after {"PAX1":"722137052648","PAX2":"722137052649"}; r / pnr OXXUUP | [TC/79686_TC-SPLIT-POS-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/_chain.md) |
| 79687_TC-SPLIT-BIZ-11 | Business Rule | FAIL | OYHMVF (active) | TC-SPLIT-BIZ-11 - The Exchange amount equals the split Reprice amount: partial selection accepted: HTTP 200; 18 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053222","PAX2":"722137053223"} after {"PAX1":"722137053301","PAX2":"722137053225"}; r | [TC/79687_TC-SPLIT-BIZ-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79687_TC-SPLIT-BIZ-11/_chain.md) |
| 79688_TC-SPLIT-INT-01 | Integration | FAIL | OPUUIB (active) | TC-SPLIT-INT-01 - After a split the new PNR holds only the moved passenger on the new flight: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137052863","PAX2":"722137052864"} after {"PAX1":"722137053101","PAX2":"722137053102"}; r | [TC/79688_TC-SPLIT-INT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79688_TC-SPLIT-INT-01/_chain.md) |
| 79689_TC-SPLIT-INT-02 | Integration | FAIL | OYTJXZ (active) | TC-SPLIT-INT-02 - After a split the parent PNR keeps the other passenger and the original ticket: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053027","PAX2":"722137053028"} after {"PAX1":"722137053032","PAX2":"722137053033"}; r | [TC/79689_TC-SPLIT-INT-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79689_TC-SPLIT-INT-02/_chain.md) |
| 79690_TC-SPLIT-INT-03 | Integration | FAIL | SHYPVS (active) | TC-SPLIT-INT-03 - Whether Retrieve shows the link between the parent and the new PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053117","PAX2":"722137053118"} after {"PAX1":"722137053037","PAX2":"722137053124"}; r | [TC/79690_TC-SPLIT-INT-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79690_TC-SPLIT-INT-03/_chain.md) |
| 79691_TC-SPLIT-BIZ-12 | Business Rule | FAIL | OYQOFH (active) | TC-SPLIT-BIZ-12 - A split of two of three passengers moves both to one new PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx3 / HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053125","PAX2":"722137053126","PAX3":"722137053127"} after {"PAX1":"722137053047 | [TC/79691_TC-SPLIT-BIZ-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79691_TC-SPLIT-BIZ-12/_chain.md) |
| 79692_TC-SPLIT-NEG-03 | Negative | FAIL | OXVKDK (active) | TC-SPLIT-NEG-03 - A second Exchange of the same split offer is rejected and does not split again: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053154","PAX2":"722137053155"} after {"PAX1":"722137053164","PAX2":"722137053165"}; r / HTTP 200 | [TC/79692_TC-SPLIT-NEG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79692_TC-SPLIT-NEG-03/_chain.md) |
| 79693_TC-SPLIT-NEG-04 | Negative | FAIL | OWOQCX (active) | TC-SPLIT-NEG-04 - Two simultaneous Exchange calls for the same split offer produce one split only: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053035","PAX2":"722137053036"} after {"PAX1":"722137053042","PAX2":"722137053130"}; r | [TC/79693_TC-SPLIT-NEG-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79693_TC-SPLIT-NEG-04/_chain.md) |
| 79694_TC-SPLIT-NEG-05 | Negative | FAIL | OXEPVT (active) | TC-SPLIT-NEG-05 - Exchange is rejected when the selected passenger already left the parent PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / A HTTP 200 / B HTTP 200 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053039","PAX2":"722137053040"} after {"PAX1":"722137053052","PAX2":"7221 | [TC/79694_TC-SPLIT-NEG-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79694_TC-SPLIT-NEG-05/_chain.md) |
| 79695_TC-SPLIT-NEG-06 | Negative | FAIL | OZTZRK | TC-SPLIT-NEG-06 - Exchange is rejected without a split when the old segments are no longer live: partial selection accepted: HTTP 200; 18 offers priced for ADTx2 | [TC/79695_TC-SPLIT-NEG-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79695_TC-SPLIT-NEG-06/_chain.md) |
| 79696_TC-SPLIT-NEG-07 | Negative | FAIL | SBRXCP | TC-SPLIT-NEG-07 - A price change found before the split stops the Exchange without splitting: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79696_TC-SPLIT-NEG-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79696_TC-SPLIT-NEG-07/_chain.md) |
| 79697_TC-SPLIT-NEG-08 | Negative | FAIL | SEGFYG | TC-SPLIT-NEG-08 - A price change after the split returns 409 naming the new PNR and sends no commit: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79697_TC-SPLIT-NEG-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79697_TC-SPLIT-NEG-08/_chain.md) |
| 79698_TC-SPLIT-NEG-09 | Negative | FAIL | SEWZAW | TC-SPLIT-NEG-09 - A failed split returns the supplier error and changes nothing: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79698_TC-SPLIT-NEG-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79698_TC-SPLIT-NEG-09/_chain.md) |
| 79699_TC-SPLIT-NEG-10 | Negative | FAIL | OYDFDU | TC-SPLIT-NEG-10 - A partial split on a supplier with isSplitSupported = false is rejected with 409: HTTP 200 | [TC/79699_TC-SPLIT-NEG-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79699_TC-SPLIT-NEG-10/_chain.md) |
| 79700_TC-SPLIT-REG-03 | Regression | PASS | OXSTKP (active) | TC-SPLIT-REG-03 - A supplier without split support accepts paxIds that cover every passenger and returns originalPnr null: HTTP 200 | [TC/79700_TC-SPLIT-REG-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79700_TC-SPLIT-REG-03/_chain.md) |
| 79701_TC-SPLIT-BND-01 | Boundary | PASS | SIVZQJ (active) | TC-SPLIT-BND-01 - paxIds on a one-passenger booking is a whole-booking reissue: HTTP 200 | [TC/79701_TC-SPLIT-BND-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79701_TC-SPLIT-BND-01/_chain.md) |
| 79702_TC-SPLIT-BND-02 | Boundary | FAIL | SHMSVS (active) | TC-SPLIT-BND-02 - Splitting one adult from a nine-passenger booking: partial selection accepted: HTTP 200; 8 offers priced for ADTx9 / HTTP 200; selected PAX9; tickets before {"PAX1":"722137053091","PAX2":"722137053092","PAX3":"722137053093","PAX4":"722137053094","PAX5":"722 | [TC/79702_TC-SPLIT-BND-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79702_TC-SPLIT-BND-02/_chain.md) |
| 79703_TC-SPLIT-BND-03 | Boundary | FAIL | OYOCMO (active) | TC-SPLIT-BND-03 - Splitting all but one passenger leaves exactly one passenger on the parent: partial selection accepted: HTTP 200; 18 offers priced for ADTx3 / HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053180","PAX2":"722137053181","PAX3":"722137053182"} after {"PAX1":"722137053080 | [TC/79703_TC-SPLIT-BND-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79703_TC-SPLIT-BND-03/_chain.md) |
| 79704_TC-SPLIT-BND-04 | Boundary | FAIL | OYCDEJ | TC-SPLIT-BND-04 - A very long or special-character paxId is rejected without a server error: 200/200/200 | [TC/79704_TC-SPLIT-BND-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79704_TC-SPLIT-BND-04/_chain.md) |
| 79705_TC-SPLIT-SEC-01 | Security | FAIL | OYDACC, OYCUWA | TC-SPLIT-SEC-01 - A paxId of a booking made under another credentialsSelector cannot be split: 200/409 | [TC/79705_TC-SPLIT-SEC-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79705_TC-SPLIT-SEC-01/_chain.md) |
| 79706_TC-SPLIT-SEC-02 | Security | FAIL | OXFDMD (active) | TC-SPLIT-SEC-02 - Errors after a split name the new PNR and no secrets: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053136","PAX2":"722137053137"} after {"PAX1":"722137053151","PAX2":"722137053057"}; r | [TC/79706_TC-SPLIT-SEC-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79706_TC-SPLIT-SEC-02/_chain.md) |
| 79707_TC-SPLIT-INT-04 | Integration | FAIL | OYGSXJ (active) | TC-SPLIT-INT-04 - The new PNR from a split is eligible for a further reissue: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053152","PAX2":"722137053153"} after {"PAX1":"722137053168","PAX2":"722137053060"}; r | [TC/79707_TC-SPLIT-INT-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79707_TC-SPLIT-INT-04/_chain.md) |
| 79708_TC-SPLIT-INT-05 | Integration | FAIL | OXDRXC (active) | TC-SPLIT-INT-05 - A second reissue of the new PNR without paxIds keeps the new PNR: partial selection accepted: HTTP 200; 18 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053314","PAX2":"722137053315"} after {"PAX1":"722137053316","PAX2":"722137053317"}; r | [TC/79708_TC-SPLIT-INT-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79708_TC-SPLIT-INT-05/_chain.md) |
| 79709_TC-SPLIT-INT-06 | Integration | FAIL | OPBETO (active) | TC-SPLIT-INT-06 - The passengers left on the parent PNR can be reissued after a split: partial selection accepted: HTTP 200; 20 offers priced for ADTx3 / HTTP 200; selected PAX3; tickets before {"PAX1":"722137053121","PAX2":"722137053122","PAX3":"722137053123"} after {"PAX1":"722137053043","PA | [TC/79709_TC-SPLIT-INT-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79709_TC-SPLIT-INT-06/_chain.md) |
| 79710_TC-SPLIT-INT-07 | Integration | FAIL | SHNOKE (active) | TC-SPLIT-INT-07 - A second split from the same parent creates a second new PNR: partial selection accepted: HTTP 200; 20 offers priced for ADTx3 / HTTP 200; selected PAX3; tickets before {"PAX1":"722137053049","PAX2":"722137053050","PAX3":"722137053051"} after {"PAX1":"722137053055","PA | [TC/79710_TC-SPLIT-INT-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79710_TC-SPLIT-INT-07/_chain.md) |
| 79711_TC-SPLIT-INT-08 | Integration | FAIL | OPGCNT (active) | TC-SPLIT-INT-08 - A split from an already split PNR names that PNR as originalPnr: partial selection accepted: HTTP 200; 18 offers priced for ADTx3 / HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053138","PAX2":"722137053139","PAX3":"722137053140"} after {"PAX1":"722137053156 | [TC/79711_TC-SPLIT-INT-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79711_TC-SPLIT-INT-08/_chain.md) |
| 79712_TC-SPLIT-INT-09 | Integration | FAIL | SLTKPZ (active) | TC-SPLIT-INT-09 - Voiding the reissued ticket on the new PNR leaves the parent PNR untouched: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053166","PAX2":"722137053167"} after {"PAX1":"722137053065","PAX2":"722137053066"}; r | [TC/79712_TC-SPLIT-INT-09/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79712_TC-SPLIT-INT-09/_chain.md) |
| 79713_TC-SPLIT-REG-04 | Regression | PASS | SMEZSI (active) | TC-SPLIT-REG-04 - A non-split Exchange on a supplier without split support returns originalPnr null: HTTP 200 | [TC/79713_TC-SPLIT-REG-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79713_TC-SPLIT-REG-04/_chain.md) |
| 79714_FLOW-V2-RI-SPLIT-01 | Positive | FAIL | SLGVTQ (active) | FLOW-V2-RI-SPLIT-01 - One of two adults moves to a new date on a new PNR end to end: partial selection accepted: HTTP 200; 18 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053207","PAX2":"722137053208"} after {"PAX1":"722137053083","PAX2":"722137053210"}; r | [TC/79714_FLOW-V2-RI-SPLIT-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79714_FLOW-V2-RI-SPLIT-01/_chain.md) |
| 79715_FLOW-V2-RI-SPLIT-02 | Positive | FAIL | OYGEMU (active) | FLOW-V2-RI-SPLIT-02 - Two of three passengers move to a new PNR end to end: partial selection accepted: HTTP 200; 18 offers priced for ADTx3 / HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053161","PAX2":"722137053162","PAX3":"722137053163"} after {"PAX1":"722137053178 | [TC/79715_FLOW-V2-RI-SPLIT-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79715_FLOW-V2-RI-SPLIT-02/_chain.md) |
| 79716_FLOW-V2-RI-SPLIT-03 | Positive | FAIL | OZSODZ (active) | FLOW-V2-RI-SPLIT-03 - An adult with an infant moves to a new PNR end to end: partial selection accepted: HTTP 200; 18 offers priced for ADTx2,INFx1 / HTTP 200; selected PAX1,PAX3; tickets before {"PAX1":"722137053067","PAX2":"722137053068","PAX3":"722137053069"} after {"PAX1":"722137053077 | [TC/79716_FLOW-V2-RI-SPLIT-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79716_FLOW-V2-RI-SPLIT-03/_chain.md) |
| 79717_FLOW-V2-RI-SPLIT-04 | Positive | FAIL | OYDNQH (active) | FLOW-V2-RI-SPLIT-04 - A split, a second reissue of the new PNR and a Void complete end to end: partial selection accepted: HTTP 200; 18 offers priced for ADTx2 / HTTP 200; selected PAX2; tickets before {"PAX1":"722137053220","PAX2":"722137053221"} after {"PAX1":"722137053100","PAX2":"722137053224"}; r | [TC/79717_FLOW-V2-RI-SPLIT-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79717_FLOW-V2-RI-SPLIT-04/_chain.md) |
| 79718_FLOW-V2-RI-SPLIT-05 | Positive | FAIL | SLWMRE | FLOW-V2-RI-SPLIT-05 - Abandoning the split flow after Reshop or after Reprice changes nothing: partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | [TC/79718_FLOW-V2-RI-SPLIT-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79718_FLOW-V2-RI-SPLIT-05/_chain.md) |
| 79719_FLOW-V2-RI-SPLIT-06 | Positive | PASS | SLNVFC (active) | FLOW-V2-RI-SPLIT-06 - A whole-booking reissue without paxIds is unchanged by the split feature: HTTP 200 | [TC/79719_FLOW-V2-RI-SPLIT-06/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/79719_FLOW-V2-RI-SPLIT-06/_chain.md) |
| FLOW-V2-RI-PW-02 | Positive | PASS | OPGBYF (active) | FLOW-V2-RI-PW-02 - Pairwise 02: date change, 1 ADT + 1 CHD, round trip, whole PNR: HTTP 200 | [TC/FLOW-V2-RI-PW-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-02/_chain.md) |
| FLOW-V2-RI-PW-05 | Positive | PASS | OYHXEN (active) | FLOW-V2-RI-PW-05 - Pairwise 05: origin/destination change, 1 ADT, round trip, whole PNR: HTTP 200 | [TC/FLOW-V2-RI-PW-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-05/_chain.md) |
| FLOW-V2-RI-PW-07 | Positive | PASS | SJZCXN (active) | FLOW-V2-RI-PW-07 - Pairwise 07: origin/destination change, 1 ADT + 1 INF, round trip, whole PNR: HTTP 200 | [TC/FLOW-V2-RI-PW-07/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-07/_chain.md) |
| FLOW-V2-RI-PW-08 | Positive | PASS | OONRGZ (active) | FLOW-V2-RI-PW-08 - Pairwise 08: origin/destination change, 2 ADT + 1 CHD + 1 INF, one-way, whole PNR: HTTP 200 | [TC/FLOW-V2-RI-PW-08/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-08/_chain.md) |
| FLOW-V2-RI-PW-10 | Positive | PASS | OYSKMS (active) | FLOW-V2-RI-PW-10 - Pairwise 10: class upgrade (Eco->Bus), 1 ADT + 1 CHD, round trip, whole PNR: HTTP 200 | [TC/FLOW-V2-RI-PW-10/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-10/_chain.md) |
| FLOW-V2-RI-PW-11 | Positive | PASS | OYFZWC (active) | FLOW-V2-RI-PW-11 - Pairwise 11: class upgrade (Eco->Bus), 1 ADT + 1 INF, one-way, whole PNR: HTTP 200 | [TC/FLOW-V2-RI-PW-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-11/_chain.md) |
| FLOW-V2-RI-PW-13 | Positive | BLOCKED | SHKDZW | FLOW-V2-RI-PW-13 - Pairwise 13: class downgrade (Bus->Eco), 1 ADT, round trip, whole PNR: no Reshop offer matches the wanted Economy offer for the Business booking | [TC/FLOW-V2-RI-PW-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-13/_chain.md) |
| FLOW-V2-RI-PW-15 | Positive | BLOCKED | OXWWLL | FLOW-V2-RI-PW-15 - Pairwise 15: class downgrade (Bus->Eco), 1 ADT + 1 INF, round trip, whole PNR: no Reshop offer matches the wanted Economy offer for the Business booking | [TC/FLOW-V2-RI-PW-15/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-15/_chain.md) |
| FLOW-V2-RI-PW-16 | Positive | BLOCKED | OZTPXT | FLOW-V2-RI-PW-16 - Pairwise 16: class downgrade (Bus->Eco), 2 ADT + 1 CHD + 1 INF, one-way, whole PNR: no Reshop offer matches the wanted Economy offer for the Business booking | [TC/FLOW-V2-RI-PW-16/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-16/_chain.md) |
| TC-RI-CAP-04 | Negative | PASS | - | TC-RI-CAP-04 - A supplier that has not implemented the common Reissue interface returns 409 OperationNotSupported: SabreAtpco HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupporte / SabreNDC HTTP 409 OperationNotSupported / This action is not currently supported by th | [TC/TC-RI-CAP-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-CAP-04/_chain.md) |
| TC-RI-LOOKUP-POS-01 | Positive | N/A (verified) | - | TC-RI-LOOKUP-POS-01 - Reissue Lookup by Reissue PNR (V2 has no Lookup route: verified): POST 404 / GET 404: no Reissue Lookup route in V2, the reissued booking is read with V2 Retrieve | [TC/TC-RI-LOOKUP-POS-01/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-LOOKUP-POS-01/_chain.md) |
| TC-RI-PRICING-BIZ-13 | Business Rule | PASS | SLDHQV | TC-RI-PRICING-BIZ-13 - Reissue pricing for a booking made in a different currency (KSA selector, SAR): HTTP 200 | [TC/TC-RI-PRICING-BIZ-13/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-PRICING-BIZ-13/_chain.md) |
| TC-RI-REVIEW-BND-02 | Boundary | PASS | OXCEIP | TC-RI-REVIEW-BND-02 - A Review (Reprice) sent after the reissue search has aged 5, 15 and 30 minutes is accepted or rejected as expired: 5min 200, 15min 200, 30min 409 | [TC/TC-RI-REVIEW-BND-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-REVIEW-BND-02/_chain.md) |
| TC-RI-SEARCH-BND-03 | Boundary | FAIL | OXXXWE | TC-RI-SEARCH-BND-03 - An infant who turns 2 before the new travel date is rejected or re-typed as a child: HTTP 200 | [TC/TC-RI-SEARCH-BND-03/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-BND-03/_chain.md) |
| TC-RI-SEARCH-BND-04 | Boundary | FAIL | OYNWHG | TC-RI-SEARCH-BND-04 - A child who turns 12 before the new travel date is rejected or re-typed as an adult: HTTP 200 | [TC/TC-RI-SEARCH-BND-04/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-BND-04/_chain.md) |
| TC-RI-SEARCH-BND-05 | Boundary | PASS | SEFGAD | TC-RI-SEARCH-BND-05 - Passenger ages one day inside the INF and CHD limits on the new date keep their types: HTTP 200 | [TC/TC-RI-SEARCH-BND-05/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-BND-05/_chain.md) |
| TC-RI-SEARCH-NEG-02 | Negative | PASS | SLWKFJ | TC-RI-SEARCH-NEG-02 - A trip-type change from round trip to one-way is rejected (a one-leg Reshop of a round trip must keep the other leg): HTTP 200 | [TC/TC-RI-SEARCH-NEG-02/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-NEG-02/_chain.md) |
| TC-RI-SEARCH-POS-11 | Positive | PASS | OYVUVU | TC-RI-SEARCH-POS-11 - A combined date, destination and booking-class change in one request returns options that satisfy all three: HTTP 200 | [TC/TC-RI-SEARCH-POS-11/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-POS-11/_chain.md) |
| TC-RI-SEARCH-POS-12 | Positive | PASS | OPFZEN | TC-RI-SEARCH-POS-12 - A date change on a connecting two-segment journey returns options with both segments re-planned consistently: HTTP 200 | [TC/TC-RI-SEARCH-POS-12/_chain.md](../../retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-POS-12/_chain.md) |

## Not executed (16)

| Test case | Source | Status | Reason |
|---|---|---|---|
| 79640_TC-SPLIT-SEC-05 | ADO Test Case #79640 (TC-SPLIT-SEC-05) | Not applicable / not run | N/A: post-split Retrieve; needs a split PNR; Gulf Air never creates one (no isSplitSupported; Exchange of a partial selection reissues the whole PNR on the same PNR, GF-BUG-22; 79652 BLOCKED) |
| 79546_FLOW-V2-RI-10 | ADO Test Case #79546 (FLOW-V2-RI-10) | Not applicable / not run | N/A: Ajet end-to-end flow (other supplier; current scope Gulf Air) |
| 79545_FLOW-V2-RI-09 | ADO Test Case #79545 (FLOW-V2-RI-09) | Not applicable / not run | N/A: AegeanV21 end-to-end flow (other supplier; current scope Gulf Air) |
| 79430_TC-RESHOP-NEG-04 | ADO Test Case #79430 (TC-RESHOP-NEG-04) | Not applicable / not run | N/A on staging: needs a partly flown booking (first segment already flown) |
| TC-RI-SEARCH-NEG-06 | #66441 CSV TC-RI-SEARCH-NEG-06 | Not applicable / not run | Not run: needs a sold-out booking class/flight; none can be produced on staging |
| TC-RI-COMMIT-NEG-05 | #66441 CSV TC-RI-COMMIT-NEG-05 | Not applicable / not run | N/A: needs supplier-side fault injection (price change between Reprice and Exchange, timeout, malformed response); not possible from the client side on staging |
| TC-RI-COMMIT-NEG-10 | #66441 CSV TC-RI-COMMIT-NEG-10 | Not applicable / not run | N/A: needs supplier-side fault injection (price change between Reprice and Exchange, timeout, malformed response); not possible from the client side on staging |
| TC-RI-COMMIT-NEG-11 | #66441 CSV TC-RI-COMMIT-NEG-11 | Not applicable / not run | N/A: needs supplier-side fault injection (price change between Reprice and Exchange, timeout, malformed response); not possible from the client side on staging |
| TC-RI-COMMIT-NEG-12 | #66441 CSV TC-RI-COMMIT-NEG-12 | Not applicable / not run | N/A: the V2 Exchange request has no form-of-payment field |
| TC-RI-COMMIT-VAL-01 | #66441 CSV TC-RI-COMMIT-VAL-01 | Not applicable / not run | N/A: the V2 Exchange request has no form-of-payment field |
| TC-RI-COMMIT-VAL-02 | #66441 CSV TC-RI-COMMIT-VAL-02 | Not applicable / not run | N/A: the V2 Exchange request has no form-of-payment field |
| TC-RI-DT-BIZ-12 | #66441 CSV TC-RI-DT-BIZ-12 | Not applicable / not run | N/A on staging: needs a partly flown booking (first segment flown) |
| TC-RI-DT-BIZ-13 | #66441 CSV TC-RI-DT-BIZ-13 | Not applicable / not run | N/A on staging: needs asynchronous ticketing (Gulf Air tickets synchronously) |
| TC-RI-PRICING-BIZ-10 | #66441 CSV TC-RI-PRICING-BIZ-10 | Not applicable / not run | N/A: discount business rule not defined (PO decision pending) |
| TC-RI-VOID-BND-01 | #66441 CSV TC-RI-VOID-BND-01 | Not applicable / not run | Not run: needs the void window to expire (end of the ticketing day); PNRs are voided the same day by rule |
| TC-RI-NFR-02 | #66441 CSV TC-RI-NFR-02 | Not applicable / not run | N/A: needs supplier-side fault injection (price change between Reprice and Exchange, timeout, malformed response); not possible from the client side on staging |

## New Gulf Air defects (25)

### GF-BUG-01 · High · Reissue/Reshop, Reprice, Exchange — Date-change penalty is never applied: modifyPrice.penalty is 0 on every offer although the fare rules list AED 257-588 change fees

- **Notion:** [[GF-BUG-01][GulfAir][Reissue][Reissue/Reshop, Reprice, Exchange] – Date-change penalty is never applied: modifyPrice.penalty is 0 on every offer although the fare rules list AED 257-588 change fees](https://app.notion.com/p/GF-BUG-01-GulfAir-Reissue-Reissue-Reshop-Reprice-Exchange-Date-change-penalty-is-never-appli-43664d547cab813581fbfe0d5a75b31b)
- **Notion Status:** Testing · Priority High (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-BIZ-01, GF-POS-01, TC/79506_TC-REISSUE-BIZ-03, TC/79566_TC-RESHOP-BIZ-12, TC/79568_TC-RESHOP-BIZ-14, TC/79569_TC-RESHOP-BIZ-15, TC/79595_TC-REISSUE-BIZ-13
- **Repro:**
  1. V2 Search DXB-BAH D+30 (UAE): priceClasses rulesAndPenalties show "AED 331 Date Changes" (Economy Light), "AED 257 Date Changes" (Economy Smart), "AED 588 Date Changes" (Falcon Gold Smart), "Free Date Changes" (Flex).
  2. Book an Economy Light fare (QOFMKN) -> Eligibility (isChangeable true) -> Reshop DXB-BAH D+37.
  3. Book an Economy Smart fare (QOPXPO) -> Eligibility -> Reshop D+37 -> Reprice -> Exchange.
- **Expected:** Reshop/Reprice/Exchange modifyPrice.penalty carries the fare-rule change fee of the booked fare (AED 331 for Light, AED 257 for Smart) and totalPayable includes it; Flex stays 0.
- **Actual:** penalty = 0 on all 25 Light-booking Reshop offers (Light offers totalPayable 170, Smart 220, Flex 360, Falcon Gold Smart 2995, Flex 3205, all with penalty 0). The Smart booking QOPXPO was exchanged to a new date for totalPayable 0 AED (Exchange 200, new ticket 722137051760). Same in all 17 positive cases: no offer ever had a non-zero penalty.
- **Correlation IDs:** Search 01326d25-8d81-436c-bcc2-80d916bcc249, Light Reshop 60593449-1f10-4704-8d9e-4a3adf7a7b99, Smart Reshop 869290c9-15bd-4f64-8ff6-8aef8a674a4e, Smart Reprice 42688df1-1853-4690-9705-202df25074e6, Smart Exchange c1aa244e-52d5-4584-8ced-86a787a1a319
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-BIZ-01/01_LIGHT_Search_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-BIZ-01/07_LIGHT_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/08_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/09_Reprice_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/10_Exchange_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/_chain.md`
- **Related:** Oman Air pattern #69240 / #78793 (penalty and penalty text).

### GF-BUG-02 · High · Reissue/Reshop, Reprice — taxDifference is always 0: the whole fare difference is reported as baseDifference even when the new fare has higher taxes

- **Notion:** [[GF-BUG-02][GulfAir][Reissue][Reissue/Reshop, Reprice] – taxDifference is always 0: the whole fare difference is reported as baseDifference even when the new fare has higher taxes](https://app.notion.com/p/GF-BUG-02-GulfAir-Reissue-Reissue-Reshop-Reprice-taxDifference-is-always-0-the-whole-fare-di-43664d547cab816a9cd0f89f8dd2f431)
- **Notion Status:** Open · Priority High (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-POS-06, GF-POS-08, TC/79560_TC-RESHOP-BIZ-06
- **Repro:**
  1. Book DXB-BAH D+30 Economy Smart (QRFJIW): base 560, tax 360, total 920 AED.
  2. Eligibility -> Reshop DXB-BAH D+37 -> choose the Falcon Gold Smart offer -> Reprice -> Exchange.
  3. Compare modifyPrice with the Exchange priceDetails of the new fare.
  (Same on a destination change: BAH-DXB booking QNMQSP base 660 / tax 355 -> Reshop BAH-AUH.)
- **Expected:** baseDifference = new base - original base and taxDifference = new tax - original tax (upgrade: 2990-560 = 2430 and 705-360 = 345; destination change: 2680-660 = 2020 and 1085-355 = 730).
- **Actual:** Upgrade: modifyPrice baseDifference 2775, taxDifference 0, totalPayable 2775 while the new fare is base 2990 / tax 705 / total 3695. Destination change: baseDifference 2750, taxDifference 0 while the new fare is base 2680 / tax 1085 (YQ 220 -> 950). Totals are right; the base/tax split is wrong in Reshop, Reprice and Exchange.
- **Correlation IDs:** Upgrade Reshop c4635417-a8e1-46eb-8f11-49a7787d781c, Upgrade Reprice b6581674-43c4-4d8b-8bc7-67a1bcdaacd2, Upgrade Exchange ab262156-6433-4f58-872a-faf9e47d4f74, Dest-change Reshop 280598e3-50cb-43da-b664-b99a0788b1c5, Dest-change Exchange 08138c1f-05e0-4d30-be0f-aa70977407c4
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-06/05_Retrieve_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-06/08_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-06/10_Exchange_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-08/05_Retrieve_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-08/08_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-08/10_Exchange_req_res.json`
- **Related:** Oman Air pattern #69241 / #68700.

### GF-BUG-03 · High · Reissue/Exchange, Reprice — Cross-booking ids accepted: Exchange with booking A's Reprice responseId and booking B's offerId reissues booking B (Reprice A/B mix also 200)

- **Notion:** [[GF-BUG-03][GulfAir][Reissue][Reissue/Exchange, Reprice] – Cross-booking ids accepted: Exchange with booking A's Reprice responseId and booking B's offerId reissues booking B (Reprice A/B mix also 200)](https://app.notion.com/p/GF-BUG-03-GulfAir-Reissue-Reissue-Exchange-Reprice-Cross-booking-ids-accepted-Exchange-with--43664d547cab817792f6eea84b773008)
- **Notion Status:** Won’t fix · Priority High (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-NEG-01, TC/79441_TC-REPRICE-NEG-01, TC/79444_TC-REPRICE-NEG-04, TC/79612_TC-REPRICE-SEC-04, TC/79613_TC-EXCHANGE-SEC-05, TC/79629_TC-EXCHANGE-SEC-08
- **Repro:**
  1. Book A (QOXPBH) and B (QXZZKJ), both DXB-BAH 1 ADT.
  2. Reshop A (D+37) and Reshop B (D+38); Reprice A and Reprice B.
  3. Reprice with responseId of A's Reshop + offerId of B's Reshop.
  4. Exchange with responseId of A's Reprice (3847f4d7-...) + selectedOfferId of B's Reprice.
- **Expected:** Both calls rejected with 4xx (offer does not belong to the responseId / booking of the flow).
- **Actual:** Reprice A/B: HTTP 200. Exchange: HTTP 200, response pnr QXZZKJ (booking B) reissued to 2027-01-21, new ticket 722137052118; booking B can no longer be voided ("403: Void not allowed on exchanged ticket"). The responseId is not validated against the offer, so a client mixing two flows reissues the other booking.
- **Correlation IDs:** Reprice A/B mix baae8754-f1b4-43da-a583-644a2e8857d0, A Reprice 9bb6bafd-4fbe-47b8-b5cf-20d933adca3f, B Reprice 03e96c35-c142-4141-b40d-3bf9eca36c4c, Exchange A/B mix 0ea84638-9cde-45aa-85a1-20e25b7f09b6, Void B 43918ab1-ceaf-4c71-aa88-9e56b6f591da
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/33_Reprice_ResponseIdA_OfferIdB_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/39_B_Reprice_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/40_A_Reprice_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/41_Exchange_RepriceA_OfferB_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/Cleanup_Void_QXZZKJ_req_res.json`
- **Related:** AirCairo AC-BUG-09 (Reprice A/B mix, Notion "Won't fix"); here the Exchange also goes through.

### GF-BUG-04 · High · Errors on Book, Void, Retrieve, Eligibility, Reshop, Exchange, CancelAfterHold — Error responses return the raw supplier SOAP (OriginalSupplierRequest/Response) incl. TPConnects agent, agency name, travel-agent id and internal device IP

- **Notion:** [[GF-BUG-04][GulfAir][Reissue][Errors on Book, Void, Retrieve, Eligibility, Reshop, Exchange, CancelAfterHold] – Error responses return the raw supplier SOAP (OriginalSupplierRequest/Response) incl. TPConnects agent, agency name, travel-agent id and internal device IP](https://app.notion.com/p/GF-BUG-04-GulfAir-Reissue-Errors-on-Book-Void-Retrieve-Eligibility-Reshop-Exchange-CancelAf-43664d547cab81efbd9cede1a3b9c9b9)
- **Notion Status:** Won’t fix · Priority High (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-CAP-02, GF-NEG-01, GF-VAL-01, GF-POS-01, TC/79532_TC-REISSUE-SEC-01, TC/79636_TC-REISSUE-SEC-03
- **Repro:**
  1. Any call that fails at the supplier, e.g. Eligibility with an unknown PNR, Reshop ZZZ-BAH, Void of a reissued ticket, Book with the EGY selector.
  2. Inspect the 409 body.
- **Expected:** Error bodies carry only Status/TransactionId/ErrorCode/ErrorMessage/Context; no raw supplier payloads.
- **Actual:** 73 of 138 error responses in this run contain OriginalSupplierRequest/OriginalSupplierResponse (Void 36, Retrieve 22, Reshop 7, Eligibility 4, CancelAfterHold 2, Book 1, Exchange 1). Every one includes the TPConnects SecurityHeader <agent> value, agency Name "Wonder Travel GF", AgencyID/IATANumber/TravelAgentID and PointOfSale DeviceCode with an internal IP (::ffff:10.120.16.x); the Book one also has passenger and contact data. apiKey/secretKey are masked by the API. (Evidence has the ids redacted.)
- **Correlation IDs:** Book EGY a025aab5-f866-4d99-babd-1a723dc2ccb2, Eligibility unknown PNR a5875cba-6a37-440f-b1b9-2b05d3b0d168, Reshop ZZZ 0bffa5be-327a-4bca-93b4-8550245cdb47, Void reissued 805c90cd-9893-44bc-a955-ae2df612b2e2
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-CAP-02/04_Book_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/11_Eligibility_unknown_PNR_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-01/07_Reshop_unknown_origin_ZZZ_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/16_Void_req_res.json`
- **Related:** Oman Air #80784 (Closed); AirCairo AC-BUG-02 (Notion "Won't fix").

### GF-BUG-05 · Medium · Reissue/Reshop — Reshop offers[].priceDetails show the amount due (difference) instead of the new itinerary price; Exchange then shows the full fare

- **Notion:** [[GF-BUG-05][GulfAir][Reissue][Reissue/Reshop] – Reshop offers[].priceDetails show the amount due (difference) instead of the new itinerary price; Exchange then shows the full fare](https://app.notion.com/p/GF-BUG-05-GulfAir-Reissue-Reissue-Reshop-Reshop-offers-priceDetails-show-the-amount-due-dif-43664d547cab81d19e0fd7f152c6956a)
- **Notion Status:** Open · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-POS-01, TC/79499_TC-EXCHANGE-VAL-07, TC/79562_TC-RESHOP-BIZ-08, TC/79563_TC-RESHOP-BIZ-09, TC/79577_TC-RETRIEVE-BIZ-03
- **Repro:**
  1. Book DXB-BAH D+30 Economy Smart (QOPXPO, total 920 AED).
  2. Reshop DXB-BAH D+37 and V2 Search DXB-BAH D+37 for the same flight GF501, RBD S, Economy Smart.
- **Expected:** offers[].priceDetails = price of the new itinerary (as V2 Search: base 560, tax 360, total 920); the amount due stays in modifyPrice.
- **Actual:** Reshop priceDetails total 0 AED (base 0, tax 0) = modifyPrice.totalPayable, while Search returns 920 (560 + 360) for the same flight/RBD/family and the Exchange priceDetails return 920. On the upgrade offer priceDetails was 2775 (the difference) against a new fare of 3695.
- **Correlation IDs:** Reshop 869290c9-15bd-4f64-8ff6-8aef8a674a4e, Search reference ac534256-6e46-49ea-825b-78f453eed1c3, Exchange c1aa244e-52d5-4584-8ced-86a787a1a319
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/08_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/12_Search_SameDay_Reference_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/10_Exchange_req_res.json`
- **Related:** Oman Air #68757 (Closed); AirCairo AC-BUG-05.

### GF-BUG-06 · Medium · Reissue/Reshop — Reshop returns no penalty text: priceClasses rulesAndPenalties are empty while V2 Search returns the change/cancel rules

- **Notion:** [[GF-BUG-06][GulfAir][Reissue][Reissue/Reshop] – Reshop returns no penalty text: priceClasses rulesAndPenalties are empty while V2 Search returns the change/cancel rules](https://app.notion.com/p/GF-BUG-06-GulfAir-Reissue-Reissue-Reshop-Reshop-returns-no-penalty-text-priceClasses-rulesAnd-43664d547cab81e2b10ae400e8ed1866)
- **Notion Status:** Open · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-BIZ-01, GF-POS-01, TC/79507_TC-RESHOP-BIZ-02
- **Repro:**
  1. V2 Search DXB-BAH: priceClasses[*].rulesAndPenalties list baggage, "AED 551 Cancellation", "AED 331 Date Changes", etc.
  2. Book and Reshop the same route.
- **Expected:** Reshop priceClasses carry the same rulesAndPenalties (exchange penalty text) as Search.
- **Actual:** Every Reshop priceClasses entry has rulesAndPenalties [] and offers have no penalty/fare-rule field (keys: isRepriceRequired, offerId, offerJourneys, passengerFareBreakdown, priceDetails, modifyPrice); seen on all Reshop calls of the run.
- **Correlation IDs:** Search 01326d25-8d81-436c-bcc2-80d916bcc249, Reshop 60593449-1f10-4704-8d9e-4a3adf7a7b99
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-BIZ-01/01_LIGHT_Search_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-BIZ-01/07_LIGHT_Reshop_req_res.json`
- **Related:** Oman Air #69240 (Closed); EgyptAir Notion card "rulesAndPenalties is empty in every price class".

### GF-BUG-07 · Medium · FlightBooking/Void — Void of a reissued ticket fails with 409 "Unknown: Error description not available" (supplier HTTP 500); reissued PNRs cannot be voided the same day

- **Notion:** [[GF-BUG-07][GulfAir][Reissue][FlightBooking/Void] – Void of a reissued ticket fails with 409 "Unknown: Error description not available" (supplier HTTP 500); reissued PNRs cannot be voided the same day](https://app.notion.com/p/GF-BUG-07-GulfAir-Reissue-FlightBooking-Void-Void-of-a-reissued-ticket-fails-with-409-Unknown-43664d547cab81dd9f9ae1a275fd75dd)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-POS-01, GF-NEG-01, TC/79538_TC-EXCHANGE-INT-02, TC/79543_FLOW-V2-RI-07
- **Repro:**
  1. Book DXB-BAH (QOPXPO) -> Eligibility -> Reshop -> Reprice -> Exchange (new ticket 722137051760).
  2. Retrieve, then Void the new ticket (ticketStatus Booked, carrierCode GF); retry after 20 s.
- **Expected:** The reissued ticket is voided within the void window (TC-RI-VOID-POS-01), or the API refuses with a clear business error without calling the supplier when voiding is not allowed.
- **Actual:** Void 409 NDC-INT-UNC-Z9999 "Unknown: Error description not available" (twice); OriginalSupplierResponse shows the supplier answered the IATA_OrderCancelRQ with HTTP 500 Internal Server Error. On another reissued PNR the message was "403: Void not allowed on exchanged ticket. Please contact airline". 17 reissued PNRs of this run stay active.
- **Correlation IDs:** Void 805c90cd-9893-44bc-a955-ae2df612b2e2, Void retry 0e8549b2-f9f0-47ee-a7b1-686b870a7442, Void (exchanged) 43918ab1-ceaf-4c71-aa88-9e56b6f591da
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/16_Void_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/Cleanup_Void_QOPXPO_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/Cleanup_Void_QXZZKJ_req_res.json`
- **Related:** EgyptAir #81044 (Void after exchange 409).

### GF-BUG-08 · Medium · FlightBooking/Retrieve — voidCapability is "VoidNotAllowed" on a freshly ticketed booking that Void then voids successfully

- **Notion:** [[GF-BUG-08][GulfAir][Reissue][FlightBooking/Retrieve] – voidCapability is "VoidNotAllowed" on a freshly ticketed booking that Void then voids successfully](https://app.notion.com/p/GF-BUG-08-GulfAir-Reissue-FlightBooking-Retrieve-voidCapability-is-VoidNotAllowed-on-a-fresh-43664d547cab817e8848e15f885fd486)
- **Notion Status:** Open · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-COM-02
- **Repro:**
  1. Book DXB-BAH (QNIGZX), same day.
  2. Retrieve -> voidCapability.
  3. Void the ticket.
- **Expected:** voidCapability reflects the real capability (void allowed on the day of issue).
- **Actual:** Retrieve voidCapability "VoidNotAllowed", then Void HTTP 200 voided:true (ticket 722137052059 Voided). Same on every booking of the run (probe QQDVNT/QOIPBO too). Exchange/Retrieve after a reissue also say VoidNotAllowed.
- **Correlation IDs:** Retrieve a95bce3f-539e-4466-824f-25b5f3a05147, Void 6fd5254d-c264-4386-b53e-71b6a9dc7676
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-02/09_Retrieve_BeforeVoid_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-02/10_Void_req_res.json`
- **Related:** Oman Air #68627 (Closed).

### GF-BUG-09 · Medium · Reissue/Reshop — Passenger types/counts that do not match the booking are accepted and priced (2 ADT or ADT+CHD on a 1-ADT booking)

- **Notion:** [[GF-BUG-09][GulfAir][Reissue][Reissue/Reshop] – Passenger types/counts that do not match the booking are accepted and priced (2 ADT or ADT+CHD on a 1-ADT booking)](https://app.notion.com/p/GF-BUG-09-GulfAir-Reissue-Reissue-Reshop-Passenger-types-counts-that-do-not-match-the-booking--43664d547cab819fb2cff858a93bcc5c)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-NEG-01, TC/79431_TC-RESHOP-NEG-06, TC/79432_TC-RESHOP-NEG-07, TC/79645_TC-RESHOP-NEG-05, TC/79646_TC-RESHOP-NEG-08, TC/79660_TC-SPLIT-NEG-01
- **Repro:**
  1. Book 1 ADT DXB-BAH (QOXPBH).
  2. Reshop D+37 with passengers [ADT x2], then [ADT x1, CHD x1].
- **Expected:** 4xx: the passenger mix must equal the booking (INF-without-adult is already rejected with 400).
- **Actual:** Both Reshop calls HTTP 200 with 20 priced offers.
- **Correlation IDs:** Reshop 2 ADT adc8da8a-92bd-417a-b1af-189806344dba, Reshop ADT+CHD eea1bb30-ec11-4d75-9844-f80fc73d2aaa
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/27_Reshop_pax_2_ADT_on_1_ADT_booking_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/28_Reshop_pax_CHD_on_ADT_booking_req_res.json`
- **Related:** AirCairo AC-BUG-03 ("Won't fix"); TC-RI-SEARCH-NEG-12.

### GF-BUG-10 · Medium · Reissue/Exchange — Duplicate Exchange and Exchange with a superseded Reprice return 200 after the booking was already reissued; the superseded call reports totalPayable 0 for an offer that was not applied

- **Notion:** [[GF-BUG-10][GulfAir][Reissue][Reissue/Exchange] – Duplicate Exchange and Exchange with a superseded Reprice return 200 after the booking was already reissued; the superseded call reports totalPayable 0 for an offer that was not applied](https://app.notion.com/p/GF-BUG-10-GulfAir-Reissue-Reissue-Exchange-Duplicate-Exchange-and-Exchange-with-a-superseded-R-43664d547cab81a595a2e437442cd82c)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-COM-01, TC/79446_TC-EXCHANGE-NEG-02, TC/79692_TC-SPLIT-NEG-03, TC/79694_TC-SPLIT-NEG-05
- **Repro:**
  1. Book DXB-BAH (QOKKBS) -> Reshop D+37.
  2. Reprice_1 = offer 0 (Economy Smart, payable 0); Reprice_2 = offer 1 (Economy Flex, payable 140).
  3. Exchange with Reprice_2 (200), again with the same ids, then with Reprice_1.
- **Expected:** After a successful exchange, a repeated or superseded Exchange is rejected (4xx, e.g. offer already exchanged).
- **Actual:** Duplicate: HTTP 200 returning the same ticket 722137052123. Superseded Reprice_1: HTTP 200 with selectedOffer Economy Flex and modifyPrice.totalPayable 0, i.e. a success response for the Smart offer that was never applied. Only one ticket exists (no double issue). Concurrent calls are handled (409 "Another exchange of this booking is in progress").
- **Correlation IDs:** Exchange 1 af047e3d-0d38-498b-8b53-a40d9b029c4a, Duplicate 1217632b-9e8d-4655-a453-5f4c77daa27a, Superseded 174d9658-37ed-4dba-97c3-221b14ce3e0c
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-01/12_Exchange_Concurrent_A_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-01/13_Exchange_Duplicate_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-01/14_Exchange_SupersededReprice_1_req_res.json`
- **Related:** TC-RI-COMMIT-NEG-03 / NEG-06.

### GF-BUG-11 · Medium · Reissue/Eligibility, Reshop — Unknown PNR or a PNR with another booking's bookingToken returns a supplier 409 ("603 Access denied" / "403 ... does not match") instead of a 4xx not-found/validation error

- **Notion:** [[GF-BUG-11][GulfAir][Reissue][Reissue/Eligibility, Reshop] – Unknown PNR or a PNR with another booking's bookingToken returns a supplier 409 ("603 Access denied" / "403 ... does not match") instead of a 4xx not-found/validation error](https://app.notion.com/p/GF-BUG-11-GulfAir-Reissue-Reissue-Eligibility-Reshop-Unknown-PNR-or-a-PNR-with-another-bookin-43664d547cab81f1b9d2f8ba988fe5fb)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-NEG-01, TC/79631_TC-ELIG-SEC-08, TC/79632_TC-RESHOP-SEC-12
- **Repro:**
  1. Eligibility and Reshop with pnr ZZZZZZ and a valid bookingToken.
  2. Eligibility and Reshop with PNR A and the bookingToken of booking B.
- **Expected:** 404/400 with a clear not-found / mismatch message, no supplier call.
- **Actual:** Unknown PNR: 409 NDC-INT-UNC-Z9999 "603: Access denied: You don't have permission to perform any actions on this booking." PNR/token mismatch: 409 "403: Requested PNR/OrderID does not match with the BookingID". Both bodies include the raw supplier SOAP.
- **Correlation IDs:** Eligibility unknown a5875cba-6a37-440f-b1b9-2b05d3b0d168, Reshop unknown d50427c2-4afc-4382-a135-2e6e0c645d69, Eligibility A/B token a82b92f0-b5fd-493f-9fa4-7e21a5dbdb5f, Reshop A/B token 55e46d08-446d-47ea-84df-10c2d2c565e2
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/11_Eligibility_unknown_PNR_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/13_Eligibility_PNR_A_with_bookingToken_of_B_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/19_Reshop_unknown_PNR_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/21_Reshop_PNR_A_with_bookingToken_of_B_req_res.json`
- **Related:** Oman Air #68363 (Closed).

### GF-BUG-12 · Medium · Reissue/Reshop — Unknown airport (ZZZ/XXX) and dates with no availability return 409 "201: Offers are not available" with raw supplier SOAP instead of 400 / empty result

- **Notion:** [[GF-BUG-12][GulfAir][Reissue][Reissue/Reshop] – Unknown airport (ZZZ/XXX) and dates with no availability return 409 "201: Offers are not available" with raw supplier SOAP instead of 400 / empty result](https://app.notion.com/p/GF-BUG-12-GulfAir-Reissue-Reissue-Reshop-Unknown-airport-ZZZ-XXX-and-dates-with-no-availabil-43664d547cab813abf0de3cae7a7c4f1)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-VAL-01, TC/79438_TC-RESHOP-NEG-15
- **Repro:**
  1. Book DXB-BAH (TFFPSJ).
  2. Reshop with origin ZZZ, origin XXX, date D+355 and date D+400.
- **Expected:** Unknown airport: 400 validation error (as for "D1"/"DXBB"). No availability: 200 with 0 offers (or a clean 409 business error without supplier payload).
- **Actual:** All four: 409 NDC-INT-UNC-Z9999 "201: Offers are not available" with OriginalSupplierRequest/Response in the body.
- **Correlation IDs:** ZZZ 0bffa5be-327a-4bca-93b4-8550245cdb47, XXX 063a9018-ad43-4168-9e54-f5e671fd9294, D+355 68e554f2-c650-4ddb-b3dd-7818ac082dcc, D+400 9fade2c4-d023-4179-a42a-40fc1f9d5d4e
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-01/07_Reshop_unknown_origin_ZZZ_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-01/08_Reshop_unknown_origin_XXX_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-01/16_Reshop_far_date_D+355_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-VAL-01/17_Reshop_beyond_schedule_D+400_req_res.json`
- **Related:** Oman Air #68621 / #68613 (Closed); EgyptAir/Amadeus ZZZ cards.

### GF-BUG-13 · Medium · FlightBooking/Book — EGY credentialsSelector: Search/FareConfirm price Gulf Air in EGP but Book fails with 409 "Unable to switch to EGP & PaymentInfo"

- **Notion:** [[GF-BUG-13][GulfAir][Reissue][FlightBooking/Book] – EGY credentialsSelector: Search/FareConfirm price Gulf Air in EGP but Book fails with 409 "Unable to switch to EGP & PaymentInfo"](https://app.notion.com/p/GF-BUG-13-GulfAir-Reissue-FlightBooking-Book-EGY-credentialsSelector-Search-FareConfirm-price-43664d547cab81d697e3c5705a27bd30)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-CAP-02
- **Repro:**
  1. Search CAI-BAH D+30 with credentialsSelector EGY (offers in EGP).
  2. FareConfirm -> AddPassengerDetails -> Book.
- **Expected:** Book succeeds in the priced currency, or Search does not offer a currency that cannot be booked.
- **Actual:** Book 409 NDC-INT-UNC-Z9999, Context ERR.SP.PROVIDER_ERROR "Unable to switch to EGP & PaymentInfo: 15129.00 EGP & ACCEPTED" (also 14206 EGP in the probe). UAE (AED) and KSA (SAR) book fine.
- **Correlation IDs:** Search 9f25ab8b-37fa-47f4-99b8-297b3a0b2f7c, FareConfirm 62715e8c-286a-4479-a7ab-dc0ab060ade2, Book a025aab5-f866-4d99-babd-1a723dc2ccb2, Probe Book 449a976e-74a6-4844-b7f9-e9a1cebd201e
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-CAP-02/01_Search_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-CAP-02/04_Book_req_res.json`
- **Related:** Oman Air #68543 (EGY currency).

### GF-BUG-14 · Low · Reissue/Exchange — Exchange response: tickets carrierCode null and marketingFlightNumber zero-padded ("0501") unlike Search/Reshop/Reprice ("501")

- **Notion:** [[GF-BUG-14][GulfAir][Reissue][Reissue/Exchange] – Exchange response: tickets carrierCode null and marketingFlightNumber zero-padded ("0501") unlike Search/Reshop/Reprice ("501")](https://app.notion.com/p/GF-BUG-14-GulfAir-Reissue-Reissue-Exchange-Exchange-response-tickets-carrierCode-null-and-mar-43664d547cab81ed98dbcf075d08d785)
- **Notion Status:** Open · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-POS-01, GF-POS-02
- **Repro:**
  1. Any successful Exchange (e.g. QOPXPO).
  2. Compare tickets and flightSegments with the Reprice response.
- **Expected:** tickets[].carrierCode = "GF"; flight numbers in the same format as Reshop/Reprice.
- **Actual:** Exchange tickets {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137051760","carrierCode":null}}; marketingFlightNumber "0501" (Reprice "501"). Seen on every exchange; a repeated Exchange returns carrierCode "GF".
- **Correlation IDs:** Reprice 42688df1-1853-4690-9705-202df25074e6, Exchange c1aa244e-52d5-4584-8ced-86a787a1a319
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/09_Reprice_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-01/10_Exchange_req_res.json`

### GF-BUG-15 · Low · Reissue/Exchange — Exchange response references price classes that are not returned: priceClasses {} and baggageDetailsRefId "" when the fare family changes

- **Notion:** [[GF-BUG-15][GulfAir][Reissue][Reissue/Exchange] – Exchange response references price classes that are not returned: priceClasses {} and baggageDetailsRefId "" when the fare family changes](https://app.notion.com/p/GF-BUG-15-GulfAir-Reissue-Reissue-Exchange-Exchange-response-references-price-classes-that-are-43664d547cab8162ab85d4344fbe091b)
- **Notion Status:** Open · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-POS-06, GF-POS-08, GF-POS-11
- **Repro:**
  1. Exchange to a different fare family (Economy Smart -> Falcon Gold Smart, or -> Economy Flex).
  2. Check selectedOffer.passengerFareBreakdown[].segmentDetails against priceClasses/baggageDetails.
- **Expected:** Every priceClassRefId / baggageDetailsRefId resolves in the same response.
- **Actual:** segmentDetails priceClassRefId "FALCON GOLD SMART" / "ECONOMY FLEX" with priceClasses {} and baggageDetails {}; baggageDetailsRefId "".
- **Correlation IDs:** Exchange (upgrade) ab262156-6433-4f58-872a-faf9e47d4f74, Exchange (Flex) 659a974b-1b31-4a17-a43e-cc5712f1ba07
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-06/10_Exchange_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-POS-11/10_Exchange_req_res.json`
- **Related:** Oman Air #68545 (Closed).

### GF-BUG-16 · Low · Reissue/Eligibility, Reshop — gdsPNR is not validated: a wrong gdsPNR is accepted (200) by Eligibility and Reshop

- **Notion:** [[GF-BUG-16][GulfAir][Reissue][Reissue/Eligibility, Reshop] – gdsPNR is not validated: a wrong gdsPNR is accepted (200) by Eligibility and Reshop](https://app.notion.com/p/GF-BUG-16-GulfAir-Reissue-Reissue-Eligibility-Reshop-gdsPNR-is-not-validated-a-wrong-gdsPNR--43664d547cab8147ac65cc91360cdc02)
- **Notion Status:** Won’t fix · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-NEG-01, TC/79469_TC-ELIG-VAL-04, TC/79471_TC-ELIG-VAL-06, TC/79481_TC-RESHOP-VAL-07, TC/79623_TC-ELIG-SEC-12
- **Repro:**
  1. Book DXB-BAH (QOXPBH; Book returns gdsPNR "").
  2. Eligibility and Reshop with gdsPNR "XXXXXX".
- **Expected:** 400 when gdsPNR does not belong to the booking (or gdsPNR documented as ignored for Gulf Air).
- **Actual:** Eligibility 200 {"isChangeable":true}; Reshop 200 with offers.
- **Correlation IDs:** Eligibility 2654e655-33e7-4856-8d33-d9dc9240323f, Reshop 35ac2c72-d174-4d12-a500-b3a26894f012
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/15_Eligibility_wrong_gdsPNR_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-NEG-01/23_Reshop_wrong_gdsPNR_req_res.json`
- **Related:** AirCairo AC-BUG-12 ("Won't fix").

### GF-BUG-17 · Low · FlightBooking/Retrieve — Retrieve of a voided booking returns 409 "RESERVATION PREVIOUSLY CANCELLED -1" with raw supplier SOAP instead of the booking in a cancelled state

- **Notion:** [[GF-BUG-17][GulfAir][Reissue][FlightBooking/Retrieve] – Retrieve of a voided booking returns 409 "RESERVATION PREVIOUSLY CANCELLED -1" with raw supplier SOAP instead of the booking in a cancelled state](https://app.notion.com/p/GF-BUG-17-GulfAir-Reissue-FlightBooking-Retrieve-Retrieve-of-a-voided-booking-returns-409-RES-43664d547cab81628c56ca5641ad333f)
- **Notion Status:** Won’t fix · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** GF-COM-02
- **Repro:**
  1. Book DXB-BAH (QNIGZX) -> Void (200).
  2. Retrieve.
- **Expected:** 200 with bookingStatus Cancelled/Voided and the voided tickets.
- **Actual:** 409 NDC-INT-UNC-Z9999, Context "OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1", body includes OriginalSupplierRequest/Response.
- **Correlation IDs:** Void 6fd5254d-c264-4386-b53e-71b6a9dc7676, Retrieve 8df919cd-874c-470a-b34f-83e9477e79ec
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-02/10_Void_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/GF-COM-02/11_Retrieve_AfterVoid_req_res.json`
- **Related:** TC-RI-DT-BIZ-10 / FLOW-V2-RI-05.

### GF-BUG-18 · Medium · FlightBooking/Retrieve (after Exchange) — Retrieve after Exchange drops booking data: infant parentPaxRefId and residentCountry become null, baggageDetails null and priceClasses empty

- **Notion:** [[GF-BUG-18][GulfAir][Reissue][FlightBooking/Retrieve (after Exchange)] – Retrieve after Exchange drops booking data: infant parentPaxRefId and residentCountry become null, baggageDetails null and priceClasses empty](https://app.notion.com/p/GF-BUG-18-GulfAir-Reissue-FlightBooking-Retrieve-after-Exchange-Retrieve-after-Exchange-drop-43664d547cab81adb0a7fb250210517b)
- **Notion Status:** Open · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79587_TC-RETRIEVE-BIZ-06, TC/79589_TC-RETRIEVE-BIZ-07, TC/79644_TC-EXCHANGE-BIZ-01
- **Repro:**
  1. Book DXB-BAH D+30 1 ADT + 1 INF, ECONOMY SMART, UAE (PNR OYNLEO, 79587); Retrieve: PAX2 (INF) parentPaxRefId "PAX1", residentCountry "EG".
  2. Reshop D+37 -> Reprice -> Exchange (HTTP 200).
  3. Retrieve again.
  4. Repeat with 1 ADT, exchange to ECONOMY FLEX (PNR OYUZAG, 79589); Retrieve before shows baggageDetails {"35KG,6KG": 35 KG check-in / 6 KG carry-on} and priceClasses ECONOMY SMART.
- **Expected:** The post-exchange Retrieve keeps the passenger data (infant linked to its adult, residentCountry) and shows the baggage allowance and fare family of the new offer.
- **Actual:** 79587: after Exchange PAX2.parentPaxRefId = null (before "PAX1") and residentCountry = null for both passengers (before "EG"). 79589: after Exchange baggageDetails = null and priceClasses = {} (before: 35 KG / 6 KG and ECONOMY SMART); Reshop and Reprice also return baggageDetails {}.
- **Correlation IDs:** 79587 Retrieve before 01680df0-4eb2-4acd-ae44-b56beeb701f9, 79587 Exchange b1313685-d922-49d0-aaaf-e640ae519a42, 79587 Retrieve after 7ccef1fc-345e-41c9-8c6a-8334d361df35, 79589 Retrieve before 9fd52cb8-c066-4316-b625-d90be51862c2, 79589 Exchange a753beeb-53de-412a-8de7-c7353a837ff2, 79589 Retrieve after c7f06fe0-ea33-4d3a-a123-dad9ff04ed36
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79587_TC-RETRIEVE-BIZ-06/06_Retrieve_BeforeReissue_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79587_TC-RETRIEVE-BIZ-06/10_Retrieve_AfterExchange_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79589_TC-RETRIEVE-BIZ-07/06_Retrieve_BeforeReissue_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79589_TC-RETRIEVE-BIZ-07/10_Retrieve_AfterExchange_req_res.json`
- **Related:** GF-BUG-15 (Exchange response priceClasses {} / baggageDetailsRefId ""). PNRs stay active: reissued tickets cannot be voided (GF-BUG-07).

### GF-BUG-19 · Low · Reissue/Reshop — Reshop date with a time-zone offset searches the previous day: "2027-01-10T00:00:00+04:00" returns 2027-01-09 flights

- **Notion:** [[GF-BUG-19][GulfAir][Reissue][Reissue/Reshop] – Reshop date with a time-zone offset searches the previous day: "2027-01-10T00:00:00+04:00" returns 2027-01-09 flights](https://app.notion.com/p/GF-BUG-19-GulfAir-Reissue-Reissue-Reshop-Reshop-date-with-a-time-zone-offset-searches-the-prev-43664d547cab8168a982ebdab6b6d173)
- **Notion Status:** Open · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79594_TC-RESHOP-VAL-16
- **Repro:**
  1. Book DXB-BAH D+20 (PNR OYTLZC).
  2. Reshop searchCriteria date "2027-01-10T23:30:00" -> flights on 2027-01-10 (OK).
  3. Reshop searchCriteria date "2027-01-10T00:00:00+04:00" (Dubai local midnight).
- **Expected:** Offers for the local day 2027-01-10 (the offset is the origin's own offset), or a 400 if offsets are not accepted.
- **Actual:** HTTP 200; every offer departs on 2027-01-09 (07:45, 12:50, 19:00, 21:20): the value is converted to UTC (2027-01-09T20:00Z) and the UTC date is searched.
- **Correlation IDs:** Reshop time 23:30 39b1ffcb-d05b-43fc-93b7-3f8fab2588d3, Reshop +04:00 b14fb470-8420-4c5e-a7d3-b330d071c118
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79594_TC-RESHOP-VAL-16/06_Reshop_time_2330_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79594_TC-RESHOP-VAL-16/07_Reshop_offset_plus4_req_res.json`

### GF-BUG-20 · Medium · Reissue (request binding) — Lenient request binding: a numeric supplier is mapped by enum index (supplier 1 -> SabreNdc), supplier is matched case-insensitively and with spaces, and count accepts a string

- **Notion:** [[GF-BUG-20][GulfAir][Reissue][Reissue (request binding)] – Lenient request binding: a numeric supplier is mapped by enum index (supplier 1 -> SabreNdc), supplier is matched case-insensitively and with spaces, and count accepts a string](https://app.notion.com/p/GF-BUG-20-GulfAir-Reissue-Reissue-request-binding-Lenient-request-binding-a-numeric-supplie-43664d547cab815bbde1c572425e2240)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79602_TC-RESHOP-VAL-17, TC/79634_TC-ELIG-SEC-09, TC/79603_TC-RESHOP-VAL-18
- **Repro:**
  1. Book DXB-BAH (PNRs OYZMYK, OPGRAC, OONKBX).
  2. Reshop with "supplier": 1 (number).
  3. Eligibility with supplier "gulfair", "GULFAIR" and " GulfAir ".
  4. Reshop with passengers[0].count "1" (string).
- **Expected:** 400 validation error for a non-string or non-exact supplier value (never routed to another supplier), and 400 for a string count.
- **Actual:** supplier 1 -> 409 OperationNotSupported "SabreNdc does not exists" (the number was bound to another supplier's enum value); "gulfair", "GULFAIR" and " GulfAir " -> 200 {"isChangeable":true}; count "1" -> 200 with offers (decimal and overflow counts are rejected with 400).
- **Correlation IDs:** Reshop supplier=1 44a7a3e0-a956-49b8-8eac-72d9852db0be, Eligibility "gulfair" 126f4a85-efd5-48b3-8e12-987331ddc318, Eligibility "GULFAIR" 27d34004-d57b-4517-a3ca-274b87e138b8, Eligibility " GulfAir " 5785ef61-409d-45df-8de7-c453f7cca66b, Reshop count "1" 5622d99e-21ed-4b29-9967-d0ce441d449c
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79602_TC-RESHOP-VAL-17/06_Reshop_VAL-17_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79634_TC-ELIG-SEC-09/06_Eligibility_supplier_gulfair_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79634_TC-ELIG-SEC-09/07_Eligibility_supplier_GULFAIR_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79634_TC-ELIG-SEC-09/08_Eligibility_supplier_GulfAir_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79603_TC-RESHOP-VAL-18/06_Reshop_count_string_req_res.json`

### GF-BUG-21 · Medium · FlightBooking/Void — Void ignores voidTickets: Void of booking A with booking B's ticket number returns 200 and voids A's own ticket

- **Notion:** [[GF-BUG-21][GulfAir][Reissue][FlightBooking/Void] – Void ignores voidTickets: Void of booking A with booking B's ticket number returns 200 and voids A's own ticket](https://app.notion.com/p/GF-BUG-21-GulfAir-Reissue-FlightBooking-Void-Void-ignores-voidTickets-Void-of-booking-A-with--43664d547cab811b9f3ccc5d991e28de)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79635_TC-REISSUE-SEC-02
- **Repro:**
  1. Book A (SLOGHC, ticket 722137052715) and B (OYOHCL, ticket 722137052716), DXB-BAH, UAE.
  2. Void with A's pnr/bookingToken and voidTickets [{ticketNumber "722137052716" (B's)}].
  3. Retrieve B.
- **Expected:** 400/409: the ticket number does not belong to booking A; nothing voided.
- **Actual:** HTTP 200 {"voided":true,"voidedTickets":[{"ticketNumber":"722137052715","ticketStatus":"Voided"}]}: A's own ticket was voided although the request named B's ticket. B stays Booked (722137052716), so there is no cross-booking void, but the ticket list in the request is ignored.
- **Correlation IDs:** Void A with B tickets 71623f2b-da69-4e56-9fbb-e6678caa45fb, B Retrieve after 18c79c70-1258-4d46-a943-8247613b0898
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79635_TC-REISSUE-SEC-02/12_Void_A_with_B_tickets_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79635_TC-REISSUE-SEC-02/13_B_Retrieve_After_req_res.json`
- **Related:** Booking-flow endpoint; found by #66441 TC-REISSUE-SEC-02 (ADO 79635).

### GF-BUG-22 · High · Reissue/Reshop, Exchange — passengers[].paxIds is ignored: a one-passenger selection is priced and exchanged for the whole PNR (passengers who were not selected get new tickets); invalid paxIds are accepted; Eligibility has no isSplitSupported

- **Notion:** [[GF-BUG-22][GulfAir][Reissue][Reissue/Reshop, Exchange] – passengers[].paxIds is ignored: a one-passenger selection is priced and exchanged for the whole PNR (passengers who were not selected get new tickets); invalid paxIds are accepted; Eligibility has no isSplitSupported](https://app.notion.com/p/GF-BUG-22-GulfAir-Reissue-Reissue-Reshop-Reshop-ignores-passengers-paxIds-ids-that-are-not--43664d547cab8183a8a4fe733d2c6554)
- **Notion Status:** Won’t fix · Priority High (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79638_TC-SPLIT-SEC-03, TC/79639_TC-SPLIT-SEC-04, TC/79656_TC-SPLIT-REG-01, TC/79657_TC-SPLIT-POS-02, TC/79660_TC-SPLIT-NEG-01, TC/79661_TC-SPLIT-VAL-01, TC/79662_TC-SPLIT-VAL-02, TC/79663_TC-SPLIT-VAL-03, TC/79664_TC-SPLIT-VAL-04, TC/79665_TC-SPLIT-VAL-05, TC/79666_TC-SPLIT-VAL-06, TC/79667_TC-SPLIT-VAL-07, TC/79668_TC-SPLIT-VAL-08, TC/79670_TC-SPLIT-VAL-10, TC/79671_TC-SPLIT-VAL-11, TC/79672_TC-SPLIT-VAL-12, TC/79678_TC-SPLIT-BIZ-04, TC/79679_TC-SPLIT-BIZ-05, TC/79680_TC-SPLIT-BIZ-06, TC/79681_TC-SPLIT-BIZ-07, TC/79682_TC-SPLIT-BIZ-08, TC/79683_TC-SPLIT-BIZ-09, TC/79684_TC-SPLIT-BIZ-10, TC/79685_TC-SPLIT-NEG-02, TC/79686_TC-SPLIT-POS-04, TC/79687_TC-SPLIT-BIZ-11, TC/79688_TC-SPLIT-INT-01, TC/79689_TC-SPLIT-INT-02, TC/79690_TC-SPLIT-INT-03, TC/79691_TC-SPLIT-BIZ-12, TC/79692_TC-SPLIT-NEG-03, TC/79693_TC-SPLIT-NEG-04, TC/79694_TC-SPLIT-NEG-05, TC/79695_TC-SPLIT-NEG-06, TC/79696_TC-SPLIT-NEG-07, TC/79697_TC-SPLIT-NEG-08, TC/79698_TC-SPLIT-NEG-09, TC/79699_TC-SPLIT-NEG-10, TC/79702_TC-SPLIT-BND-02, TC/79703_TC-SPLIT-BND-03, TC/79704_TC-SPLIT-BND-04, TC/79705_TC-SPLIT-SEC-01, TC/79706_TC-SPLIT-SEC-02, TC/79707_TC-SPLIT-INT-04, TC/79708_TC-SPLIT-INT-05, TC/79709_TC-SPLIT-INT-06, TC/79710_TC-SPLIT-INT-07, TC/79711_TC-SPLIT-INT-08, TC/79712_TC-SPLIT-INT-09, TC/79714_FLOW-V2-RI-SPLIT-01, TC/79715_FLOW-V2-RI-SPLIT-02, TC/79716_FLOW-V2-RI-SPLIT-03, TC/79717_FLOW-V2-RI-SPLIT-04, TC/79718_FLOW-V2-RI-SPLIT-05, TC/79674_TC-SPLIT-VAL-14, TC/79675_TC-SPLIT-BIZ-01, TC/79676_TC-SPLIT-BIZ-02, TC/79677_TC-SPLIT-BIZ-03
- **Repro:**
  1. Book DXB-BAH 2 ADT (OYSZXS; Retrieve passenger ids PAX1, PAX2).
  2. Reshop with passengers [{ADT, count 1, paxIds ["ZZ99"]}].
  3. Book again 2 ADT (SMIDDB); Reshop with paxIds ["PAX3"], then ["QQ77"].
  --- Update 2026-12-14 (on-hold split cases released) ---
  1. Book DXB-BAH D+30, 2 ADT, UAE (OXXUUP, 79686; Retrieve ids PAX1, PAX2, tickets 722137052646 / 722137052647).
  2. Reshop D+37 with passengers [{ADT, count 1, paxIds ["PAX2"]}] -> Reprice offers[0] -> Exchange -> Retrieve.
  3. Same with 2 ADT + 1 INF selecting the adult and the infant (OZSODZ, 79716), and with 3 ADT selecting one or two adults (79691, 79703, 79709-79711, 79715).
  --- Update 2026-12-14 (on-hold split cases released) ---
  1. Book DXB-BAH D+30, 2 ADT, UAE (OXXUUP, 79686; Retrieve ids PAX1, PAX2, tickets 722137052646 / 722137052647).
  2. Reshop D+37 with passengers [{ADT, count 1, paxIds ["PAX2"]}] -> Reprice offers[0] -> Exchange -> Retrieve.
  3. Same with 2 ADT + 1 INF selecting the adult and the infant (OZSODZ, 79716), and with 3 ADT selecting one or two adults (79691, 79703, 79709-79711, 79715).
- **Expected:** Gulf Air has no split support (Eligibility returns only isChangeable), so a partial paxIds selection must be rejected with 409 (TC-SPLIT-NEG-10) and nothing changes on the PNR; invalid paxIds (unknown, duplicated, wrong type, non-array, blank, 5000 characters) are rejected; Eligibility returns isSplitSupported = false (TC-SPLIT-REG-01).
- **Actual:** All three return HTTP 200 with 20 offers priced as a whole-booking change (no error). The selection is silently ignored, so a client that asks to reissue one passenger gets offers for the whole PNR. Update 2026-12-14: the one-passenger selection is priced for the whole booking (Reshop/Reprice "ADT x2") and Exchange returns 200 and reissues EVERY passenger on the same PNR: 79686 PAX1 722137052646 -> 722137052648 although only PAX2 was selected (PAX2 722137052647 -> 722137052649). Reproduced in 23 Exchange cases (79678, 79686, 79687, 79688, 79689, 79690, 79691, 79692, 79693, 79694, 79702, 79703, 79706, 79707, 79708, 79709, 79710, 79711, 79712, 79714, 79715, 79716, 79717). Every paxIds validation case returns 200 (unknown id, id under the wrong type, id listed twice, count != number of ids, paxIds as a string, blank, 5000 characters, SQL-like text, upper/lower case); Eligibility returns {"isChangeable":true} with no isSplitSupported (79655/79656). Update 2026-12-14: the one-passenger selection is priced for the whole booking (Reshop/Reprice "ADT x2") and Exchange returns 200 and reissues EVERY passenger on the same PNR: 79686 PAX1 722137052646 -> 722137052648 although only PAX2 was selected (PAX2 722137052647 -> 722137052649). Reproduced in 23 Exchange cases (79678, 79686, 79687, 79688, 79689, 79690, 79691, 79692, 79693, 79694, 79702, 79703, 79706, 79707, 79708, 79709, 79710, 79711, 79712, 79714, 79715, 79716, 79717). Every paxIds validation case returns 200 (unknown id, id under the wrong type, id listed twice, count != number of ids, paxIds as a string, blank, 5000 characters, SQL-like text, upper/lower case); Eligibility returns {"isChangeable":true} with no isSplitSupported (79655/79656). Also linked (2026-12-14): 79676 TC-SPLIT-BIZ-02 (one adult selected without the infant travelling with them) and 79677 TC-SPLIT-BIZ-03 (infant paired with the wrong adult) return 200 and price "ADT x2, INF x1"; 79674 TC-SPLIT-VAL-14 (paxIds on ADT only, CHD without ids) returns 200 priced "ADT x2, CHD x1"; 79675 TC-SPLIT-BIZ-01 (infant alone, paxIds ["PAX3"]) is refused only by the count rule: 400 NDC-INT-TEC-A0001 "PredicateValidator: INF count must be less than or equal to ADT count." (expected 409: infant cannot be split from its adult). The paxIds are not checked against parentPaxRefId in any of these cases.
- **Correlation IDs:** Reshop ZZ99 175fea0c-0a07-4481-a63a-e40bdf01063b, Reshop PAX3 b2e95e21-a9fe-4c8f-a4bd-21c357c77e8e, Reshop QQ77 7858cb81-235a-4ac8-bb78-9812729fe4d8, 79686 Reshop PAX2 only e4052e39-d709-429d-8a85-2b89780c3116, 79686 Reprice b9c96b8e-4e00-4256-ab1d-fd2fc3528197, 79686 Exchange fbe83a15-a5ef-4344-b1f1-63b835d83d51, 79686 Retrieve after c5b9f688-903e-45cf-af47-87a3943db7dc, 79716 Exchange (ADT+INF selected) 5fdcb263-d16d-4879-b4c3-12e0fb1fd7c6, 79699 Reshop partial on non-split supplier 8404d266-eff8-4e03-8fb8-4fb110847d1d, 79686 Reshop PAX2 only e4052e39-d709-429d-8a85-2b89780c3116, 79686 Reprice b9c96b8e-4e00-4256-ab1d-fd2fc3528197, 79686 Exchange fbe83a15-a5ef-4344-b1f1-63b835d83d51, 79686 Retrieve after c5b9f688-903e-45cf-af47-87a3943db7dc, 79716 Exchange (ADT+INF selected) 5fdcb263-d16d-4879-b4c3-12e0fb1fd7c6, 79699 Reshop partial on non-split supplier 8404d266-eff8-4e03-8fb8-4fb110847d1d
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79638_TC-SPLIT-SEC-03/06_Reshop_WrongPaxId_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79639_TC-SPLIT-SEC-04/06_Reshop_PaxId_PAX3_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79639_TC-SPLIT-SEC-04/07_Reshop_PaxId_QQ77_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/06_Retrieve_BeforeSplit_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/07_Reshop_Split_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/09_Exchange_Split_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/10_Retrieve_AfterSplit_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79716_FLOW-V2-RI-SPLIT-03/10_Exchange_Split_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79699_TC-SPLIT-NEG-10/06_Reshop_NEG-10_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/06_Retrieve_BeforeSplit_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/07_Reshop_Split_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/09_Exchange_Split_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79686_TC-SPLIT-POS-04/10_Retrieve_AfterSplit_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79716_FLOW-V2-RI-SPLIT-03/10_Exchange_Split_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/79699_TC-SPLIT-NEG-10/06_Reshop_NEG-10_req_res.json`
- **Related:** Root cause shared with GF-BUG-09 (passenger types/counts not validated). Active PNRs: every Exchange case left a reissued PNR that Void refuses (GF-BUG-07).

### GF-BUG-23 · Medium · Reissue/Reshop — Passenger age is not re-checked for the new date: an infant who is 2 (and a child who is 12) on the new travel date is still priced as INF (CHD)

- **Notion:** [[GF-BUG-23][GulfAir][Reissue][Reissue/Reshop] – Passenger age is not re-checked for the new date: an infant who is 2 (and a child who is 12) on the new travel date is still priced as INF (CHD)](https://app.notion.com/p/GF-BUG-23-GulfAir-Reissue-Reissue-Reshop-Passenger-age-is-not-re-checked-for-the-new-date-an--43664d547cab81539aafc6e9808d5c8b)
- **Notion Status:** Won’t fix · Priority Medium (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/TC-RI-SEARCH-BND-03, TC/TC-RI-SEARCH-BND-04
- **Repro:**
  1. Book DXB-BAH 2027-01-13: 1 ADT + 1 INF born 2025-01-16 (OXXXWE; the infant turns 2 on 2027-01-16).
  2. Reshop to 2027-01-20 with passengers ADT 1, INF 1.
  3. Repeat with 1 ADT + 1 CHD born 2015-01-16 (OYNWHG; turns 12 on 2027-01-16).
- **Expected:** Reshop rejects the change (the passenger type no longer matches the age on the new date) or prices the passenger as CHD / ADT.
- **Actual:** HTTP 200; offers priced with passenger types ADT, INF (and ADT, CHD for the 12-year-old). The control case (birthdays the day after the new date) is correctly priced ADT/CHD/INF.
- **Correlation IDs:** BND-03 Reshop 51c32929-eb51-40e2-8e2c-062089e5528a, BND-04 Reshop 445de579-8eca-46f2-9321-af617475161c
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-BND-03/06_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/TC-RI-SEARCH-BND-04/06_Reshop_req_res.json`

### GF-BUG-24 · Low · Reissue/Reshop — [Needs PO/supplier confirmation] Reshop of a Business booking returns only Business offers (no Economy downgrade), while an Economy booking gets Business upgrade offers

- **Notion:** [[GF-BUG-24][GulfAir][Reissue][Reissue/Reshop] – [Needs PO/supplier confirmation] Reshop of a Business booking returns only Business offers (no Economy downgrade), while an Economy booking gets Business upgrade offers](https://app.notion.com/p/GF-BUG-24-GulfAir-Reissue-Reissue-Reshop-Needs-PO-supplier-confirmation-Reshop-of-a-Business-43664d547cab812fbac7c95a287b62c5)
- **Notion Status:** Open · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79510_TC-RESHOP-BIZ-03, TC/FLOW-V2-RI-PW-13, TC/FLOW-V2-RI-PW-15, TC/FLOW-V2-RI-PW-16
- **Repro:**
  1. Book DXB-BAH D+30 BUSINESS FALCON GOLD SMART, UAE (OYIYTH).
  2. Reshop D+37 with no cabin filter (searchCriteria origin/destination/date only).
- **Expected:** Economy offers are returned so the booking can be downgraded (TC-RESHOP-BIZ-03), or a documented rule that Gulf Air does not allow cabin downgrade on reissue.
- **Actual:** HTTP 200 with 10 offers, all BUSINESS (0 Economy). Reshop of an Economy booking returns both Economy and Business offers (79413 PASS). Also blocks FLOW-V2-RI-PW-13/15/16 (Business -> Economy).
- **Correlation IDs:** 79510 Reshop ae5fb33f-351b-43a8-9600-79c7be23ea73, PW-13 Reshop 0fd8e7be-11c8-48c3-b3cd-d44b934658bf, PW-15 Reshop 96d304c8-0c4d-4d88-81c2-a5bf340636ef, PW-16 Reshop 42a214c1-10a9-456d-880f-689c6233e31a
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79510_TC-RESHOP-BIZ-03/06_Reshop_req_res.json`, `retests/gulfair_reissue_ne6_2026-12-14/TC/FLOW-V2-RI-PW-13/08_Reshop_req_res.json`
- **Related:** First pass GF-POS-07 was BLOCKED for the same reason.

### GF-BUG-25 · Low · Reissue/Reshop — No request-size limit: a 5 MB Reshop body is accepted and processed (HTTP 200 after 16.8 s)

- **Notion:** [[GF-BUG-25][GulfAir][Reissue][Reissue/Reshop] – No request-size limit: a 5 MB Reshop body is accepted and processed (HTTP 200 after 16.8 s)](https://app.notion.com/p/GF-BUG-25-GulfAir-Reissue-Reissue-Reshop-No-request-size-limit-a-5-MB-Reshop-body-is-accepted-43664d547cab81ef80c2e5dc4833b3f5)
- **Notion Status:** Won’t fix · Priority Low (checked 2026-12-14 14:51 UTC)
- **Cases:** TC/79616_TC-RESHOP-SEC-09
- **Repro:**
  1. Book DXB-BAH (OPZXJU).
  2. Reshop with a valid body plus a 5 MB string field.
- **Expected:** 413/400 rejected quickly (a documented maximum request size).
- **Actual:** HTTP 200 with offers after 16 827 ms. (A 5000-entry searchCriteria is rejected with 409 BUSINESS_CONFLICT.)
- **Correlation IDs:** Reshop 5 MB 2d47c83f-38a2-4f07-8a2f-120ea3e82bfb
- **Evidence:** `retests/gulfair_reissue_ne6_2026-12-14/TC/79616_TC-RESHOP-SEC-09/06_Reshop_5MB_body_req_res.json`

## Oman Air (#66441) bug patterns not reproduced on Gulf Air

- #68830 New ticket numbers null in Exchange: Gulf Air returns new ticket numbers different from the original on every exchange.
- #68540 / #68542 voidCapability / creationDate / ticketingDate missing in Exchange: Present on every Gulf Air Exchange (values: VoidNotAllowed, dates at 00:00:00).
- #69242 / #79402 Exchange priceDetails do not reconcile: base + tax = total and passenger totals add up on every Gulf Air Exchange.
- #78792 / #68628 modifyPrice totals do not reconcile: baseDifference + taxDifference + penalty = totalPayable on every offer (but see GF-BUG-02 for the wrong base/tax split).
- #78794 Amounts with more than 2 decimals: No amount with more than 2 decimals in any Reshop offer.
- #68865 Reshop offers off the requested route/date: Every offer has a journey on the requested leg and date (incl. partial round-trip changes).
- #80983 Exchange selectedOffer differs from the repriced offer: Same flights and payable (only the flight-number format differs, GF-BUG-14).
- #68543 (UAE/KSA) Currency mismatch Book vs Exchange: AED and SAR bookings keep their currency through Exchange.
- #68863 Retrieve after reissue time-zone format: Date-time format unchanged by the reissue.

## #66441 coverage

CSV rows (158): {"PASS":87,"FAIL":40,"SUITE ONLY":11,"NOT RUN":2,"N/A":10,"N/A (verified)":5,"BLOCKED":3}. ADO Test Cases (315): {"FAIL":101,"PASS":203,"N/A":4,"N/A (verified)":1,"BLOCKED":5,"INCONCLUSIVE":1}.
First-pass audit: 103 CSV rows were credited through the 27 suites (0 standalone runs; 70 with a dedicated check, 33 declared only: TC-RI-CAP-01, TC-RI-CAP-04, TC-RI-SEARCH-POS-03, TC-RI-SEARCH-POS-04, TC-RI-SEARCH-POS-05, TC-RI-SEARCH-POS-06, TC-RI-SEARCH-POS-07, TC-RI-SEARCH-POS-10, TC-RI-SEARCH-POS-11, TC-RI-SEARCH-POS-12, TC-RI-SEARCH-NEG-02, TC-RI-COMMIT-NEG-09, TC-RI-REPEAT-POS-06, TC-RI-REPEAT-BND-02, TC-RI-DT-BIZ-02, TC-RI-DT-BIZ-04, TC-RI-DT-BIZ-08, TC-RI-PRICING-BIZ-03, TC-RI-PRICING-BIZ-07, TC-RI-PRICING-BIZ-08, TC-RI-PRICING-BIZ-13, TC-RI-NFR-06, FLOW-V2-RI-02, FLOW-V2-RI-04, FLOW-V2-RI-01-NEGHOP1, FLOW-V2-RI-PW-01, FLOW-V2-RI-PW-03, FLOW-V2-RI-PW-04, FLOW-V2-RI-PW-05, FLOW-V2-RI-PW-06, FLOW-V2-RI-PW-09, FLOW-V2-RI-PW-12, FLOW-V2-RI-PW-13); the 315 ADO Test Cases were only mapped by endpoint tag.
Full map: `retests/gulfair_reissue_ne6_2026-12-14/_coverage_66441.md`.

## Active PNRs / cleanup

361 PNRs were created (357 in the reported cases: 249 in the standalone second pass, 81 in the third pass (80 released PENDING cases), 27 in the 27 suites; 4 in probe/smoke runs); 108 remain active. Every PNR was voided at the end of its case where the API allowed it; the active ones hold Exchange-reissued tickets, which Void refuses (409 "Void not allowed on exchanged ticket" / "Unknown: Error description not available", GF-BUG-07). A final sweep (tc_cleanup_sweep.log, 2026-12-14) retrieved each one again. ReleasePnr applies only to GDS bookings, so these need manual cancellation on the supplier side. SIKHQJ (79596) was exchanged on the supplier side although the client call timed out (Retrieve shows the new ticket 722137052585).

- QOPXPO · GF-POS-01 · UAE · reissued ticket, Void 409
- QNMMEU · GF-POS-02 · UAE · reissued ticket, Void 409
- TLRUKO · GF-POS-03 · UAE · reissued ticket, Void 409
- TJIIBG · GF-POS-04 · UAE · reissued ticket, Void 409
- TMERMT · GF-POS-05 · UAE · reissued ticket, Void 409
- QRFJIW · GF-POS-06 · UAE · reissued ticket, Void 409
- QNMQSP · GF-POS-08 · UAE · reissued ticket, Void 409
- TBOXMO · GF-POS-09 · UAE · reissued ticket, Void 409
- QZSADO · GF-POS-10 · UAE · reissued ticket, Void 409
- QPMPGH · GF-POS-11 · UAE · reissued ticket, Void 409
- TIQMUO · GF-POS-12 · UAE · reissued ticket, Void 409
- QUXDSG · GF-POS-15 · UAE · reissued ticket, Void 409
- TBZFLS · GF-POS-16 · KSA · reissued ticket, Void 409
- QRQSYC · GF-POS-17 · UAE · reissued ticket, Void 409
- QXZZKJ · GF-NEG-01 · UAE · not voided
- QOKKBS · GF-COM-01 · UAE · reissued ticket, Void 409
- SAPLVV · 79421_TC-EXCHANGE-POS-01 · UAE · reissued ticket, Void 409
- OYDWAU · 79422_TC-RETRIEVE-POS-01 · UAE · reissued ticket, Void 409
- OYKYOL · 79446_TC-EXCHANGE-NEG-02 · UAE · reissued ticket, Void 409
- OPEBEC · 79449_TC-EXCHANGE-NEG-05 · UAE · reissued ticket, Void 409
- OZDRQI · 79460_TC-RESHOP-BND-10 · UAE · reissued ticket, Void 409
- OYIDMB · 79465_TC-EXCHANGE-BND-03 · UAE · reissued ticket, Void 409
- OPFXSB · 79499_TC-EXCHANGE-VAL-07 · UAE · reissued ticket, Void 409
- OYXXUS · 79500_TC-EXCHANGE-VAL-08 · UAE · reissued ticket, Void 409
- SFARWV · 79501_TC-RETRIEVE-VAL-01 · UAE · reissued ticket, Void 409
- SBHOGU · 79502_TC-REISSUE-BIZ-01 · UAE · reissued ticket, Void 409
- OXDMWR · 79508_TC-REISSUE-BIZ-05 · UAE · reissued ticket, Void 409
- SKKQLX · 79509_TC-REISSUE-BIZ-06 · UAE · reissued ticket, Void 409
- OYSUDN · 79511_TC-REISSUE-BIZ-07 · UAE · reissued ticket, Void 409
- SAENAX · 79513_TC-RETRIEVE-BIZ-01 · UAE · reissued ticket, Void 409
- SAJBES · 79514_TC-RETRIEVE-BIZ-02 · UAE · reissued ticket, Void 409
- OYRNLW · 79533_TC-RETRIEVE-SEC-01 · UAE · reissued ticket, Void 409
- OYDOJY · 79536_TC-EXCHANGE-INT-01 · UAE · reissued ticket, Void 409
- OPWQFM · 79537_TC-RETRIEVE-INT-01 · UAE · reissued ticket, Void 409
- OYFKLB · 79538_TC-EXCHANGE-INT-02 · UAE · reissued ticket, Void 409
- OXUXJW · 79539_FLOW-V2-RI-01 · UAE · reissued ticket, Void 409
- OWCZTK · 79540_FLOW-V2-RI-02 · UAE · reissued ticket, Void 409
- OYHODX · 79541_FLOW-V2-RI-04 · UAE · reissued ticket, Void 409
- OYHAZL · 79542_FLOW-V2-RI-05 · UAE · reissued ticket, Void 409
- OZVSGU · 79543_FLOW-V2-RI-07 · UAE · reissued ticket, Void 409
- OPFEIN · 79544_FLOW-V2-RI-08 · UAE · reissued ticket, Void 409
- SATGVQ · 79558_TC-EXCHANGE-REG-01 · UAE · reissued ticket, Void 409
- OWGRPF · 79574_TC-EXCHANGE-BIZ-02 · UAE · reissued ticket, Void 409
- OYTBCI · 79575_TC-EXCHANGE-BIZ-03 · UAE · reissued ticket, Void 409
- OYAKCQ · 79576_TC-EXCHANGE-BIZ-04 · UAE · reissued ticket, Void 409
- OZQFQD · 79577_TC-RETRIEVE-BIZ-03 · UAE · reissued ticket, Void 409
- SJNART · 79578_TC-RETRIEVE-BIZ-04 · UAE · reissued ticket, Void 409
- SJBXSH · 79583_TC-RESHOP-POS-11 · UAE · reissued ticket, Void 409
- SIYRAE · 79583_TC-RESHOP-POS-11 · UAE · reissued ticket, Void 409
- OOJPSN · 79584_TC-RESHOP-POS-12 · UAE · reissued ticket, Void 409
- SHRHVO · 79586_TC-RETRIEVE-BIZ-05 · UAE · reissued ticket, Void 409
- OYNLEO · 79587_TC-RETRIEVE-BIZ-06 · UAE · reissued ticket, Void 409
- OYHMZQ · 79588_TC-RETRIEVE-INT-02 · UAE · reissued ticket, Void 409
- OYUZAG · 79589_TC-RETRIEVE-BIZ-07 · UAE · reissued ticket, Void 409
- OXLCFS · 79590_TC-RETRIEVE-BIZ-08 · UAE · reissued ticket, Void 409
- OYSNYC · 79595_TC-REISSUE-BIZ-13 · UAE · reissued ticket, Void 409
- SIKHQJ · 79596_TC-EXCHANGE-NEG-06 · UAE · reissued ticket, Void 409
- SJFZTO · 79599_TC-REPRICE-BIZ-04 · UAE · reissued ticket, Void 409
- SBMJFU · 79606_TC-REISSUE-REG-07 · UAE · reissued ticket, Void 409
- SEQGYN · 79613_TC-EXCHANGE-SEC-05 · UAE · reissued ticket, Void 409
- OPFMPG · 79628_TC-EXCHANGE-SEC-07 · UAE · reissued ticket, Void 409
- SMBRJM · 79629_TC-EXCHANGE-SEC-08 · UAE · reissued ticket, Void 409
- OXGGJU · 79630_TC-EXCHANGE-SEC-09 · UAE · reissued ticket, Void 409
- OYHZZF · 79641_TC-REISSUE-BIZ-02 · UAE · reissued ticket, Void 409
- SMPPZO · 79642_TC-REISSUE-BIZ-08 · UAE · reissued ticket, Void 409
- SAWKEK · 79643_TC-EXCHANGE-POS-02 · UAE · reissued ticket, Void 409
- SKABSR · 79644_TC-EXCHANGE-BIZ-01 · UAE · reissued ticket, Void 409
- OYQKQT · 79648_TC-EXCHANGE-BND-01 · UAE · reissued ticket, Void 409
- OXQZAR · 79649_TC-EXCHANGE-BND-02 · UAE · reissued ticket, Void 409
- OYTSIH · 79650_FLOW-V2-RI-03 · UAE · reissued ticket, Void 409
- SJYYBB · 79651_FLOW-V2-RI-06 · UAE · reissued ticket, Void 409
- OYZKOT · 79653_TC-REISSUE-BIZ-04 · UAE · reissued ticket, Void 409
- OPEAZC · 79659_TC-SPLIT-REG-02 · UAE · reissued ticket, Void 409
- SIFIUR · 79678_TC-SPLIT-BIZ-04 · UAE · reissued ticket, Void 409
- OXXUUP · 79686_TC-SPLIT-POS-04 · UAE · reissued ticket, Void 409
- OYHMVF · 79687_TC-SPLIT-BIZ-11 · UAE · reissued ticket, Void 409
- OPUUIB · 79688_TC-SPLIT-INT-01 · UAE · reissued ticket, Void 409
- OYTJXZ · 79689_TC-SPLIT-INT-02 · UAE · reissued ticket, Void 409
- SHYPVS · 79690_TC-SPLIT-INT-03 · UAE · reissued ticket, Void 409
- OYQOFH · 79691_TC-SPLIT-BIZ-12 · UAE · reissued ticket, Void 409
- OXVKDK · 79692_TC-SPLIT-NEG-03 · UAE · reissued ticket, Void 409
- OWOQCX · 79693_TC-SPLIT-NEG-04 · UAE · reissued ticket, Void 409
- OXEPVT · 79694_TC-SPLIT-NEG-05 · UAE · reissued ticket, Void 409
- OXSTKP · 79700_TC-SPLIT-REG-03 · UAE · reissued ticket, Void 409
- SIVZQJ · 79701_TC-SPLIT-BND-01 · UAE · reissued ticket, Void 409
- SHMSVS · 79702_TC-SPLIT-BND-02 · UAE · reissued ticket, Void 409
- OYOCMO · 79703_TC-SPLIT-BND-03 · UAE · reissued ticket, Void 409
- OXFDMD · 79706_TC-SPLIT-SEC-02 · UAE · reissued ticket, Void 409
- OYGSXJ · 79707_TC-SPLIT-INT-04 · UAE · reissued ticket, Void 409
- OXDRXC · 79708_TC-SPLIT-INT-05 · UAE · reissued ticket, Void 409
- OPBETO · 79709_TC-SPLIT-INT-06 · UAE · reissued ticket, Void 409
- SHNOKE · 79710_TC-SPLIT-INT-07 · UAE · reissued ticket, Void 409
- OPGCNT · 79711_TC-SPLIT-INT-08 · UAE · reissued ticket, Void 409
- SLTKPZ · 79712_TC-SPLIT-INT-09 · UAE · reissued ticket, Void 409
- SMEZSI · 79713_TC-SPLIT-REG-04 · UAE · reissued ticket, Void 409
- SLGVTQ · 79714_FLOW-V2-RI-SPLIT-01 · UAE · reissued ticket, Void 409
- OYGEMU · 79715_FLOW-V2-RI-SPLIT-02 · UAE · reissued ticket, Void 409
- OZSODZ · 79716_FLOW-V2-RI-SPLIT-03 · UAE · reissued ticket, Void 409
- OYDNQH · 79717_FLOW-V2-RI-SPLIT-04 · UAE · reissued ticket, Void 409
- SLNVFC · 79719_FLOW-V2-RI-SPLIT-06 · UAE · reissued ticket, Void 409
- OPGBYF · FLOW-V2-RI-PW-02 · UAE · reissued ticket, Void 409
- OYHXEN · FLOW-V2-RI-PW-05 · UAE · reissued ticket, Void 409
- SJZCXN · FLOW-V2-RI-PW-07 · UAE · reissued ticket, Void 409
- OONRGZ · FLOW-V2-RI-PW-08 · UAE · reissued ticket, Void 409
- OYSKMS · FLOW-V2-RI-PW-10 · UAE · reissued ticket, Void 409
- OYFZWC · FLOW-V2-RI-PW-11 · UAE · reissued ticket, Void 409
- QVKWGD · _smoke_GF-POS-01 · UAE · reissued ticket, Void 409
- OYQFER · smoke 79421 (_smoke_tc/) · UAE · reissued ticket, Void 409

## Paths

- Evidence: `retests/gulfair_reissue_ne6_2026-12-14/<case>/` (`NN_<Step>_req_res.json`, `_chain.md`, `_result.json`)
- #66441 attachments: `retests/gulfair_reissue_ne6_2026-12-14/story_66441_attachments/` (credential values redacted in the local copies)
- Timing: `_timing.jsonl`; calls: `_run_calls.jsonl`, `_probe_calls.jsonl`
- Runner: `reissue/harness/gf/run_ne6.mjs`; reports: `reissue/harness/gf/make_report.js`, `make_md.mjs`; coverage: `coverage_66441.mjs`; scan: `secret_scan.mjs`
- Credential scan (gf/secret_scan.mjs: known staging key, ADO PAT, Notion token + x-api-key/bookingToken/Bearer/JWT/agency-id/security-header patterns), 2026-12-14 final: 4,418 files (all case folders, TC/, _tc_superseded/, _smoke_tc/, every run log, coverage, bugs, Notion check, sweep, SUMMARY, the 3 reports and the gf harness), 0 findings. story_66441_attachments/ (copies of files attached to ADO #66441 by others) is not evidence of this run and is not scanned.
