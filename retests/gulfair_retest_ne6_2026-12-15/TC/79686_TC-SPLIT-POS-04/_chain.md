# 79686_TC-SPLIT-POS-04 - TC-SPLIT-POS-04 - A split Exchange returns the new PNR in pnr and the parent PNR in originalPnr

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053473","PAX2":"722137053474"} after {"PAX1":"722137053587","PAX2":"722137053588"}; r
- PNRs: RYWLQO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053473","PAX2":"722137053474"} after {"PAX1":"722137053587","PAX2":"722137053588"}; reissued PAX1,PAX2; Exchange pnr RYWLQO (parent RYWLQO); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr RYWLQO; parent RYWLQO; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6346 | e10a39f1-9012-40db-aad9-2edd4bb992ca | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5941 | 86246f8d-fcd4-45e7-87da-e44d28345462 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 721 | d37793f1-0c8a-4411-bd6e-ea434d102bfd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 50981 | bfeb7f04-d479-42d3-992a-a940373c5d1e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12206 | ae938b2b-119d-4d78-af40-56397a221109 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11242 | 73e4dcc9-c480-4668-ab95-7ef863b16607 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12496 | d86d66ef-e1d9-40fe-b1b7-162066c3e2f5 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9498 | 7ea811dd-4cc4-4f2f-aab5-f12529c641bc | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 39420 | d115cd79-033a-4742-99e8-778abd4315e3 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 13191 | bf6611ba-8239-49d0-acc5-c86dd685dcab | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RYWLQO / gdsPNR "" (Book, UAE); tickets GF-722137053473(Booked), GF-722137053474(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup RYWLQO: first Void 409 (cid aa1793a3-81e9-4a35-9faa-a28ffdbd3107), retry after 20 s 409 (cid b440215b-5807-4a5a-b42a-3e5e4f5cdff4)
- cleanup RYWLQO: Void 409 cid b440215b-5807-4a5a-b42a-3e5e4f5cdff4 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
