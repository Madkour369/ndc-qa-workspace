# 79706_TC-SPLIT-SEC-02 - TC-SPLIT-SEC-02 - Errors after a split name the new PNR and no secrets

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-SPLIT-SEC-02; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053136","PAX2":"722137053137"} after {"PAX1":"722137053151","PAX2":"722137053057"}; r
- PNRs: OXFDMD (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053136","PAX2":"722137053137"} after {"PAX1":"722137053151","PAX2":"722137053057"}; reissued PAX1,PAX2; Exchange pnr OXFDMD (parent OXFDMD); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OXFDMD; parent OXFDMD; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1521 | 900c2d7f-c065-43a5-a8dc-791c328179bd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5077 | ffc0bf78-9e04-43cd-8241-f654797e816d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | bf1b31d3-58c2-48cf-b03b-da63110192fc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41994 | 848f610d-56a5-4d52-aec0-88911c312d70 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11424 | 3b904509-fd8a-46e0-8282-3996f35b5820 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10901 | 1733b9cb-95f1-48f1-87a3-9ad86b19c8b9 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11557 | 271b99ab-915e-4b8b-8928-3e3e95d7c646 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9754 | 8ae3698b-ec6a-4f27-9f85-39c42381b4b2 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 39148 | a3116856-f723-4180-b176-a33ad6eb25a3 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9326 | 1593e517-69d6-4024-8adf-b930ff27c813 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXFDMD / gdsPNR "" (Book, UAE); tickets GF-722137053136(Booked), GF-722137053137(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OXFDMD: first Void 409 (cid 39d67aa5-49b9-481f-addc-8199d634507c), retry after 20 s 409 (cid 7ff10abb-21dd-454a-91fa-2e8732ac68b0)
- cleanup OXFDMD: Void 409 cid 7ff10abb-21dd-454a-91fa-2e8732ac68b0 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
