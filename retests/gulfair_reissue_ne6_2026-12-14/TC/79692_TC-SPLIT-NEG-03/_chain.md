# 79692_TC-SPLIT-NEG-03 - TC-SPLIT-NEG-03 - A second Exchange of the same split offer is rejected and does not split again

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-SPLIT-NEG-03; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053154","PAX2":"722137053155"} after {"PAX1":"722137053164","PAX2":"722137053165"}; r | HTTP 200
- PNRs: OXVKDK (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053154","PAX2":"722137053155"} after {"PAX1":"722137053164","PAX2":"722137053165"}; reissued PAX1,PAX2; Exchange pnr OXVKDK (parent OXVKDK); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OXVKDK; parent OXVKDK; originalPnr absent |
| 5 | Exchange | Negative | second Exchange of the same offer rejected (GF-BUG-10) | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1691 | ead6b14a-010e-48b2-88bc-a02099f79162 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5295 | 1d29f06f-b608-4540-86a2-b2c163ba9e76 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | 43b9bb04-83a9-4d85-ae52-2f6f72694604 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45988 | 05ad9231-0d85-4854-9f0e-490c2a8876a5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11053 | f257897a-9f2d-49fb-8d29-727e5ef4aecf | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12232 | 37b20632-7b7c-4a37-a1cc-f674111b6149 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12001 | c88a5092-7ce9-4252-ada9-e213f1084ee6 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9151 | e7a5d2f9-c13a-42f1-b348-8681de5d92b9 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 41116 | 047fa4ff-9d5c-4268-8444-9e2ec490b0d1 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10640 | 4954ce3e-c3ae-49f5-bc9f-f090a382210f | 10_Retrieve_AfterSplit_req_res.json |
| 11 | Exchange_Second | POST api/v2/Reissue/Exchange | 200 | 27369 | c939942c-0cf9-4967-9dc7-835418c58115 | 11_Exchange_Second_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXVKDK / gdsPNR "" (Book, UAE); tickets GF-722137053154(Booked), GF-722137053155(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OXVKDK: first Void 409 (cid 7a1ae9da-cc7f-47f4-b6d0-b180def7959e), retry after 20 s 409 (cid 29a36fcd-cb89-4754-a90b-e38dd06b2c00)
- cleanup OXVKDK: Void 409 cid 29a36fcd-cb89-4754-a90b-e38dd06b2c00 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
