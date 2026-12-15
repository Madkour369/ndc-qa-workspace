# 79716_FLOW-V2-RI-SPLIT-03 - FLOW-V2-RI-SPLIT-03 - An adult with an infant moves to a new PNR end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-SPLIT-03; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2,INFx1 | HTTP 200; selected PAX1,PAX3; tickets before {"PAX1":"722137053067","PAX2":"722137053068","PAX3":"722137053069"} after {"PAX1":"722137053077
- PNRs: OZSODZ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Integration | Eligibility before the split (isSplitSupported) | INFO | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2,INFx1 |
| 3 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2,INFx1 |
| 4 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX1,PAX3; tickets before {"PAX1":"722137053067","PAX2":"722137053068","PAX3":"722137053069"} after {"PAX1":"722137053077","PAX2":"722137053187","PAX3":"722137053188"}; reissued PAX1,PAX2,PAX3; Exchange pnr OZSODZ (parent OZSODZ); originalPnr absent |
| 5 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OZSODZ; parent OZSODZ; originalPnr absent |
| 6 | Eligibility | Integration | Eligibility after the Exchange (same PNR, no new PNR) | INFO | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1790 | 3cc7327a-22e5-4607-8387-bc8f28508190 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5673 | 26fa187b-be05-4f87-8fe4-385d7311f904 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | b09eff5a-5d31-4f68-a0e3-82eb3d248159 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 50094 | c8f109e0-1254-4109-a039-3a7987f48fe3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13282 | b7476e17-413d-4b40-b71d-619e22ae855b | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5626 | 69efb5b3-d4ff-4123-b187-d37bfe1164a1 | 06_Eligibility_req_res.json |
| 7 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 13243 | 1e1952c3-13f5-4c0d-8dda-47a3c76f5b99 | 07_Retrieve_BeforeSplit_req_res.json |
| 8 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12861 | 6511f0da-1476-494e-be38-f4275aa7a96e | 08_Reshop_Split_req_res.json |
| 9 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9478 | aa0f80da-23f9-484c-8537-9279ddf38c26 | 09_Reprice_Split_req_res.json |
| 10 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 41187 | 5fdcb263-d16d-4879-b4c3-12e0fb1fd7c6 | 10_Exchange_Split_req_res.json |
| 11 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11351 | d9b5a2e2-3ea9-422e-9e08-a5d300857eed | 11_Retrieve_AfterSplit_req_res.json |
| 12 | Eligibility_AfterExchange | POST api/v2/Reissue/Eligibility | 200 | 6655 | b7166f6b-7c38-4f3f-922b-9984c4614e24 | 12_Eligibility_AfterExchange_req_res.json |

## Observations

- offer 2440 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZSODZ / gdsPNR "" (Book, UAE); tickets GF-722137053067(Booked), GF-722137053068(Booked), GF-722137053069(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"INF"}]; infant link [{"id":"PAX3","parent":"PAX1"}]; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1"]},{"passengerTypeCode":"INF","count":1,"paxIds":["PAX3"]}]
- cleanup OZSODZ: first Void 409 (cid d9cd9cbe-0a30-4b22-a7ed-7cbf7d30d861), retry after 20 s 409 (cid 7ab6c6a0-b520-4e22-a3ab-982e0f8b10e0)
- cleanup OZSODZ: Void 409 cid 7ab6c6a0-b520-4e22-a3ab-982e0f8b10e0 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
