# 79688_TC-SPLIT-INT-01 - TC-SPLIT-INT-01 - After a split the new PNR holds only the moved passenger on the new flight

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-01; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137052863","PAX2":"722137052864"} after {"PAX1":"722137053101","PAX2":"722137053102"}; r
- PNRs: OPUUIB (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137052863","PAX2":"722137052864"} after {"PAX1":"722137053101","PAX2":"722137053102"}; reissued PAX1,PAX2; Exchange pnr OPUUIB (parent OPUUIB); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OPUUIB; parent OPUUIB; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1724 | 28b168b6-32df-4577-ae0b-48adf273040b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5904 | a7ac4fc7-c0cb-4831-83b5-e42df91aeb87 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | e31f2ee5-6176-4b74-a61f-47cefe137007 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 60079 | afd0a5f0-2dd5-4a04-a420-6fd2f33e7f9a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 15728 | 4779de35-0b7c-474d-9eec-a597b7a9ad2f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 16746 | 3339fdd2-ee91-4642-8210-c09148c7aac2 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 17699 | 1ab4c4b5-d594-40df-8434-4587182fdd9d | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 11891 | bd3d3c2a-f4e7-41ef-9673-9447a9904ed8 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 53509 | 69686259-137a-45ac-934e-52eeb1d8b755 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 14043 | 18e560c7-4bef-4704-af73-79d7a52372ce | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPUUIB / gdsPNR "" (Book, UAE); tickets GF-722137052863(Booked), GF-722137052864(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OPUUIB: first Void 409 (cid 76908926-22d4-4f3d-b995-63009b1794ab), retry after 20 s 409 (cid e01164d6-82ef-47eb-9e7b-6cbb7bd7bdbe)
- cleanup OPUUIB: Void 409 cid e01164d6-82ef-47eb-9e7b-6cbb7bd7bdbe ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
