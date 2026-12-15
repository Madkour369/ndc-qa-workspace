# 79715_FLOW-V2-RI-SPLIT-02 - FLOW-V2-RI-SPLIT-02 - Two of three passengers move to a new PNR end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-SPLIT-02; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx3 | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053161","PAX2":"722137053162","PAX3":"722137053163"} after {"PAX1":"722137053178
- PNRs: OYGEMU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Integration | Eligibility before the split (isSplitSupported) | INFO | HTTP 200 {"isChangeable":true} |
| 2 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx3 |
| 3 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx3 |
| 4 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053161","PAX2":"722137053162","PAX3":"722137053163"} after {"PAX1":"722137053178","PAX2":"722137053179","PAX3":"722137053064"}; reissued PAX1,PAX2,PAX3; Exchange pnr OYGEMU (parent OYGEMU); originalPnr absent |
| 5 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYGEMU; parent OYGEMU; originalPnr absent |
| 6 | Eligibility | Integration | Eligibility after the Exchange (same PNR, no new PNR) | INFO | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1885 | fa06c340-e2b4-4081-87b1-7d561eab464d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5232 | f1fc9290-f7dc-4158-aa92-c802516b3b51 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | 2a2c933c-bb87-41fe-acc8-3285cb6d794f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48635 | 7992a25e-e012-438f-a4b2-9058399ae031 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11614 | d49ceabe-7d7d-4966-a5bc-cfef8838a320 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4638 | 1a799fee-8531-4230-90c5-b2a7c68390a4 | 06_Eligibility_req_res.json |
| 7 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12994 | cc43f083-a5a4-42ca-b22e-7762c6278eec | 07_Retrieve_BeforeSplit_req_res.json |
| 8 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 13940 | d0edfebf-a1a4-4b4a-b058-e315635bf69a | 08_Reshop_Split_req_res.json |
| 9 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 11581 | b4d93f10-08f1-420e-913f-5240d1d5f141 | 09_Reprice_Split_req_res.json |
| 10 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 43312 | 16d65982-c04e-411d-9880-90e2190b589a | 10_Exchange_Split_req_res.json |
| 11 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10557 | 60f4b8f8-8d95-4839-a27b-b74008c1c109 | 11_Retrieve_AfterSplit_req_res.json |
| 12 | Eligibility_AfterExchange | POST api/v2/Reissue/Eligibility | 200 | 8284 | e49a5aa0-c1e6-41c6-9c17-919cbfc30688 | 12_Eligibility_AfterExchange_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYGEMU / gdsPNR "" (Book, UAE); tickets GF-722137053161(Booked), GF-722137053162(Booked), GF-722137053163(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX2","PAX3"]}]
- cleanup OYGEMU: first Void 409 (cid 870dfac6-7417-48eb-9f9f-13abf9ae0e79), retry after 20 s 409 (cid 00cbbd65-a50f-462e-bf7e-1632232d17d2)
- cleanup OYGEMU: Void 409 cid 00cbbd65-a50f-462e-bf7e-1632232d17d2 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
