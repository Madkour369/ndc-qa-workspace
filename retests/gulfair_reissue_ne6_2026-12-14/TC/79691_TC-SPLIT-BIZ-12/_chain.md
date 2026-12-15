# 79691_TC-SPLIT-BIZ-12 - TC-SPLIT-BIZ-12 - A split of two of three passengers moves both to one new PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-SPLIT-BIZ-12; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx3 | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053125","PAX2":"722137053126","PAX3":"722137053127"} after {"PAX1":"722137053047
- PNRs: OYQOFH (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx3 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx3 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053125","PAX2":"722137053126","PAX3":"722137053127"} after {"PAX1":"722137053047","PAX2":"722137053132","PAX3":"722137053048"}; reissued PAX1,PAX2,PAX3; Exchange pnr OYQOFH (parent OYQOFH); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYQOFH; parent OYQOFH; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1395 | 861dd944-a40f-441e-bdd9-5cd0fad2bd2f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5046 | ed93d6d7-8dc8-4d50-9b5c-893d106ac524 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | dd99cdf6-4c04-456d-9023-7abaf9599753 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45001 | 3eabe206-ca07-4198-ad8a-2c2a91756b77 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11654 | 4594a7da-f0e1-4d37-90a7-773751e75b4f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 11545 | 70e61e16-702a-4d66-a734-d7b01dacf3dc | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11310 | d8169e0e-1f12-4915-ba23-42d5d52ad9c5 | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9503 | 59152413-c03a-47a9-9906-511e04ba62d2 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 38270 | ec5f0e08-514c-43c8-b595-a8a230c5759f | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10361 | 3e848076-10e1-441d-9741-bad3888c31c6 | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYQOFH / gdsPNR "" (Book, UAE); tickets GF-722137053125(Booked), GF-722137053126(Booked), GF-722137053127(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX2","PAX3"]}]
- cleanup OYQOFH: first Void 409 (cid 06835a92-d0d0-4fcd-b5e6-ed5ee1ec0eba), retry after 20 s 409 (cid fd6a3ae9-6668-4fee-82ff-b60205ee1417)
- cleanup OYQOFH: Void 409 cid fd6a3ae9-6668-4fee-82ff-b60205ee1417 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
