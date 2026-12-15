# 79714_FLOW-V2-RI-SPLIT-01 - FLOW-V2-RI-SPLIT-01 - One of two adults moves to a new date on a new PNR end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-SPLIT-01; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053207","PAX2":"722137053208"} after {"PAX1":"722137053083","PAX2":"722137053210"}; r
- PNRs: SLGVTQ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Integration | Eligibility before the split (isSplitSupported) | INFO | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| 3 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 4 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053207","PAX2":"722137053208"} after {"PAX1":"722137053083","PAX2":"722137053210"}; reissued PAX1,PAX2; Exchange pnr SLGVTQ (parent SLGVTQ); originalPnr absent |
| 5 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr SLGVTQ; parent SLGVTQ; originalPnr absent |
| 6 | Eligibility | Integration | Eligibility after the Exchange (same PNR, no new PNR) | INFO | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3432 | 90a233b2-96c1-4e10-b3ff-af52e7d659f3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4932 | f3a964ac-0621-404f-a2e4-d38649bd7fc3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | 8b996bc0-f9ae-45b3-99f2-efa573b379a8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40413 | 1e78a898-31ab-41a1-9e94-a215e9465469 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10345 | e36424d8-35f0-4c71-ae26-f77f507414dd | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4759 | ab398af5-a999-46eb-9aae-a0ad8d1b1114 | 06_Eligibility_req_res.json |
| 7 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10986 | 88a3fa1e-cdc4-43b1-973b-162cf2e11c7f | 07_Retrieve_BeforeSplit_req_res.json |
| 8 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 10563 | e11360f9-fcde-4bdf-b3f1-62481ff4d1f1 | 08_Reshop_Split_req_res.json |
| 9 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9265 | 5a749f98-314f-4665-9147-ef25e294602c | 09_Reprice_Split_req_res.json |
| 10 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 36756 | 53eb8efd-f6fe-4ae6-9a73-dd2d86ee46df | 10_Exchange_Split_req_res.json |
| 11 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9614 | c665c20b-c123-4641-b07d-8fdd6823d617 | 11_Retrieve_AfterSplit_req_res.json |
| 12 | Eligibility_AfterExchange | POST api/v2/Reissue/Eligibility | 200 | 5495 | 1f7181a6-f3e9-423e-91a2-83b960d05c57 | 12_Eligibility_AfterExchange_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLGVTQ / gdsPNR "" (Book, UAE); tickets GF-722137053207(Booked), GF-722137053208(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup SLGVTQ: first Void 409 (cid d9cdd6f3-ddf6-4523-b965-959a196fa9bc), retry after 20 s 409 (cid 5b1d5be0-621d-4ae7-a118-9e066344bd55)
- cleanup SLGVTQ: Void 409 cid 5b1d5be0-621d-4ae7-a118-9e066344bd55 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
