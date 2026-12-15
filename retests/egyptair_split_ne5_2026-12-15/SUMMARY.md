# EgyptAir Split on ne-5: exploration, CSV test cases, live run (2026-12-15)

- Host: https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ · supplier EgyptAir (MS) · credentialsSelector EGY · API v2. ne-5 returned 502 until 12:01 UTC.
- Exploration (explore/EXP-01, EXP-02): split = Reissue Reshop/Reprice/Exchange with passengers[].paxIds. Retrieve.isSplitPnrSupported = false on ticketed and held bookings; Eligibility returns only {"isChangeable":true} (no isSplitSupported; ne4 2026-12-08 returned isSplitSupported:false and rejected a partial Reshop with 409 BUSINESS_CONFLICT). Passenger ids start at PAX2; INF carries parentPaxRefId. Adult+infant names with the same surname must stay <= 57 characters (AddPassengerDetails 400). Hold + CancelAfterHold works.
- CSV: egyptair_split_test_cases.csv (46 cases from reissue/harness/ms/split_cases.mjs; ADO #66441 split test-case refs); results: egyptair_split_test_results.csv.
- Run: 2026-12-15T12:11:46Z to 2026-12-15T12:22:53Z (6 workers; MS-SPL-CAP-01 re-run 12:2x after a harness counting fix, no booking). Verdicts: {"PASS":17,"FAIL":29}.
- Grading: each booking's advertised split capability is read at run time; EgyptAir advertises none, so partial selections are graded against "supplier without split support" (409, nothing priced/exchanged, 79699).

## Results

| TC | Type | Verdict | Linked bug | Summary |
|---|---|---|---|---|
| MS-SPL-BND-01 | Boundary | PASS |  | Reshop_100PaxIds 400 |
| MS-SPL-BND-02 | Boundary | FAIL | SPLIT-01 | HTTP 200; 9 passengers priced |
| MS-SPL-CAP-01 | Positive | PASS |  | 16 offers |
| MS-SPL-CAP-02 | Positive | PASS |  | isSplitPnrSupported false |
| MS-SPL-CAP-03 | Positive | FAIL | SPLIT-03 | Eligibility {"isChangeable":true} |
| MS-SPL-CAP-04 | Negative | PASS |  | Eligibility HTTP 200; split 409; cancel 200 |
| MS-SPL-E2E-01 | End-to-end | FAIL | existing: raw supplier XML in errors | Void 200; Retrieve after 409 |
| MS-SPL-E2E-02 | End-to-end | FAIL | existing: raw supplier XML / reissued PNR cannot be voided | voidCapability VoidNotAllowed; Void 409 |
| MS-SPL-NEG-01 | Negative | FAIL | existing: paxIds not validated | Reshop_UnknownPaxId 200 |
| MS-SPL-NEG-02 | Negative | FAIL | existing: paxIds not validated | Reshop_EmptyPaxIds_Count1 200, Reshop_EmptyPaxIds_Count2 200 |
| MS-SPL-NEG-03 | Negative | FAIL | existing: paxIds not validated | Reshop_DuplicatePaxIds 200 |
| MS-SPL-NEG-04 | Negative | FAIL | SPLIT-02 | Reshop_Count2_OneId 200, Reshop_Count1_TwoIds 200 |
| MS-SPL-NEG-05 | Negative | FAIL | SPLIT-02 | Reshop_CHD_with_ADT_Id 200 |
| MS-SPL-NEG-06 | Negative | FAIL | existing: paxIds not validated | Reshop_EmptyStringPaxId 200, Reshop_BlankPaxId 200 |
| MS-SPL-NEG-07 | Negative | PASS |  | 200/200 |
| MS-SPL-NEG-08 | Negative | PASS |  | Reshop_NoPassengers 400 |
| MS-SPL-NEG-09 | Negative | PASS |  | Reshop_InfantOnly 400 |
| MS-SPL-NEG-10 | Negative | FAIL | SPLIT-02 | Reshop_ParentWithoutInfant 200 |
| MS-SPL-NEG-11 | Negative | FAIL | SPLIT-02 | Reshop_ChildOnly 200 |
| MS-SPL-NEG-12 | Negative | FAIL | existing: paxIds not validated | HTTP 200 |
| MS-SPL-NEG-13 | Negative | FAIL | existing: offerId of a different response | HTTP 200 |
| MS-SPL-NEG-14 | Boundary | FAIL | existing: paxIds not validated | Reshop_SpecialCharPaxId 200, Reshop_LongPaxId 200 |
| MS-SPL-NEG-15 | Negative | FAIL | existing: paxIds not validated | Reshop_ValidPlusUnknown 200 |
| MS-SPL-NEG-16 | Negative | FAIL | existing: raw supplier XML in errors | HTTP 409 NDC-INT-BYP-A0003 / Reservation is already cancelled. / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 |
| MS-SPL-NEG-17 | Negative | FAIL | existing: EGY booking under UAE/KSA | Reshop_Split_SelectorUAE 200 |
| MS-SPL-NEG-18 | Negative | PASS |  | Reshop_Split_NoApiKey 401 |
| MS-SPL-NEG-19 | Negative | PASS |  | Reshop_Split_SelectorXXX 400, Reshop_Split_NoSelector 400 |
| MS-SPL-NEG-20 | Negative | PASS |  | Reshop_Split_NoClientId 401 |
| MS-SPL-NEG-21 | Negative | PASS |  | Reshop_Split_SupplierGulfAir 409 |
| MS-SPL-NEG-22 | Negative | FAIL | SPLIT-02 | Reshop_Count1_NoPaxIds 200 |
| MS-SPL-NEG-23 | Negative | FAIL | SPLIT-02 | Reshop_PaxIdsNotArray 200 |
| MS-SPL-NEG-24 | Negative | FAIL | SPLIT-02 | Reshop_Infant_WrongAdult 200 |
| MS-SPL-NEG-25 | Negative | FAIL | SPLIT-02 | Reshop_SameIdTwoTypes 200 |
| MS-SPL-POS-01 | Positive | FAIL | SPLIT-01 | split Reshop HTTP 200, 16 offers priced for ADT+ADT |
| MS-SPL-POS-02 | Positive | FAIL | SPLIT-01 | Reshop 200 (ADT+ADT+ADT); Reprice 200 |
| MS-SPL-POS-03 | Positive | FAIL | SPLIT-01 | Reshop 200 (ADT+ADT+ADT); Reprice 200 |
| MS-SPL-POS-04 | Positive | FAIL | SPLIT-01 | Reshop 200 (ADT+ADT+INF); Reprice 200 |
| MS-SPL-POS-05 | Positive | FAIL | SPLIT-01 | Reshop 200 (ADT+ADT+CHD); Reprice 200 |
| MS-SPL-POS-06 | Positive | FAIL | SPLIT-01 | Exchange HTTP 200; parent tickets before {"PAX2":"772453758667(Booked)","PAX3":"772453758668(Booked)"} after {"PAX2":"772453758675(Booked)", |
| MS-SPL-POS-07 | Positive | PASS |  | split Reshop 200 |
| MS-SPL-POS-08 | Positive | FAIL | SPLIT-01 | whole penalty 3000 EGP; split Reshop 200 |
| MS-SPL-POS-09 | Positive | PASS |  | Exchange HTTP 200 |
| MS-SPL-POS-10 | Positive | PASS |  | Exchange HTTP 200 |
| MS-SPL-POS-11 | Positive | PASS |  | HTTP 200 |
| MS-SPL-POS-12 | Boundary | PASS |  | HTTP 200 |
| MS-SPL-POS-13 | Positive | PASS |  | HTTP 200 |

## Latency per endpoint (ms)

| Endpoint | calls | p50 | p90 | max |
|---|---|---|---|---|
| Search | 48 | 1325 | 4313 | 6167 |
| FareConfirm | 47 | 942 | 1469 | 2973 |
| AddPassengerDetails | 47 | 224 | 498 | 797 |
| Book | 46 | 23470 | 29144 | 35009 |
| Retrieve | 58 | 8350 | 10699 | 13017 |
| Reshop | 52 | 8349 | 10047 | 13755 |
| Eligibility | 14 | 5048 | 6360 | 6963 |
| Hold | 1 | 8511 | 8511 | 8511 |
| CancelAfterHold | 1 | 2843 | 2843 | 2843 |
| Reprice | 15 | 2977 | 3380 | 3703 |
| Void | 3 | 9178 | 15551 | 15551 |
| Exchange | 5 | 30584 | 38523 | 38523 |

## Notion (Issue Tracking, assigned to Ahmed Aboraya, Status Open)

- SPLIT-01 (High): [EgyptAir][Split][Reshop / Reprice / Exchange] – A partial paxIds selection is ignored: the whole booking is priced and reissued (unselected passengers get new tickets and are charged the penalty) — https://app.notion.com/p/EgyptAir-Split-Reshop-Reprice-Exchange-A-partial-paxIds-selection-is-ignored-the-whole-boo-43764d547cab8118af84de7a0c2d26b0
- SPLIT-02 (Medium): [EgyptAir][Split][Reshop] – The passengers block is no longer checked against the booking: fewer passengers, wrong types, a child alone, an adult without its infant or an infant with another adult are accepted (200, whole booking priced) — https://app.notion.com/p/EgyptAir-Split-Reshop-The-passengers-block-is-no-longer-checked-against-the-booking-fewer-pass-43764d547cab81cd8d53fcd2bfa1f16b
- SPLIT-03 (Low): [EgyptAir][Split][Eligibility] – Eligibility no longer returns isSplitSupported (only isChangeable); ne4 returned isSplitSupported = false — https://app.notion.com/p/EgyptAir-Split-Eligibility-Eligibility-no-longer-returns-isSplitSupported-only-isChangeable--43764d547cab81978345cc44723e1355
- SPLIT-04 (High): [EgyptAir][Void] – Void of a multi-passenger booking returns 409 "ITEM NOT VOIDED" but voids every ticket except one; the last ticket stays live and the booking becomes VoidNotAllowed — https://app.notion.com/p/EgyptAir-Void-Void-of-a-multi-passenger-booking-returns-409-ITEM-NOT-VOIDED-but-voids-every-ti-43764d547cab8141851bed8a70eae05f

Reproduction comments on existing EgyptAir cards (statuses unchanged):

- [EgyptAir][Reissue][Reshop] – paxIds are not validated: passenger ids that are not on the booking are accepted and offer — comment added
- [EgyptAir][Reissue][Eligibility] – A PNR booked under selector EGY can be read and reshopped with selectors UAE and KSA — comment added
- [EgyptAir][Reissue][Exchange] – Reprice and Exchange accept an offerId that belongs to a different response and issue th — comment added
- [EgyptAir][Reissue][Reshop / Eligibility / Exchange errors] – Error responses return the raw supplier XML (agency id, IA — comment added
- [EgyptAir][Reissue][Void after Exchange] – A reissued PNR cannot be voided: Void returns 409 supplier error (same day) — comment added

## PNRs

49 PNRs created (46 cases + exploration); 42 voided/cancelled the same day. **7 remain active** (final sweep at the end):

| PNR | Case | Reissued | Tickets left | Last action |
|---|---|---|---|---|
| ZJEXUG | MS-SPL-POS-06 | yes | 772453758675(Booked), 772453758676(Booked) | Void 409 cid 1b0314c5-aded-4e44-a402-4a6b9e9b7894 |
| ZJFMJD | MS-SPL-POS-09 | yes | 772453758737(Booked), 772453758738(Booked) | Void 409 cid a563aa7b-a887-44f7-9f4c-425eabe16805 |
| ZJH7QQ | MS-SPL-POS-10 | yes | 772453758756(Booked), 772453758757(Booked) | Void 409 cid 33fc51f6-760e-4e76-bc43-850ce031e574 |
| ZJFGYG | MS-SPL-NEG-01 | no (partial void, SPLIT-04) | 772453758682(Booked) | Void 409 cid 086086b7-6f27-4801-a411-ca69725bfb42 |
| ZJER28 | MS-SPL-NEG-25 | no (partial void, SPLIT-04) | 772453758690(Booked) | Void 409 cid b58afd63-cea0-44c1-8b8f-de3cb1903e05 |
| ZJGKWC | MS-SPL-BND-02 | no (partial void, SPLIT-04) | 772453758720(Booked) | Void 409 cid 6699bad6-d8c7-4224-8d58-4c2ad7679611 |
| ZJGZXX | MS-SPL-E2E-02 | yes | 772453758762(Booked), 772453758763(Booked) | Void 409 cid 7d54da90-7c1f-4c66-9ef7-98ee3b4c05a0 |

## Files

- reissue/harness/ms/: split_cases.mjs (case spec), split_csv.mjs (CSV writer), split_ne5.mjs (runner), split_sweep.mjs (cleanup), split_notion.mjs (Notion).
- One folder per case: NN_<Step>_req_res.json (raw staging payload; x-api-key, bookingToken, agency/agent ids redacted), _chain.md, _result.json, Cleanup_<PNR>_req_res.json.
- _calls_w*.jsonl (masked call logs), console_w*.log, cleanup_sweep.log, _active_pnrs.json, _notion_result.json.
