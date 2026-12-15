# 79674_TC-SPLIT-VAL-14 - TC-SPLIT-VAL-14 - Ids on one passenger type but not on another in the same request

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-14; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYHLMJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | Ids on one passenger type but not on another in the same request (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2,CHDx1; sent [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX1"]},{"passengerTypeCode":"CHD","count":1}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1639 | 586cbb64-5fa0-4564-b62b-f00435003b1f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5875 | 69a27f39-f9ef-456e-a024-0b881eb4e99d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 158 | 36dae0cd-736c-4638-8650-b0672e7eff00 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 51408 | 54020ec1-92f9-4fd4-ab83-0da04f29cffd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13093 | 26767718-4f4a-47ee-aeb9-14a5cfc82cf8 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-14 | POST api/v2/Reissue/Reshop | 200 | 13540 | 8f4cfdfb-ef61-41e8-be5c-c4fd240c652a | 06_Reshop_VAL-14_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHLMJ / gdsPNR "" (Book, UAE); tickets GF-722137053061(Booked), GF-722137053062(Booked), GF-722137053063(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"CHD"}]; infant link []
- cleanup OYHLMJ: Void 200 cid 4cc7a6d8-bfcc-40eb-9c9a-a54d1e4132d6 ["722137053061:Voided","722137053062:Voided","722137053063:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
