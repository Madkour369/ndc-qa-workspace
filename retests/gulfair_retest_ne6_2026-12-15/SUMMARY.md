# Gulf Air retest of all Notion GF-BUG cards on the ne6 Container App (2026-12-15)

- Host: `https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`. Supplier GulfAir (TPConnects), credentialsSelector UAE. GF-BUG-13 needs EGY and was run with EGY. API v2.
- Notion Issue Tracking DB: 25 Gulf Air cards (GF-BUG-01..25), no others. Statuses before the retest: Testing 6 (01, 02, 05, 06, 14, 19: developer reports a fix in code), Won't fix 19. Statuses were not changed.
- Run: 2026-12-15 09:13:07-09:32:57 UTC. 8 suite cases (`run_ne6.mjs`) and 32 standalone #66441 cases (`run_tc.mjs`, workers 61-66). Each case booked its own fresh PNR from Search. GF-VAL-01 was re-run once because its first Book got a one-off supplier 409 "400: Error occurred while getting response from GF supplier"; that attempt is in `_superseded/`.
- Grading (`reissue/harness/gf/retest_grade_20261215.mjs` -> `_bug_verdicts.json` / `.md`): a bug counts as **Fixed** only when every check that failed for it on 2026-12-14 (same case, same check) now passes. GF-BUG-08 and GF-BUG-17 were graded from the call logs of every booking in the run.

| Bug | Sev | Notion status | Live verdict | What the retest shows | ADO #83678 action | Notion action | Key Correlation IDs |
|---|---|---|---|---|---|---|---|
| GF-BUG-01 | High | Testing | **Not Fixed** | FAIL: booked ECONOMY SMART; reshop penalty 0; reprice penalty 0 | None (not fixed) | Retest comment added (200) | Reshop=16a80201-a7f9-43ca-836e-4ddcb4892870; Reprice=e3a31724-3ac1-4488-9641-431fbd943ca9 |
| GF-BUG-02 | High | Testing | **Not Fixed** | FAIL: 15/20: new 140/0 vs orig 560/360 -> diff -420/-360, got 140/0; new 2430/345 vs orig 560/36 | None (not fixed) | Retest comment added (200) | Reshop=31f958df-d83b-4693-8e9c-bfefcafad774; Reshop=a1531cc3-6250-4142-8e40-18e779e461a1 |
| GF-BUG-03 | High | Won’t fix | **Not Fixed** | FAIL: HTTP 200 | None (not fixed) | Retest comment added (200) | Reshop_A_D+37=ca2bb1f8-e4c2-4fdd-82b3-5996fde9a9a8; Reshop_B_D+41=76eb77af-b95e-426b-9655-dbb49b486b19 |
| GF-BUG-04 | High | Won’t fix | **Not Fixed** | FAIL: Reshop 409 raw=true; Reshop 409 raw=true; Eligibility 400 raw=false | None (not fixed) | Retest comment added (200) | Reshop_D+361_SupplierError=fcae9b86-4ba9-44fc-b5a4-36ac9afdb3f2; Reshop_ZZZ_SupplierError=7936ce19-2a57-484d-8423-6a4d3b36f245 |
| GF-BUG-05 | Medium | Testing | **Not Fixed** | FAIL: 20/20 differ; e.g. ECONOMY SMART reshop 0 vs search 920; ECONOMY FLEX reshop 140 vs search | None (not fixed) | Retest comment added (200) | Reshop=b7965c25-cc71-4578-a426-e0680d085bb5; Search_SameDay_Reference=9b8b7daa-73f2-4f25-9ed1-5b9ec1934b60 |
| GF-BUG-06 | Medium | Testing | **Not Fixed** | FAIL: 0/20 offers; priceClasses 4 | None (not fixed) | Retest comment added (200) | Reshop=d3c1fc6c-f29f-4e7c-84c7-7df8b8ba18af; Retrieve_BeforeReissue=a7fa4c78-bcbe-47ed-b518-917036a17821 |
| GF-BUG-07 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available; | None (not fixed) | Retest comment added (200) | Retrieve_BeforeReissue=05bd006f-2b1a-4449-b33d-fab8b0650fe6; Reshop=8dbcd01a-da6a-47eb-8acb-a54888dfd497 |
| GF-BUG-08 | Medium | Won’t fix | **Fixed** | 36 fresh bookings voided before any Exchange: voidCapability on the first Retrieve ["FullVoidOnlyAllowed"]; 0 said VoidNotAllowed but Void r | Created **#84169** (child of #83678, Ahmed Aboraya, Resolved/Fixed, 27 files) | Retest comment added (200) | PBUFVY: Retrieve f526166b-4dbd-4b7c-87cf-9510d3523001, Void c0093835-2a9f-4e7d-b87f-1cec24aa1ddf; RZUANK: Retrieve 5c15f6a5-cbc6-4f0a-ac88-9df08c0e6045, Void 389138e4-64e1-4464-b5c6-3935f2cb8e55 |
| GF-BUG-09 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 200 | None (not fixed) | Retest comment added (200) | Reshop_NEG-06=2f7ddfcb-ff73-467a-aaf2-9379f60a25b3; Reshop_ADT1=adffb794-d48c-4722-b252-b7cca68322bf |
| GF-BUG-10 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 200 | None (not fixed) | Retest comment added (200) | Retrieve_BeforeReissue=cbc54200-af45-49b2-bc3a-6a96e53159e7; Reshop=45532369-4442-45cf-92a2-92ffd1f3960e |
| GF-BUG-11 | Medium | Won’t fix | **Not Fixed** | FAIL: unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât  | None (not fixed) | Retest comment added (200) | Eligibility_UnknownPnr=316eb8d5-2c12-43f1-9691-a549a8492d33; Eligibility_RealPnr_WrongToken=7acfde66-2280-45f4-8126-0c36b0f69e0f |
| GF-BUG-12 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available; 0 offers | None (not fixed) | Retest comment added (200) | Reshop_DXB-LYR=0aa52702-1707-47b0-b3ae-fd3e28275f5a; Reshop_lowercase_airports_dxb_bah=9c7519f3-7cc4-4f88-b8a1-dccbe0ad9f82 |
| GF-BUG-13 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / ERR.SP.PROVIDER_ERROR: Unable to switch t | None (not fixed) | Retest comment added (200) | Search=92bc5ada-c7c0-48af-8b19-d46d83990570; FareConfirm=77c2be62-411f-4e0b-a97c-6584fac8072e |
| GF-BUG-14 | Low | Testing | **Not Fixed** | FAIL: reprice marketingFlightNumber "501" / exchange "0501" | None (not fixed) | Retest comment added (200) | Retrieve_BeforeReissue=a7fa4c78-bcbe-47ed-b518-917036a17821; Eligibility=1d228f74-dc93-463e-b199-bdc8ad19b96d |
| GF-BUG-15 | Low | Won’t fix | **Not Fixed** | FAIL: 1/1 dangling | None (not fixed) | Retest comment added (200) | Retrieve_BeforeReissue=e5cd65cb-60a1-45fb-9cd0-4fb446e5eb03; Eligibility=a713670c-1028-4f82-b7ee-43d814801d03 |
| GF-BUG-16 | Low | Won’t fix | **Not Fixed** | FAIL: HTTP 200 | None (not fixed) | Retest comment added (200) | Eligibility_VAL-04=5e36b115-9ba8-44fc-a928-1cfba8d7325f; Eligibility_Empty_pnr=e5d7d8cd-ff6f-4e44-b63b-7083bdb643b7 |
| GF-BUG-17 | Low | Won’t fix | **Not Fixed** | 36 Retrieves after a successful Void: 36 returned 4xx (409 [{"Name":"OK","Value":"Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1"}]),  | None (not fixed) | Retest comment added (200) | PBUFVY: Retrieve 73a465a3-cf6e-4133-ba1c-ef60cbf348e2; RZUANK: Retrieve 550750ab-eafa-48b7-abf0-0154fced80af |
| GF-BUG-18 | Medium | Won’t fix | **Not Fixed** | FAIL: before [{"id":"PAX2","parent":"PAX1"}] / after [{"id":"PAX2","parent":null}] | None (not fixed) | Retest comment added (200) | Retrieve_BeforeReissue=58638b70-8fe1-4e07-ab94-5cb25b14e591; Reshop=6669ee54-d28c-46a4-94ab-13b3b9234548 |
| GF-BUG-19 | Low | Testing | **Fixed** | PASS: HTTP 200; departure days 2027-01-11 | Created **#84170** (child of #83678, Ahmed Aboraya, Resolved/Fixed, 9 files) | Retest comment added (200) | Reshop_time_2330=a68973ad-84a5-49a5-9d5a-395357d5cba8; Reshop_offset_plus4=3673175d-1adb-42d2-99ff-01b0a0a3a2a5 |
| GF-BUG-20 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 409 OperationNotSupported / This action is not currently supported by the selected su | None (not fixed) | Retest comment added (200) | Reshop_VAL-17=01a8f84e-47cb-413c-9a5c-cb8c8285725a; Eligibility_supplier_gulfair=c80bb7dc-266f-4640-94a8-7514655a49c4 |
| GF-BUG-21 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 200 | None (not fixed) | Retest comment added (200) | B_Retrieve_Before=6c173107-0a58-470a-9ae0-c59565f97fa9; Void_A_with_B_tickets=95b2b495-8614-49e6-a59d-fffc13afb9e4 |
| GF-BUG-22 | High | Won’t fix | **Not Fixed** | FAIL: HTTP 200; 20 offers priced for ADTx2 | None (not fixed) | Retest comment added (200) | Retrieve_BeforeSplit=73e4dcc9-c480-4668-ab95-7ef863b16607; Reshop_Split=d86d66ef-e1d9-40fe-b1b7-162066c3e2f5 |
| GF-BUG-23 | Medium | Won’t fix | **Not Fixed** | FAIL: HTTP 200; offer passenger types ADT,INF | None (not fixed) | Retest comment added (200) | Reshop=893f165f-ce9e-46ad-bfd0-a2eeeadf422f |
| GF-BUG-24 | Low | Won’t fix | **Not Fixed** | FAIL: 0/10 Economy offers (cabins: BUSINESS) | None (not fixed) | Retest comment added (200) | Reshop=33fff65d-d37c-4d80-aab4-413d4377927d |
| GF-BUG-25 | Low | Won’t fix | **Not Fixed** | FAIL: HTTP 200 17053 ms  | None (not fixed) | Retest comment added (200) | Reshop_5MB_body=d0c75611-3a6d-46eb-9126-fa32b4401290; Reshop_5000_searchCriteria=c2d37947-a750-496c-8954-9c3f4fb00c2d |

## Active PNRs (reissued tickets, Void refused with 409 per GF-BUG-07; need manual cancellation)

- RXSZSF · GF-POS-01 · UAE · tickets 722137053480(Booked) · Retrieve fe308ca2-ea86-45db-9b2e-d5baca6e5c03
- PIURRY · GF-POS-06 · UAE · tickets 722137053491(Booked) · Retrieve cbe5d911-a407-43d0-ad29-8956039ccb94
- RXNOKL · GF-COM-01 · UAE · tickets 722137053607(Booked) · Retrieve 41c646db-06e9-4666-80fc-2c8ef4e66cc7
- RODGYH · GF-NEG-01 · UAE · tickets 722137053487(Booked) · Retrieve 3dded664-3add-4033-84fe-df4bf007a1d0
- RYWLQO · 79686_TC-SPLIT-POS-04 · UAE · tickets 722137053587(Booked),722137053588(Booked) · Retrieve 2c3b9727-a212-4e73-ac78-cffa526e9323
- PBTBUX · 79629_TC-EXCHANGE-SEC-08 · UAE · tickets 722137053481(Booked) · Retrieve c1a7215b-2422-41a9-b162-7148673c08f3
- RXRGEE · 79538_TC-EXCHANGE-INT-02 · UAE · tickets 722137053585(Booked) · Retrieve c7462181-0159-4283-b564-264192084074
- PAHMBQ · 79446_TC-EXCHANGE-NEG-02 · UAE · tickets 722137053586(Booked) · Retrieve 33a575af-2507-43bc-8e29-3ab46f5409b9
- PAPHTZ · 79644_TC-EXCHANGE-BIZ-01 · UAE · tickets 722137053589(Booked),722137053590(Booked) · Retrieve 8a94a6c5-a233-427a-abcd-09d74f261894
- RWZXSJ · 79589_TC-RETRIEVE-BIZ-07 · UAE · tickets 722137053482(Booked) · Retrieve 0dd30e77-d30e-4027-920d-1eec17c57f60

46 bookings were made in total: 36 were voided the same day (Void 200) and 10 remain active (list above, `_tc_active_pnrs.json`, `tc_cleanup_sweep.log`). The final sweep ran one more Retrieve and Void on each; every Void returned 409.

## Files

- `_bug_verdicts.json` / `_bug_verdicts.md` (per-check grading), `_ado_result.json` (#84169, #84170), `_notion_result.json` (25 comments), `_active_pnrs.json`, `_tc_active_pnrs.json`, `tc_cleanup_sweep.log`
- Scripts: `reissue/harness/gf/retest_grade_20261215.mjs`, `retest_ado_20261215.mjs`, `retest_notion_20261215.mjs`; `tc_sweep.mjs` gained the optional `SWEEP_FILES` / `SWEEP_VOID_ALL` env switches.
- No other ADO item was touched: #75271 / #75278 (older Gulf Air bugs, Closed) and #83724 / #83725 were left as they were.
