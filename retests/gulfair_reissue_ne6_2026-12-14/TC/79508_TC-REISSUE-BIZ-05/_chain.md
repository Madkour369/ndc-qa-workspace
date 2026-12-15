# 79508_TC-REISSUE-BIZ-05 - TC-REISSUE-BIZ-05 - The currency is the same in Reshop, Reprice and Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OXDMWR (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Business Rule | one currency (AED) across Reshop, Reprice, Exchange | PASS | reshop AED, reprice AED, exchange AED |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1453 | c8ac92cc-7c0f-48c7-9e3b-dd6cb0253e47 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5206 | 38ac7354-abed-4e3d-89f6-7d5887858168 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 185 | def0278f-7ecb-428a-a8fd-607ed0918b5f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40325 | fded2889-863d-4964-9027-a95301b705df | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8737 | 755e50c5-8c0f-49f7-ae12-816982d45825 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9872 | c266c40b-7d7d-4c91-88d4-699451ac7583 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11024 | 1e536142-04e6-4ab4-9e15-5e45ad35343f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8249 | 179f7038-7ade-4cb2-8774-50271b392f12 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30915 | 36650410-d6b0-47a7-8ff2-9058ec3b8baf | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXDMWR / gdsPNR "" (Book, UAE); tickets GF-722137052391(Booked)
- cleanup OXDMWR: first Void 409 (cid 9a21209b-94fd-4966-be65-334fceeb0114), retry after 20 s 409 (cid 2d133119-7e60-4e0e-8fd4-cae73e2fdb3b)
- cleanup OXDMWR: Void 409 cid 2d133119-7e60-4e0e-8fd4-cae73e2fdb3b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
