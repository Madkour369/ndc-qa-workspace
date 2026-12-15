# 79661_TC-SPLIT-VAL-01 - TC-SPLIT-VAL-01 - count greater than the number of paxIds is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PBTTOP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | count greater than the number of paxIds is rejected (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1354 | 78108953-adc5-4371-aa33-ece9b642dbdf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5002 | 1543f58a-2d37-4d1d-9a49-7f8a99639c27 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | 14db21ea-f64f-4aee-88e1-7c871f27e756 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42696 | 09d9f172-3bed-47ae-b4b9-5ff9ba6d9842 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10421 | a5f74db0-802b-4e8c-afc4-8fb54240555c | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-01 | POST api/v2/Reissue/Reshop | 200 | 9798 | 8af3065c-773b-48d2-ac69-60cdb55ab873 | 06_Reshop_VAL-01_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBTTOP / gdsPNR "" (Book, UAE); tickets GF-722137053597(Booked), GF-722137053598(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup PBTTOP: Void 200 cid 8d0e40fe-5862-47f9-b367-b12819024678 ["722137053597:Voided","722137053598:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
