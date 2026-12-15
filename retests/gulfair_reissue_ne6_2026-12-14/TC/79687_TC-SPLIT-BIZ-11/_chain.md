# 79687_TC-SPLIT-BIZ-11 - TC-SPLIT-BIZ-11 - The Exchange amount equals the split Reprice amount

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-11; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053222","PAX2":"722137053223"} after {"PAX1":"722137053301","PAX2":"722137053225"}; r
- PNRs: OYHMVF (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053222","PAX2":"722137053223"} after {"PAX1":"722137053301","PAX2":"722137053225"}; reissued PAX1,PAX2; Exchange pnr OYHMVF (parent OYHMVF); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYHMVF; parent OYHMVF; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3574 | c3a3d3f1-3a5a-4d9a-b1ab-b5d4f2850426 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5257 | eaaa1a73-2fe3-4e1a-abf5-5b3651c50e47 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | 77672163-1614-4297-a719-cca8cc583768 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42857 | e30e7ad3-e2e2-4d58-b39a-ceaaf13f72b3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11943 | bf1d2696-09d8-4ddd-9be4-b78c2bc84d6c | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11230 | 2fafa1e6-f861-4146-b98d-ed11921bd1fe | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 10555 | 3ca5cc4a-9568-440d-ba6f-274f9b6ff4dd | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9157 | 103d6a44-6ac8-4b96-a084-c5ad78136361 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 33980 | 253759d6-8e9c-48a2-9d22-c5dcaa153b30 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 8902 | 9eefb3fc-d135-4b63-92ed-632dd6cbcc30 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHMVF / gdsPNR "" (Book, UAE); tickets GF-722137053222(Booked), GF-722137053223(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OYHMVF: first Void 409 (cid 98c12522-174b-47bc-b541-709db58b5b93), retry after 20 s 409 (cid f82b6ae6-8f83-4fcf-aee9-9417212d4a1a)
- cleanup OYHMVF: Void 409 cid f82b6ae6-8f83-4fcf-aee9-9417212d4a1a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
