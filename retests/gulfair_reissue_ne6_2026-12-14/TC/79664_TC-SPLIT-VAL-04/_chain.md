# 79664_TC-SPLIT-VAL-04 - TC-SPLIT-VAL-04 - A paxId listed under the wrong passenger type is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYFBJF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A paxId listed under the wrong passenger type is rejected with 409 (HTTP 409, no 5xx) (GF-BUG-22) | FAIL | HTTP 200; 18 offers priced for ADTx2,CHDx1; sent [{"passengerTypeCode":"CHD","count":1,"paxIds":["PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1727 | 9ef19586-7866-40b2-96ee-efc724d35cda | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5510 | 1f08b161-5c61-4f0a-ac3b-49c7eb392318 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 3628a384-f2da-4bd8-8a17-4976db7ed6b0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48088 | ba4a2d65-d058-4904-91fc-b381a3bba976 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12555 | 9a101550-c4e9-48d7-8cc2-9dd251335c7d | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-04 | POST api/v2/Reissue/Reshop | 200 | 14397 | c9c8ee49-d2fc-47a4-a6d2-99ce20680f1b | 06_Reshop_VAL-04_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFBJF / gdsPNR "" (Book, UAE); tickets GF-722137053074(Booked), GF-722137053075(Booked), GF-722137053076(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"CHD"}]; infant link []
- cleanup OYFBJF: Void 200 cid 785bcecc-d128-4b8c-88ed-433774c9430a ["722137053074:Voided","722137053075:Voided","722137053076:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
