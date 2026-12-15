# 79678_TC-SPLIT-BIZ-04 - TC-SPLIT-BIZ-04 - An adult and the infant who travels with them split together to a new PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2,INFx1 | HTTP 200; selected PAX1,PAX3; tickets before {"PAX1":"722137053311","PAX2":"722137053312","PAX3":"722137053313"} after {"PAX1":"722137053236
- PNRs: SIFIUR (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2,INFx1 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2,INFx1 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX1,PAX3; tickets before {"PAX1":"722137053311","PAX2":"722137053312","PAX3":"722137053313"} after {"PAX1":"722137053236","PAX2":"722137053237","PAX3":"722137053318"}; reissued PAX1,PAX2,PAX3; Exchange pnr SIFIUR (parent SIFIUR); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr SIFIUR; parent SIFIUR; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1613 | 4c707e0a-3c85-4882-8ff4-3fadafeb295a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5329 | 2360b468-6cde-4e66-9a4a-8f265da3544e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 155 | 9b3a65a7-1304-4ff4-b5f4-5f16804720f6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45678 | 6c5695bb-6e1d-4e08-90d3-8249fbcea246 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10392 | 5f4e2de2-0eb8-4987-8e03-c57f7fa45d40 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10928 | 416b0cbc-9192-4586-a1cd-927ac5fc573d | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11710 | 3d49cc0f-add6-47f6-bc2d-21a4b223470f | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9517 | ba66364e-4e2f-4fee-9bc7-3607a77d805b | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 39649 | c23774f8-e704-47f4-82f9-7f5b94c78780 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9538 | edca4824-a557-406b-8d8d-8501b200cb60 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SIFIUR / gdsPNR "" (Book, UAE); tickets GF-722137053311(Booked), GF-722137053312(Booked), GF-722137053313(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"INF"}]; infant link [{"id":"PAX3","parent":"PAX1"}]; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1"]},{"passengerTypeCode":"INF","count":1,"paxIds":["PAX3"]}]
- cleanup SIFIUR: first Void 409 (cid e57c5cb5-2d33-4b6e-92ca-da2ea1b7ef93), retry after 20 s 409 (cid a62505d6-9b5d-4ed7-80dd-46b98f14861f)
- cleanup SIFIUR: Void 409 cid a62505d6-9b5d-4ed7-80dd-46b98f14861f ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
