# 79709_TC-SPLIT-INT-06 - TC-SPLIT-INT-06 - The passengers left on the parent PNR can be reissued after a split

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-06; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx3 | HTTP 200; selected PAX3; tickets before {"PAX1":"722137053121","PAX2":"722137053122","PAX3":"722137053123"} after {"PAX1":"722137053043","PA
- PNRs: OPBETO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx3 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx3 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX3; tickets before {"PAX1":"722137053121","PAX2":"722137053122","PAX3":"722137053123"} after {"PAX1":"722137053043","PAX2":"722137053131","PAX3":"722137053044"}; reissued PAX1,PAX2,PAX3; Exchange pnr OPBETO (parent OPBETO); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OPBETO; parent OPBETO; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1459 | 9a20c14b-44d1-4670-9564-58d978e17131 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5193 | 7fea1a0c-0691-4225-8415-dfca4f3b016a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 164 | d4492fc4-ea55-48ed-a59b-7b5f0b947cbf | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46845 | 392d4201-9e55-4e9c-a951-6772e7d24a7a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11610 | b04aac3d-c0df-40fe-bb39-9100f28b8cf7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11665 | 04611f78-27c5-4b18-b0f1-58e16f4df386 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 10780 | d5575735-9617-4390-ab8d-3d28b9b76f17 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9166 | ba84588d-fcad-4a37-bb36-e977da83ef9d | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 37786 | 3f214bdb-5a06-4a12-9179-54aaf1587737 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9417 | b48abc00-b935-4d34-8efe-938303a702e1 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPBETO / gdsPNR "" (Book, UAE); tickets GF-722137053121(Booked), GF-722137053122(Booked), GF-722137053123(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX3"]}]
- cleanup OPBETO: first Void 409 (cid 2f794328-eae8-4d8f-8219-cb416c321187), retry after 20 s 409 (cid 5f82a655-d7cb-456e-9d88-13b2ad2aa62c)
- cleanup OPBETO: Void 409 cid 5f82a655-d7cb-456e-9d88-13b2ad2aa62c ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
