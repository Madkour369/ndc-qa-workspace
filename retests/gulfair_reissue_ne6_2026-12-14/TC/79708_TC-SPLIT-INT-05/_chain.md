# 79708_TC-SPLIT-INT-05 - TC-SPLIT-INT-05 - A second reissue of the new PNR without paxIds keeps the new PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-05; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053314","PAX2":"722137053315"} after {"PAX1":"722137053316","PAX2":"722137053317"}; r
- PNRs: OXDRXC (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053314","PAX2":"722137053315"} after {"PAX1":"722137053316","PAX2":"722137053317"}; reissued PAX1,PAX2; Exchange pnr OXDRXC (parent OXDRXC); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OXDRXC; parent OXDRXC; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1543 | 581d987f-12ec-44dc-ac40-1def484294d4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5192 | 32cdc684-e695-42a2-b606-7f9fd2fa2ff3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | a210e07d-aed3-44b6-9948-ac6bd60cee96 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43276 | 504e6a07-1cae-4302-bd9d-c0f506735d94 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9511 | 9c490b0a-64a9-4d95-b17d-a97e39c99527 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10055 | 7e008441-9cec-48d4-8365-8872a844ef49 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 10486 | a033351d-4589-4bf2-b79d-02ea801f0034 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 8759 | def5f6e1-6f22-4ed0-b352-8e88a20f2f9e | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 34274 | c1e3de62-92ca-48e9-b733-eeac98de491b | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9171 | ef350eb1-bb56-42ae-b2c1-88c1dd84c9d6 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXDRXC / gdsPNR "" (Book, UAE); tickets GF-722137053314(Booked), GF-722137053315(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OXDRXC: first Void 409 (cid 92091cf4-9b15-4ead-9c89-002b4e0c739a), retry after 20 s 409 (cid 868a09d9-f0de-49f3-824d-34f271a9434a)
- cleanup OXDRXC: Void 409 cid 868a09d9-f0de-49f3-824d-34f271a9434a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
