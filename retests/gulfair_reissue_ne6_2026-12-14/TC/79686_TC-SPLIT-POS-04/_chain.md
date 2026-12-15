# 79686_TC-SPLIT-POS-04 - TC-SPLIT-POS-04 - A split Exchange returns the new PNR in pnr and the parent PNR in originalPnr

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-SPLIT-POS-04; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137052646","PAX2":"722137052647"} after {"PAX1":"722137052648","PAX2":"722137052649"}; r | pnr OXXUUP; parent OXXUUP; originalPnr absent
- PNRs: OXXUUP (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137052646","PAX2":"722137052647"} after {"PAX1":"722137052648","PAX2":"722137052649"}; reissued PAX1,PAX2; Exchange pnr OXXUUP (parent OXXUUP); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OXXUUP; parent OXXUUP; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1990 | 378f18d2-cd6e-47bc-934e-bc3a84ab8e93 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5536 | ab081eea-01a4-4258-888e-919d91b38612 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 394 | cf587ce2-80a9-450f-911e-933e78e01600 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45044 | 5a7e5bb4-0062-4828-90f3-70c2e4e1e3fe | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11628 | 37f21ebc-22fe-491d-a1a1-aa4503f041c3 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10272 | 70749071-8feb-4ace-aa34-972acaf6f33c | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11127 | e4052e39-d709-429d-8a85-2b89780c3116 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9607 | b9c96b8e-4e00-4256-ab1d-fd2fc3528197 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 33248 | fbe83a15-a5ef-4344-b1f1-63b835d83d51 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9469 | c5b9f688-903e-45cf-af47-87a3943db7dc | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXXUUP / gdsPNR "" (Book, UAE); tickets GF-722137052646(Booked), GF-722137052647(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OXXUUP: first Void 409 (cid be902e2e-935a-4473-a635-13bb5365a597), retry after 20 s 409 (cid 22315dc7-2e96-48d1-9379-03ccea6625ce)
- cleanup OXXUUP: Void 409 cid 22315dc7-2e96-48d1-9379-03ccea6625ce ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
