# Gulf Air ne6 retest 2026-12-15: KSA credentials only

- Host: ne6 Container App https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ · supplier GulfAir (TPConnects) · **credentialsSelector KSA (SAR) only** · API v2
- Run: 2026-12-15T11:25:34Z to 2026-12-15T11:42:07Z (ne6 returned 502/503 until 11:24 UTC; no booking was made before it recovered)
- Selectors sent (from the call logs): {"KSA":556,"XXX":2,"(none)":2}. "XXX" and "(none)" are the invalid-selector and missing-selector negative tests. UAE and EGY were blocked before sending by reissue/harness/gf/ksa_only_guard.mjs (0 blocked attempts).
- Same cases, routes (DXB-BAH etc.) and grading as the 09:13 UTC UAE run; only the selector changed. GF-CAP-02 (EGY selector) excluded, so GF-BUG-13 is not testable under KSA.
- Grading: a bug is Fixed only if every check that failed for it on 2026-12-14 now passes (reissue/harness/gf/retest_grade_ksa_20261215.mjs; UAE/KSA and AED/SAR tokens normalised when matching check names).

| Bug | Notion status (unchanged) | KSA verdict | ADO #83678 | Notion | Key Correlation IDs |
|---|---|---|---|---|---|
| GF-BUG-01 | Testing | Not Fixed | none | comment 200 | Reshop=3ae665c4-88fa-4b4b-9285-a66dc924ca40; Reprice=e1d6fc89-9996-44d9-927d-b796d60affa6 |
| GF-BUG-02 | Testing | Not Fixed | none | comment 200 | Reshop=206b9ee1-109c-46ab-bb31-6d7c0ebbcf1e |
| GF-BUG-03 | Won’t fix | Not Fixed | none | comment 200 | Reshop_A_D+37=d47d5c25-f2e2-45de-b469-59321e027301; Reshop_B_D+41=7dce2707-e955-4269-8fa7-650a1e2ee545 |
| GF-BUG-04 | Won’t fix | Not Fixed | none | comment 200 | Reshop_D+361_SupplierError=232ab134-c9d8-4ffa-b762-930d823f7662; Reshop_ZZZ_SupplierError=8804d55f-d75b-4942-afb0-f19eb80fd2ec |
| GF-BUG-05 | Testing | Not Fixed | none | comment 200 | Reshop=477d8377-3f32-442c-b7df-3b996b035dcf; Search_SameDay_Reference=1eb773ea-8c53-4a3a-9714-1ad8f7e5d855 |
| GF-BUG-06 | Testing | Not Fixed | none | comment 200 | Reshop=552a7ad9-b015-4c90-aa59-d4fb2459baef |
| GF-BUG-07 | Won’t fix | Not Fixed | none | comment 200 | Retrieve_BeforeReissue=fcd32cfe-671e-4149-90cc-b4ceb2b40f36; Reshop=da432b45-2c46-4a69-a697-cba6aee8a055 |
| GF-BUG-08 | Won’t fix | Fixed | #84169 kept (Resolved, Ahmed Aboraya); KSA comment + 26 files | comment 200 | PAOAHK: Retrieve ab781eed-62ff-4f81-a693-f88d28561a29, Void 91ca41d2-1989-4e09-98f5-8a0e7b54e98e |
| GF-BUG-09 | Won’t fix | Not Fixed | none | comment 200 | Reshop_NEG-06=1891e377-e796-47d2-a4a9-7227bec85367 |
| GF-BUG-10 | Won’t fix | Not Fixed | none | comment 200 | Retrieve_BeforeReissue=8fab01c3-b741-47c4-b28c-3d80f28095b0; Reshop=c242982a-f2d9-4326-923d-004598070c4f |
| GF-BUG-11 | Won’t fix | Not Fixed | none | comment 200 | Eligibility_UnknownPnr=c207ea10-f543-4dfb-a863-c3575cf4fa4d; Eligibility_RealPnr_WrongToken=4af7a354-f550-4753-8662-639b1de58c7e |
| GF-BUG-12 | Won’t fix | Not Fixed | none | comment 200 | Reshop_DXB-LYR=c1cadd8f-80b8-46aa-9cc8-5798adc1b551 |
| GF-BUG-13 | Won’t fix | Not testable under KSA | none | comment 200 | - |
| GF-BUG-14 | Testing | Not Fixed | none | comment 200 | Retrieve_BeforeReissue=26fc5596-5aea-45df-a8a7-805ac316f2a4; Eligibility=4eabafb6-67f1-49d0-a1e8-cb00b9f0c5f8 |
| GF-BUG-15 | Won’t fix | Not Fixed | none | comment 200 | Retrieve_BeforeReissue=ec0d10fe-8122-4e04-92e0-2aa5483ca759; Eligibility=75326e50-42ad-4b3f-9202-39ea7c342724 |
| GF-BUG-16 | Won’t fix | Not Fixed | none | comment 200 | Eligibility_VAL-04=6668c915-f76e-4c45-bd06-3585f213a31c |
| GF-BUG-17 | Won’t fix | Not Fixed | none | comment 200 | PAOAHK: Retrieve 9538a3fe-6846-4e47-a631-9e0672309983 |
| GF-BUG-18 | Won’t fix | Not Fixed | none | comment 200 | Retrieve_BeforeReissue=467f44c6-5bf8-420b-8c2a-0b8b40f4f857; Reshop=6e54d4d2-ce32-49fa-a6b1-29a5328ebd5c |
| GF-BUG-19 | Testing | Fixed | #84170 kept (Resolved, Ahmed Aboraya); KSA comment + 8 files | comment 200 | Reshop_time_2330=eb7ba89c-1f15-4513-a263-baf412dad0bb; Reshop_offset_plus4=73cac62d-b08c-4b70-8025-9f81a84ab972 |
| GF-BUG-20 | Won’t fix | Not Fixed | none | comment 200 | Reshop_VAL-17=c79109c5-d9bd-4314-b90c-0b0d13474d74 |
| GF-BUG-21 | Won’t fix | Not Fixed | none | comment 200 | B_Retrieve_Before=378cecea-ea2a-442b-9d36-99f8d3eb4c76; Void_A_with_B_tickets=96b85799-e6ff-4487-b015-3a4a3c42a651 |
| GF-BUG-22 | Won’t fix | Not Fixed | none | comment 200 | Retrieve_BeforeSplit=c0321a90-77d2-4649-9437-8aa36a81f26e; Reshop_Split=838fde99-3932-4d53-a3cf-8755fb92f5a2 |
| GF-BUG-23 | Won’t fix | Not Fixed | none | comment 200 | Reshop=adcb6126-2b3b-4032-bb52-a44874178998 |
| GF-BUG-24 | Won’t fix | Not Fixed | none | comment 200 | Reshop=8cd13903-d290-4848-9b78-80e8e67e09bf |
| GF-BUG-25 | Won’t fix | Not Fixed | none | comment 200 | Reshop_5MB_body=568ecf67-f0ac-4d0f-8084-e33795ef7328; Reshop_5000_searchCriteria=aa4a9ad8-9c16-420f-af8b-6f7108e577a2 |

## PNRs

46 bookings, all under KSA; 36 voided the same day. **10 remain active** (reissued tickets; Void 409 in the final sweep, GF-BUG-07):

| PNR | Case | Sweep Void |
|---|---|---|
| ROYUQE | GF-POS-01 | Void 409 cid 713dc798-5361-49da-a9b3-fc1a670957bf NDC-INT-UNC-Z9999 Error description not available |
| RVFUZT | GF-POS-06 | Void 409 cid 30a108d5-2c7f-4287-84b6-335a8c247741 NDC-INT-UNC-Z9999 Error description not available |
| RNFSAL | GF-COM-01 | Void 409 cid 99a7129b-3b85-4476-961e-25e252897954 NDC-INT-UNC-Z9999 Error description not available |
| RSBTXD | GF-NEG-01 | Void not allowed on exchanged ticket. Please contact airline |
| PALXHU | 79686_TC-SPLIT-POS-04 | Void 409 cid 4267f9e7-1737-4547-bd2e-a44d7ff69cbf NDC-INT-UNC-Z9999 Error description not available |
| RXYURS | 79629_TC-EXCHANGE-SEC-08 | Void not allowed on exchanged ticket. Please contact airline |
| PANNZK | 79538_TC-EXCHANGE-INT-02 | Void 409 cid 6ea80c37-e64b-4503-b818-e57ae2b4400b NDC-INT-UNC-Z9999 Error description not available |
| PBRVCV | 79446_TC-EXCHANGE-NEG-02 | Void 409 cid 577cdabd-d9a8-43b5-9347-4d09e6e2d981 NDC-INT-UNC-Z9999 Error description not available |
| RNQSRZ | 79644_TC-EXCHANGE-BIZ-01 | Void 409 cid 237a3812-8cd8-430e-8462-6fdd342a8d55 NDC-INT-UNC-Z9999 Error description not available |
| PANZKT | 79589_TC-RETRIEVE-BIZ-07 | Void 409 cid 21d4cf7e-a171-41e7-a940-5829834f06ea NDC-INT-UNC-Z9999 Error description not available |

## Notes

- Cross-selector checks in GF-NEG-01 ("other_valid_selector_KSA_on_UAE_booking") and 79686 ("UAE booking addressed with credentialsSelector KSA") ran KSA-on-KSA and are not applicable to a KSA-only run; neither is graded for any bug.
- "Won't fix" cards are kept as reported findings; each comment states QC does not dismiss them as non-bugs.
- Files: _bug_verdicts.md/.json, _ado_result.json, _notion_result.json, _tc_active_pnrs.json, tc_cleanup_sweep.log, run/tc consoles and call logs, one folder per case.
