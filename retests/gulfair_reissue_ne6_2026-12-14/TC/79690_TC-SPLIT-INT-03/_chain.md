# 79690_TC-SPLIT-INT-03 - TC-SPLIT-INT-03 - Whether Retrieve shows the link between the parent and the new PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-03; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053117","PAX2":"722137053118"} after {"PAX1":"722137053037","PAX2":"722137053124"}; r
- PNRs: SHYPVS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053117","PAX2":"722137053118"} after {"PAX1":"722137053037","PAX2":"722137053124"}; reissued PAX1,PAX2; Exchange pnr SHYPVS (parent SHYPVS); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr SHYPVS; parent SHYPVS; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1648 | 46427daf-9499-40b3-b0b3-a4ea750efb84 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5332 | 78058b2c-80f0-4433-95fd-e6ae32486e4a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | e67c6bc8-ddb7-42ee-83e7-20e435d6186b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 50879 | c1f68576-a16d-4fd5-885a-d6adff411ded | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13228 | 8674fc22-2acb-49ad-ab8b-b7c439bcf5f1 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 18370 | 817a7ce4-7f85-4a24-bb00-4f59634f5e56 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 13441 | f6f0d92f-462f-46bc-90d1-ce56fe4ba021 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 8655 | 4317a8b9-c1c0-4405-a79a-926705c57658 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 33641 | 1ff216fc-c4fe-4752-ac7a-20af5ee0309b | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9931 | 96facb8d-4e27-410d-bbb5-3760ea999e5f | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHYPVS / gdsPNR "" (Book, UAE); tickets GF-722137053117(Booked), GF-722137053118(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup SHYPVS: first Void 409 (cid 3e9473de-14c0-43d8-b7cf-fed5a26b6662), retry after 20 s 409 (cid 34349f33-0433-4b37-a0f2-570d4c639237)
- cleanup SHYPVS: Void 409 cid 34349f33-0433-4b37-a0f2-570d4c639237 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
