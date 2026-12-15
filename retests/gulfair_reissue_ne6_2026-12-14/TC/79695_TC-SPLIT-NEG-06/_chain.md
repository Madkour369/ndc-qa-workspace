# 79695_TC-SPLIT-NEG-06 - TC-SPLIT-NEG-06 - Exchange is rejected without a split when the old segments are no longer live

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-SPLIT-NEG-06; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 18 offers priced for ADTx2
- PNRs: OZTZRK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 18 offers priced for ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1369 | 4e64b5ee-8aa2-4fb8-9051-14a03834e6e0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5265 | adccda9e-3e07-43e3-971e-92188ff01a3a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 6cfed0ef-a56d-44d9-b391-73750f1355d8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41290 | 139882a6-fb46-41e3-8341-1148eeef789a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10165 | 3314abfd-2b8e-45d6-9464-1196e61c0288 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 9455 | 32b6710b-f5c1-487d-81b6-727cc7ea7227 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11145 | f4e7e639-be5d-4e6b-8329-5261f45c30b7 | 07_Reshop_Split_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZTZRK / gdsPNR "" (Book, UAE); tickets GF-722137053303(Booked), GF-722137053304(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OZTZRK: Void 200 cid 1c444f6e-3086-4b2e-b4ee-75f193b0c7ed ["722137053303:Voided","722137053304:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
