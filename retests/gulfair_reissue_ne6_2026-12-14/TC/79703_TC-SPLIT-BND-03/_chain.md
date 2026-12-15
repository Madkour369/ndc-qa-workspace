# 79703_TC-SPLIT-BND-03 - TC-SPLIT-BND-03 - Splitting all but one passenger leaves exactly one passenger on the parent

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-SPLIT-BND-03; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx3 | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053180","PAX2":"722137053181","PAX3":"722137053182"} after {"PAX1":"722137053080
- PNRs: OYOCMO (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx3 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx3 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2,PAX3; tickets before {"PAX1":"722137053180","PAX2":"722137053181","PAX3":"722137053182"} after {"PAX1":"722137053080","PAX2":"722137053189","PAX3":"722137053081"}; reissued PAX1,PAX2,PAX3; Exchange pnr OYOCMO (parent OYOCMO); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OYOCMO; parent OYOCMO; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1820 | 74e28cc0-8518-4622-8635-f349649bc58b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5248 | 4635fe36-b1d6-47c3-8eed-3e99a2884510 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | 5f761a6c-bf4e-41c2-9519-1aa1b00eef29 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49934 | 819a7894-f5d2-4c89-a385-e25ed49fd8bc | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13375 | bfbfd7f7-3c1a-43f9-b479-3c4dc0d8e43f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12003 | fc6c7c3b-2a11-4511-aebc-3874c2fb910b | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 14285 | 400c4505-9f95-48ce-8f3a-61070d21ce5d | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9197 | 36e680a8-73d9-43da-a59d-be4beb48340d | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 40543 | 21a2d761-e65e-48d5-b563-c4704ee69b8a | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 12176 | 1b0aacb1-81f6-4f9a-9478-8bc94ca4886e | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYOCMO / gdsPNR "" (Book, UAE); tickets GF-722137053180(Booked), GF-722137053181(Booked), GF-722137053182(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX2","PAX3"]}]
- cleanup OYOCMO: first Void 409 (cid 939b658b-76a4-4fed-89f8-fb826ed2d7a0), retry after 20 s 409 (cid 8216d693-f85e-4497-8669-20e305b3cf75)
- cleanup OYOCMO: Void 409 cid 8216d693-f85e-4497-8669-20e305b3cf75 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
