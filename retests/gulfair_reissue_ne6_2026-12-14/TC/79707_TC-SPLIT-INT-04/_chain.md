# 79707_TC-SPLIT-INT-04 - TC-SPLIT-INT-04 - The new PNR from a split is eligible for a further reissue

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053152","PAX2":"722137053153"} after {"PAX1":"722137053168","PAX2":"722137053060"}; r
- PNRs: OYGSXJ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Integration | Eligibility before the split (isSplitSupported) | INFO | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 3 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 4 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053152","PAX2":"722137053153"} after {"PAX1":"722137053168","PAX2":"722137053060"}; reissued PAX1,PAX2; Exchange pnr OYGSXJ (parent OYGSXJ); originalPnr absent |
| 5 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYGSXJ; parent OYGSXJ; originalPnr absent |
| 6 | Eligibility | Integration | Eligibility after the Exchange (same PNR, no new PNR) | INFO | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1507 | 7a31ceab-8900-4e3c-9473-e42f97f9f79b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5263 | 9d92295b-cc17-4a06-8a9b-7b72dcf8e499 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | d78b0d58-90fe-404e-a864-a52c27b864a3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47031 | fac513d5-94e1-4a21-8c92-a202290e17ec | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10573 | 03bd2c2f-c7d1-4ccb-940a-852213823990 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4650 | 258b620a-a1eb-4fb5-abee-9eb016898f07 | 06_Eligibility_req_res.json |
| 7 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11785 | d2c5ae24-38e0-4d4d-9f81-755fb32f209e | 07_Retrieve_BeforeSplit_req_res.json |
| 8 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12128 | f74d69b7-95de-4b94-a18f-d56aff2dffc4 | 08_Reshop_Split_req_res.json |
| 9 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9605 | cc1ac2b2-5bc2-45b3-a563-9cb7db9b751c | 09_Reprice_Split_req_res.json |
| 10 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 38397 | b56a64b1-6b5c-43ea-bd4f-c56c1b7b4167 | 10_Exchange_Split_req_res.json |
| 11 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10610 | 5085e356-d3b4-49f5-aea9-a7676d0f38b8 | 11_Retrieve_AfterSplit_req_res.json |
| 12 | Eligibility_AfterExchange | POST api/v2/Reissue/Eligibility | 200 | 6742 | 7d8836e8-d42d-4c68-9ecf-5a84073d8b90 | 12_Eligibility_AfterExchange_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYGSXJ / gdsPNR "" (Book, UAE); tickets GF-722137053152(Booked), GF-722137053153(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OYGSXJ: first Void 409 (cid d3a18830-872b-466f-89e7-0e8a88e80e90), retry after 20 s 409 (cid e190da84-4ec9-491d-b7e7-3bc70e9b351b)
- cleanup OYGSXJ: Void 409 cid e190da84-4ec9-491d-b7e7-3bc70e9b351b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
