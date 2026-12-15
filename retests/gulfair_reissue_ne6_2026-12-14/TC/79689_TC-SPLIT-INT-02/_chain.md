# 79689_TC-SPLIT-INT-02 - TC-SPLIT-INT-02 - After a split the parent PNR keeps the other passenger and the original ticket

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-02; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053027","PAX2":"722137053028"} after {"PAX1":"722137053032","PAX2":"722137053033"}; r
- PNRs: OYTJXZ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053027","PAX2":"722137053028"} after {"PAX1":"722137053032","PAX2":"722137053033"}; reissued PAX1,PAX2; Exchange pnr OYTJXZ (parent OYTJXZ); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYTJXZ; parent OYTJXZ; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2504 | d0e8b0ed-c167-4327-890e-461cd66df2f9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6109 | 0bd9f3db-ac66-430f-8ae0-260d18d15ac0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 182 | ed6652a6-e1a6-4918-a7b5-8e0260e57be3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 52478 | f51f2462-67de-41d7-a98f-069d16008e93 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12791 | a350315e-3186-4544-8767-3366fe6185af | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12942 | 843cb59a-bf97-4e77-b00d-1c615e579abc | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 12976 | afec3735-eab4-4923-8615-54bf1ea8d7d4 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9894 | d04ef1e5-edc4-4ee4-8391-a430ebeeda56 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 43471 | 5e5b7c71-f644-4007-ba21-4cede56478fe | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 13906 | c3f0ba5c-878b-4941-992a-2facfa02ab89 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYTJXZ / gdsPNR "" (Book, UAE); tickets GF-722137053027(Booked), GF-722137053028(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OYTJXZ: first Void 409 (cid 4b75ba87-96ba-45ab-b248-5ac148a517b7), retry after 20 s 409 (cid 01d44c75-53d5-4a4a-99e9-290902ea59ef)
- cleanup OYTJXZ: Void 409 cid 01d44c75-53d5-4a4a-99e9-290902ea59ef ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
