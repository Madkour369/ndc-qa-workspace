# 79711_TC-SPLIT-INT-08 - TC-SPLIT-INT-08 - A split from an already split PNR names that PNR as originalPnr

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-08; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx3 | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053138","PAX2":"722137053139","PAX3":"722137053140"} after {"PAX1":"722137053156
- PNRs: OPGCNT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx3 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx3 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053138","PAX2":"722137053139","PAX3":"722137053140"} after {"PAX1":"722137053156","PAX2":"722137053058","PAX3":"722137053059"}; reissued PAX1,PAX2,PAX3; Exchange pnr OPGCNT (parent OPGCNT); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OPGCNT; parent OPGCNT; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1355 | 34e5ee63-d3ea-44de-9d7f-1ded3723fd76 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5013 | 8eed375e-5b7a-4a48-9cf2-e709e42b489f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | 9cbc7e36-d803-4b0a-8b7c-01e904897f51 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45884 | 5321c8a1-25f7-41a9-aa74-bd24ec5832d0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11581 | 840b0f02-1d25-42a5-8524-130f735cfd08 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12834 | b805994a-f704-4a30-8199-d5a38f314dfc | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 13027 | 5697e70f-98a7-4109-8edf-1cbae027a751 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9959 | 4fccc457-57b3-4bfc-977d-aa29586bc1f2 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 42210 | b658eac0-0300-49b3-a18c-416a0a900688 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10008 | 57844813-4cf4-42d8-963b-1b007d1bbaa1 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPGCNT / gdsPNR "" (Book, UAE); tickets GF-722137053138(Booked), GF-722137053139(Booked), GF-722137053140(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX2","PAX3"]}]
- cleanup OPGCNT: first Void 409 (cid a88f551c-d5b6-40cb-8e5c-a71eae93e078), retry after 20 s 409 (cid 887fdee8-6c35-4351-98d5-0ff190fcf261)
- cleanup OPGCNT: Void 409 cid 887fdee8-6c35-4351-98d5-0ff190fcf261 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
