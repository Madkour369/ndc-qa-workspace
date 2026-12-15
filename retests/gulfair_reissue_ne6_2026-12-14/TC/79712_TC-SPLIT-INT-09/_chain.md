# 79712_TC-SPLIT-INT-09 - TC-SPLIT-INT-09 - Voiding the reissued ticket on the new PNR leaves the parent PNR untouched

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-09; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053166","PAX2":"722137053167"} after {"PAX1":"722137053065","PAX2":"722137053066"}; r
- PNRs: SLTKPZ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053166","PAX2":"722137053167"} after {"PAX1":"722137053065","PAX2":"722137053066"}; reissued PAX1,PAX2; Exchange pnr SLTKPZ (parent SLTKPZ); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr SLTKPZ; parent SLTKPZ; originalPnr absent |
| 5 | Void | Integration | Void after the Exchange (there is no split-off PNR; the parent itself was reissued) (GF-BUG-07) | INFO | not voided |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1584 | ffd6cd1a-8184-4fa7-97da-ddc6a7c945df | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5141 | 59df2798-5281-4134-b886-09871537d419 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | 7df34090-b2ab-44d7-8566-56ebda89dc92 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 50143 | d848727b-9f4e-4457-98e7-61a1d880b4ec | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13604 | 673377d2-7f63-4522-b4eb-ea843676275d | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11781 | 959cc9f4-c70b-41ec-8aff-afbc81765c57 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12892 | c38b39ff-5a38-4539-ad0c-6b0eb7ba1a39 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9156 | 542456ab-a658-4329-ab6c-0abf7a6f62fc | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 39295 | 4dce9d1d-e690-4331-98e2-f2f19b71796f | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9760 | edc00c8a-d3da-4951-a9f1-c758952698e2 | 10_Retrieve_AfterSplit_req_res.json |
| 11 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 12418 | 59c9e644-b322-4ebc-af05-07acc7ffe38c | 11_Retrieve_BeforeVoid_req_res.json |
| 12 | Void | POST api/v2/FlightBooking/Void | 409 | 376 | 041e7681-5958-414c-b1fd-a66027ea8e1f | 12_Void_req_res.json |
| 13 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9791 | aa687dcf-1a76-4d70-b19f-4868b6e7942a | 13_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLTKPZ / gdsPNR "" (Book, UAE); tickets GF-722137053166(Booked), GF-722137053167(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup SLTKPZ: Void 409 cid 041e7681-5958-414c-b1fd-a66027ea8e1f ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup SLTKPZ: first Void 409 (cid f52d4737-d476-4588-a5b2-14af65809938), retry after 20 s 409 (cid 3d096b5c-91e1-4c6c-aa95-e6c67235912f)
- cleanup SLTKPZ: Void 409 cid 3d096b5c-91e1-4c6c-aa95-e6c67235912f ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
